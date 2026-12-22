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
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const DIAL = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const shortDate = s => { const d = parse(s); return `${d.getDate()} ${MES[d.getMonth()]}`; };
  const longDate = s => { const d = parse(s); return `${DIAL[dow(s)].toLowerCase()} ${d.getDate()} de ${MESL[d.getMonth()]}`; };
  const relDate = s => { const t = today(); return s === t ? 'Hoy' : s === addDays(t, -1) ? 'Ayer' : shortDate(s); };
  const weekLabel = w => {
    const a = parse(w), b = parse(addDays(w, 6));
    return a.getMonth() === b.getMonth() ? `${a.getDate()} al ${b.getDate()} de ${MESL[a.getMonth()]}` : `${a.getDate()} ${MES[a.getMonth()]} al ${b.getDate()} ${MES[b.getMonth()]}`;
  };
  const weekName = w => { const n = weeksBetween(w, thisWeek()); return n === 0 ? 'Esta semana' : n === 1 ? 'Semana pasada' : `Hace ${n} semanas`; };

  /* ---------- Texto ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => { const v = Math.round((Number(n) || 0) * 100) / 100, a = Math.abs(v); return (v < 0 ? '−$' : '$') + a.toLocaleString('en-US', { minimumFractionDigits: a % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
  const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const initials = n => { const p = String(n).trim().split(/\s+/); return ((p[0]?.[0] || '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); };
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const cents = n => Math.round(n * 100) / 100;
  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);

  /* ---------- Datos de muestra ---------- */
  const METHODS = ['Efectivo', 'Zelle', 'Cash App'];
  const CATS = ['Playera', 'Jersey', 'Tenis', 'Gorra', 'Sudadera', 'Pantalón', 'Short', 'Chamarra', 'Calcetas', 'Balón', 'Mochila'];
  const SIZES = { Tenis: ['7', '8', '9', '10', '11'], Gorra: ['Única'], Calcetas: ['M', 'L'], 'Balón': ['Única'], Mochila: ['Única'] };
  const sizesFor = cat => SIZES[cat] || ['S', 'M', 'L', 'XL'];

  function seed() {
    let r = 20; const rnd = () => { r |= 0; r = r + 0x6D2B79F5 | 0; let t = Math.imul(r ^ r >>> 15, 1 | r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const pick = a => a[Math.floor(rnd() * a.length)];
    const T = today(), W0 = monday(T), D = dow(T);
    const s = { v: 1, seq: 1, settings: { store: 'Sports El Chapulín', weeks: 10, message: 'Hola {nombre}, le saluda Sports El Chapulín. Esta semana le toca su abono de {cuota}. Su saldo es de {saldo}. ¡Gracias!' }, companies: [], clients: [], products: [], sales: [], payments: [], entries: [], counts: [], draft: null };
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
    const line = p => { const z = Object.keys(p.stock); return { pid: p.id, name: p.name, brand: p.brand, size: pick(z), qty: 1, price: p.price }; };
    const sale = (cid, date, items, weeks, downRate) => {
      const total = sum(items, i => i.price * i.qty), down = weeks ? Math.round(total * downRate / 5) * 5 : total;
      const v = { id: id(), clientId: cid, date, items, total, down, weeks, quota: weeks ? Math.ceil((total - down) / weeks / 5) * 5 : 0 };
      s.sales.push(v); if (down) s.payments.push({ id: id(), clientId: cid, saleId: v.id, date, amount: down, method: pick(METHODS), kind: 'enganche' });
    };
    C.forEach(([name, co, beh], n) => {
      const day = s.companies[co].day, c = { id: id(), name, phone: `(209) 555-01${pad(12 + n * 2)}`, companyId: s.companies[co].id, notes: NOTE[n] || '', since: '' };
      s.clients.push(c);
      const first = beh === 'l' ? 13 : beh === 'a' ? 7 + n % 3 : 2 + (n * 5) % 11;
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
        s.payments.push({ id: id(), clientId: c.id, date: d, amount: amt, method: day > D && k === 0 ? 'Zelle' : pick(['Efectivo', 'Efectivo', 'Efectivo', 'Zelle', 'Cash App']), kind: 'abono' });
      }
    });
    // Ventas de contado, mercancía que entró y conteos de semanas anteriores
    for (let k = 9; k >= 0; k--) {
      const w = addDays(W0, -7 * k);
      for (let j = 0; j < 1 + k % 3; j++) { const d = addDays(w, k ? 1 + j * 2 : Math.min(D, j)); sale(null, d, [line(pick(s.products))], 0, 1); }
      for (let j = 0; j < 3; j++) { const p = pick(s.products); s.entries.push({ id: id(), type: 'entrada', date: k ? addDays(w, 0) : W0, pid: p.id, size: pick(Object.keys(p.stock)), qty: 3 + Math.floor(rnd() * 5) }); }
      if (k && k < 7) {
        const lines = [0, 1].slice(0, k % 3).map(() => { const p = pick(s.products), z = pick(Object.keys(p.stock)), diff = rnd() < .75 ? -1 : 1; s.entries.push({ id: id(), type: 'ajuste', date: addDays(w, 6), pid: p.id, size: z, qty: diff }); return { pid: p.id, size: z, diff }; });
        s.counts.push({ id: id(), week: w, date: addDays(w, 6), lines, diff: sum(lines, l => l.diff), value: sum(lines, l => l.diff * s.products.find(p => p.id === l.pid).cost), products: s.products.length });
      }
    }
    const cr = s.clients[16]; sale(cr.id, T, [line(s.products[17]), line(s.products[2])], 8, .1);
    // Ningún producto pudo haber tenido menos de cero piezas: se recortan las entradas que no caben
    s.products.forEach(p => {
      let level = sum(Object.values(p.stock), x => x);
      const ev = [...s.sales.flatMap(v => v.items.filter(x => x.pid === p.id).map(x => ({ date: v.date, back: x.qty }))), ...s.entries.filter(e => e.pid === p.id).map(e => ({ date: e.date, e }))].sort((a, b) => b.date.localeCompare(a.date) || (b.back || 0) - (a.back || 0));
      ev.forEach(x => { if (x.back) level += x.back; else { if (x.e.type === 'entrada') x.e.qty = Math.min(x.e.qty, level); level -= x.e.qty; } });
    });
    s.entries = s.entries.filter(e => e.qty);
    s.draft = { week: W0, done: [], vals: {} };
    s.products.slice(0, 7).forEach((p, n) => { s.draft.done.push(p.id); if (n === 4) { const z = Object.keys(p.stock).find(k => p.stock[k] > 0); if (z) s.draft.vals[p.id] = { [z]: p.stock[z] - 1 }; } });
    return s;
  }

  /* ---------- Cuentas ----------
     Cada venta a crédito genera una cuota por semana a partir de la semana siguiente.
     debido(W)  = lo que ya debía estar pagado al terminar la semana W
     cuota(W)   = lo que toca esa semana; atraso = lo vencido de semanas anteriores */
  function calcWeek(st, cid, w) {
    const next = addDays(w, 7);
    let due = 0, duePrev = 0, lastQ = 0, sold = 0, active = 0;
    for (const v of st.sales) {
      if (v.clientId !== cid || v.date >= next) continue;
      sold += v.total; if (!v.weeks) continue;
      const credit = v.total - v.down, k = weeksBetween(monday(v.date), w);
      due += Math.min(credit, v.quota * k); duePrev += Math.min(credit, v.quota * Math.max(0, k - 1));
      lastQ = v.quota; if (v.quota * k < credit) active += v.quota;
    }
    let before = 0, paid = 0, down = 0;
    for (const p of st.payments) {
      if (p.clientId !== cid || p.date >= next) continue;
      if (p.kind === 'enganche') { down += p.amount; continue; }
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
  const load = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); return x && x.v === 1 ? x : null; } catch { return null; } };
  S = load(); touched = !!S; if (!S) S = seed();
  const emit = () => { cache.clear(); subs.forEach(f => f()); };
  const cache = new Map();
  const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  const mutate = fn => { undoStack.push(JSON.stringify(S)); if (undoStack.length > 25) undoStack.shift(); const r = fn(S); touched = true; save(); emit(); return r; };
  addEventListener('storage', e => { if (e.key === KEY && e.newValue) { S = JSON.parse(e.newValue); emit(); } });
  const by = (list, id) => S[list].find(x => x.id === Number(id));

  /* ---------- Consultas ---------- */
  const STATUS = {
    paid: { t: 'Pagó', c: 'ok', i: 'check' }, partial: { t: 'Parcial', c: 'warn', i: 'clock' }, pending: { t: 'Pendiente', c: 'idle', i: 'clock' },
    missed: { t: 'No pagó', c: 'late', i: 'x' }, ahead: { t: 'Al corriente', c: 'ok', i: 'check' }, none: { t: 'Sin deuda', c: 'idle', i: 'check' },
  };
  const week = (cid, w = thisWeek()) => memo(`w${cid}|${w}|${today()}`, () => {
    const q = calcWeek(S, cid, w), c = by('clients', cid), co = c && by('companies', c.companyId), day = co ? co.day : 6;
    const closed = addDays(w, day) < today();
    q.status = q.quota === 0 ? (q.paid > 0 ? 'paid' : q.balance > 0 ? 'ahead' : 'none') : q.paid >= q.quota ? 'paid' : q.paid > 0 ? 'partial' : closed ? 'missed' : 'pending';
    q.late = q.arrears > 0 ? Math.max(1, Math.ceil(q.arrears / (Math.max(q.lastQ, q.quota) || q.arrears))) : 0;
    return q;
  });
  const client = id => { const c = by('clients', id); if (!c) return null; const w = week(c.id); return { ...c, company: by('companies', c.companyId), ...w, sales: S.sales.filter(v => v.clientId === c.id).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id), payments: S.payments.filter(p => p.clientId === c.id).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id) }; };
  const clients = () => memo('clients' + today(), () => S.clients.map(c => client(c.id)).sort((a, b) => a.name.localeCompare(b.name, 'es')));
  const weekTotals = (w = thisWeek(), filter = () => true) => {
    let goal = 0, collected = 0, pending = 0, paidN = 0, dueN = 0;
    S.clients.filter(filter).forEach(c => { const q = week(c.id, w); goal += q.quota; collected += q.paid; pending += q.pending; if (q.quota) { dueN++; if (q.paid >= q.quota) paidN++; } });
    return { goal, collected, pending, paidN, dueN, pct: goal ? Math.min(100, Math.round((goal - pending) / goal * 100)) : 100 };
  };
  const company = (id, w = thisWeek()) => { const co = by('companies', id); if (!co) return null; const list = clients().filter(c => c.companyId === co.id); return { ...co, list, owed: sum(list, c => c.balance), arrears: sum(list, c => c.arrears), lateN: list.filter(c => c.late).length, ...weekTotals(w, c => c.companyId === co.id) }; };
  const companies = w => S.companies.map(c => company(c.id, w)).sort((a, b) => a.day - b.day || a.name.localeCompare(b.name));
  const totals = () => { const l = clients(); return { owed: sum(l, c => c.balance), arrears: sum(l, c => c.arrears), lateN: l.filter(c => c.late).length, debtors: l.filter(c => c.balance > 0).length }; };
  const lastWeeks = (n, end = thisWeek()) => Array.from({ length: n }, (_, k) => addDays(end, -7 * (n - 1 - k)));
  const inWeek = (d, w) => d >= w && d < addDays(w, 7);
  const cashCut = w => {   // corte de la semana
    const p = S.payments.filter(x => inWeek(x.date, w)), v = S.sales.filter(x => inWeek(x.date, w));
    return { methods: METHODS.map(m => ({ m, total: sum(p.filter(x => x.method === m), x => x.amount), n: p.filter(x => x.method === m).length })), abonos: sum(p.filter(x => x.kind === 'abono'), x => x.amount), enganches: sum(p.filter(x => x.kind !== 'abono'), x => x.amount), total: sum(p, x => x.amount), sold: sum(v, x => x.total), salesN: v.length, units: sum(v, x => sum(x.items, i => i.qty)), cost: sum(v, x => sum(x.items, i => i.qty * (by('products', i.pid)?.cost || 0))) };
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
  const sales = () => [...S.sales].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).map(v => ({ ...v, client: v.clientId ? by('clients', v.clientId) : null }));
  const brandSales = weeks => { const from = weeks[0], m = new Map(); S.sales.forEach(v => { if (v.date < from) return; v.items.forEach(i => m.set(i.brand, (m.get(i.brand) || 0) + i.qty * i.price)); }); return [...m].map(([brand, total]) => ({ brand, total })).sort((a, b) => b.total - a.total); };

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
    addSale: ({ clientId, items, down, weeks, method = 'Efectivo' }) => mutate(s => {
      const total = sum(items, i => i.price * i.qty); down = weeks ? Math.min(cents(Number(down) || 0), total) : total; if (down >= total) weeks = 0;
      const v = { id: s.seq++, clientId: clientId ? Number(clientId) : null, date: today(), items: items.map(i => ({ ...i })), total, down, weeks, quota: weeks ? quotaFor(total - down, weeks) : 0 };
      s.sales.push(v); if (down) s.payments.push({ id: s.seq++, clientId: v.clientId, saleId: v.id, date: v.date, amount: down, method, kind: 'enganche' });
      items.forEach(i => { const p = s.products.find(x => x.id === i.pid); if (p) p.stock[i.size] = Math.max(0, p.stock[i.size] - i.qty); }); return v;
    }),
    saveClient: c => mutate(s => { if (c.id) { Object.assign(by('clients', c.id), c); return by('clients', c.id); } const n = { ...c, id: s.seq++, since: today() }; s.clients.push(n); return n; }),
    removeClient: id => mutate(s => { id = Number(id); s.clients = s.clients.filter(c => c.id !== id); s.payments.forEach(p => { if (p.clientId === id) p.clientId = null; }); s.sales.forEach(v => { if (v.clientId === id) v.clientId = null; }); }),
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
    undo: () => { const p = undoStack.pop(); if (p) { S = JSON.parse(p); save(); emit(); } },
    reset: () => { try { localStorage.removeItem(KEY); } catch { /* nada */ } undoStack.length = 0; S = seed(); touched = false; emit(); },
  };
  const quotaFor = (credit, weeks) => weeks ? Math.ceil(credit / weeks) : 0;

  /* ---------- Mensajes y exportación ---------- */
  const fill = (t, c) => t.replaceAll('{nombre}', c.name.split(' ')[0]).replaceAll('{cuota}', money(c.pending || c.quota || c.nextQ)).replaceAll('{saldo}', money(c.balance));
  const reminder = c => fill(S.settings.message, c) + (c.arrears ? ` Tiene ${plural(c.late, 'semana atrasada', 'semanas atrasadas')} (${money(c.arrears)}).` : '');
  const receipt = (c, amount) => `${S.settings.store}: recibimos su abono de ${money(amount)}. Le queda un saldo de ${money(c.balance)}. ¡Gracias, ${c.name.split(' ')[0]}!`;
  const wa = (phone, text) => `https://wa.me/1${String(phone).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
  const tables = {
    clientes: () => [['Nombre', 'Teléfono', 'Compañía', 'Saldo', 'Cuota semanal', 'Atraso', 'Semanas atrasadas'], ...clients().map(c => [c.name, c.phone, c.company?.name || '', c.balance, c.quota || c.nextQ, c.arrears, c.late])],
    cobros: (w = thisWeek()) => [['Semana', 'Cliente', 'Compañía', 'Cuota', 'Pagó', 'Falta', 'Estado'], ...S.clients.map(c => { const q = week(c.id, w); return [w, c.name, by('companies', c.companyId)?.name || '', q.quota, q.paid, q.pending, STATUS[q.status].t]; })],
    inventario: () => [['Marca', 'Producto', 'Tipo', 'Talla', 'Existencia', 'Costo', 'Precio'], ...products().flatMap(p => Object.entries(p.stock).map(([z, n]) => [p.brand, p.name, p.cat, z, n, p.cost, p.price]))],
  };
  let saver = null, inHost = !!window.claude;
  if (inHost) window.claude.use?.('downloads').then(d => { saver = d; }).catch(() => {});
  /* Guarda un CSV; donde el navegador no deja descargar, copia la tabla para pegarla en Excel. */
  async function exportTable(name) {
    const rows = tables[name](), q = v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v, csv = '\ufeff' + rows.map(r => r.map(q).join(',')).join('\n'), file = `${name}-${today()}.csv`;
    try {
      if (saver) { await saver.save({ filename: file, data: csv }); return 'Archivo guardado: ' + file; }
      if (!inHost) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3); return 'Archivo descargado: ' + file; }
      await navigator.clipboard.writeText(rows.map(r => r.join('\t')).join('\n')); return 'Tabla copiada. Pégala en Excel.';
    } catch { return 'No se pudo exportar en este navegador.'; }
  }
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };

  return { get S() { return S; }, get canUndo() { return undoStack.length > 0; }, on: f => subs.push(f), by, act, week, client, clients, weekTotals, company, companies, totals, lastWeeks, cashCut, product, products, brands, sales, brandSales, draft, countDone, counted, countLines, quotaFor, reminder, receipt, wa, exportTable, copy, STATUS, METHODS, CATS, sizesFor,
    parseDay: d => parse(d).getDate(), today, addDays, monday, thisWeek, dow, shortDate, longDate, relDate, weekLabel, weekName, weeksBetween, inWeek, DIA, DIAL, esc, money, norm, initials, plural, sum, seed, calcWeek };
})();
