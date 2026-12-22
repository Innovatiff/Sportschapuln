/* Versión de computadora: menú lateral, tablas anchas y panel de detalle */
{
  const { esc, money, plural, sum, DIA, DIAL, STATUS, act } = SC, { i, garment, logo } = ICON;
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app'), dlg = $('#dlg'), toastEl = $('#toast'), tip = $('#tip');

  const NAV = [['inicio', 'Inicio', 'home'], ['cobros', 'Cobros', 'cash'], ['clientes', 'Clientes', 'users'], ['companias', 'Compañías', 'farm'], ['inventario', 'Inventario', 'box'], ['ventas', 'Ventas', 'bag'], ['reportes', 'Reportes', 'chart'], ['ajustes', 'Ajustes', 'gear']];
  const PARENT = { conteo: 'inventario', movimiento: 'inventario', 'nueva-venta': 'ventas' };
  const emptySale = () => ({ clientId: '', items: [], down: '', weeks: SC.S.settings.weeks, method: 'Efectivo', credit: true });
  let ui = { route: 'inicio', wk: SC.thisWeek(), find: '', pay: { q: '', f: 'todos', co: '' }, cli: { q: '', f: 'todos', co: '', sort: 'saldo' }, inv: { q: '', brand: '' }, cat: { q: '', brand: '' }, sale: emptySale(), range: 8, dlg: null };

  /* ---------- Piezas ---------- */
  const pill = (k, t) => { const s = STATUS[k]; return `<span class="pill ${s.c}">${i(s.i)}${t || s.t}</span>`; };
  const lateTag = c => c.balance <= 0 ? pill('none') : c.late ? `<span class="pill late">${i('alert')}${plural(c.late, 'semana', 'semanas')}</span>` : pill('ahead');
  const btn = (t, a, o = {}) => `<button type="button" class="btn ${o.c || ''}" data-act="${a}" ${o.d || ''}>${o.i ? i(o.i) : ''}${t ? `<span>${t}</span>` : ''}</button>`;
  const opts = (list, val) => list.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(t)}</option>`).join('');
  const coOpts = val => opts([['', 'Todas las compañías'], ...SC.S.companies.map(c => [c.id, c.name])], val);
  const chips = (group, list, val) => `<div class="chips" role="group">${list.map(([v, t, n]) => `<button type="button" data-act="chip" data-g="${group}" data-v="${esc(v)}" aria-pressed="${v === val}">${esc(t)}${n != null ? ` <b>${n}</b>` : ''}</button>`).join('')}</div>`;
  const find = (id, val, ph) => `<label class="find">${i('search')}<input id="${id}" type="search" value="${esc(val)}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"></label>`;
  const meter = (pct, c = '') => `<div class="meter ${c}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
  const empty = (t, s) => `<div class="empty">${logo()}<b>${t}</b><p>${s}</p></div>`;
  const nice = v => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 3, 4, 6, 8, 10].map(k => k * p).find(x => x >= v) || v; };

  /* Columnas por semana: cobrado contra cuotas */
  function weekChart(weeks) {
    const rows = weeks.map(w => ({ w, ...SC.weekTotals(w) })), top = nice(Math.max(...rows.map(r => Math.max(r.collected, r.goal)))), ticks = [1, .75, .5, .25, 0];
    return `<div class="legend"><span><i class="sw"></i>Cobrado</span><span><i class="ln"></i>Cuotas de la semana</span></div>
    <div class="cols" role="list" aria-label="Cobrado por semana"><div class="grid">${ticks.map(t => `<span><em class="num">${money(top * t)}</em></span>`).join('')}</div>
    ${rows.map((r, n) => `<div class="col" role="listitem" tabindex="0" data-tip="${esc(`${money(r.collected)}|Cobrado\n${money(r.goal)}|Cuotas\n${r.paidN} de ${r.dueN}|Personas que pagaron`)}" data-tiph="${SC.weekLabel(r.w)}"><div class="plot"><i class="bar ${r.w === SC.thisWeek() ? 'now' : ''}" style="height:${r.collected / top * 100}%"></i><i class="goal" style="bottom:${r.goal / top * 100}%"></i>${n >= rows.length - 1 ? `<b class="num" style="bottom:calc(${(r.goal >= r.collected && r.goal - r.collected < top * .14 ? r.goal : r.collected) / top * 100}% + 5px)">${money(r.collected)}</b>` : ''}</div><small>${n === rows.length - 1 && r.w === SC.thisWeek() ? 'Hoy' : SC.shortDate(r.w)}</small></div>`).join('')}</div>`;
  }
  /* Barras horizontales: una sola medida, un solo color */
  const hbars = (rows, max = Math.max(...rows.map(r => r.v), 1)) => `<ul class="hbars">${rows.map(r => `<li ${r.a ? `data-act="${r.a}" data-id="${r.id}" tabindex="0" role="button"` : ''} data-tip="${esc(r.tip || `${money(r.v)}|${r.t}`)}"><span>${esc(r.t)}</span><div><i style="width:${r.v / max * 100}%"></i><b class="num">${r.l || money(r.v)}</b></div></li>`).join('')}</ul>`;

  /* ---------- Vistas ---------- */
  const V = {};

  V.inicio = () => {
    const w = SC.thisWeek(), t = SC.weekTotals(), T = SC.totals(), cos = SC.companies(), td = SC.dow(SC.today()), low = SC.products().filter(p => p.low).sort((a, b) => a.total - b.total), dc = SC.draft().done.length, np = SC.S.products.length, closed = SC.countDone();
    const todayCo = cos.find(c => c.day === td) || cos.find(c => c.day > td) || cos[0], list = todayCo ? todayCo.list.filter(c => c.quota) : [];
    return {
      title: `Semana del ${SC.weekLabel(w)}`, actions: btn('Registrar pago', 'pay', { i: 'cash', c: 'white' }) + btn('Nueva venta', 'go', { i: 'plus', c: 'deep', d: 'data-to="nueva-venta"' }),
      hero: `<div class="hero"><div class="lead"><p>Cobrado esta semana</p><div class="fig big">${money(t.collected)}</div>${meter(t.pct, 'on')}<p>${t.pending ? `Faltan <b>${money(t.pending)}</b> de ${plural(t.dueN - t.paidN, 'persona', 'personas')}` : 'Ya pagaron todos los que tocaban'}. Las cuotas suman ${money(t.goal)}.</p></div>
        <dl class="keys"><div><dt>Te deben en total</dt><dd class="fig">${money(T.owed)}</dd><dd>${plural(T.debtors, 'cliente', 'clientes')} con saldo</dd></div><div><dt>Atrasado</dt><dd class="fig">${money(T.arrears)}</dd><dd>${plural(T.lateN, 'cliente', 'clientes')} sin pagar a tiempo</dd></div><div><dt>Conteo de inventario</dt><dd class="fig">${closed ? 'Listo' : `${dc} de ${np}`}</dd><dd>${closed ? 'cerrado esta semana' : 'productos contados'}</dd></div></dl></div>
        <div class="route">${DIA.slice(0, Math.max(6, ...cos.map(c => c.day + 1))).map((d, n) => { const here = cos.filter(c => c.day === n); return `<div class="day ${n === td ? 'today' : n < td ? 'past' : ''}"><span>${d} ${SC.parseDay(SC.addDays(w, n))}${n === td ? '<em>Hoy</em>' : ''}</span>${here.map(c => `<button type="button" data-act="route" data-id="${c.id}"><b>${esc(c.name)}</b><small class="num">${money(c.collected)} de ${money(c.goal)}</small>${meter(c.pct, 'on')}</button>`).join('') || '<small>Sin visitas</small>'}</div>`; }).join('')}</div>`,
      body: `<div class="two"><section><h2>Cobrado por semana</h2>${weekChart(SC.lastWeeks(10))}</section>
        <section><header><h2>Quién te debe</h2><a href="#companias">Ver compañías</a></header>${hbars([...cos].sort((a, b) => b.owed - a.owed).map(c => ({ t: c.name, v: c.owed, a: 'company', id: c.id, tip: `${money(c.owed)}|Te deben\n${c.list.length}|Clientes\n${money(c.arrears)}|Atrasado` })))}</section></div>
        <div class="two"><section><header><h2>${todayCo?.day === td ? 'Cobros de hoy' : 'Próxima ruta'}${todayCo ? `, ${esc(todayCo.name)}` : ''}</h2><a href="#cobros">Ver todos los cobros</a></header>${list.length ? `<div class="scroll"><table><thead><tr><th>Cliente</th><th class="r">Cuota</th><th class="r">Saldo</th><th>Estado</th><th></th></tr></thead><tbody>${list.map(c => `<tr data-act="client" data-id="${c.id}"><td><b>${esc(c.name)}</b></td><td class="r num">${money(c.quota)}</td><td class="r num">${money(c.balance)}</td><td>${pill(c.status)}</td><td class="r">${c.pending ? btn('Cobrar', 'pay', { c: 'sm', d: `data-id="${c.id}"` }) : ''}</td></tr>`).join('')}</tbody></table></div>` : empty('Nadie debe en esta ruta', 'Cuando vendas a crédito aquí, sus cuotas aparecerán en esta lista.')}</section>
        <section><header><h2>Hay que resurtir</h2><a href="#inventario">Ver inventario</a></header>${low.length ? `<ul class="rows">${low.slice(0, 6).map(p => `<li>${`<span class="wear">${garment(p.cat)}</span>`}<div><b>${esc(p.name)}</b><small>${esc(p.brand)}</small></div><span class="pill ${p.out ? 'late' : 'warn'}">${i('alert')}${p.out ? 'Agotado' : plural(p.total, 'pieza', 'piezas')}</span>${btn('Entrada', 'stock', { c: 'sm ghost', d: `data-id="${p.id}"` })}</li>`).join('')}</ul>` : empty('Todo bien surtido', 'Ningún producto está por debajo de su mínimo.')}</section></div>`,
    };
  };

  V.cobros = () => {
    const f = ui.pay, w = ui.wk, now = SC.thisWeek(), cols = SC.lastWeeks(6, w), t = SC.weekTotals(w), q = SC.norm(f.q);
    const all = SC.S.clients.map(c => ({ ...SC.client(c.id), wk: SC.week(c.id, w) })).filter(c => c.wk.quota || c.wk.paid || c.balance > 0);
    const F = { todos: () => true, faltan: c => c.wk.pending > 0, pagaron: c => c.wk.status === 'paid', atrasados: c => c.late > 0 };
    const list = all.filter(c => F[f.f](c) && (!f.co || c.companyId === Number(f.co)) && (!q || SC.norm(c.name + c.phone).includes(q)));
    const cos = SC.companies(w).filter(co => list.some(c => c.companyId === co.id));
    return {
      title: 'Cobros semanales', actions: btn('Exportar', 'export', { i: 'download', c: 'deep', d: 'data-n="cobros"' }) + btn('Registrar pago', 'pay', { i: 'cash', c: 'white' }),
      hero: `<div class="weekbar"><div class="step"><button type="button" data-act="wk" data-n="-1" aria-label="Semana anterior">${i('left')}</button><div><b>${SC.weekName(w)}</b><small>${SC.weekLabel(w)}</small></div><button type="button" data-act="wk" data-n="1" aria-label="Semana siguiente" ${w >= now ? 'disabled' : ''}>${i('right')}</button></div>
        <div class="wp"><p><b class="fig">${money(t.collected)}</b> cobrados. Las cuotas suman ${money(t.goal)}.</p>${meter(t.pct, 'on')}</div><p class="wn"><b class="fig">${t.paidN} de ${t.dueN}</b> ya pagaron</p></div>`,
      body: `<div class="tools">${chips('pay.f', [['todos', 'Todos', all.length], ['faltan', 'Faltan', all.filter(F.faltan).length], ['pagaron', 'Pagaron', all.filter(F.pagaron).length], ['atrasados', 'Atrasados', all.filter(F.atrasados).length]], f.f)}<select id="pay-co" data-b="pay.co" aria-label="Compañía">${coOpts(f.co)}</select>${find('pay-q', f.q, 'Buscar cliente')}</div>
        ${list.length ? `<div class="scroll" id="led-s"><table class="ledger"><thead><tr><th>Cliente</th><th class="r">Saldo</th>${cols.map(c => `<th class="c ${c === w ? 'cur' : ''}">${c === now ? 'Esta semana' : SC.shortDate(c)}</th>`).join('')}<th></th></tr></thead>
        ${cos.map(co => `<tbody><tr class="group"><th colspan="2"><button type="button" data-act="company" data-id="${co.id}">${esc(co.name)}</button><small>${DIAL[co.day]}, ${esc(co.place)}</small></th><td colspan="${cols.length + 1}" class="r"><b class="num">${money(co.collected)}</b> de ${money(co.goal)}</td></tr>
          ${list.filter(c => c.companyId === co.id).map(c => `<tr data-act="client" data-id="${c.id}"><td><b>${esc(c.name)}</b><small>${esc(c.phone)}${c.late ? `, <span class="lt">debe ${plural(c.late, 'semana', 'semanas')}</span>` : ''}</small></td><td class="r num">${money(c.balance)}</td>${cols.map(x => cell(c, x, x === w)).join('')}<td class="r">${c.wk.pending ? btn(`Cobrar ${money(c.wk.pending)}`, 'pay', { c: 'sm', d: `data-id="${c.id}" data-w="${w}"` }) : c.balance > 0 ? btn('Abonar', 'pay', { c: 'sm ghost', d: `data-id="${c.id}" data-w="${w}"` }) : ''}</td></tr>`).join('')}</tbody>`).join('')}</table></div>
        <p class="key"><span class="mk ok">${i('check')}</span>Pagó <span class="mk warn">${i('clock')}</span>Pagó una parte <span class="mk late">${i('x')}</span>No pagó <span class="mk idle">$</span>Le toca, todavía no paga</p>` : empty('Nadie en esta lista', 'Cambia el filtro o la semana para ver más clientes.')}`,
    };
  };
  const cell = (c, w, cur) => { const q = SC.week(c.id, w), k = q.status; const s = STATUS[k].c, body = k === 'ahead' || k === 'none' ? '' : k === 'pending' ? `<span class="mk idle num">${money(q.quota)}</span>` : k === 'missed' ? `<span class="mk late" title="No pagó ${money(q.quota)}">${i('x')}<span class="num">${money(q.quota)}</span></span>` : `<span class="mk ${s} num" title="${STATUS[k].t}: ${money(q.paid)} de ${money(q.quota)}">${i(STATUS[k].i)}${money(q.paid)}</span>`; return `<td class="c ${cur ? 'cur' : ''}">${body}</td>`; };

  V.clientes = () => {
    const f = ui.cli, q = SC.norm(f.q), all = SC.clients(), F = { todos: () => true, deben: c => c.balance > 0, atrasados: c => c.late > 0, limpios: c => c.balance <= 0 };
    const S = { saldo: (a, b) => b.balance - a.balance, nombre: (a, b) => a.name.localeCompare(b.name, 'es'), atraso: (a, b) => b.arrears - a.arrears };
    const list = all.filter(c => F[f.f](c) && (!f.co || c.companyId === Number(f.co)) && (!q || SC.norm(`${c.name} ${c.phone} ${c.company?.name}`).includes(q))).sort(S[f.sort]);
    return {
      title: 'Clientes', actions: btn('Exportar', 'export', { i: 'download', c: 'deep', d: 'data-n="clientes"' }) + btn('Nuevo cliente', 'edit-client', { i: 'plus', c: 'white' }),
      body: `<div class="tools">${chips('cli.f', [['todos', 'Todos', all.length], ['deben', 'Con saldo', all.filter(F.deben).length], ['atrasados', 'Atrasados', all.filter(F.atrasados).length], ['limpios', 'Sin deuda', all.filter(F.limpios).length]], f.f)}<select id="cli-co" data-b="cli.co" aria-label="Compañía">${coOpts(f.co)}</select><select id="cli-sort" data-b="cli.sort" aria-label="Ordenar">${opts([['saldo', 'Los que más deben'], ['atraso', 'Los más atrasados'], ['nombre', 'Por nombre']], f.sort)}</select>${find('cli-q', f.q, 'Nombre, teléfono o compañía')}</div>
        ${list.length ? `<div class="scroll"><table><thead><tr><th>Nombre</th><th>Teléfono</th><th>Compañía</th><th class="r">Cuota</th><th>Avance del pago</th><th class="r">Saldo</th><th>Estado</th></tr></thead><tbody>${list.map(c => `<tr data-act="client" data-id="${c.id}" tabindex="0"><td><div class="who"><span class="ava">${SC.initials(c.name)}</span><b>${esc(c.name)}</b></div></td><td class="num nw">${esc(c.phone)}</td><td>${esc(c.company?.name)}</td><td class="r num">${c.balance > 0 ? money(c.quota || c.nextQ) : '–'}</td><td class="prog">${c.sold ? `${meter((c.sold - c.balance) / c.sold * 100)}<small class="num">${money(c.sold - c.balance)} de ${money(c.sold)}</small>` : '<small>Sin compras</small>'}</td><td class="r num"><b>${money(c.balance)}</b></td><td>${lateTag(c)}</td></tr>`).join('')}</tbody></table></div>` : empty('No encontramos a nadie', 'Revisa el nombre o quita los filtros.')}`,
    };
  };

  V.companias = () => {
    const cos = [...SC.companies()].sort((a, b) => b.owed - a.owed), max = Math.max(...cos.map(c => c.owed), 1);
    return {
      title: 'Compañías', actions: btn('Nueva compañía', 'edit-company', { i: 'plus', c: 'white' }),
      body: `<div class="cos">${cos.map(c => `<article data-act="company" data-id="${c.id}" tabindex="0" role="button"><header><h2>${esc(c.name)}</h2><small>${i('clock')}${DIAL[c.day]}</small><small>${i('pin')}${esc(c.place)}</small></header><div class="owe"><span>Te deben</span><b class="fig">${money(c.owed)}</b><div class="meter"><i style="width:${c.owed / max * 100}%"></i></div></div><dl><div><dt>Clientes</dt><dd class="num">${c.list.length}</dd></div><div><dt>Esta semana</dt><dd class="num">${money(c.collected)} <small>de ${money(c.goal)}</small></dd></div><div><dt>Atrasado</dt><dd class="num ${c.arrears ? 'lt' : ''}">${money(c.arrears)}</dd></div></dl></article>`).join('')}</div>`,
    };
  };

  const invTabs = r => `<nav class="tabs">${[['inventario', 'Existencias'], ['conteo', 'Conteo de la semana'], ['movimiento', 'Movimiento por marca']].map(([k, t]) => `<a href="#${k}" ${k === r ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  const brandChips = (g, val) => chips(g, [['', 'Todas'], ...SC.brands().map(b => [b.brand, b.brand])], val);
  V.inventario = () => {
    const f = ui.inv, q = SC.norm(f.q), all = SC.products(), list = all.filter(p => (!f.brand || p.brand === f.brand) && (!q || SC.norm(`${p.name} ${p.brand} ${p.cat}`).includes(q)));
    return {
      title: 'Inventario', actions: btn('Exportar', 'export', { i: 'download', c: 'deep', d: 'data-n="inventario"' }) + btn('Nuevo producto', 'edit-product', { i: 'plus', c: 'white' }), hero: invTabs('inventario'),
      body: `<div class="tools">${brandChips('inv.brand', f.brand)}${find('inv-q', f.q, 'Buscar producto')}</div>
        <p class="sumline"><b class="num">${sum(list, p => p.total)}</b> piezas. Valen <b class="num">${money(sum(list, p => p.total * p.price))}</b> a precio de venta y costaron <b class="num">${money(sum(list, p => p.total * p.cost))}</b>.</p>
        ${list.length ? `<div class="scroll"><table><thead><tr><th>Producto</th><th>Marca</th><th>Tallas</th><th class="r">Hay</th><th class="r">Costo</th><th class="r">Precio</th><th></th></tr></thead><tbody>${list.map(p => `<tr data-act="edit-product" data-id="${p.id}"><td><div class="who"><span class="wear">${garment(p.cat)}</span><b>${esc(p.name)}</b></div></td><td>${esc(p.brand)}</td><td><div class="sizes">${Object.entries(p.stock).map(([z, n]) => `<span class="${n ? '' : 'zero'}">${esc(z)} <b class="num">${n}</b></span>`).join('')}</div></td><td class="r">${p.low ? `<span class="pill ${p.out ? 'late' : 'warn'}">${i('alert')}${p.out ? 'Agotado' : p.total}</span>` : `<b class="num">${p.total}</b>`}</td><td class="r num">${money(p.cost)}</td><td class="r num">${money(p.price)}</td><td class="r">${btn('Entrada', 'stock', { c: 'sm ghost', d: `data-id="${p.id}"` })}</td></tr>`).join('')}</tbody></table></div>` : empty('No hay productos así', 'Prueba con otra marca o agrega uno nuevo.')}`,
    };
  };
  V.conteo = () => {
    const d = SC.draft(), closed = SC.countDone(), all = SC.products(), lines = SC.countLines(), n = d.done.length, diff = sum(lines, l => l.diff), val = sum(lines, l => l.diff * SC.by('products', l.pid).cost), started = n > 0;
    const hist = [...SC.S.counts].sort((a, b) => b.week.localeCompare(a.week)), sg = x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x);
    const history = `<section><h2>Conteos anteriores</h2><div class="scroll"><table><thead><tr><th>Semana</th><th class="r">Productos</th><th class="r">Diferencia</th><th class="r">Valor</th><th>Qué faltó o sobró</th></tr></thead><tbody>${hist.map(c => `<tr><td>${SC.weekLabel(c.week)}</td><td class="r num">${c.products}</td><td class="r num">${sg(c.diff)}</td><td class="r num">${money(c.value)}</td><td>${c.lines.map(l => { const p = SC.by('products', l.pid); return p ? `${esc(p.name)} ${esc(p.brand)}, talla ${esc(l.size)}: ${sg(l.diff)}` : ''; }).filter(Boolean).join('<br>') || 'Todo cuadró'}</td></tr>`).join('')}</tbody></table></div></section>`;
    return {
      title: 'Inventario', actions: started ? btn('Cerrar conteo', 'close-count', { i: 'check', c: 'white' }) : '', hero: invTabs('conteo'),
      body: closed && !started && !ui.recount ? `<div class="done">${i('check')}<div><h2>El conteo de esta semana está cerrado</h2><p>Se contaron ${closed.products} productos y la diferencia fue de ${sg(closed.diff)} ${Math.abs(closed.diff) === 1 ? 'pieza' : 'piezas'} (${money(closed.value)}).</p></div>${btn('Contar otra vez', 'recount', { c: 'ghost' })}</div>${history}`
        : `<div class="cprog"><div><p><b class="fig">${n} de ${all.length}</b> productos contados</p>${meter(n / all.length * 100)}</div><p>Diferencia: <b class="num ${diff < 0 ? 'lt' : ''}">${sg(diff)} ${Math.abs(diff) === 1 ? 'pieza' : 'piezas'}</b> (${money(val)})</p></div>
        <p class="dim hint">Escribe lo que contaste en cada talla. Si está igual, solo marca «Está completo».</p>
        ${SC.brands().map(b => `<section class="cbrand"><h2>${esc(b.brand)}</h2>${all.filter(p => p.brand === b.brand).map(p => { const ok = d.done.includes(p.id); return `<div class="cnt ${ok ? 'ok' : ''}"><span class="wear">${garment(p.cat)}</span><div class="cn"><b>${esc(p.name)}</b><small>Deberían quedar ${p.total}</small></div><div class="csz">${Object.keys(p.stock).map((z, k) => { const v = SC.counted(p.id, z), df = v - p.stock[z]; return `<div class="stp ${df ? 'df' : ''}"><label for="ct-${p.id}-${k}">${esc(z)}${df ? ` <em>${sg(df)}</em>` : ''}</label><div><button type="button" data-act="cnt" data-id="${p.id}" data-z="${esc(z)}" data-n="-1" aria-label="Uno menos, talla ${esc(z)}">${i('minus')}</button><input id="ct-${p.id}-${k}" class="num" inputmode="numeric" value="${v}" data-cnt="${p.id}" data-z="${esc(z)}"><button type="button" data-act="cnt" data-id="${p.id}" data-z="${esc(z)}" data-n="1" aria-label="Uno más, talla ${esc(z)}">${i('plus')}</button></div></div>`; }).join('')}</div><button type="button" class="mark" data-act="cnt-ok" data-id="${p.id}" aria-pressed="${ok}">${i('check')}<span>${ok ? 'Contado' : 'Está completo'}</span></button></div>`; }).join('')}</section>`).join('')}${history}`,
    };
  };
  V.movimiento = () => {
    const w = ui.wk, now = SC.thisWeek(), b = SC.brands(w), tot = k => sum(b, x => x[k]), sg = x => x ? (x > 0 ? '+' : '−') + Math.abs(x) : '0';
    return {
      title: 'Inventario', actions: '', hero: invTabs('movimiento'),
      body: `<div class="tools"><div class="step in"><button type="button" data-act="wk" data-n="-1" aria-label="Semana anterior">${i('left')}</button><div><b>${SC.weekName(w)}</b><small>${SC.weekLabel(w)}</small></div><button type="button" data-act="wk" data-n="1" aria-label="Semana siguiente" ${w >= now ? 'disabled' : ''}>${i('right')}</button></div></div>
        <div class="scroll"><table class="mov"><thead><tr><th>Marca</th><th class="r">Había</th><th class="r">Entró</th><th class="r">Se vendió</th><th class="r">Ajuste</th><th class="r">Quedó</th></tr></thead><tbody>${b.map(x => `<tr class="bh"><th>${esc(x.brand)}</th>${['open', 'entered', 'sold', 'adj', 'close'].map(k => `<td class="r num">${k === 'sold' && x[k] ? '−' + x[k] : k === 'entered' || k === 'adj' ? sg(x[k]) : x[k]}</td>`).join('')}</tr>${SC.products(w).filter(p => p.brand === x.brand && (p.entered || p.sold || p.adj)).map(p => `<tr class="sub"><td>${esc(p.name)}</td><td class="r num">${p.open}</td><td class="r num">${sg(p.entered)}</td><td class="r num">${p.sold ? '−' + p.sold : 0}</td><td class="r num">${sg(p.adj)}</td><td class="r num">${p.close}</td></tr>`).join('')}`).join('')}</tbody><tfoot><tr><th>Total</th><td class="r num">${tot('open')}</td><td class="r num">${sg(tot('entered'))}</td><td class="r num">${tot('sold') ? '−' + tot('sold') : 0}</td><td class="r num">${sg(tot('adj'))}</td><td class="r num">${tot('close')}</td></tr></tfoot></table></div>`,
    };
  };

  V.ventas = () => {
    const l = SC.sales();
    return {
      title: 'Ventas', actions: btn('Nueva venta', 'go', { i: 'plus', c: 'white', d: 'data-to="nueva-venta"' }),
      body: `<div class="scroll"><table class="vt"><thead><tr><th>Fecha</th><th>Cliente</th><th>Productos</th><th>Forma de pago</th><th class="r">Total</th></tr></thead><tbody>${l.map(v => `<tr ${v.client ? `data-act="client" data-id="${v.clientId}"` : ''}><td class="nw">${SC.relDate(v.date)}</td><td>${v.client ? `<b>${esc(v.client.name)}</b><small>${esc(SC.by('companies', v.client.companyId)?.name)}</small>` : '<span class="dim">Venta al público</span>'}</td><td>${v.items.map(x => `${x.qty > 1 ? x.qty + ' × ' : ''}${esc(x.name)} ${esc(x.brand)}${x.size === 'Única' ? '' : `, talla ${esc(x.size)}`}`).join('<br>')}</td><td>${v.weeks ? `${plural(v.weeks, 'semana', 'semanas')} de ${money(v.quota)}${v.down ? `<small>Enganche ${money(v.down)}</small>` : '<small>Sin enganche</small>'}` : 'De contado'}</td><td class="r num"><b>${money(v.total)}</b></td></tr>`).join('')}</tbody></table></div>`,
    };
  };

  const saleTotals = () => { const s = ui.sale, total = sum(s.items, x => x.price * x.qty), down = s.credit ? Math.min(Number(s.down) || 0, total) : total, weeks = s.credit ? Number(s.weeks) : 0; return { total, down, weeks, credit: total - down, quota: SC.quotaFor(total - down, weeks) }; };
  V['nueva-venta'] = () => {
    const s = ui.sale, f = ui.cat, q = SC.norm(f.q), t = saleTotals(), c = s.clientId ? SC.client(s.clientId) : null, inCart = (pid, z) => sum(s.items.filter(x => x.pid === pid && x.size === z), x => x.qty);
    const list = SC.products().filter(p => (!f.brand || p.brand === f.brand) && (!q || SC.norm(`${p.name} ${p.brand} ${p.cat}`).includes(q)));
    return {
      title: 'Nueva venta', actions: btn('Ver ventas', 'go', { c: 'deep', d: 'data-to="ventas"' }),
      body: `<div class="pos"><div><div class="tools">${brandChips('cat.brand', f.brand)}${find('cat-q', f.q, 'Buscar producto')}</div><p class="dim hint">Elige la talla para agregarla a la venta.</p>
        <div class="cat">${list.map(p => `<article class="${p.out ? 'out' : ''}"><span class="wear">${garment(p.cat)}</span><div><b>${esc(p.name)}</b><small>${esc(p.brand)}</small></div><strong class="num">${money(p.price)}</strong><div class="pick">${Object.entries(p.stock).map(([z, n]) => { const left = n - inCart(p.id, z); return `<button type="button" data-act="add" data-id="${p.id}" data-z="${esc(z)}" ${left <= 0 ? 'disabled' : ''} title="Quedan ${left}">${esc(z)}</button>`; }).join('')}</div></article>`).join('')}</div></div>
        <aside class="ticket"><h2>Nota de venta</h2><label class="fld">Cliente<select id="sale-client" data-b="sale.clientId">${opts([['', 'Venta al público'], ...SC.clients().map(x => [x.id, `${x.name}, ${x.company?.name || ''}`])], s.clientId)}</select></label>${c && c.balance > 0 ? `<p class="note ${c.late ? 'late' : ''}">Ya debe ${money(c.balance)}${c.late ? ` y tiene ${plural(c.late, 'semana atrasada', 'semanas atrasadas')}` : ''}.</p>` : ''}
        ${s.items.length ? `<ul class="items">${s.items.map((x, n) => `<li><div><b>${esc(x.name)}</b><small>${esc(x.brand)}${x.size === 'Única' ? '' : `, talla ${esc(x.size)}`}</small></div><div class="qty"><button type="button" data-act="qty" data-n="${n}" data-d="-1" aria-label="Quitar uno">${i(x.qty > 1 ? 'minus' : 'trash')}</button><b class="num">${x.qty}</b><button type="button" data-act="qty" data-n="${n}" data-d="1" aria-label="Agregar uno" ${inCart(x.pid, x.size) >= SC.by('products', x.pid).stock[x.size] ? 'disabled' : ''}>${i('plus')}</button></div><b class="num r">${money(x.price * x.qty)}</b></li>`).join('')}</ul>` : '<p class="blank">Todavía no hay productos.</p>'}
        <div class="seg" role="group" aria-label="Forma de venta"><button type="button" data-act="credit" data-v="1" aria-pressed="${s.credit}">En abonos</button><button type="button" data-act="credit" data-v="" aria-pressed="${!s.credit}">De contado</button></div>
        ${s.credit ? `<div class="pair"><label class="fld">Enganche<input id="sale-down" data-b="sale.down" inputmode="decimal" placeholder="$0" value="${esc(s.down)}"></label><label class="fld">Semanas<input id="sale-weeks" data-b="sale.weeks" type="number" min="1" max="52" value="${esc(s.weeks)}"></label></div>` : ''}
        ${!s.credit || Number(s.down) > 0 ? `<label class="fld">Recibido en<select id="sale-method" data-b="sale.method">${opts(SC.METHODS.map(m => [m, m]), s.method)}</select></label>` : ''}
        <dl class="tot"><div><dt>Total</dt><dd class="fig num">${money(t.total)}</dd></div>${s.credit ? `<div class="q"><dt>Cuota por semana</dt><dd class="fig num">${money(t.quota)}</dd></div>` : ''}</dl>
        ${s.credit && !s.clientId && s.items.length ? '<p class="note">Para vender en abonos, elige un cliente.</p>' : ''}${btn(s.credit ? 'Guardar venta' : `Cobrar ${money(t.total)}`, 'save-sale', { c: 'wide', d: !s.items.length || (s.credit && (!s.clientId || !(t.weeks > 0))) ? 'disabled' : '' })}</aside></div>`,
    };
  };

  V.reportes = () => {
    const ws = SC.lastWeeks(ui.range), rows = ws.map(w => ({ w, t: SC.weekTotals(w), c: SC.cashCut(w) })), cut = rows[rows.length - 1].c, G = f => sum(rows, f), past = rows.slice(0, -1), goal = sum(past, r => r.t.goal), miss = sum(past, r => r.t.pending), bs = SC.brandSales(ws), top = SC.clients().filter(c => c.balance > 0).sort((a, b) => b.balance - a.balance).slice(0, 8);
    return {
      title: 'Reportes', actions: btn('Clientes', 'export', { i: 'download', c: 'deep', d: 'data-n="clientes"' }) + btn('Cobros', 'export', { i: 'download', c: 'deep', d: 'data-n="cobros"' }) + btn('Inventario', 'export', { i: 'download', c: 'deep', d: 'data-n="inventario"' }),
      body: `<div class="tools">${chips('range', [[4, 'Últimas 4 semanas'], [8, 'Últimas 8 semanas'], [12, 'Últimas 12 semanas']], ui.range)}</div>
        <dl class="kpis"><div><dt>Entró de dinero</dt><dd class="fig">${money(G(r => r.c.total))}</dd></div><div><dt>Vendido</dt><dd class="fig">${money(G(r => r.c.sold))}</dd></div><div><dt>Ganancia sobre lo vendido</dt><dd class="fig">${money(G(r => r.c.sold - r.c.cost))}</dd></div><div><dt>Cuotas pagadas a tiempo</dt><dd class="fig">${goal ? Math.round((goal - miss) / goal * 100) : 0}%</dd></div></dl>
        <div class="two"><section><h2>Cobrado por semana</h2>${weekChart(ws)}</section><section><h2>Corte de esta semana</h2><table class="cut"><tbody>${cut.methods.map(m => `<tr><td>${m.m}</td><td class="dim">${plural(m.n, 'pago', 'pagos')}</td><td class="r num"><b>${money(m.total)}</b></td></tr>`).join('')}</tbody><tfoot><tr><th colspan="2">Total recibido</th><td class="r num fig">${money(cut.total)}</td></tr></tfoot></table><p class="dim">${money(cut.abonos)} son abonos y ${money(cut.enganches)} son enganches y ventas de contado.</p></section></div>
        <div class="two"><section><h2>Ventas por marca</h2>${bs.length ? hbars(bs.map(b => ({ t: b.brand, v: b.total }))) : '<p class="dim">Sin ventas en estas semanas.</p>'}</section><section><h2>Los que más deben</h2><table><tbody>${top.map(c => `<tr data-act="client" data-id="${c.id}"><td><b>${esc(c.name)}</b><small>${esc(c.company?.name)}</small></td><td>${lateTag(c)}</td><td class="r num"><b>${money(c.balance)}</b></td></tr>`).join('')}</tbody></table></section></div>
        <section><h2>Semana por semana</h2><div class="scroll"><table><thead><tr><th>Semana</th><th class="r">Cuotas</th><th class="r">Cobrado</th><th class="r">Enganches y contado</th><th class="r">Vendido</th><th class="r">Piezas</th></tr></thead><tbody>${[...rows].reverse().map(r => `<tr><td>${SC.weekLabel(r.w)}</td><td class="r num">${money(r.t.goal)}</td><td class="r num">${money(r.t.collected)}</td><td class="r num">${money(r.c.enganches)}</td><td class="r num">${money(r.c.sold)}</td><td class="r num">${r.c.units}</td></tr>`).join('')}</tbody></table></div></section>`,
    };
  };

  V.ajustes = () => {
    const s = SC.S.settings, ex = SC.clients().find(c => c.pending) || SC.clients()[0];
    return {
      title: 'Ajustes',
      body: `<form class="setf" data-form="settings"><section><h2>Ventas en abonos</h2><label class="fld">Semanas que ofreces normalmente<input id="set-weeks" name="weeks" type="number" min="1" max="52" value="${s.weeks}"></label></section>
        <section><h2>Mensaje para recordar el pago</h2><label class="fld">Texto<textarea id="set-msg" name="message" rows="4">${esc(s.message)}</textarea></label><p class="dim">Usa {nombre}, {cuota} y {saldo}. El sistema pone los datos de cada cliente.</p>${ex ? `<p class="bubble" id="set-prev">${esc(SC.reminder(ex))}</p>` : ''}</section><button class="btn" type="submit"><span>Guardar ajustes</span></button></form>
        <section class="demo"><h2>Datos de muestra</h2><p>Los clientes, compañías y números de esta demostración son inventados. Lo que cambies se guarda en este navegador. Puedes volver al inicio cuando quieras.</p>${btn('Reiniciar la demostración', 'reset', { c: 'ghost', i: 'back' })}</section>`,
    };
  };

  /* ---------- Ventanas ---------- */
  const head = (t, s = '') => `<header class="dh"><div><h2 id="dlg-t">${t}</h2>${s ? `<p class="dim">${s}</p>` : ''}</div><button type="button" class="ib" data-act="close" aria-label="Cerrar">${i('x')}</button></header>`;
  const fld = (l, n, v, o = '') => `<label class="fld">${l}<input id="f-${n}" name="${n}" value="${esc(v ?? '')}" autocomplete="off" ${o}></label>`;
  const D = {
    client: { drawer: 1, live: 1, html: ({ id }) => {
      const c = SC.client(id); if (!c) return ''; const wks = SC.lastWeeks(8);
      return `${head(esc(c.name), `${esc(c.company?.name || 'Sin compañía')}, cliente desde el ${SC.shortDate(c.since)}`)}<div class="db">
        <div class="bal"><div><span>Saldo</span><b class="fig">${money(c.balance)}</b></div>${lateTag(c)}</div>${c.sold ? `${meter((c.sold - c.balance) / c.sold * 100)}<p class="dim">Ha pagado ${money(c.sold - c.balance)} de ${money(c.sold)}.${c.balance > 0 ? ` Su cuota es de ${money(c.quota || c.nextQ)} por semana.` : ''}${c.arrears ? ` <span class="lt">Trae ${money(c.arrears)} atrasados.</span>` : ''}</p>` : ''}
        <div class="acts">${c.balance > 0 ? btn('Registrar pago', 'pay', { i: 'cash', d: `data-id="${c.id}"` }) : ''}${btn('Venderle', 'sell', { i: 'bag', c: 'ghost', d: `data-id="${c.id}"` })}${c.balance > 0 ? btn('Recordarle', 'remind', { i: 'chat', c: 'ghost', d: `data-id="${c.id}"` }) : ''}</div>
        <p class="tel">${i('phone')}<a href="tel:${esc(c.phone.replace(/\D/g, ''))}">${esc(c.phone)}</a></p>${c.notes ? `<p class="note">${esc(c.notes)}</p>` : ''}
        ${c.sold ? `<h3>Últimas 8 semanas</h3><ol class="punch">${wks.map(w => { const q = SC.week(c.id, w), k = q.status, n = k === 'none' || (k === 'ahead' && !q.paid); return `<li class="${n ? 'no' : STATUS[k].c}"><small>${SC.shortDate(w)}</small>${n ? '<span>–</span>' : i(STATUS[k].i)}<b class="num">${n ? '' : money(k === 'pending' || k === 'missed' ? q.quota : q.paid)}</b></li>`; }).join('')}</ol>` : ''}
        <h3>Pagos</h3>${c.payments.length ? `<ul class="log">${c.payments.slice(0, 12).map(p => `<li><span>${SC.relDate(p.date)}</span><span class="dim">${p.kind === 'enganche' ? 'Enganche' : 'Abono'}, ${esc(p.method)}</span><b class="num">${money(p.amount)}</b>${p.kind === 'abono' ? `<button type="button" class="ib s" data-act="unpay" data-id="${p.id}" aria-label="Borrar este pago">${i('trash')}</button>` : '<i></i>'}</li>`).join('')}</ul>` : '<p class="dim">Todavía no hay pagos.</p>'}
        <h3>Compras</h3>${c.sales.length ? `<ul class="buys">${c.sales.map(v => `<li><div>${v.items.map(x => `${x.qty > 1 ? x.qty + ' × ' : ''}${esc(x.name)} ${esc(x.brand)}`).join('<br>')}<small>${SC.relDate(v.date)}, ${v.weeks ? `${v.weeks} semanas de ${money(v.quota)}` : 'de contado'}</small></div><b class="num">${money(v.total)}</b></li>`).join('')}</ul>` : '<p class="dim">Todavía no ha comprado.</p>'}
        <footer>${btn('Editar datos', 'edit-client', { i: 'edit', c: 'text', d: `data-id="${c.id}"` })}${btn('Borrar cliente', 'del-client', { i: 'trash', c: 'text', d: `data-id="${c.id}"` })}</footer></div>`; } },
    company: { drawer: 1, live: 1, html: ({ id }) => {
      const c = SC.company(id); if (!c) return '';
      return `${head(esc(c.name), `${DIAL[c.day]}, ${esc(c.place)}`)}<div class="db"><div class="bal"><div><span>Te deben</span><b class="fig">${money(c.owed)}</b></div>${c.lateN ? `<span class="pill late">${i('alert')}${plural(c.lateN, 'atrasado', 'atrasados')}</span>` : pill('ahead')}</div>${meter(c.pct)}<p class="dim">Esta semana van ${money(c.collected)} de ${money(c.goal)}.</p>
        <h3>${plural(c.list.length, 'cliente', 'clientes')}</h3><ul class="log cl">${[...c.list].sort((a, b) => b.balance - a.balance).map(x => `<li data-act="client" data-id="${x.id}" tabindex="0" role="button"><span><b>${esc(x.name)}</b><small>${esc(x.phone)}</small></span>${x.quota ? pill(x.status) : lateTag(x)}<b class="num">${money(x.balance)}</b></li>`).join('')}</ul>
        <footer>${btn('Editar compañía', 'edit-company', { i: 'edit', c: 'text', d: `data-id="${c.id}"` })}${btn('Agregar cliente aquí', 'edit-client', { i: 'plus', c: 'text', d: `data-co="${c.id}"` })}</footer></div>`; } },
    pay: { html: ({ id, w }) => {
      const c = id ? SC.client(id) : null, past = w && w !== SC.thisWeek(), q = c && SC.week(c.id, w || SC.thisWeek());
      if (!c) { const l = SC.clients().filter(x => x.balance > 0); return `${head('Registrar pago', '¿Quién te está pagando?')}<div class="db">${find('pick-q', '', 'Escribe el nombre')}<ul class="log cl" id="pick">${l.map(x => `<li data-act="pay" data-id="${x.id}" data-s="${esc(SC.norm(x.name + ' ' + x.company?.name))}" tabindex="0" role="button"><span><b>${esc(x.name)}</b><small>${esc(x.company?.name)}</small></span><b class="num">${money(x.pending || x.balance)}</b></li>`).join('')}</ul></div>`; }
      const base = q.pending || Math.min(c.quota || c.nextQ, c.balance), quick = [...new Map([[base, 'Cuota'], ...(c.arrears ? [[Math.min(c.balance, base + c.arrears), 'Con lo atrasado']] : []), [c.balance, 'Todo el saldo']].filter(x => x[0] > 0).map(x => [x[0], x])).values()];
      return `${head('Registrar pago', `${esc(c.name)}, ${esc(c.company?.name || '')}`)}<form class="db" data-form="pay" data-id="${c.id}"><label class="amt"><span>Cantidad</span><span class="cash"><i>$</i><input id="f-amount" name="amount" inputmode="decimal" required value="${base}" autocomplete="off"></span></label>
        <div class="quick">${quick.map(([v, t]) => `<button type="button" data-act="amt" data-v="${v}"><b class="num">${money(v)}</b><small>${t}</small></button>`).join('')}</div>
        <div class="fld">Cómo te pagó<div class="seg" role="radiogroup" aria-label="Cómo te pagó">${SC.METHODS.map((m, n) => `<label><input type="radio" name="method" id="f-m${n}" value="${m}" ${n ? '' : 'checked'}><span>${m}</span></label>`).join('')}</div></div><label class="fld">Fecha<select id="f-date" name="date">${opts(payDays(past ? w : ''), past ? SC.addDays(w, c.company?.day || 0) : SC.today())}</select></label>
        <p class="dim" id="after">Le quedarán ${money(c.balance - base)} de saldo.</p><button class="btn wide" type="submit"><span>Guardar pago</span></button></form>`; } },
    remind: { html: ({ id }) => { const c = SC.client(id), t = SC.reminder(c); return `${head('Recordar el pago', `${esc(c.name)}, ${esc(c.phone)}`)}<div class="db"><textarea id="f-remind" rows="5" aria-label="Mensaje">${esc(t)}</textarea><div class="acts"><a class="btn" id="wa" target="_blank" rel="noopener" href="${esc(SC.wa(c.phone, t))}">${i('chat')}<span>Abrir WhatsApp</span></a>${btn('Copiar mensaje', 'copy-msg', { i: 'copy', c: 'ghost' })}</div></div>`; } },
    editClient: { html: ({ id, co }) => { const c = id ? SC.by('clients', id) : {}; return `${head(id ? 'Editar cliente' : 'Nuevo cliente')}<form class="db" data-form="client" data-id="${id || ''}">${fld('Nombre completo', 'name', c.name, 'required')}${fld('Teléfono', 'phone', c.phone, 'type="tel" required placeholder="(209) 555-0100"')}<label class="fld">Compañía donde trabaja<select id="f-companyId" name="companyId" required>${opts(SC.S.companies.map(x => [x.id, x.name]), c.companyId || co)}</select></label><label class="fld">Notas<textarea id="f-notes" name="notes" rows="2">${esc(c.notes || '')}</textarea></label><button class="btn wide" type="submit"><span>${id ? 'Guardar cambios' : 'Agregar cliente'}</span></button></form>`; } },
    editCompany: { html: ({ id }) => { const c = id ? SC.by('companies', id) : { day: 0 }; return `${head(id ? 'Editar compañía' : 'Nueva compañía')}<form class="db" data-form="company" data-id="${id || ''}">${fld('Nombre', 'name', c.name, 'required')}${fld('Dónde cobras', 'place', c.place, 'placeholder="Portón, comedor, oficina"')}<label class="fld">Día que pasas a cobrar<select id="f-day" name="day">${opts(DIAL.map((d, n) => [n, d]), c.day)}</select></label><button class="btn wide" type="submit"><span>${id ? 'Guardar cambios' : 'Agregar compañía'}</span></button></form>`; } },
    editProduct: { html: ({ id }) => { const p = id ? SC.by('products', id) : { cat: 'Playera', min: 4 }; return `${head(id ? 'Editar producto' : 'Nuevo producto')}<form class="db" data-form="product" data-id="${id || ''}">${fld('Nombre', 'name', p.name, 'required')}<div class="pair">${fld('Marca', 'brand', p.brand, 'required list="brands"')}<label class="fld">Tipo<select id="f-cat" name="cat" ${id ? 'disabled' : ''}>${opts(SC.CATS.map(x => [x, x]), p.cat)}</select></label></div><datalist id="brands">${SC.brands().map(b => `<option value="${esc(b.brand)}">`).join('')}</datalist><div class="pair three">${fld('Costo', 'cost', p.cost, 'inputmode="decimal" required')}${fld('Precio', 'price', p.price, 'inputmode="decimal" required')}${fld('Avisar si quedan', 'min', p.min, 'type="number" min="0" required')}</div>${id ? '' : `<div id="sizes">${sizeInputs(p.cat)}</div>`}<button class="btn wide" type="submit"><span>${id ? 'Guardar cambios' : 'Agregar producto'}</span></button></form>`; } },
    stock: { html: ({ id }) => { const p = SC.product(id); return `${head('Entrada de mercancía', `${esc(p.name)}, ${esc(p.brand)}. Hay ${p.total}.`)}<form class="db" data-form="stock" data-id="${id}"><p class="dim">¿Cuántas piezas llegaron de cada talla?</p>${sizeInputs(p.cat, p.stock)}<button class="btn wide" type="submit"><span>Sumar al inventario</span></button></form>`; } },
    ask: { html: ({ t, s, yes, a, id }) => `${head(t)}<div class="db"><p>${s}</p><div class="acts">${btn(yes, a, { d: `data-id="${id || ''}" data-yes="1"` })}${btn('Cancelar', 'close', { c: 'ghost' })}</div></div>` },
  };
  const payDays = w => (w ? Array.from({ length: 7 }, (_, n) => SC.addDays(w, 6 - n)) : Array.from({ length: 14 }, (_, n) => SC.addDays(SC.today(), -n))).map(d => [d, d === SC.today() ? 'Hoy, ' + SC.longDate(d) : SC.longDate(d)[0].toUpperCase() + SC.longDate(d).slice(1)]);
  const sizeInputs = (cat, stock) => `<div class="szs">${(stock ? Object.keys(stock) : SC.sizesFor(cat)).map((z, n) => `<label class="fld">${esc(z)}${stock ? ` <small>hay ${stock[z]}</small>` : ''}<input id="f-z${n}" name="z:${esc(z)}" inputmode="numeric" placeholder="0" autocomplete="off"></label>`).join('')}</div>`;
  function open(name, p = {}) { ui.dlg = { name, p }; const d = D[name]; dlg.className = d.drawer ? 'drawer' : 'modal'; dlg.innerHTML = d.html(p); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; const f = $('#f-amount,#pick-q,#f-name', dlg); if (f) { f.focus(); f.select?.(); } }
  function close() { ui.dlg = null; if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', () => { if (!dlg.open) ui.dlg = null; });
  dlg.addEventListener('pointerdown', e => { if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(); } });

  let tt; function toast(t, undo) { toastEl.innerHTML = `<span>${esc(t)}</span>${undo ? '<button type="button" data-act="undo">Deshacer</button>' : ''}`; try { toastEl.hidePopover(); } catch { } toastEl.showPopover?.(); clearTimeout(tt); tt = setTimeout(() => { try { toastEl.hidePopover(); } catch { } }, 6000); }

  /* ---------- Pintar ---------- */
  function paint() {
    const v = V[ui.route](), cur = PARENT[ui.route] || ui.route, a = document.activeElement, keep = a && a.id && app.contains(a) ? { id: a.id, s: a.selectionStart, e: a.selectionEnd } : null, sx = $('#led-s')?.scrollLeft;
    const late = SC.totals().lateN;
    app.innerHTML = `<div class="shell"><nav class="side" aria-label="Menú"><a class="mark-l" href="#inicio">${logo()}<span><b>Sports</b><b>El Chapulín</b></span></a><ul>${NAV.map(([k, t, ic]) => `<li><a href="#${k}" ${k === cur ? 'aria-current="page"' : ''}>${i(ic)}<span>${t}</span>${k === 'cobros' && late ? `<em class="num" title="Clientes atrasados">${late}</em>` : ''}</a></li>`).join('')}</ul><div class="hop">${logo()}</div><p>Demostración con datos de muestra</p></nav>
      <div class="main"><div class="band"><div class="top"><div class="gfind">${find('find', ui.find, 'Buscar cliente o producto')}<div id="found"></div></div><claude-share></claude-share></div><div class="ttl"><h1>${v.title}</h1><div class="acts">${v.actions || ''}</div></div>${v.hero || ''}</div><main class="body">${v.body}</main></div></div>`;
    if (keep) { const el = document.getElementById(keep.id); if (el) { el.focus({ preventScroll: true }); try { el.setSelectionRange(keep.s, keep.e); } catch { } } }
    if (sx) $('#led-s').scrollLeft = sx; found();
  }
  function found() {
    const box = $('#found'), q = SC.norm(ui.find); if (!q) { box.innerHTML = ''; return; }
    const c = SC.clients().filter(x => SC.norm(`${x.name} ${x.phone}`).includes(q)).slice(0, 6), p = SC.products().filter(x => SC.norm(`${x.name} ${x.brand}`).includes(q)).slice(0, 4);
    box.innerHTML = `<div class="pop">${c.map(x => `<button type="button" data-act="client" data-id="${x.id}"><span class="ava">${SC.initials(x.name)}</span><span><b>${esc(x.name)}</b><small>${esc(x.company?.name)}</small></span><b class="num">${money(x.balance)}</b></button>`).join('')}${p.map(x => `<button type="button" data-act="edit-product" data-id="${x.id}"><span class="wear">${garment(x.cat)}</span><span><b>${esc(x.name)}</b><small>${esc(x.brand)}</small></span><b class="num">Hay ${x.total}</b></button>`).join('') || (c.length ? '' : '<p>No hay resultados.</p>')}</div>`;
  }
  const set = (path, v) => { const k = path.split('.'), l = k.pop(), o = k.reduce((x, y) => x[y], ui); o[l] = v; };

  /* ---------- Acciones de la pantalla ---------- */
  const A = {
    go: d => { location.hash = d.to; }, close, undo: () => { act.undo(); toast('Listo, se deshizo el cambio.'); },
    chip: d => { set(d.g, d.g === 'range' ? Number(d.v) : d.v); paint(); },
    wk: d => { ui.wk = SC.addDays(ui.wk, 7 * d.n); if (ui.wk > SC.thisWeek()) ui.wk = SC.thisWeek(); paint(); },
    route: d => { ui.pay = { q: '', f: 'todos', co: String(d.id) }; ui.wk = SC.thisWeek(); location.hash = 'cobros'; },
    client: d => { ui.find = ''; const f = $('#find'); if (f) { f.value = ''; found(); } open('client', { id: d.id }); }, company: d => open('company', { id: d.id }),
    pay: d => open('pay', { id: d.id, w: d.w }), amt: d => { const f = $('#f-amount'); f.value = d.v; f.dispatchEvent(new Event('input', { bubbles: true })); },
    unpay: d => { act.removePayment(d.id); toast('Pago borrado.', 1); }, remind: d => open('remind', { id: d.id }),
    'copy-msg': async () => toast(await SC.copy($('#f-remind').value) ? 'Mensaje copiado.' : 'No se pudo copiar. Selecciona el texto y cópialo.'),
    sell: d => { ui.sale = { ...emptySale(), clientId: String(d.id) }; close(); location.hash === '#nueva-venta' ? paint() : location.hash = 'nueva-venta'; },
    'edit-client': d => open('editClient', { id: d.id, co: d.co }), 'edit-company': d => open('editCompany', { id: d.id }), 'edit-product': d => { ui.find = ''; const f = $('#find'); if (f) { f.value = ''; found(); } open('editProduct', { id: d.id }); }, stock: d => open('stock', { id: d.id }),
    'del-client': d => { const c = SC.client(d.id); if (!d.yes) return open('ask', { t: `¿Borrar a ${esc(c.name)}?`, s: c.balance > 0 ? `Todavía te debe ${money(c.balance)}. Si lo borras, ese saldo ya no aparecerá en tus cuentas.` : 'Se quitará de tu lista de clientes.', yes: 'Borrar cliente', a: 'del-client', id: d.id }); act.removeClient(d.id); close(); toast('Cliente borrado.', 1); },
    export: async d => toast(await SC.exportTable(d.n)),
    cnt: d => act.setCount(d.id, d.z, SC.counted(d.id, d.z) + Number(d.n)), 'cnt-ok': d => act.toggleCount(d.id), recount: () => { ui.recount = true; paint(); },
    'close-count': d => { const n = SC.draft().done.length, t = SC.S.products.length; if (!d.yes) return open('ask', { t: '¿Cerrar el conteo?', s: n < t ? `Faltan ${t - n} productos por contar. Esos se quedan como están.` : 'Ya contaste todos los productos. El inventario quedará con las cantidades que escribiste.', yes: 'Cerrar conteo', a: 'close-count' }); ui.recount = false; act.closeCount(); close(); toast('Conteo cerrado. El inventario ya está al día.', 1); },
    add: d => { const p = SC.by('products', d.id), x = ui.sale.items.find(y => y.pid === p.id && y.size === d.z); x ? x.qty++ : ui.sale.items.push({ pid: p.id, name: p.name, brand: p.brand, size: d.z, qty: 1, price: p.price }); paint(); },
    qty: d => { const x = ui.sale.items[d.n]; x.qty += Number(d.d); if (x.qty < 1) ui.sale.items.splice(d.n, 1); paint(); }, credit: d => { ui.sale.credit = !!d.v; paint(); },
    'save-sale': () => { const s = ui.sale, t = saleTotals(), v = act.addSale({ clientId: s.clientId, items: s.items, down: t.down, weeks: t.weeks, method: s.method }); ui.sale = emptySale(); location.hash = 'ventas'; if (v.clientId) open('client', { id: v.clientId }); toast(`Venta guardada: ${money(v.total)}.`, 1); },
    reset: d => { if (!d.yes) return open('ask', { t: '¿Reiniciar la demostración?', s: 'Se borran tus cambios y regresan los datos de muestra.', yes: 'Reiniciar', a: 'reset' }); act.reset(); ui.sale = emptySale(); close(); toast('La demostración está como nueva.'); },
  };
  const F = {
    pay: (v, id) => { const n = Number(v.amount), c = SC.client(id); if (!(n > 0)) return bad('#f-amount', 'Escribe una cantidad mayor a cero.'); if (n > c.balance) return bad('#f-amount', `Solo debe ${money(c.balance)}.`); act.pay({ clientId: id, amount: n, method: v.method, date: v.date }); close(); toast(`${c.name.split(' ')[0]} pagó ${money(n)}. Le quedan ${money(c.balance - n)}.`, 1); },
    client: (v, id) => { const d = { ...v, companyId: Number(v.companyId) }; if (id) d.id = Number(id); const c = act.saveClient(d); open('client', { id: c.id }); toast(id ? 'Cambios guardados.' : 'Cliente agregado.', 1); },
    company: (v, id) => { act.saveCompany({ ...(id ? { id: Number(id) } : {}), name: v.name, place: v.place, day: Number(v.day) }); close(); toast('Compañía guardada.', 1); },
    product: (v, id) => { const p = { name: v.name.trim(), brand: v.brand.trim(), cost: Number(v.cost), price: Number(v.price), min: Number(v.min) }; if (!(p.price > 0) || !(p.cost >= 0)) return bad('#f-price', 'Revisa el costo y el precio.'); if (id) p.id = Number(id); else { p.cat = v.cat; p.stock = {}; Object.entries(v).forEach(([k, x]) => { if (k.startsWith('z:')) p.stock[k.slice(2)] = Math.max(0, Math.round(Number(x)) || 0); }); } act.saveProduct(p); close(); toast(id ? 'Cambios guardados.' : 'Producto agregado.', 1); },
    stock: (v, id) => { const q = Object.fromEntries(Object.entries(v).map(([k, x]) => [k.slice(2), x])), n = sum(Object.values(q), x => Math.max(0, Math.round(Number(x)) || 0)); if (!n) return bad('#f-z0', 'Escribe cuántas piezas llegaron.'); act.addStock(id, q); close(); toast(`Entraron ${plural(n, 'pieza', 'piezas')}.`, 1); },
    settings: v => { act.saveSettings({ weeks: Math.max(1, Number(v.weeks) || 10), message: v.message }); ui.sale.weeks = SC.S.settings.weeks; toast('Ajustes guardados.', 1); },
  };
  const bad = (s, t) => { const el = $(s, dlg); $('.err', dlg)?.remove(); el.closest('label').insertAdjacentHTML('beforeend', `<small class="err" role="alert">${t}</small>`); el.focus(); };

  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el) { e.preventDefault(); A[el.dataset.act]?.(el.dataset); } else if (ui.find && !e.target.closest('.gfind')) { ui.find = ''; $('#find').value = ''; found(); } });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-act]:not(button)')) { e.preventDefault(); A[e.target.dataset.act]?.(e.target.dataset); } if (e.key === '/' && !e.target.matches('input,textarea,select') && !dlg.open) { e.preventDefault(); $('#find').focus(); } if (e.key === 'Enter' && e.target.id === 'find') $('#found button')?.click(); });
  document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; F[f.dataset.form]?.(Object.fromEntries(new FormData(f)), f.dataset.id); });
  document.addEventListener('input', e => {
    const t = e.target, map = { 'pay-q': 'pay.q', 'cli-q': 'cli.q', 'inv-q': 'inv.q', 'cat-q': 'cat.q' };
    if (t.id === 'find') { ui.find = t.value; found(); } else if (map[t.id]) { set(map[t.id], t.value); paint(); }
    else if (t.id === 'pick-q') { const q = SC.norm(t.value); document.querySelectorAll('#pick li').forEach(l => l.hidden = !l.dataset.s.includes(q)); }
    else if (t.id === 'sale-down' || t.id === 'sale-weeks') { set(t.dataset.b, t.value); paint(); }
    else if (t.id === 'f-amount') { const c = SC.client(ui.dlg.p.id), n = Number(t.value) || 0; $('#after').textContent = n > c.balance ? `Es más de lo que debe (${money(c.balance)}).` : `Le quedarán ${money(c.balance - n)} de saldo.`; $('.err', dlg)?.remove(); }
    else if (t.id === 'f-remind') { $('#wa').href = SC.wa(SC.client(ui.dlg.p.id).phone, t.value); }
  });
  document.addEventListener('change', e => { const t = e.target; if (t.dataset.b && t.tagName === 'SELECT') { set(t.dataset.b, t.value); paint(); } else if (t.dataset.cnt) act.setCount(t.dataset.cnt, t.dataset.z, t.value); else if (t.id === 'f-cat' && $('#sizes')) $('#sizes').innerHTML = sizeInputs(t.value); });

  /* Avisos de campos vacíos en español, sin importar el idioma del navegador */
  document.addEventListener('invalid', e => { const t = e.target; t.setCustomValidity(''); if (!t.validity.valid) t.setCustomValidity(t.validity.valueMissing ? 'Completa este dato.' : 'Revisa este dato.'); }, true);
  document.addEventListener('input', e => e.target.setCustomValidity?.(''), true);

  /* Dato al pasar el cursor o enfocar una marca de la gráfica */
  const showTip = (el, x, y) => { tip.replaceChildren(); if (el.dataset.tiph) { const h = document.createElement('small'); h.textContent = el.dataset.tiph; tip.append(h); } el.dataset.tip.split('\n').forEach(r => { const [v, l] = r.split('|'), p = document.createElement('p'), b = document.createElement('b'); b.textContent = v; p.append(b, ' ' + (l || '')); tip.append(p); }); tip.hidden = false; const w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px'; tip.style.top = Math.max(8, y - tip.offsetHeight - 14) + 'px'; };
  document.addEventListener('pointermove', e => { const el = e.target.closest?.('[data-tip]'); el ? showTip(el, e.clientX, e.clientY) : tip.hidden = true; });
  document.addEventListener('focusin', e => { const el = e.target.closest('[data-tip]'); if (el && el.matches(':focus-visible')) { const r = el.getBoundingClientRect(); showTip(el, r.left + r.width / 2, r.top + 20); } else tip.hidden = true; });

  const route = () => { const r = location.hash.slice(1); const n = V[r] ? r : 'inicio', ch = n !== ui.route; ui.route = n; if (ch) { ui.wk = SC.thisWeek(); ui.find = ''; } paint(); if (ch) scrollTo(0, 0); };
  addEventListener('hashchange', route);
  SC.on(() => { paint(); if (ui.dlg && D[ui.dlg.name].live && dlg.open) { const h = D[ui.dlg.name].html(ui.dlg.p); h ? dlg.innerHTML = h : close(); } });

  /* Si se publica una versión nueva con la página abierta, se conserva lo que se estaba escribiendo */
  const start = d => { if (d?.ui) { ui = { ...ui, ...d.ui, dlg: null }; } route(); if (d?.ui?.dlg) { try { open(d.ui.dlg.name, d.ui.dlg.p); (d.f || []).forEach(([id, v]) => { const el = document.getElementById(id); if (el) el.type === 'radio' ? el.checked = v : el.value = v; }); } catch { close(); } } };
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ ui: { ...ui }, f: [...dlg.querySelectorAll('input[id],select[id],textarea[id]')].map(e => [e.id, e.type === 'radio' ? e.checked : e.value]) }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
