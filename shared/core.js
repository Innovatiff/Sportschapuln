/* Núcleo compartido por la versión de computadora y la de teléfono:
   fechas, cuentas (abonos, atrasos, saldos), inventario, acciones y la forma en que se guarda en la nube. */
const SC = (() => {
  'use strict';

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

  /* ---------- Catálogos ---------- */
  const METHODS = ['Efectivo', 'Zelle', 'Cash App'];
  const CATS = ['Playera', 'Jersey', 'Tenis', 'Gorra', 'Sudadera', 'Pantalón', 'Short', 'Chamarra', 'Calcetas', 'Balón', 'Mochila', 'Otro'];
  const SIZES = { Tenis: ['7', '8', '9', '10', '11'], Gorra: ['Única'], Calcetas: ['M', 'L'], 'Balón': ['Única'], Mochila: ['Única'], Otro: ['Única'] };
  const sizesFor = cat => SIZES[cat] || ['S', 'M', 'L', 'XL'];
  /* Tallas en orden de tienda: números de menor a mayor, luego XS a 4XL, luego lo demás */
  const LETTERS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL'], rank = z => { const n = parseFloat(z), k = LETTERS.indexOf(String(z).toUpperCase()); return k >= 0 ? 1e4 + k : Number.isNaN(n) ? 2e4 : n; };
  const bySize = (a, b) => rank(a) - rank(b) || a.localeCompare(b, 'es'), sizes = p => Object.keys(p.stock).sort(bySize), stockOf = p => sizes(p).map(z => [z, p.stock[z]]);

  /* ---------- Cuentas ----------
     Cada venta a crédito genera una cuota por semana a partir de la semana siguiente.
     Un saldo de antes (lo que ya debía al darlo de alta) trae en «first» la semana de su primera cuota.
     debido(W)  = lo que ya debía estar pagado al terminar la semana W
     cuota(W)   = lo que toca esa semana; atraso = lo vencido de semanas anteriores */
  function calcWeek(st, cid, w, vs = st.sales, ps = st.payments) {
    const next = addDays(w, 7);
    let due = 0, duePrev = 0, lastQ = 0, sold = 0, active = 0;
    for (const v of vs) {
      if (v.clientId !== cid || v.date >= next) continue;
      sold += v.total; if (!v.weeks) continue;
      const credit = v.total - v.down, k = weeksBetween(v.first || addDays(monday(v.date), 7), w) + 1;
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

  /* ---------- Estado ----------
     S es lo que leen las pantallas. T son los mismos datos con la forma que tienen en la nube: documentos con registros por número.
     Cada cambio se compara contra T y sale un parche con solo lo que cambió. Así el teléfono y la computadora no se enciman. */
  const blank = () => ({ v: 2, settings: { store: 'Sports El Chapulín', weeks: 10, message: 'Hola {nombre}, le saluda Sports El Chapulín. Esta semana le toca su abono de {cuota}. Su saldo es de {saldo}. ¡Gracias!' }, companies: [], clients: [], products: [], sales: [], payments: [], entries: [], counts: [], draft: null });
  const WHOLE = { companies: 'companias', clients: 'clientes', products: 'productos' }, MONTHLY = { sales: 'ventas', payments: 'pagos', entries: 'entradas', counts: 'conteos' };

  /* Números de registro con la hora adentro: dos aparatos sin señal nunca repiten el mismo */
  let last = 0; const nid = () => last = Math.max(last + 1, Date.now() * 1000 + Math.floor(Math.random() * 1000));

  /* Forma que debe tener cada registro. Lo que no la tenga no se usa, venga de un archivo o de la nube */
  const n = v => typeof v === 'number' && Number.isFinite(v), id = Number.isInteger, d = v => /^\d{4}-\d\d-\d\d$/.test(v), t = v => typeof v === 'string', cid = v => v === null || id(v);
  const SHAPE = {
    companies: c => t(c.name) && t(c.place) && id(c.day) && c.day >= 0 && c.day < 7,
    clients: c => t(c.name) && t(c.phone) && id(c.companyId) && d(c.since),
    products: p => t(p.name) && t(p.brand) && t(p.cat) && n(p.price) && n(p.cost) && n(p.min) && Object.values(p.stock).every(n),
    sales: v => cid(v.clientId) && d(v.date) && n(v.total) && n(v.down) && n(v.weeks) && n(v.quota) && v.items.every(i => id(i.pid) && t(i.name) && t(i.brand) && t(i.size) && n(i.qty) && n(i.price)),
    payments: p => cid(p.clientId) && d(p.date) && n(p.amount) && t(p.method) && t(p.kind),
    entries: e => d(e.date) && id(e.pid) && n(e.qty) && t(e.size),
    counts: c => d(c.week) && d(c.date) && n(c.diff) && n(c.value) && n(c.products) && c.lines.every(l => id(l.pid) && t(l.size) && n(l.diff)),
  };
  const good = (k, x) => { try { return id(x.id) && SHAPE[k](x); } catch { return false; } };
  /* Lee un respaldo. Regresa null si el archivo no es de esta app */
  const read = text => { try { const x = JSON.parse(text); return x.v === 2 && t(x.settings.message) && t(x.settings.store) && n(x.settings.weeks) && Object.keys(SHAPE).every(k => Array.isArray(x[k]) && x[k].every(r => good(k, r))) ? { ...blank(), ...Object.fromEntries(['settings', ...Object.keys(SHAPE)].map(k => [k, x[k]])) } : null; } catch { return null; } };

  const tree = s => {
    const x = JSON.parse(JSON.stringify(s)), o = { ajustes: { settings: x.settings } };
    for (const k in WHOLE) x[k].forEach(({ id, ...r }) => { (o[WHOLE[k]] ||= {})[id] = r; });
    for (const k in MONTHLY) x[k].forEach(({ id, ...r }) => { ((o['mes-' + r.date.slice(0, 7)] ||= {})[MONTHLY[k]] ||= {})[id] = r; });
    if (x.draft) o.ajustes.draft = { week: x.draft.week, done: Object.fromEntries(x.draft.done.map(p => [p, true])), vals: x.draft.vals };
    return o;
  };
  const fromTree = o => {
    const s = blank(), dr = o.ajustes?.draft, take = (k, m) => Object.entries(m || {}).forEach(([key, r]) => { const x = { ...r, id: Number(key) }; if (good(k, x)) s[k].push(x); });
    Object.assign(s.settings, o.ajustes?.settings);
    for (const k in WHOLE) take(k, o[WHOLE[k]]);
    for (const m in o) if (m.startsWith('mes-')) for (const k in MONTHLY) take(k, o[m][MONTHLY[k]]);
    Object.keys(SHAPE).forEach(k => s[k].sort((a, b) => a.id - b.id));
    if (dr?.week) s.draft = { week: dr.week, done: Object.keys(dr.done || {}).map(Number), vals: dr.vals || {} };
    return JSON.parse(JSON.stringify(s));
  };

  const DEL = Symbol('borrar'); class Inc { constructor(n, to) { this.n = n; this.to = to; } }
  const isMap = v => v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Inc);
  const same = (a, b) => { if (a === b) return true; if (Array.isArray(a) !== Array.isArray(b) || !a || !b || typeof a !== 'object' || typeof b !== 'object') return false; const x = Object.keys(a), y = Object.keys(b); return x.length === y.length && x.every(k => k in b && same(a[k], b[k])); };
  /* Lo que hay que hacerle a «a» para que quede como «b». Las existencias van como suma o resta, no como número final */
  const diff = (a, b, path = []) => {
    const out = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = a[k], y = b[k] === undefined && (!path.length || (path.length === 1 && path[0].startsWith('mes-'))) ? {} : b[k];   // un grupo nunca se borra entero: puede traer registros del otro aparato
      if (y === undefined) out[k] = DEL; else if (x === undefined) out[k] = y;
      else if (isMap(x) && isMap(y)) { const p = diff(x, y, [...path, k]); if (p) out[k] = p; }
      else if (!same(x, y)) out[k] = path[0] === 'productos' && path[2] === 'stock' ? new Inc(y - x, y) : y;
    }
    return Object.keys(out).length ? out : null;
  };
  const patched = (o, p) => { const r = { ...o }; for (const k in p) { const v = p[k]; if (v === DEL) delete r[k]; else r[k] = v instanceof Inc ? (r[k] || 0) + v.n : isMap(v) ? patched(isMap(r[k]) ? r[k] : {}, v) : v; } return r; };

  let S = blank(), T = tree(S), send = () => { }; const undoStack = [], subs = [], cache = new Map();
  const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  const emit = newDay => { cache.clear(); subs.forEach(f => f(newDay)); };
  const commit = keep => { const o = tree(S), p = diff(T, o); if (!p) return; if (keep) { undoStack.push(diff(o, T)); if (undoStack.length > 25) undoStack.shift(); } T = o; send(p); };
  const mutate = fn => { let r; try { r = fn(S); } catch (e) { S = fromTree(T); cache.clear(); throw e; } commit(true); emit(); return r; };
  const cloud = {
    DEL, Inc, isMap, connect: f => { send = f; }, forget: () => { undoStack.length = 0; },
    receive: docs => { const s = fromTree(docs), o = tree(s); if (same(o, T)) return; S = s; T = o; emit(); },
  };
  /* Si la app se quedó abierta de un día para otro, al regresar se pone en la fecha de hoy */
  let day = today(); document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== day) { day = today(); emit(true); } });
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
    return { goal, collected, pending, paidN, dueN, pct: goal ? Math.min(100, Math.round((goal - pending) / goal * 100)) : 0 };
  };
  const company = (id, w = thisWeek()) => { const co = by('companies', id); if (!co) return null; const list = clients().filter(c => c.companyId === co.id); return { ...co, list, gone: S.clients.filter(c => c.off && c.companyId === co.id), owed: sum(list, c => c.balance), arrears: sum(list, c => c.arrears), lateN: list.filter(c => c.late).length, ...weekTotals(w, c => c.companyId === co.id) }; };
  const companies = w => S.companies.map(c => company(c.id, w)).filter(c => !c.off || (w && (c.goal || c.collected))).sort((a, b) => a.day - b.day || a.name.localeCompare(b.name));
  const totals = () => { const l = clients(); return { owed: sum(l, c => c.balance), arrears: sum(l, c => c.arrears), lateN: l.filter(c => c.late).length, debtors: l.filter(c => c.balance > 0).length }; };
  const lastWeeks = (n, end = thisWeek()) => Array.from({ length: n }, (_, k) => addDays(end, -7 * (n - 1 - k)));
  const inWeek = (d, w) => d >= w && d < addDays(w, 7);

  /* ---------- Dinero y periodos ----------
     Todas las pantallas sacan de aquí sus totales. Para cualquier periodo:
       entró   = abonos + contado + enganches
       vendido = de contado + en abonos
       deben al final = deben al empezar + vendido + saldos de antes − entró − saldos borrados */
  const owedAt = d => cents(sum(S.sales, v => v.date <= d ? v.total : 0) - sum(S.payments, p => p.date <= d ? p.amount : 0));
  const tally = (list, key, val) => { const m = new Map(); list.forEach(x => { const k = key(x); m.set(k, (m.get(k) || 0) + val(x)); }); return [...m].map(([t, v]) => ({ t, v: cents(v) })).sort((a, b) => b.v - a.v); };
  const report = (from, to) => memo(`r${from}|${to}`, () => {
    const inR = x => x.date >= from && x.date <= to, all = S.payments.filter(inR), pays = all.filter(p => p.kind !== 'baja'), vs = S.sales.filter(v => inR(v) && !v.old), items = vs.flatMap(v => v.items);
    const add = (l, k) => cents(sum(l, p => !k || p.kind === k ? p.amount : 0)), names = [...new Set([...METHODS, ...pays.map(p => p.method)])];
    const r = { from, to, abonos: add(pays, 'abono'), contado: add(pays, 'contado'), enganches: add(pays, 'enganche'), total: add(pays), n: pays.length, off: add(all, 'baja'), old: cents(sum(S.sales.filter(v => v.old && inR(v)), v => v.total)) };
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
    return { ...p, total, sold, entered, adj, close, open: close - entered + sold - adj, low: total <= p.min, out: total <= 0 };
  };
  const products = w => S.products.map(p => product(p.id, w)).filter(p => !p.off || (w && (p.entered || p.sold || p.adj))).sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name));
  const brands = w => { const m = new Map(); products(w).forEach(p => { const b = m.get(p.brand) || { brand: p.brand, n: 0, units: 0, value: 0, open: 0, entered: 0, sold: 0, adj: 0, close: 0 }; b.n++; b.units += p.total; b.value += p.total * p.price; ['open', 'entered', 'sold', 'adj', 'close'].forEach(k => b[k] += p[k]); m.set(p.brand, b); }); return [...m.values()]; };
  const withClient = v => ({ ...v, client: v.clientId ? by('clients', v.clientId) : null });
  const sales = (from = '', to = '9') => S.sales.filter(v => !v.old && v.date >= from && v.date <= to).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).map(withClient);
  /* Una venta en abonos solo se puede cancelar mientras el cliente no haya abonado a ella */
  const sale = id => { const v = by('sales', id); return v ? { ...withClient(v), paid: S.payments.find(p => p.saleId === v.id), free: !v.weeks || week(v.clientId).balance >= v.total - v.down } : null; };

  /* ---------- Conteo semanal ---------- */
  const draft = () => { const d = S.draft; return d && d.week === thisWeek() ? d : { week: thisWeek(), done: [], vals: {} }; };
  const countDone = () => S.counts.find(c => c.week === thisWeek());
  const counted = (pid, z) => draft().vals[pid]?.[z] ?? by('products', pid).stock[z];
  const countLines = () => { const d = draft(), out = []; d.done.forEach(pid => { const p = by('products', pid); if (p) Object.keys(p.stock).forEach(z => { const diff = counted(pid, z) - p.stock[z]; if (diff) out.push({ pid, size: z, diff }); }); }); return out; };
  const editDraft = fn => { const d = draft(); S.draft = { week: d.week, done: [...d.done], vals: JSON.parse(JSON.stringify(d.vals)) }; fn(S.draft); commit(false); emit(); };

  /* ---------- Acciones ---------- */
  const act = {
    pay: ({ clientId, amount, method = 'Efectivo', date = today() }) => mutate(s => { const p = { id: nid(), clientId: Number(clientId), date, amount: cents(Number(amount)), method, kind: 'abono' }; s.payments.push(p); return p; }),
    removePayment: id => mutate(s => { s.payments = s.payments.filter(p => p.id !== Number(id)); }),
    addSale: ({ clientId, items, down, weeks, method = 'Efectivo', date = today() }) => mutate(s => {
      const total = sum(items, i => i.price * i.qty); down = weeks ? Math.min(cents(Number(down) || 0), total) : total; if (down >= total) weeks = 0;
      const v = { id: nid(), clientId: clientId ? Number(clientId) : null, date, items: items.map(i => ({ ...i, cost: by('products', i.pid)?.cost ?? 0 })), total, down, weeks, quota: weeks ? quotaFor(total - down, weeks) : 0 };
      s.sales.push(v); if (down) s.payments.push({ id: nid(), clientId: v.clientId, saleId: v.id, date: v.date, amount: down, method, kind: weeks ? 'enganche' : 'contado' });
      items.forEach(i => { const p = s.products.find(x => x.id === i.pid); if (p) p.stock[i.size] = Math.max(0, p.stock[i.size] - i.qty); }); return v;
    }),
    cancelSale: id => mutate(s => { const v = by('sales', id); s.sales = s.sales.filter(x => x !== v); s.payments = s.payments.filter(p => p.saleId !== v.id); v.items.forEach(i => { const p = by('products', i.pid); if (p) p.stock[i.size] = (p.stock[i.size] || 0) + i.qty; }); }),
    /* Puede traer una compañía nueva y lo que el cliente ya debía. Todo se guarda y se deshace junto */
    saveClient: ({ company: co, old, ...c }) => mutate(s => {
      if (co) { const x = { ...co, id: nid() }; s.companies.push(x); c.companyId = x.id; }
      let x = c.id && by('clients', c.id); if (x) Object.assign(x, c); else s.clients.push(x = { ...c, id: nid(), since: today() });
      if (old) s.sales.push({ id: nid(), clientId: x.id, date: today(), items: [], total: old.total, down: 0, weeks: Math.ceil(old.total / old.quota), quota: old.quota, old: true, first: by('companies', x.companyId).day >= dow(today()) ? thisWeek() : addDays(thisWeek(), 7) });
      return x;
    }),
    /* Borrar quita al cliente de las listas y su saldo de lo que te deben, pero no el dinero que ya entró */
    removeClient: id => mutate(s => { const c = by('clients', id), owes = week(c.id).balance; c.off = today(); if (owes > 0) s.payments.push({ id: nid(), clientId: c.id, date: today(), amount: owes, method: '', kind: 'baja' }); }),
    restoreClient: id => mutate(s => { const c = by('clients', id); delete c.off; s.payments = s.payments.filter(p => !(p.clientId === c.id && p.kind === 'baja')); }),
    saveCompany: c => mutate(s => { if (c.id) { Object.assign(by('companies', c.id), c); return by('companies', c.id); } const n = { ...c, id: nid() }; s.companies.push(n); return n; }),
    saveProduct: p => mutate(s => { if (p.id) { Object.assign(by('products', p.id), p); return by('products', p.id); } const n = { min: 4, ...p, id: nid() }; s.products.push(n); Object.entries(n.stock).forEach(([size, qty]) => qty && s.entries.push({ id: nid(), type: 'entrada', date: today(), pid: n.id, size, qty })); return n; }),
    /* Borrar una compañía o un producto lo quita de las listas; sus ventas y pagos se quedan en las cuentas */
    removeCompany: id => mutate(s => { by('companies', id).off = today(); }),
    removeProduct: id => mutate(s => { const p = by('products', id); Object.entries(p.stock).forEach(([size, qty]) => { if (qty) { p.stock[size] = 0; s.entries.push({ id: nid(), type: 'ajuste', date: today(), pid: p.id, size, qty: -qty }); } }); p.off = today(); if (s.draft) { s.draft.done = s.draft.done.filter(x => x !== p.id); delete s.draft.vals[p.id]; } }),
    addStock: (pid, qtys) => mutate(s => { const p = by('products', pid); Object.entries(qtys).forEach(([size, qty]) => { qty = Math.round(Number(qty)) || 0; if (qty > 0) { p.stock[size] = (p.stock[size] || 0) + qty; s.entries.push({ id: nid(), type: 'entrada', date: today(), pid: p.id, size, qty }); } }); }),
    setCount: (pid, z, v) => editDraft(d => { pid = Number(pid); (d.vals[pid] ||= {})[z] = Math.max(0, Math.round(Number(v)) || 0); if (!d.done.includes(pid)) d.done.push(pid); }),
    toggleCount: pid => editDraft(d => { pid = Number(pid); if (d.done.includes(pid)) { d.done = d.done.filter(x => x !== pid); delete d.vals[pid]; } else d.done.push(pid); }),
    closeCount: () => mutate(s => {
      const lines = countLines(), date = today();
      const rec = { id: nid(), week: thisWeek(), date, lines, diff: sum(lines, l => l.diff), value: sum(lines, l => l.diff * by('products', l.pid).cost), products: draft().done.length };
      lines.forEach(l => { by('products', l.pid).stock[l.size] += l.diff; s.entries.push({ id: nid(), type: 'ajuste', date, pid: l.pid, size: l.size, qty: l.diff }); });
      s.counts = s.counts.filter(c => c.week !== rec.week); s.counts.push(rec); s.draft = null; return rec;
    }),
    saveSettings: x => mutate(s => { Object.assign(s.settings, x); }),
    restore: x => mutate(() => { S = x; }),
    /* Se deshace sobre lo que hay ahora, para no borrar lo que mientras tanto se haya hecho en el otro aparato */
    undo: () => { const p = undoStack.pop(); if (p) { S = fromTree(patched(T, p)); commit(false); emit(); } },
  };
  const quotaFor = (credit, weeks) => weeks ? Math.ceil(credit / weeks) : 0;

  /* ---------- Mensajes y exportación ---------- */
  const fill = (t, c) => t.replaceAll('{nombre}', c.name.split(' ')[0]).replaceAll('{cuota}', money(c.pending || c.quota || c.nextQ)).replaceAll('{saldo}', money(c.balance));
  const reminder = c => fill(S.settings.message, c) + (c.arrears ? ` Tiene ${plural(c.late, 'semana atrasada', 'semanas atrasadas')} (${money(c.arrears)}).` : '');
  const receipt = (c, amount) => `${S.settings.store}: recibimos su abono de ${money(amount)}. Le queda un saldo de ${money(c.balance)}. ¡Gracias, ${c.name.split(' ')[0]}!`;
  const saleNote = v => `${S.settings.store}, nota de venta del ${rangeLabel(v.date, v.date)}. ${v.items.map(x => `${x.qty} × ${x.name} ${x.brand}${x.size === 'Única' ? '' : ` talla ${x.size}`}, ${money(x.price * x.qty)}`).join('; ')}. Total: ${money(v.total)}. ${v.weeks ? `${v.down ? `Enganche: ${money(v.down)}. ` : ''}Quedan ${plural(v.weeks, 'pago', 'pagos')} de ${money(v.quota)} por semana.` : 'Pagado de contado.'} ¡Gracias por su compra!`;
  const wa = (phone, text) => { const x = String(phone || '').replace(/\D/g, ''); return `https://wa.me/${x.length === 10 ? '1' + x : x}?text=${encodeURIComponent(text)}`; };
  const tables = {
    clientes: () => [['Nombre', 'Teléfono', 'Compañía', 'Saldo', 'Cuota semanal', 'Atraso', 'Semanas atrasadas'], ...clients().map(c => [c.name, c.phone, c.company?.name || '', c.balance, c.quota || c.nextQ, c.arrears, c.late])],
    cobros: (w = thisWeek()) => [['Semana', 'Cliente', 'Compañía', 'Cuota', 'Pagó', 'Falta', 'Estado'], ...S.clients.map(c => [c, week(c.id, w)]).filter(([c, q]) => !c.off || q.paid).map(([c, q]) => [w, c.name, by('companies', c.companyId)?.name || '', q.quota, q.paid, q.pending, STATUS[q.status].t])],
    inventario: () => [['Marca', 'Producto', 'Tipo', 'Talla', 'Existencia', 'Costo', 'Precio'], ...products().flatMap(p => sizes(p).map(z => [p.brand, p.name, p.cat, z, p.stock[z], p.cost, p.price]))],
    dinero: (from, to) => [['Fecha', 'Cliente', 'Compañía', 'Concepto', 'Forma de pago', 'Cantidad'], ...moves(from, to).map(p => [p.date, p.client?.name || 'Venta al público', by('companies', p.client?.companyId)?.name || '', KIND[p.kind], p.method, p.amount]), ['Total', '', '', '', '', report(from, to).total]],
    ventas: (from, to) => [['Fecha', 'Cliente', 'Productos', 'Forma de venta', 'Total', 'Enganche', 'Semanas', 'Cuota'], ...sales(from, to).map(v => [v.date, v.client?.name || 'Venta al público', v.items.map(x => `${x.qty} ${x.name} ${x.brand} ${x.size}`).join('; '), v.weeks ? 'En abonos' : 'De contado', v.total, v.weeks ? v.down : '', v.weeks || '', v.quota || '']), ['Total', '', '', '', report(from, to).sold, '', '', '']],
    resumen: (from, to) => { const line = (t, r) => [t, r.abonos, r.contado, r.enganches, r.total, r.soldCash, r.soldCredit, r.sold, r.profit, r.units, r.close]; return [['Periodo', 'Abonos', 'Contado', 'Enganches', 'Entró', 'Vendido de contado', 'Vendido en abonos', 'Vendido', 'Ganancia', 'Piezas', 'Te deben al final'], ...buckets(from, to).filter(b => !b.future).map(b => line(b.long, report(b.from, b.to))), line('Total', report(from, to))]; },
  };
  const saveFile = (file, data, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3); return 'Archivo descargado: ' + file; };
  /* Guarda una tabla que se abre en Excel */
  const exportTable = (name, ...args) => {
    const rows = tables[name](...args).map(r => r.map(v => typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v)), q = v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v;
    return saveFile(`${name}-${args.length ? args.join('-a-') : today()}.csv`, '\ufeff' + rows.map(r => r.map(q).join(',')).join('\n'), 'text/csv');
  };
  const backup = () => saveFile(`respaldo-el-chapulin-${today()}.json`, JSON.stringify(S), 'application/json');
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };

  return { get S() { return S; }, on: f => subs.push(f), cloud, read, by, act, week, client, clients, weekTotals, company, companies, totals, lastWeeks, report, moves, period, buckets, firstDay, UNITS, KIND, product, products, brands, sales, sale, draft, countDone, counted, countLines, quotaFor, reminder, receipt, saleNote, wa, exportTable, backup, copy, STATUS, METHODS, CATS, sizesFor, sizes, stockOf, bySize,
    parseDay: d => parse(d).getDate(), num, cap, daysBetween, monthOf, addMonths, monthYear, dayMonth, rangeLabel, today, addDays, monday, thisWeek, dow, shortDate, longDate, relDate, weekLabel, weekName, weeksBetween, inWeek, DIA, DIAL, esc, money, norm, initials, plural, sum, calcWeek };
})();
