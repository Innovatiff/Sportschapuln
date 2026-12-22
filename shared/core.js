/* Núcleo compartido por la versión de computadora y la de teléfono:
   fechas, datos de muestra, cuentas (abonos, atrasos, saldos), inventario y acciones. */
const SC = (() => {
  'use strict';
  const KEY = 'sports-el-chapulin-v1';

  /* ---------- Fechas (siempre locales, texto AAAA-MM-DD) ---------- */
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => iso(new Date());
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const dow = s => (parse(s).getDay() + 6) % 7;            // 0 = lunes
  const monday = s => addDays(s, -dow(s));
  const thisWeek = () => monday(today());
  const weeksBetween = (a, b) => Math.round((parse(b) - parse(a)) / 6048e5);
  const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const monthOf = s => s.slice(0, 8) + '01';
  const addMonths = (s, n) => { const d = parse(s); return iso(new Date(d.getFullYear(), d.getMonth() + n, 1)); };
  const year = s => Number(s.slice(0, 4));
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const DIAL = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const dayMonth = s => { const d = parse(s); return `${d.getDate()} ${MES[d.getMonth()]}`; };
  const shortDate = s => dayMonth(s) + (year(s) === year(today()) ? '' : ' ' + year(s));   // el año solo cuando no es el actual
  const longDate = s => { const d = parse(s); return `${DIAL[dow(s)].toLowerCase()} ${d.getDate()} de ${MESL[d.getMonth()]}${year(s) === year(today()) ? '' : ' de ' + year(s)}`; };
  const monthYear = s => `${MESL[parse(s).getMonth()]} ${year(s)}`;
  const relDate = s => { const t = today(); return s === t ? 'Hoy' : s === addDays(t, -1) ? 'Ayer' : shortDate(s); };
  const rangeLabel = (a, b) => {
    const A = parse(a), B = parse(b), y = year(b) === year(today()) ? '' : ' de ' + year(b);
    if (a === b) return `${A.getDate()} de ${MESL[A.getMonth()]}${y}`;
    if (year(a) !== year(b)) return `${dayMonth(a)} ${year(a)} al ${dayMonth(b)} ${year(b)}`;
    return A.getMonth() === B.getMonth() ? `${A.getDate()} al ${B.getDate()} de ${MESL[A.getMonth()]}${y}` : `${dayMonth(a)} al ${dayMonth(b)}${y}`;
  };
  const weekLabel = w => rangeLabel(w, addDays(w, 6));
  const weekName = w => { const n = weeksBetween(w, thisWeek()); return n === 0 ? 'Esta semana' : n === 1 ? 'Semana pasada' : `Hace ${n} semanas`; };

  /* ---------- Texto ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => { const v = Math.round((Number(n) || 0) * 100) / 100, a = Math.abs(v); return (v < 0 ? '−$' : '$') + a.toLocaleString('en-US', { minimumFractionDigits: a % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
  const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const initials = n => { const p = String(n).trim().split(/\s+/); return ((p[0]?.[0] || '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); };
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const cents = n => Math.round(n * 100) / 100;
  const num = v => Number(String(v ?? '').replace(/[$,\s]/g, '')) || 0;          // acepta «$1,200»
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);

  /* ---------- Datos de muestra ---------- */
  const METHODS = ['Efectivo', 'Zelle', 'Cash App'];
  const CATS = ['Playera', 'Jersey', 'Tenis', 'Gorra', 'Sudadera', 'Pantalón', 'Short', 'Chamarra', 'Calcetas', 'Balón', 'Mochila'];
  const SIZES = { Tenis: ['7', '8', '9', '10', '11'], Gorra: ['Única'], Calcetas: ['M', 'L'], 'Balón': ['Única'], Mochila: ['Única'] };
  const sizesFor = cat => SIZES[cat] || ['S', 'M', 'L', 'XL'];

  function seed() {
    let r = 20; const rnd = () => { r |= 0; r = r + 0x6D2B79F5 | 0; let t = Math.imul(r ^ r >>> 15, 1 | r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const pick = a => a[Math.floor(rnd() * a.length)], PAYS = ['Efectivo', 'Efectivo', 'Efectivo', 'Zelle', 'Cash App'];
    const T = today(), W0 = monday(T), D = dow(T);
    const s = { v: 2, seq: 1, settings: { store: 'Sports El Chapulín', weeks: 10, message: 'Hola {nombre}, le saluda Sports El Chapulín. Esta semana le toca su abono de {cuota}. Su saldo es de {saldo}. ¡Gracias!' }, companies: [], clients: [], products: [], sales: [], payments: [], entries: [], counts: [], draft: null };
    const id = () => s.seq++;

    [['Granjas Valle Verde', 'Campo 3, entrada norte', 0], ['Rancho Los Nogales', 'Estacionamiento de la empacadora', 1], ['Empacadora Del Sol', 'Comedor, salida del turno de 3:30', 2], ['Invernaderos La Colina', 'Camino de tierra, bodega 2', 3], ['Agrícola Tres Hermanos', 'Oficina de pagos', 4], ['Viñedos Santa Lucía', 'Portón principal', 5]]
      .forEach(([name, place, day]) => s.companies.push({ id: id(), name, place, day }));

    const P = [['Nike', 'Playera deportiva', 'Playera', 35, 19], ['Nike', 'Tenis para correr', 'Tenis', 85, 52], ['Nike', 'Gorra ajustable', 'Gorra', 30, 14], ['Nike', 'Sudadera con gorro', 'Sudadera', 65, 38],
      ['Adidas', 'Pantalón de entrenamiento', 'Pantalón', 50, 29], ['Adidas', 'Tenis urbanos', 'Tenis', 80, 48], ['Adidas', 'Playera de tres rayas', 'Playera', 35, 18], ['Adidas', 'Mochila deportiva', 'Mochila', 45, 25],
      ['Puma', 'Short ligero', 'Short', 30, 14], ['Puma', 'Calcetas, paquete de 6', 'Calcetas', 20, 9], ['Puma', 'Chamarra rompevientos', 'Chamarra', 70, 41], ['Puma', 'Gorra curva', 'Gorra', 25, 12],
      ['Under Armour', 'Playera manga larga', 'Playera', 40, 22], ['Under Armour', 'Sudadera térmica', 'Sudadera', 60, 35], ['Under Armour', 'Tenis de trabajo', 'Tenis', 90, 57],
      ['New Balance', 'Tenis clásicos', 'Tenis', 90, 54], ['New Balance', 'Short para correr', 'Short', 30, 16],
      ['Charly', 'Jersey de futbol', 'Jersey', 55, 31], ['Charly', 'Balón número 5', 'Balón', 25, 13], ['Charly', 'Pantalón ajustado', 'Pantalón', 45, 24]];
    P.forEach(([brand, name, cat, price, cost], n) => {
      const stock = {}; sizesFor(cat).forEach(z => stock[z] = sizesFor(cat).length === 1 ? 5 + Math.floor(rnd() * 12) : 1 + Math.floor(rnd() * 6));
      if (n === 1 || n === 10 || n === 17) Object.keys(stock).forEach((z, k) => stock[z] = k === 1 ? 1 : 0);
      if (n === 11) stock['Única'] = 2;
      s.products.push({ id: id(), brand, name, cat, price, cost, min: 4, stock });
    });

    // nombre, compañía, comportamiento: b = siempre paga, r = regular, p = parcial, a = atrasado, l = liquidado
    const C = [['José Luis Ramírez', 0, 'b'], ['María Elena Cruz', 0, 'r'], ['Juan Carlos Mendoza', 0, 'a'], ['Rosa Hernández', 0, 'b'], ['Pedro Santiago', 0, 'b'],
      ['Miguel Ángel Torres', 1, 'b'], ['Guadalupe Flores', 1, 'p'], ['Ana Lucía Ortiz', 1, 'b'], ['Francisco Vázquez', 1, 'a'], ['Leticia Morales', 1, 'b'], ['Arturo Jiménez', 1, 'r'],
      ['Silvia Reyes', 2, 'b'], ['Ramiro Castillo', 2, 'r'], ['Blanca Estela Ruiz', 2, 'b'], ['Eduardo Navarro', 2, 'a'], ['Yolanda Aguilar', 2, 'l'],
      ['Martín Domínguez', 3, 'b'], ['Carmen Salazar', 3, 'b'], ['Óscar Peña', 3, 'p'], ['Teresa Guzmán', 3, 'b'],
      ['Rubén Cortés', 4, 'b'], ['Alma Delia Ríos', 4, 'r'], ['Fernando Luna', 4, 'b'], ['Verónica Campos', 4, 'a'], ['Ignacio Soto', 4, 'b'], ['Patricia Meza', 4, 'b'],
      ['Héctor Barrera', 5, 'r'], ['Norma Cervantes', 5, 'b'], ['Gerardo Ibarra', 5, 'b'], ['Lidia Espinoza', 5, 'l']];
    const NOTE = { 2: 'Cambió de turno, buscarlo después de las 4.', 6: 'Prefiere pagar por Zelle.', 14: 'Quedó de ponerse al corriente este viernes.', 23: 'Llamar antes de ir.' };
    const line = p => { const z = Object.keys(p.stock); return { pid: p.id, name: p.name, brand: p.brand, size: pick(z), qty: 1, price: p.price, cost: p.cost }; };
    const sale = (cid, date, items, weeks, downRate) => {
      const total = sum(items, i => i.price * i.qty), down = weeks ? Math.round(total * downRate / 5) * 5 : total;
      const v = { id: id(), clientId: cid, date, items, total, down, weeks, quota: weeks ? Math.ceil((total - down) / weeks / 5) * 5 : 0 };
      s.sales.push(v); if (down) s.payments.push({ id: id(), clientId: cid, saleId: v.id, date, amount: down, method: pick(PAYS), kind: weeks ? 'enganche' : 'contado' }); return v;
    };
    const firsts = [];
    C.forEach(([name, co, beh], n) => {
      const day = s.companies[co].day, c = { id: id(), name, phone: `(209) 555-01${pad(12 + n * 2)}`, companyId: s.companies[co].id, notes: NOTE[n] || '', since: '' };
      s.clients.push(c);
      const first = firsts[n] = beh === 'l' ? 13 : beh === 'a' ? 7 + n % 3 : 2 + (n * 5) % 11;
      const items = Array.from({ length: beh === 'l' ? 2 : 3 + n % 3 }, () => line(pick(s.products)));
      c.since = addDays(W0, -7 * first + day);
      sale(c.id, c.since, items, beh === 'l' ? 8 : first > 8 ? 14 : pick([8, 10, 10, 12]), pick([0, .1, .15, .2]));
      for (let k = first - 1; k >= 0; k--) {
        const w = addDays(W0, -7 * k);
        if (k === 2 + n % 4 && n % 4 === 3 && beh !== 'a') sale(c.id, addDays(w, day), [line(pick(s.products)), line(pick(s.products))], 8, .1);
        const q = calcWeek(s, c.id, w); if (!q.quota) continue;
        let amt = q.quota, d = addDays(w, day), x = rnd();
        if (k === 0) { if (day > D) { if (n % 9 !== 8) continue; d = T; } else if (day === D && [1, 3, 4, 5].includes(C.filter((e, m) => e[1] === co && m < n).length)) continue; }
        if (beh === 'r') { if (x < .2) continue; if (x > .45) amt += q.arrears; }
        if (beh === 'p' && x < .5) amt = Math.max(5, Math.round(q.quota * .5 / 5) * 5);
        if (beh === 'a' && (k <= 2 || x < .25)) continue;
        s.payments.push({ id: id(), clientId: c.id, date: d, amount: amt, method: day > D && k === 0 ? 'Zelle' : pick(PAYS), kind: 'abono' });
      }
    });
    // Un año de historia: créditos anteriores que ya se terminaron de pagar
    s.clients.forEach((c, n) => {
      const day = s.companies[C[n][1]].day;
      for (let k = firsts[n] + 10 + Math.floor(rnd() * 4); k <= 51; k += 10 + Math.floor(rnd() * 8)) {
        c.since = addDays(W0, -7 * k + day);
        const v = sale(c.id, c.since, Array.from({ length: 2 + Math.floor(rnd() * 3) }, () => line(pick(s.products))), 8, pick([0, .1, .15, .2]));
        for (let j = 1, left = v.total - v.down, owes = 0; j <= 8 && left > 0; j++) {
          owes += v.quota; if (j < 8 && left > owes && rnd() < .1) continue;
          const amount = Math.min(left, owes); left -= amount; owes = 0;
          s.payments.push({ id: id(), clientId: c.id, date: addDays(c.since, 7 * j), amount, method: pick(PAYS), kind: 'abono' });
        }
      }
    });
    // Ventas de contado, mercancía que entró y conteos de cada semana
    const adj = [];
    for (let k = 51; k >= 0; k--) {
      const w = addDays(W0, -7 * k), days = k ? Array.from({ length: 2 + Math.floor(rnd() * 4) }, () => Math.floor(rnd() * 6)) : [...Array(D + 1).keys(), D];
      days.forEach(x => {
        const d = addDays(w, x), known = rnd() < .25 ? pick(s.clients.filter(c => c.since <= d)) : null;
        sale(known ? known.id : null, d, Array.from({ length: rnd() < .35 ? 2 : 1 }, () => line(pick(s.products))), 0, 1);
      });
      for (let j = 0; j < 4; j++) { const p = pick(s.products); s.entries.push({ id: id(), type: 'entrada', date: w, pid: p.id, size: pick(Object.keys(p.stock)), qty: 3 + Math.floor(rnd() * 5) }); }
      if (k && k <= 12) {
        const c = { id: id(), week: w, date: addDays(w, 6), lines: [], products: s.products.length }; s.counts.push(c);
        for (let j = 0; j < k % 3; j++) { const p = pick(s.products), e = { id: id(), type: 'ajuste', date: c.date, pid: p.id, size: pick(Object.keys(p.stock)), qty: rnd() < .75 ? -1 : 1 }; s.entries.push(e); adj.push([c, e]); }
      }
    }
    const cr = s.clients[16]; sale(cr.id, T, [line(s.products[17]), line(s.products[2])], 8, .1);
    // Ningún producto pudo haber tenido menos de cero piezas: se recortan las entradas que no caben
    s.products.forEach(p => {
      let level = sum(Object.values(p.stock), x => x);
      const ev = [...s.sales.flatMap(v => v.items.filter(x => x.pid === p.id).map(x => ({ date: v.date, back: x.qty }))), ...s.entries.filter(e => e.pid === p.id).map(e => ({ date: e.date, e }))].sort((a, b) => b.date.localeCompare(a.date) || (b.back || 0) - (a.back || 0));
      ev.forEach(x => { if (x.back) level += x.back; else { x.e.qty = Math.min(x.e.qty, level); level -= x.e.qty; } });
    });
    s.entries = s.entries.filter(e => e.qty);
    adj.forEach(([c, e]) => { if (e.qty) c.lines.push({ pid: e.pid, size: e.size, diff: e.qty }); });
    s.counts.forEach(c => { c.diff = sum(c.lines, l => l.diff); c.value = sum(c.lines, l => l.diff * s.products.find(p => p.id === l.pid).cost); });
    s.draft = { week: W0, done: [], vals: {} };
    s.products.slice(0, 7).forEach((p, n) => { s.draft.done.push(p.id); if (n === 4) { const z = Object.keys(p.stock).find(k => p.stock[k] > 0); if (z) s.draft.vals[p.id] = { [z]: p.stock[z] - 1 }; } });
    return s;
  }

  /* ---------- Cuentas ----------
     Cada venta a crédito genera una cuota por semana a partir de la semana siguiente.
     debido(W)  = lo que ya debía estar pagado al terminar la semana W
     cuota(W)   = lo que toca esa semana; atraso = lo vencido de semanas anteriores */
  function calcWeek(st, cid, w, vs = st.sales, ps = st.payments) {
    const next = addDays(w, 7);
    let due = 0, duePrev = 0, lastQ = 0, sold = 0, active = 0;
    for (const v of vs) {
      if (v.clientId !== cid || v.date >= next) continue;
      sold += v.total; if (!v.weeks) continue;
      const credit = v.total - v.down, k = weeksBetween(monday(v.date), w);
      due += Math.min(credit, v.quota * k); duePrev += Math.min(credit, v.quota * Math.max(0, k - 1));
      lastQ = v.quota; if (v.quota * k < credit) active += v.quota;
    }
    let before = 0, paid = 0, down = 0;                 // down: enganches, ventas de contado y saldos borrados
    for (const p of ps) {
      if (p.clientId !== cid || p.date >= next) continue;
      if (p.kind !== 'abono') { down += p.amount; continue; }
      if (p.date >= w) paid += p.amount; else before += p.amount;
    }
    const nominal = (due - duePrev) || Math.min(lastQ, Math.max(0, duePrev - before));
    const quota = cents(Math.max(0, Math.min(nominal, due - before)));
    const balance = cents(sold - down - before - paid), owed = Math.max(0, due - before - paid), pending = cents(Math.max(0, quota - paid));
    const arrears = cents(Math.max(0, owed - pending));
    return { quota, paid: cents(paid), pending, arrears, balance, lastQ, sold, nextQ: active || lastQ };
  }

  /* ---------- Estado ---------- */
  let S, touched = false; const undoStack = [], subs = [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* sin almacenamiento: sigue en memoria */ } };
  /* Los datos guardados con la versión anterior anotaban el contado como enganche */
  const migrate = x => {
    if (x.v !== 1) return x; x.v = 2;
    const cash = new Set(x.sales.filter(v => !v.weeks).map(v => v.id));
    x.payments.forEach(p => { if (p.kind === 'enganche' && cash.has(p.saleId)) p.kind = 'contado'; });
    const lost = cents(sum(x.sales.filter(v => v.weeks && !v.clientId), v => v.total - v.down) - sum(x.payments.filter(p => p.kind === 'abono' && !p.clientId), p => p.amount));
    if (lost > 0) x.payments.push({ id: x.seq++, clientId: null, date: today(), amount: lost, method: '', kind: 'baja' });
    return x;
  };
  /* Revisa que un archivo o lo guardado tenga la forma esperada antes de usarlo */
  const valid = x => {
    const n = v => typeof v === 'number' && Number.isFinite(v), id = v => Number.isInteger(v), d = v => /^\d{4}-\d\d-\d\d$/.test(v), t = v => typeof v === 'string', cid = v => v === null || id(v), all = (k, f) => Array.isArray(x[k]) && x[k].every(f), stock = o => o && Object.values(o).every(n);
    try {
      return (x.v === 1 || x.v === 2) && id(x.seq) && t(x.settings.message) && t(x.settings.store) && n(x.settings.weeks)
        && all('companies', c => id(c.id) && t(c.name) && t(c.place) && id(c.day) && c.day >= 0 && c.day < 7) && all('clients', c => id(c.id) && t(c.name) && t(c.phone) && id(c.companyId) && d(c.since))
        && all('products', p => id(p.id) && t(p.name) && t(p.brand) && t(p.cat) && n(p.price) && n(p.cost) && n(p.min) && stock(p.stock)) && all('payments', p => id(p.id) && cid(p.clientId) && d(p.date) && n(p.amount) && t(p.method) && t(p.kind))
        && all('sales', v => id(v.id) && cid(v.clientId) && d(v.date) && n(v.total) && n(v.down) && n(v.weeks) && n(v.quota) && v.items.every(i => id(i.pid) && t(i.name) && t(i.brand) && t(i.size) && n(i.qty) && n(i.price)))
        && all('entries', e => id(e.id) && d(e.date) && id(e.pid) && n(e.qty)) && all('counts', c => id(c.id) && d(c.week) && d(c.date) && n(c.diff) && n(c.value) && n(c.products) && c.lines.every(l => id(l.pid) && t(l.size) && n(l.diff)));
    } catch { return false; }
  };
  const read = t => { try { const x = JSON.parse(t); return valid(x) ? migrate(x) : null; } catch { return null; } };
  const load = () => { try { return read(localStorage.getItem(KEY)); } catch { return null; } };
  S = load(); touched = !!S; if (!S) S = seed();
  const emit = () => { cache.clear(); subs.forEach(f => f()); };
  const cache = new Map();
  const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  const mutate = fn => { undoStack.push(JSON.stringify(S)); if (undoStack.length > 25) undoStack.shift(); const r = fn(S); touched = true; save(); emit(); return r; };
  addEventListener('storage', e => { const x = e.key === KEY && e.newValue && read(e.newValue); if (x) { S = x; emit(); } });
  const by = (list, id) => S[list].find(x => x.id === Number(id));

  /* ---------- Consultas ---------- */
  const STATUS = {
    paid: { t: 'Pagó', c: 'ok', i: 'check' }, partial: { t: 'Parcial', c: 'warn', i: 'clock' }, pending: { t: 'Pendiente', c: 'idle', i: 'clock' },
    missed: { t: 'No pagó', c: 'late', i: 'x' }, ahead: { t: 'Al corriente', c: 'ok', i: 'check' }, none: { t: 'Sin deuda', c: 'idle', i: 'check' },
  };
  const KIND = { abono: 'Abono', contado: 'De contado', enganche: 'Enganche' };
  const group = list => { const m = new Map(); list.forEach(x => { const l = m.get(x.clientId); l ? l.push(x) : m.set(x.clientId, [x]); }); return m; };
  const mine = (k, cid) => memo('by' + k, () => group(S[k])).get(cid) || [];
  const week = (cid, w = thisWeek()) => memo(`w${cid}|${w}|${today()}`, () => {
    const c = by('clients', cid), q = calcWeek(S, cid, w, mine('sales', cid), mine('payments', cid)), co = c && by('companies', c.companyId), day = co ? co.day : 6;
    const closed = addDays(w, day) < today();
    if (c?.off && c.off < addDays(w, 7)) { q.quota = Math.min(q.quota, q.paid); q.pending = q.arrears = q.balance = 0; }   // borrado: ya no debe, lo que pagó sí cuenta
    q.status = q.quota === 0 ? (q.paid > 0 ? 'paid' : q.balance > 0 ? 'ahead' : 'none') : q.paid >= q.quota ? 'paid' : q.paid > 0 ? 'partial' : closed ? 'missed' : 'pending';
    q.late = q.arrears > 0 ? Math.max(1, Math.ceil(q.arrears / (Math.max(q.lastQ, q.quota) || q.arrears))) : 0;
    return q;
  });
  const client = id => { const c = by('clients', id); if (!c) return null; const w = week(c.id); return { ...c, company: by('companies', c.companyId), ...w, sales: [...mine('sales', c.id)].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id), payments: mine('payments', c.id).filter(p => p.kind !== 'baja').sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id) }; };
  const clients = () => memo('clients' + today(), () => S.clients.filter(c => !c.off).map(c => client(c.id)).sort((a, b) => a.name.localeCompare(b.name, 'es')));
  /* Cuotas de la semana: solo abonos. El dinero total que entró, con contado y enganches, sale de report() */
  const weekTotals = (w = thisWeek(), filter = () => true) => {
    let goal = 0, collected = 0, pending = 0, paidN = 0, dueN = 0;
    S.clients.filter(filter).forEach(c => { const q = week(c.id, w); goal += q.quota; collected += q.paid; pending += q.pending; if (q.quota) { dueN++; if (q.paid >= q.quota) paidN++; } });
    return { goal, collected, pending, paidN, dueN, pct: goal ? Math.min(100, Math.round((goal - pending) / goal * 100)) : 100 };
  };
  const company = (id, w = thisWeek()) => { const co = by('companies', id); if (!co) return null; const list = clients().filter(c => c.companyId === co.id); return { ...co, list, gone: S.clients.filter(c => c.off && c.companyId === co.id), owed: sum(list, c => c.balance), arrears: sum(list, c => c.arrears), lateN: list.filter(c => c.late).length, ...weekTotals(w, c => c.companyId === co.id) }; };
  const companies = w => S.companies.map(c => company(c.id, w)).sort((a, b) => a.day - b.day || a.name.localeCompare(b.name));
  const totals = () => { const l = clients(); return { owed: sum(l, c => c.balance), arrears: sum(l, c => c.arrears), lateN: l.filter(c => c.late).length, debtors: l.filter(c => c.balance > 0).length }; };
  const lastWeeks = (n, end = thisWeek()) => Array.from({ length: n }, (_, k) => addDays(end, -7 * (n - 1 - k)));
  const inWeek = (d, w) => d >= w && d < addDays(w, 7);

  /* ---------- Dinero y periodos ----------
     Todas las pantallas sacan de aquí sus totales. Para cualquier periodo:
       entró   = abonos + contado + enganches
       vendido = de contado + en abonos
       deben al final = deben al empezar + vendido − entró − saldos borrados */
  const owedAt = d => cents(sum(S.sales, v => v.date <= d ? v.total : 0) - sum(S.payments, p => p.date <= d ? p.amount : 0));
  const tally = (list, key, val) => { const m = new Map(); list.forEach(x => { const k = key(x); m.set(k, (m.get(k) || 0) + val(x)); }); return [...m].map(([t, v]) => ({ t, v: cents(v) })).sort((a, b) => b.v - a.v); };
  const report = (from, to) => memo(`r${from}|${to}`, () => {
    const inR = x => x.date >= from && x.date <= to, all = S.payments.filter(inR), pays = all.filter(p => p.kind !== 'baja'), vs = S.sales.filter(inR), items = vs.flatMap(v => v.items);
    const add = (l, k) => cents(sum(l, p => !k || p.kind === k ? p.amount : 0)), names = [...new Set([...METHODS, ...pays.map(p => p.method)])];
    const r = { from, to, abonos: add(pays, 'abono'), contado: add(pays, 'contado'), enganches: add(pays, 'enganche'), total: add(pays), n: pays.length, off: add(all, 'baja') };
    r.methods = names.map(m => { const l = pays.filter(p => p.method === m); return { m, n: l.length, abonos: add(l, 'abono'), contado: add(l, 'contado'), enganches: add(l, 'enganche'), total: add(l) }; });
    r.sold = cents(sum(vs, v => v.total)); r.soldCash = cents(sum(vs, v => v.weeks ? 0 : v.total)); r.soldCredit = cents(r.sold - r.soldCash);
    r.salesN = vs.length; r.cashN = vs.filter(v => !v.weeks).length; r.units = sum(items, i => i.qty);
    r.profit = cents(r.sold - sum(items, i => i.qty * (i.cost ?? by('products', i.pid)?.cost ?? 0)));
    r.open = owedAt(addDays(from, -1)); r.close = owedAt(to);
    r.brands = tally(items, i => i.brand, i => i.qty * i.price); r.items = tally(items, i => `${i.name} ${i.brand}`, i => i.qty);
    r.places = tally(pays, p => by('companies', by('clients', p.clientId)?.companyId)?.name || 'Venta al público', p => p.amount);
    return r;
  });
  const moves = (from, to) => S.payments.filter(p => p.kind !== 'baja' && p.date >= from && p.date <= to).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).map(p => ({ ...p, client: by('clients', p.clientId) }));
  const firstDay = () => memo('first' + today(), () => S.sales.reduce((m, v) => v.date < m ? v.date : m, S.payments.reduce((m, p) => p.date < m ? p.date : m, today())));

  const UNITS = [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes'], ['tri', '3 meses'], ['anio', 'Año'], ['todo', 'Todo'], ['fechas', 'Elegir fechas']];
  const span = (k, n) => {
    const t = today(), m = monthOf(t), end = x => addDays(addMonths(m, x), -1);
    if (k === 'dia') return [addDays(t, -n), addDays(t, -n)];
    if (k === 'semana') { const w = addDays(thisWeek(), -7 * n); return [w, addDays(w, 6)]; }
    if (k === 'mes') return [addMonths(m, -n), end(1 - n)];
    if (k === 'tri') return [addMonths(m, -2 - 3 * n), end(1 - 3 * n)];
    return [`${year(t) - n}-01-01`, `${year(t) - n}-12-31`];
  };
  /* Convierte lo elegido en pantalla ({ k: unidad, n: cuántos hacia atrás } o { k: 'fechas', a, b }) en fechas, nombre y periodo para comparar */
  const period = ({ k, n = 0, a, b }) => {
    const t = today(), p = { k, n, next: false, back: false };
    if (k === 'todo') { p.from = firstDay(); p.to = t; p.name = 'Todo'; p.sub = `desde el ${rangeLabel(p.from, p.from)}`; return p; }
    if (k === 'fechas') { p.from = a; p.to = b || a; const d = daysBetween(p.from, p.to) + 1; p.name = rangeLabel(p.from, p.to); p.sub = plural(d, 'día', 'días'); p.prev = [addDays(a, -d), addDays(a, -1)]; p.vs = d === 1 ? 'el día anterior' : `los ${d} días anteriores`; }
    else {
      [p.from, p.to] = span(k, n); const [pa, pb] = span(k, n + 1), so = addDays(pa, daysBetween(p.from, t)), live = p.to > t; p.prev = [pa, live && so < pb ? so : pb]; p.next = n > 0; p.back = p.from > firstDay();
      const u = { dia: ['Hoy', 'Ayer', `Hace ${n} días`, longDate(p.from), 'ayer', 'el día anterior'], semana: ['Esta semana', 'Semana pasada', `Hace ${n} semanas`, weekLabel(p.from), 'los mismos días de la semana pasada', 'la semana anterior'], mes: ['Este mes', 'Mes pasado', `Hace ${n} meses`, monthYear(p.from), 'los mismos días del mes pasado', 'el mes anterior'],
        tri: ['Últimos 3 meses', '3 meses anteriores', `Hace ${3 * n} meses`, `${MESL[parse(p.from).getMonth()]} a ${monthYear(p.to)}`, 'los mismos días de los 3 meses anteriores', 'los 3 meses anteriores'], anio: ['Este año', 'Año pasado', `Hace ${n} años`, String(year(p.from)), 'los mismos días del año pasado', 'el año anterior'] }[k];
      p.name = u[Math.min(n, 2)]; p.sub = u[3]; p.vs = k === 'dia' ? u[n ? 5 : 4] : u[live ? 4 : 5];
    }
    if (p.prev[0] < firstDay()) p.prev = null;       // sin datos de antes no hay con qué comparar
    return p;
  };
  /* Parte un periodo en días, semanas o meses, según lo largo que sea */
  const buckets = (from, to) => {
    const n = daysBetween(from, to) + 1, unit = n <= 31 ? 'día' : n <= 125 ? 'semana' : 'mes', out = []; if (n < 2) return out;
    for (let a = from; a <= to;) {
      const e = unit === 'día' ? a : unit === 'semana' ? addDays(monday(a), 6) : addDays(addMonths(a, 1), -1), b = e < to ? e : to;
      out.push({ unit, from: a, to: b, future: a > today(), now: a <= today() && today() <= b, label: unit === 'día' ? (n <= 7 ? `${DIA[dow(a)]} ${parse(a).getDate()}` : String(parse(a).getDate())) : unit === 'semana' ? dayMonth(a) : MES[parse(a).getMonth()], long: unit === 'día' ? cap(longDate(a)) : unit === 'semana' ? rangeLabel(a, b) : cap(monthYear(a)) });
      a = addDays(b, 1);
    }
    return out;
  };
  const product = (id, w = thisWeek()) => {
    const p = by('products', id); if (!p) return null; const end = addDays(w, 7);
    let sold = 0, entered = 0, adj = 0, after = 0;
    S.sales.forEach(v => v.items.forEach(i => { if (i.pid !== p.id) return; if (inWeek(v.date, w)) sold += i.qty; else if (v.date >= end) after -= i.qty; }));
    S.entries.forEach(e => { if (e.pid !== p.id) return; if (inWeek(e.date, w)) e.type === 'entrada' ? entered += e.qty : adj += e.qty; else if (e.date >= end) after += e.qty; });
    const total = sum(Object.values(p.stock), x => x), close = total - after;
    return { ...p, total, sold, entered, adj, close, open: close - entered + sold - adj, low: total <= p.min, out: total === 0 };
  };
  const products = w => S.products.map(p => product(p.id, w)).sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name));
  const brands = w => { const m = new Map(); products(w).forEach(p => { const b = m.get(p.brand) || { brand: p.brand, n: 0, units: 0, value: 0, open: 0, entered: 0, sold: 0, adj: 0, close: 0 }; b.n++; b.units += p.total; b.value += p.total * p.price; ['open', 'entered', 'sold', 'adj', 'close'].forEach(k => b[k] += p[k]); m.set(p.brand, b); }); return [...m.values()]; };
  const withClient = v => ({ ...v, client: v.clientId ? by('clients', v.clientId) : null });
  const sales = (from = '', to = '9') => S.sales.filter(v => v.date >= from && v.date <= to).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).map(withClient);
  /* Una venta en abonos solo se puede cancelar mientras el cliente no haya abonado a ella */
  const sale = id => { const v = by('sales', id); return v ? { ...withClient(v), paid: S.payments.find(p => p.saleId === v.id), free: !v.weeks || week(v.clientId).balance >= v.total - v.down } : null; };

  /* ---------- Conteo semanal ---------- */
  const draft = () => { const d = S.draft; return d && d.week === thisWeek() ? d : { week: thisWeek(), done: [], vals: {} }; };
  const countDone = () => S.counts.find(c => c.week === thisWeek());
  const counted = (pid, z) => draft().vals[pid]?.[z] ?? by('products', pid).stock[z];
  const countLines = () => { const d = draft(), out = []; d.done.forEach(pid => { const p = by('products', pid); if (p) Object.keys(p.stock).forEach(z => { const diff = counted(pid, z) - p.stock[z]; if (diff) out.push({ pid, size: z, diff }); }); }); return out; };
  const editDraft = fn => { const d = draft(); S.draft = { week: d.week, done: [...d.done], vals: JSON.parse(JSON.stringify(d.vals)) }; fn(S.draft); touched = true; save(); emit(); };

  /* ---------- Acciones ---------- */
  const act = {
    pay: ({ clientId, amount, method = 'Efectivo', date = today() }) => mutate(s => { const p = { id: s.seq++, clientId: Number(clientId), date, amount: cents(Number(amount)), method, kind: 'abono' }; s.payments.push(p); return p; }),
    removePayment: id => mutate(s => { s.payments = s.payments.filter(p => p.id !== Number(id)); }),
    addSale: ({ clientId, items, down, weeks, method = 'Efectivo', date = today() }) => mutate(s => {
      const total = sum(items, i => i.price * i.qty); down = weeks ? Math.min(cents(Number(down) || 0), total) : total; if (down >= total) weeks = 0;
      const v = { id: s.seq++, clientId: clientId ? Number(clientId) : null, date, items: items.map(i => ({ ...i, cost: by('products', i.pid)?.cost ?? 0 })), total, down, weeks, quota: weeks ? quotaFor(total - down, weeks) : 0 };
      s.sales.push(v); if (down) s.payments.push({ id: s.seq++, clientId: v.clientId, saleId: v.id, date: v.date, amount: down, method, kind: weeks ? 'enganche' : 'contado' });
      items.forEach(i => { const p = s.products.find(x => x.id === i.pid); if (p) p.stock[i.size] = Math.max(0, p.stock[i.size] - i.qty); }); return v;
    }),
    cancelSale: id => mutate(s => { const v = by('sales', id); s.sales = s.sales.filter(x => x !== v); s.payments = s.payments.filter(p => p.saleId !== v.id); v.items.forEach(i => { const p = by('products', i.pid); if (p) p.stock[i.size] = (p.stock[i.size] || 0) + i.qty; }); }),
    saveClient: c => mutate(s => { if (c.id) { Object.assign(by('clients', c.id), c); return by('clients', c.id); } const n = { ...c, id: s.seq++, since: today() }; s.clients.push(n); return n; }),
    /* Borrar quita al cliente de las listas y su saldo de lo que te deben, pero no el dinero que ya entró */
    removeClient: id => mutate(s => { const c = by('clients', id), owes = week(c.id).balance; c.off = today(); if (owes > 0) s.payments.push({ id: s.seq++, clientId: c.id, date: today(), amount: owes, method: '', kind: 'baja' }); }),
    restoreClient: id => mutate(s => { const c = by('clients', id); delete c.off; s.payments = s.payments.filter(p => !(p.clientId === c.id && p.kind === 'baja')); }),
    saveCompany: c => mutate(s => { if (c.id) { Object.assign(by('companies', c.id), c); return by('companies', c.id); } const n = { ...c, id: s.seq++ }; s.companies.push(n); return n; }),
    saveProduct: p => mutate(s => { if (p.id) { Object.assign(by('products', p.id), p); return by('products', p.id); } const n = { min: 4, ...p, id: s.seq++ }; s.products.push(n); Object.entries(n.stock).forEach(([size, qty]) => qty && s.entries.push({ id: s.seq++, type: 'entrada', date: today(), pid: n.id, size, qty })); return n; }),
    addStock: (pid, qtys) => mutate(s => { const p = by('products', pid); Object.entries(qtys).forEach(([size, qty]) => { qty = Math.round(Number(qty)) || 0; if (qty > 0) { p.stock[size] = (p.stock[size] || 0) + qty; s.entries.push({ id: s.seq++, type: 'entrada', date: today(), pid: p.id, size, qty }); } }); }),
    setCount: (pid, z, v) => editDraft(d => { pid = Number(pid); (d.vals[pid] ||= {})[z] = Math.max(0, Math.round(Number(v)) || 0); if (!d.done.includes(pid)) d.done.push(pid); }),
    toggleCount: pid => editDraft(d => { pid = Number(pid); if (d.done.includes(pid)) { d.done = d.done.filter(x => x !== pid); delete d.vals[pid]; } else d.done.push(pid); }),
    closeCount: () => mutate(s => {
      const lines = countLines(), date = today();
      const rec = { id: s.seq++, week: thisWeek(), date, lines, diff: sum(lines, l => l.diff), value: sum(lines, l => l.diff * by('products', l.pid).cost), products: draft().done.length };
      lines.forEach(l => { by('products', l.pid).stock[l.size] += l.diff; s.entries.push({ id: s.seq++, type: 'ajuste', date, pid: l.pid, size: l.size, qty: l.diff }); });
      s.counts = s.counts.filter(c => c.week !== rec.week); s.counts.push(rec); s.draft = null; return rec;
    }),
    saveSettings: x => mutate(s => { Object.assign(s.settings, x); }),
    restore: text => { const x = read(text); if (!x) return false; mutate(() => { S = x; S.draft = null; }); return true; },
    undo: () => { const p = undoStack.pop(); if (p) { S = JSON.parse(p); save(); emit(); } },
    reset: () => { try { localStorage.removeItem(KEY); } catch { /* nada */ } undoStack.length = 0; S = seed(); touched = false; emit(); },
  };
  const quotaFor = (credit, weeks) => weeks ? Math.ceil(credit / weeks) : 0;

  /* ---------- Mensajes y exportación ---------- */
  const fill = (t, c) => t.replaceAll('{nombre}', c.name.split(' ')[0]).replaceAll('{cuota}', money(c.pending || c.quota || c.nextQ)).replaceAll('{saldo}', money(c.balance));
  const reminder = c => fill(S.settings.message, c) + (c.arrears ? ` Tiene ${plural(c.late, 'semana atrasada', 'semanas atrasadas')} (${money(c.arrears)}).` : '');
  const receipt = (c, amount) => `${S.settings.store}: recibimos su abono de ${money(amount)}. Le queda un saldo de ${money(c.balance)}. ¡Gracias, ${c.name.split(' ')[0]}!`;
  const saleNote = v => `${S.settings.store}, nota de venta del ${rangeLabel(v.date, v.date)}. ${v.items.map(x => `${x.qty} × ${x.name} ${x.brand}${x.size === 'Única' ? '' : ` talla ${x.size}`}, ${money(x.price * x.qty)}`).join('; ')}. Total: ${money(v.total)}. ${v.weeks ? `${v.down ? `Enganche: ${money(v.down)}. ` : ''}Quedan ${plural(v.weeks, 'pago', 'pagos')} de ${money(v.quota)} por semana.` : 'Pagado de contado.'} ¡Gracias por su compra!`;
  const wa = (phone, text) => `https://wa.me/${phone ? '1' + String(phone).replace(/\D/g, '') : ''}?text=${encodeURIComponent(text)}`;
  const tables = {
    clientes: () => [['Nombre', 'Teléfono', 'Compañía', 'Saldo', 'Cuota semanal', 'Atraso', 'Semanas atrasadas'], ...clients().map(c => [c.name, c.phone, c.company?.name || '', c.balance, c.quota || c.nextQ, c.arrears, c.late])],
    cobros: (w = thisWeek()) => [['Semana', 'Cliente', 'Compañía', 'Cuota', 'Pagó', 'Falta', 'Estado'], ...S.clients.map(c => [c, week(c.id, w)]).filter(([c, q]) => !c.off || q.paid).map(([c, q]) => [w, c.name, by('companies', c.companyId)?.name || '', q.quota, q.paid, q.pending, STATUS[q.status].t])],
    inventario: () => [['Marca', 'Producto', 'Tipo', 'Talla', 'Existencia', 'Costo', 'Precio'], ...products().flatMap(p => Object.entries(p.stock).map(([z, n]) => [p.brand, p.name, p.cat, z, n, p.cost, p.price]))],
    dinero: (from, to) => [['Fecha', 'Cliente', 'Compañía', 'Concepto', 'Forma de pago', 'Cantidad'], ...moves(from, to).map(p => [p.date, p.client?.name || 'Venta al público', by('companies', p.client?.companyId)?.name || '', KIND[p.kind], p.method, p.amount]), ['Total', '', '', '', '', report(from, to).total]],
    ventas: (from, to) => [['Fecha', 'Cliente', 'Productos', 'Forma de venta', 'Total', 'Enganche', 'Semanas', 'Cuota'], ...sales(from, to).map(v => [v.date, v.client?.name || 'Venta al público', v.items.map(x => `${x.qty} ${x.name} ${x.brand} ${x.size}`).join('; '), v.weeks ? 'En abonos' : 'De contado', v.total, v.weeks ? v.down : '', v.weeks || '', v.quota || '']), ['Total', '', '', '', report(from, to).sold, '', '', '']],
    resumen: (from, to) => { const line = (t, r) => [t, r.abonos, r.contado, r.enganches, r.total, r.soldCash, r.soldCredit, r.sold, r.profit, r.units, r.close]; return [['Periodo', 'Abonos', 'Contado', 'Enganches', 'Entró', 'Vendido de contado', 'Vendido en abonos', 'Vendido', 'Ganancia', 'Piezas', 'Te deben al final'], ...buckets(from, to).filter(b => !b.future).map(b => line(b.long, report(b.from, b.to))), line('Total', report(from, to))]; },
  };
  let saver = null; const inHost = !!window.claude;
  if (inHost) window.claude.use?.('downloads').then(d => { saver = d; }).catch(() => {});
  const saveFile = async (file, data, type) => {
    if (saver) { await saver.save({ filename: file, data }); return 'Archivo guardado: ' + file; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3); return 'Archivo descargado: ' + file;
  };
  /* Guarda una tabla para Excel; donde el navegador no deja descargar, la copia para pegarla */
  async function exportTable(name, ...args) {
    const rows = tables[name](...args).map(r => r.map(v => typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v)), q = v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v;
    try {
      if (inHost && !saver) { await navigator.clipboard.writeText(rows.map(r => r.join('\t')).join('\n')); return 'Tabla copiada. Pégala en Excel.'; }
      return await saveFile(`${name}-${args.length ? args.join('-a-') : today()}.csv`, '\ufeff' + rows.map(r => r.map(q).join(',')).join('\n'), 'text/csv');
    } catch { return 'No se pudo exportar en este navegador.'; }
  }
  const backup = async () => { try { if (inHost && !saver) throw 0; return await saveFile(`respaldo-el-chapulin-${today()}.json`, JSON.stringify(S), 'application/json'); } catch { return 'No se pudo guardar el respaldo en este navegador.'; } };
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };

  return { get S() { return S; }, get canUndo() { return undoStack.length > 0; }, on: f => subs.push(f), by, act, week, client, clients, weekTotals, company, companies, totals, lastWeeks, report, moves, period, buckets, firstDay, UNITS, KIND, product, products, brands, sales, sale, draft, countDone, counted, countLines, quotaFor, reminder, receipt, saleNote, wa, exportTable, backup, copy, STATUS, METHODS, CATS, sizesFor,
    parseDay: d => parse(d).getDate(), num, cap, daysBetween, monthOf, addMonths, monthYear, dayMonth, rangeLabel, today, addDays, monday, thisWeek, dow, shortDate, longDate, relDate, weekLabel, weekName, weeksBetween, inWeek, DIA, DIAL, esc, money, norm, initials, plural, sum, seed, calcWeek };
})();
