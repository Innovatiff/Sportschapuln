/* Versión de teléfono: pestañas, pantallas que se apilan, hojas que suben, teclado propio y deslizar para cobrar */
{
  const { esc, money, plural, sum, DIA, DIAL, STATUS, act } = SC, { i, garment, logo } = ICON;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stackEl = $('#stack'), tabsEl = $('#tabs'), sheetEl = $('#sheet'), shade = $('#shade'), toastEl = $('#toast');
  const buzz = n => { try { navigator.vibrate?.(n); } catch { } };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const TABS = [['inicio', 'Inicio', 'home'], ['cobros', 'Cobros', 'cash'], ['clientes', 'Clientes', 'users'], ['inventario', 'Inventario', 'box'], ['mas', 'Más', 'more']];
  const PARENT = { cliente: 'clientes', compania: 'companias', companias: 'mas', ventas: 'mas', reportes: 'mas', ajustes: 'mas', conteo: 'inventario', movimiento: 'inventario', vender: 'inicio', nota: 'vender' };
  const emptySale = credit => ({ clientId: '', items: [], down: '', cash: '', date: SC.today(), weeks: SC.S.settings.weeks, method: 'Efectivo', credit });
  const nextDay = () => { const t = SC.dow(SC.today()), days = SC.companies().map(c => c.day); return days.find(d => d >= t) ?? days[0] ?? t; };
  let ui = { pay: { day: nextDay(), f: 'faltan' }, wk: SC.thisWeek(), cli: { q: '', f: 'todos' }, inv: { q: '', brand: '' }, cat: { q: '', brand: '' }, sale: emptySale(true), ci: null, amt: '', fresh: true, method: 'Efectivo', rep: { k: 'semana', n: 0 }, ven: { k: 'mes', n: 0, f: 'todas', all: false }, all: false, cal: null, sheet: null };

  /* ---------- Piezas ---------- */
  const pill = (k, t) => { const s = STATUS[k]; return `<span class="pill ${s.c}">${i(s.i)}${t || s.t}</span>`; };
  const lateTag = c => c.balance <= 0 ? pill('none') : c.late ? `<span class="pill late">${i('alert')}${plural(c.late, 'semana', 'semanas')}</span>` : pill('ahead');
  const btn = (t, a, o = {}) => `<button type="button" class="btn ${o.c || ''}" data-act="${a}" ${o.d || ''}>${o.i ? i(o.i) : ''}${t}</button>`;
  const { opts, fld, what, terms } = PZ;
  const chips = (g, list, val) => `<div class="chips" role="group">${list.map(([v, t, n]) => `<button type="button" data-act="chip" data-g="${g}" data-v="${esc(v)}" aria-pressed="${String(v) === String(val)}">${esc(t)}${n != null ? ` <i>${n}</i>` : ''}</button>`).join('')}</div>`;
  const seg = (g, list, val) => `<div class="seg" role="group">${list.map(([v, t]) => `<button type="button" data-act="chip" data-g="${g}" data-v="${esc(v)}" aria-pressed="${String(v) === String(val)}">${t}</button>`).join('')}</div>`;
  const find = (id, val, ph) => `<label class="find">${i('search')}<input id="${id}" type="search" enterkeyhint="search" value="${esc(val)}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"></label>`;
  const meter = (p, c = '') => `<div class="meter ${c}"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
  const empty = (t, s, b = '') => `<div class="empty">${logo()}<b>${t}</b><p>${s}</p>${b}</div>`;
  const row = (o) => `<li><button type="button" class="row" data-act="${o.a}" ${o.d || ''}>${o.l || ''}<span class="t"><b>${o.t}</b>${o.s ? `<small>${o.s}</small>` : ''}</span>${o.r ? `<span class="e">${o.r}</span>` : ''}${o.go === 0 ? '' : i('right', 'go')}</button></li>`;
  const ava = c => `<span class="ava">${SC.initials(c.name)}</span>`, wear = p => `<span class="wear">${garment(p.cat)}</span>`;
  const thisCash = (w = SC.thisWeek()) => SC.report(w, SC.addDays(w, 6)), weeksOf = n => SC.lastWeeks(n).map(w => ({ from: w, to: SC.addDays(w, 6), label: SC.dayMonth(w), long: `Semana del ${SC.weekLabel(w)}` }));
  const legend = `<div class="legend">${PZ.PARTS.map(([k, t]) => `<span><i class="dot k-${k}"></i>${t}</span>`).join('')}</div>`;
  const sg = x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x);

  const hbars = rows => { const max = Math.max(...rows.map(r => r.v), 1); return `<ul class="hbars">${rows.map(r => `<li><span>${esc(r.t)}<b class="num">${r.l || money(r.v)}</b></span><i style="width:${r.v / max * 100}%"></i></li>`).join('')}</ul>`; };

  /* ---------- Pantallas ---------- */
  const V = {};
  V.inicio = () => {
    const t = SC.weekTotals(), C = thisCash(), H = SC.report(SC.today(), SC.today()), T = SC.totals(), cos = SC.companies(), td = SC.dow(SC.today()), low = SC.products().filter(p => p.low).sort((a, b) => a.total - b.total), day = nextDay(), dc = SC.draft().done.length, np = SC.products().length, closed = SC.countDone(), fresh = !SC.S.clients.length && !np && !SC.S.sales.length;
    const today = cos.filter(c => c.day === day), due = today.flatMap(c => c.list.filter(x => x.pending));
    return {
      home: 1, title: 'Sports El Chapulín',
      hero: `<div class="brand">${logo()}<span><b>Sports</b><b>El Chapulín</b></span>${NUBE.status()}</div><p>Entró esta semana</p><div class="fig big">${money(C.total)}</div>${PZ.parts(C, 'on')}<p>${H.total ? `Hoy entraron <b>${money(H.total)}</b>` : 'Hoy todavía no entra dinero'}</p>
        <div class="quick">${[['Cobrar', 'cash', 'pay'], ['Vender', 'bag', 'go', 'vender'], ['Cliente', 'users', 'edit-client'], ['Entrada', 'truck', 'stock-pick']].map(([n, ic, a, to]) => `<button type="button" data-act="${a}" ${to ? `data-to="${to}"` : ''}><span>${i(ic)}</span>${n}</button>`).join('')}</div>`,
      body: `${PZ.steps()}${fresh ? '' : `<div class="duo"><button type="button" data-act="debt"><small>Te deben</small><b class="fig">${money(T.owed)}</b><small>${plural(T.debtors, 'cliente', 'clientes')}</small></button><button type="button" data-act="late"><small>Atrasado</small><b class="fig lt">${money(T.arrears)}</b><small>${plural(T.lateN, 'cliente', 'clientes')}</small></button></div>
        ${cos.length ? `<section><header><h2>Ruta de la semana</h2><button type="button" class="lk" data-act="go" data-to="cobros">Ver cobros</button></header><div class="goal"><p><b>${money(t.collected)}</b> de ${money(t.goal)} en abonos</p>${meter(t.pct)}<p class="dim">${t.pending ? `Faltan ${money(t.pending)} de ${plural(t.dueN - t.paidN, 'persona', 'personas')}` : t.dueN ? 'Ya pagaron todos los que tocaban' : 'Esta semana no toca ninguna cuota'}</p></div><div class="route">${cos.map(c => `<button type="button" data-act="route" data-id="${c.day}" class="${c.day === td ? 'today' : ''}"><span>${c.day === td ? 'Hoy' : DIAL[c.day]}</span><b>${esc(c.name)}</b><small class="num">${money(c.collected)} de ${money(c.goal)}</small>${meter(c.pct, c.day === td ? 'on' : '')}</button>`).join('')}</div></section>
        <section><header><h2>${day === td ? 'Te toca cobrar hoy' : `Sigue el ${DIAL[day].toLowerCase()}`}</h2><button type="button" class="lk" data-act="route" data-id="${day}">Ver todos</button></header>${due.length ? `<ul class="list">${due.slice(0, 4).map(c => payRow(c)).join('')}</ul>` : `<p class="blank">No falta nadie en ${esc(today.map(c => c.name).join(' y '))}.</p>`}</section>` : ''}
        <section><header><h2>Dinero que entró</h2><button type="button" class="lk" data-act="go" data-to="reportes">Ver reportes</button></header>${PZ.flows(weeksOf(6)) ? legend + PZ.chart(weeksOf(6), true) : '<p class="blank">Cuando cobres o vendas de contado, aquí vas a ver lo que entró cada semana.</p>'}</section>
        ${np ? `<section><header><h2>Inventario</h2><button type="button" class="lk" data-act="go" data-to="inventario">Ver todo</button></header><button type="button" class="cta" data-act="go" data-to="conteo">${i('clip')}<span><b>${closed && !dc ? 'Conteo de la semana listo' : 'Conteo de la semana'}</b><small>${closed && !dc ? `${closed.products} productos contados` : `${dc} de ${np} productos contados`}</small></span>${i('right', 'go')}</button><ul class="list">${low.slice(0, 4).map(p => row({ a: 'product', d: `data-id="${p.id}"`, l: wear(p), t: esc(p.name), s: esc(p.brand), r: `<span class="pill ${p.out ? 'late' : 'warn'}">${i('alert')}${p.out ? 'Agotado' : `Quedan ${p.total}`}</span>`, go: 0 })).join('')}</ul></section>` : ''}`}`,
    };
  };
  /* Fila que se cobra al deslizar */
  const payRow = (c, w) => { const q = w ? SC.week(c.id, w) : c, can = q.pending > 0; return `<li class="${can ? 'sw' : ''}" data-id="${c.id}" ${w ? `data-w="${w}"` : ''} data-amt="${q.pending}">${can ? `<div class="under">${i('check')}Cobrar ${money(q.pending)}</div>` : ''}<button type="button" class="row" data-act="${can ? 'pay' : 'client'}" data-id="${c.id}" ${w ? `data-w="${w}"` : ''}>${ava(c)}<span class="t"><b>${esc(c.name)}</b><small>${c.late ? `<span class="lt">Debe ${plural(c.late, 'semana', 'semanas')}</span>` : c.off ? 'Ya lo borraste de tu lista' : `Saldo ${money(c.balance)}`}</small></span><span class="e"><b class="num">${money(can ? q.pending : q.paid)}</b>${pill(q.status)}</span></button></li>`; };

  V.cobros = () => {
    if (!SC.S.clients.length) return { title: 'Cobros', body: empty('Aquí vas a cobrar cada semana', 'Agrega a tus clientes y lo que ya te deben. Sus cuotas salen aquí, por compañía y por día.', btn('Agregar cliente', 'edit-client', { i: 'plus' })) };
    const f = ui.pay, w = ui.wk, now = SC.thisWeek(), t = SC.weekTotals(w), C = thisCash(w), extra = C.contado + C.enganches, cos = SC.companies(w), days = [...new Set(cos.map(c => c.day))].sort((a, b) => a - b), td = SC.dow(SC.today());
    if (f.day !== 'todos' && !days.includes(Number(f.day))) f.day = 'todos';
    const show = cos.filter(c => f.day === 'todos' || c.day === Number(f.day)), all = show.flatMap(c => [...c.list, ...c.gone.map(x => SC.client(x.id))].map(x => ({ ...x, q: SC.week(x.id, w) }))).filter(x => x.q.quota || x.q.paid), due = all.filter(x => x.q.pending > 0), ok = all.filter(x => !x.q.pending), list = f.f === 'faltan' ? due : ok;
    return {
      title: 'Cobros', right: `<button type="button" data-act="pay" aria-label="Registrar un pago">${i('plus')}</button>`,
      hero: `<div class="wk"><button type="button" data-act="wk" data-n="-1" aria-label="Semana anterior">${i('left')}</button><div><b>${SC.weekName(w)}</b><small>${SC.weekLabel(w)}</small></div><button type="button" data-act="wk" data-n="1" aria-label="Semana siguiente" ${w >= now ? 'disabled' : ''}>${i('right')}</button></div><div class="wp"><p><b class="fig">${money(t.collected)}</b> de ${money(t.goal)} en abonos</p><p>${t.paidN} de ${t.dueN} pagaron</p></div>${meter(t.pct, 'on')}${extra ? `<p class="also">Más ${money(extra)} de contado y enganches: <b>${money(C.total)}</b> en total</p>` : ''}`,
      body: `<div class="days" role="group">${['todos', ...days].map(d => `<button type="button" data-act="chip" data-g="pay.day" data-v="${d}" aria-pressed="${String(d) === String(f.day)}"><b>${d === 'todos' ? 'Todo' : DIA[d]}</b><small>${d === 'todos' ? plural(days.length, 'día', 'días') : SC.parseDay(SC.addDays(w, d))}</small>${d === td && w === now ? '<i></i>' : ''}</button>`).join('')}</div>
        ${seg('pay.f', [['faltan', `Faltan ${due.length}`], ['pagaron', `Pagaron ${ok.length}`]], f.f)}
        ${show.map(co => { const l = list.filter(c => c.companyId === co.id); return l.length ? `<section class="grp"><header><button type="button" data-act="company" data-id="${co.id}"><h2>${esc(co.name)}</h2>${co.place ? `<small>${i('pin')}${esc(co.place)}</small>` : ''}</button><span class="num"><b>${money(co.collected)}</b> de ${money(co.goal)}</span></header><ul class="list">${l.map(c => payRow(c, w)).join('')}</ul></section>` : ''; }).join('') || (!all.length ? empty('Aquí no toca cobrar esta semana', 'Las cuotas empiezan la semana después de cada venta en abonos.') : f.f === 'faltan' ? empty('¡Ya cobraste todo!', 'No falta nadie en esta parte de la ruta.') : empty('Todavía nadie paga', 'Los pagos que registres aparecerán aquí.'))}
        ${f.f === 'faltan' && due.length ? `<p class="hint">${i('right')}Desliza un nombre a la derecha para cobrar su cuota</p>` : ''}`,
    };
  };

  const letter = c => (SC.norm(c.name)[0] || '#').toUpperCase();
  V.clientes = () => {
    const f = ui.cli, q = SC.norm(f.q), all = SC.clients(), F = { todos: () => true, deben: c => c.balance > 0, atrasados: c => c.late > 0, limpios: c => c.balance <= 0 }, az = f.f === 'todos' || f.f === 'limpios';
    let l = all.filter(c => F[f.f](c) && (!q || SC.norm(`${c.name} ${c.phone} ${c.company?.name}`).includes(q))); if (!az) l = l.sort((a, b) => f.f === 'atrasados' ? b.arrears - a.arrears : b.balance - a.balance);
    const r = c => row({ a: 'client', d: `data-id="${c.id}"`, l: ava(c), t: esc(c.name), s: esc(c.company?.name || ''), r: `<b class="num">${money(c.balance)}</b>${c.late ? `<small class="lt">${f.f === 'atrasados' ? `${money(c.arrears)} atrasado` : plural(c.late, 'semana', 'semanas')}</small>` : ''}`, go: 0 });
    const letters = [...new Set(l.map(c => letter(c)))];
    return {
      title: 'Clientes', right: `<button type="button" data-act="edit-client" aria-label="Nuevo cliente">${i('plus')}</button>`, hero: find('cli-q', f.q, 'Nombre, teléfono o compañía'),
      body: `${chips('cli.f', [['todos', 'Todos', all.length], ['deben', 'Con saldo', all.filter(F.deben).length], ['atrasados', 'Atrasados', all.filter(F.atrasados).length], ['limpios', 'Sin deuda', all.filter(F.limpios).length]], f.f)}
        ${!all.length ? empty('Todavía no tienes clientes', 'Agrega al primero con su teléfono, su compañía y lo que ya te debe.', btn('Agregar cliente', 'edit-client', { i: 'plus' })) : !l.length ? empty('No encontramos a nadie', 'Revisa el nombre o quita el filtro.') : az ? letters.map(k => `<h3 class="abc">${k}</h3><ul class="list">${l.filter(c => letter(c) === k).map(r).join('')}</ul>`).join('') : `<ul class="list">${l.map(r).join('')}</ul>`}`,
    };
  };

  V.cliente = id => {
    const c = SC.client(id); if (!c) return { title: 'Cliente', body: empty('Este cliente ya no está', 'Regresa a tu lista de clientes.') };
    const wks = SC.lastWeeks(8);
    return {
      title: esc(c.name), right: c.off ? '' : `<button type="button" data-act="edit-client" data-id="${c.id}" aria-label="Editar">${i('edit')}</button>`,
      hero: `<p>${esc(c.company?.name || 'Sin compañía')}</p><div class="sal"><div><small>Saldo</small><div class="fig big">${money(c.balance)}</div></div>${lateTag(c)}</div>${c.sold ? `${meter((c.sold - c.balance) / c.sold * 100, 'on')}<p>Ha pagado ${money(c.sold - c.balance)} de ${money(c.sold)}</p>` : ''}
        <div class="quick"><button type="button" data-act="pay" data-id="${c.id}" ${c.balance > 0 ? '' : 'disabled'}><span>${i('cash')}</span>Cobrar</button><button type="button" data-act="sell" data-id="${c.id}" ${c.off ? 'disabled' : ''}><span>${i('bag')}</span>Vender</button><button type="button" data-act="remind" data-id="${c.id}" ${c.balance > 0 ? '' : 'disabled'}><span>${i('chat')}</span>Recordar</button><a href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}"><span>${i('phone')}</span>Llamar</a></div>`,
      body: `${c.off ? `<p class="note">Borraste a este cliente el ${SC.shortDate(c.off)}. Lo que pagó sigue en tus cuentas.</p>${btn('Regresarlo a la lista', 'restore-client', { i: 'back', d: `data-id="${c.id}"` })}` : ''}${c.notes ? `<p class="note">${esc(c.notes)}</p>` : ''}<dl class="facts"><div><dt>Teléfono</dt><dd class="num">${esc(c.phone)}</dd></div>${c.balance > 0 ? `<div><dt>Cuota por semana</dt><dd class="num">${money(c.quota || c.nextQ)}</dd></div>` : ''}${c.arrears ? `<div><dt>Atrasado</dt><dd class="num lt">${money(c.arrears)}</dd></div>` : ''}</dl>
        ${c.sold ? `<section><h2>Últimas 8 semanas</h2><ol class="punch">${wks.map(w => { const q = SC.week(c.id, w), k = q.status, n = k === 'none' || (k === 'ahead' && !q.paid); return `<li class="${n ? 'no' : STATUS[k].c}"><small>${SC.dayMonth(w)}</small>${n ? '<span>–</span>' : i(STATUS[k].i)}<b class="num">${n ? '' : money(k === 'pending' || k === 'missed' ? q.quota : q.paid)}</b></li>`; }).join('')}</ol></section>` : ''}
        <section><h2>Pagos</h2>${c.payments.length ? `<ul class="log">${(ui.pays === c.id ? c.payments : c.payments.slice(0, 8)).map(p => `<li><span><b>${SC.relDate(p.date)}</b><small>${SC.KIND[p.kind]}, ${esc(p.method)}</small></span><b class="num">${money(p.amount)}</b>${p.kind === 'abono' ? `<button type="button" data-act="unpay" data-id="${p.id}" aria-label="Borrar este pago">${i('trash')}</button>` : `<button type="button" data-act="sale" data-id="${p.saleId}" aria-label="Ver la venta">${i('right')}</button>`}</li>`).join('')}</ul>${c.payments.length > 8 && ui.pays !== c.id ? btn(`Ver los ${c.payments.length} pagos`, 'all-pays', { c: 'soft', d: `data-id="${c.id}"` }) : ''}` : '<p class="blank">Todavía no hay pagos.</p>'}</section>
        <section><h2>Compras</h2>${c.sales.length ? `<ul class="log two">${c.sales.map(v => `<li data-act="sale" data-id="${v.id}" role="button" tabindex="0"><span><b>${what(v)}</b><small>${SC.relDate(v.date)}, ${terms(v)}</small></span><b class="num">${money(v.total)}</b></li>`).join('')}</ul>` : '<p class="blank">Todavía no ha comprado.</p>'}</section>
        ${c.off ? '' : btn('Borrar cliente', 'del-client', { c: 'text', i: 'trash', d: `data-id="${c.id}"` })}`,
    };
  };

  V.companias = () => { const cos = [...SC.companies()].sort((a, b) => b.owed - a.owed); return { title: 'Compañías', right: `<button type="button" data-act="edit-company" aria-label="Nueva compañía">${i('plus')}</button>`, body: !cos.length ? empty('Todavía no hay compañías', 'Agrega la granja, el rancho o la empacadora donde trabajan tus clientes y el día que pasas a cobrar.', btn('Agregar compañía', 'edit-company', { i: 'plus' })) : `<ul class="cos">${cos.map(c => `<li><button type="button" data-act="company" data-id="${c.id}"><span><b>${esc(c.name)}</b><small>${DIAL[c.day]}, ${plural(c.list.length, 'cliente', 'clientes')}</small></span><span class="e"><b class="fig">${money(c.owed)}</b>${c.arrears ? `<small class="lt">${money(c.arrears)} atrasado</small>` : '<small>Al corriente</small>'}</span>${meter(c.owed / (cos[0].owed || 1) * 100)}</button></li>`).join('')}</ul>` }; };
  V.compania = id => { const c = SC.company(id); if (!c) return { title: 'Compañía', body: empty('Esta compañía ya no está', 'Regresa a la lista.') }; return {
    title: esc(c.name), right: `<button type="button" data-act="edit-company" data-id="${c.id}" aria-label="Editar">${i('edit')}</button>`, hero: `<p class="ic">${i('clock')}${DIAL[c.day]}</p>${c.place ? `<p class="ic">${i('pin')}${esc(c.place)}</p>` : ''}<div class="sal"><div><small>Te deben</small><div class="fig big">${money(c.owed)}</div></div></div>${meter(c.pct, 'on')}<p>Esta semana van ${money(c.collected)} de ${money(c.goal)}</p>`,
    body: `<ul class="list">${[...c.list].sort((a, b) => b.balance - a.balance).map(x => row({ a: 'client', d: `data-id="${x.id}"`, l: ava(x), t: esc(x.name), s: esc(x.phone), r: `<b class="num">${money(x.balance)}</b>${x.quota ? pill(x.status) : lateTag(x)}`, go: 0 })).join('')}</ul>${btn('Agregar cliente aquí', 'edit-client', { c: 'soft', i: 'plus', d: `data-co="${c.id}"` })}${c.list.length ? '' : btn('Borrar compañía', 'del-company', { c: 'text', i: 'trash', d: `data-id="${c.id}"` })}` }; };

  const noStock = () => empty('Todavía no hay productos', 'Agrega el primero con su marca, su precio y cuántas piezas tienes de cada talla.', btn('Agregar producto', 'edit-product', { i: 'plus' }));
  const brandChips = (g, v) => chips(g, [['', 'Todas'], ...SC.brands().map(b => [b.brand, b.brand])], v);
  V.inventario = () => {
    const f = ui.inv, q = SC.norm(f.q), all = SC.products(), l = all.filter(p => (!f.brand || p.brand === f.brand) && (!q || SC.norm(`${p.name} ${p.brand} ${p.cat}`).includes(q))), closed = SC.countDone(), d = SC.draft().done.length;
    if (!all.length) return { title: 'Inventario', right: `<button type="button" data-act="edit-product" aria-label="Nuevo producto">${i('plus')}</button>`, body: noStock() };
    return {
      title: 'Inventario', right: `<button type="button" data-act="edit-product" aria-label="Nuevo producto">${i('plus')}</button>`, hero: find('inv-q', f.q, 'Buscar producto o marca'),
      body: `<button type="button" class="cta" data-act="go" data-to="conteo">${i('clip')}<span><b>${closed && !d ? 'Conteo de la semana listo' : 'Conteo de la semana'}</b><small>${closed && !d ? `Cerrado ${SC.relDate(closed.date).toLowerCase()}` : `${d} de ${all.length} productos contados`}</small>${closed && !d ? '' : meter(d / all.length * 100)}</span>${i('right', 'go')}</button>
        <button type="button" class="cta" data-act="go" data-to="movimiento">${i('truck')}<span><b>Movimiento por marca</b><small>Lo que entró, se vendió y quedó</small></span>${i('right', 'go')}</button>
        ${brandChips('inv.brand', f.brand)}<p class="sumline"><b class="num">${sum(l, p => p.total)}</b> piezas, valen <b class="num">${money(sum(l, p => p.total * p.price))}</b></p>
        ${l.length ? `<ul class="list">${l.map(p => row({ a: 'product', d: `data-id="${p.id}"`, l: wear(p), t: esc(p.name), s: `${esc(p.brand)}, ${money(p.price)}`, r: p.low ? `<span class="pill ${p.out ? 'late' : 'warn'}">${i('alert')}${p.out ? 'Agotado' : p.total}</span>` : `<b class="num">${p.total}</b>`, go: 0 })).join('')}</ul>` : empty('No hay productos así', 'Prueba con otra marca.')}`,
    };
  };
  V.conteo = () => {
    const all = SC.products(), d = SC.draft(), closed = SC.countDone(), n = d.done.length; if (!all.length) return { title: 'Conteo', body: noStock() };
    if (closed && !n && !ui.recount) { const h = [...SC.S.counts].sort((a, b) => b.week.localeCompare(a.week)).slice(0, 12); return { title: 'Conteo', body: `<div class="won">${i('check')}<h2>El conteo de esta semana está cerrado</h2><p>Diferencia de ${sg(closed.diff)} ${Math.abs(closed.diff) === 1 ? 'pieza' : 'piezas'} (${money(closed.value)}).</p>${btn('Contar otra vez', 'recount', { c: 'soft' })}</div><section><h2>Conteos anteriores</h2><ul class="log two">${h.map(c => `<li><span><b>${SC.weekLabel(c.week)}</b><small>${c.lines.map(x => { const p = SC.by('products', x.pid); return p ? `${esc(p.name)} ${esc(p.brand)} ${sg(x.diff)}` : ''; }).filter(Boolean).join(', ') || 'Todo cuadró'}</small></span><b class="num">${sg(c.diff)}</b></li>`).join('')}</ul></section>` }; }
    if (ui.ci == null) { const k = all.findIndex(p => !d.done.includes(p.id)); ui.ci = k < 0 ? all.length : k; }
    if (ui.ci >= all.length) {
      const lines = SC.countLines(), left = all.length - n;
      return { title: 'Conteo', prog: n / all.length * 100, body: `<section class="sumc"><h2>${left ? `Faltan ${left} productos` : 'Terminaste de contar'}</h2><p>${lines.length ? 'Estas tallas no cuadraron:' : 'Todo lo que contaste está completo.'}</p><ul class="log two">${lines.map(l => { const p = SC.by('products', l.pid); return `<li><span><b>${esc(p.name)}</b><small>${esc(p.brand)}, talla ${esc(l.size)}. Debía haber ${p.stock[l.size]}.</small></span><b class="num ${l.diff < 0 ? 'lt' : ''}">${sg(l.diff)}</b></li>`; }).join('')}</ul>${left ? btn(`Contar los ${left} que faltan`, 'count-left', { c: 'soft' }) : ''}</section>`, bottom: `<button type="button" class="btn soft" data-act="ci" data-n="-1">Regresar</button><button type="button" class="btn" data-act="close-count" ${n ? '' : 'disabled'}>${i('check')}Cerrar conteo</button>` };
    }
    const p = all[ui.ci], done = d.done.includes(p.id);
    return {
      title: 'Conteo', prog: n / all.length * 100, right: `<button type="button" class="tx" data-act="ci-end">Terminar</button>`,
      body: `<div class="card"><p class="dim">Producto ${ui.ci + 1} de ${all.length}${done ? ', ya contado' : ''}</p><span class="wear xl">${garment(p.cat)}</span><h2>${esc(p.name)}</h2><p>${esc(p.brand)}</p><ul class="cz">${SC.sizes(p).map(z => { const v = SC.counted(p.id, z), df = v - p.stock[z]; return `<li class="${df ? 'df' : ''}"><span><b>${esc(z)}</b><small>${df ? `${sg(df)}, debía haber ${p.stock[z]}` : `Debe haber ${p.stock[z]}`}</small></span><button type="button" data-act="cnt" data-id="${p.id}" data-z="${esc(z)}" data-n="-1" aria-label="Uno menos">${i('minus')}</button><b class="fig num">${v}</b><button type="button" data-act="cnt" data-id="${p.id}" data-z="${esc(z)}" data-n="1" aria-label="Uno más">${i('plus')}</button></li>`; }).join('')}</ul></div>`,
      bottom: `<button type="button" class="btn soft" data-act="ci" data-n="-1" ${ui.ci ? '' : 'disabled'} aria-label="Producto anterior">${i('left')}</button><button type="button" class="btn" data-act="cnt-next" data-id="${p.id}">${i('check')}${Object.keys(p.stock).some(z => SC.counted(p.id, z) !== p.stock[z]) ? 'Guardar y seguir' : 'Está completo, seguir'}</button>`,
    };
  };
  V.movimiento = () => { const w = ui.wk, b = SC.brands(w), now = SC.thisWeek(); if (!SC.S.products.length) return { title: 'Movimiento', body: noStock() }; return { title: 'Movimiento', hero: `<div class="wk"><button type="button" data-act="wk" data-n="-1" aria-label="Semana anterior">${i('left')}</button><div><b>${SC.weekName(w)}</b><small>${SC.weekLabel(w)}</small></div><button type="button" data-act="wk" data-n="1" aria-label="Semana siguiente" ${w >= now ? 'disabled' : ''}>${i('right')}</button></div>`,
    body: `<table class="mov"><thead><tr><th>Marca</th><th>Había</th><th>Entró</th><th>Vendió</th><th>Quedó</th></tr></thead><tbody>${b.map(x => `<tr><th>${esc(x.brand)}${x.adj ? `<small>Ajuste ${sg(x.adj)}</small>` : ''}</th><td>${x.open}</td><td>${x.entered ? '+' + x.entered : 0}</td><td>${x.sold ? '−' + x.sold : 0}</td><td><b>${x.close}</b></td></tr>`).join('')}</tbody><tfoot><tr><th>Total</th>${['open', 'entered', 'sold', 'close'].map(k => { const n = sum(b, x => x[k]); return `<td>${k === 'entered' && n ? '+' : k === 'sold' && n ? '−' : ''}${n}</td>`; }).join('')}</tr></tfoot></table>` }; };

  V.ventas = () => {
    const f = ui.ven, p = SC.period(f), r = SC.report(p.from, p.to), l = SC.sales(p.from, p.to).filter(v => f.f === 'todas' || (f.f === 'contado') === !v.weeks), show = f.all ? l : l.slice(0, 30);
    return {
      title: 'Ventas', right: `<button type="button" data-act="go" data-to="vender" aria-label="Nueva venta">${i('plus')}</button>`, hero: PZ.picker('ven', f),
      body: `<dl class="kpis three"><div><dt>Vendiste</dt><dd class="fig">${money(r.sold)}</dd></div><div><dt>De contado</dt><dd class="fig">${money(r.soldCash)}</dd></div><div><dt>En abonos</dt><dd class="fig">${money(r.soldCredit)}</dd></div></dl>
        ${seg('ven.f', [['todas', `Todas ${r.salesN}`], ['contado', `Contado ${r.cashN}`], ['abonos', `Abonos ${r.salesN - r.cashN}`]], f.f)}
        ${l.length ? `<ul class="log two sales">${show.map(v => `<li data-act="sale" data-id="${v.id}" role="button" tabindex="0"><span><b>${v.client ? esc(v.client.name) : 'Venta al público'}</b><small>${v.items.map(x => `${x.qty > 1 ? x.qty + ' × ' : ''}${esc(x.name)}`).join(', ')}</small><small>${SC.relDate(v.date)}, ${terms(v)}</small></span><b class="num">${money(v.total)}</b></li>`).join('')}</ul>${l.length > show.length ? btn(`Ver las ${l.length} ventas`, 'more', { c: 'soft', d: 'data-g="ven.all"' }) : ''}` : SC.sales().length ? empty('No hay ventas aquí', 'Escoge otro periodo para ver más.') : empty('Todavía no hay ventas', 'Las de contado y las de abonos van a salir aquí.', btn('Hacer una venta', 'go', { i: 'bag', d: 'data-to="vender"' }))}`,
    };
  };

  const cartQty = (pid, z) => sum(ui.sale.items.filter(x => x.pid === pid && (z == null || x.size === z)), x => x.qty);
  const saleTotals = () => { const s = ui.sale, total = sum(s.items, x => x.price * x.qty), down = s.credit ? Math.min(SC.num(s.down), total) : total, weeks = s.credit ? Number(s.weeks) : 0, asks = !s.credit && s.method === 'Efectivo' && s.cash !== ''; return { total, down, weeks, n: sum(s.items, x => x.qty), quota: SC.quotaFor(total - down, weeks), change: asks ? SC.num(s.cash) - total : null }; };
  V.vender = () => { if (!SC.products().length) return { title: 'Nueva venta', body: noStock() }; const f = ui.cat, q = SC.norm(f.q), t = saleTotals(), l = SC.products().filter(p => (!f.brand || p.brand === f.brand) && (!q || SC.norm(`${p.name} ${p.brand} ${p.cat}`).includes(q))); return { title: 'Nueva venta', hero: find('cat-q', f.q, 'Buscar producto o marca'),
    body: `${brandChips('cat.brand', f.brand)}<div class="cat">${l.map(p => { const n = cartQty(p.id); return `<button type="button" data-act="pick" data-id="${p.id}" ${p.out ? 'disabled' : ''}><span class="wear xl">${garment(p.cat)}</span>${n ? `<em class="num">${n}</em>` : ''}<b>${esc(p.name)}</b><small>${esc(p.brand)}</small><strong class="num">${p.out ? 'Agotado' : money(p.price)}</strong></button>`; }).join('')}</div>`,
    bottom: t.n ? `<button type="button" class="btn cart" data-act="go" data-to="nota"><em class="num">${t.n}</em>Ver nota<b class="num">${money(t.total)}</b></button>` : '' }; };
  V.nota = () => { const s = ui.sale, t = saleTotals(), c = s.clientId ? SC.client(s.clientId) : null, ready = s.items.length && !(t.change < 0) && (!s.credit || (s.clientId && t.weeks > 0)); return { title: 'Nota de venta',
    body: `${s.items.length ? `<ul class="items">${s.items.map((x, n) => `<li><span><b>${esc(x.name)}</b><small>${esc(x.brand)}${x.size === 'Única' ? '' : `, talla ${esc(x.size)}`}</small></span><div class="qty"><button type="button" data-act="qty" data-n="${n}" data-d="-1" aria-label="Quitar uno">${i(x.qty > 1 ? 'minus' : 'trash')}</button><b class="num">${x.qty}</b><button type="button" data-act="qty" data-n="${n}" data-d="1" aria-label="Agregar uno" ${cartQty(x.pid, x.size) >= (SC.by('products', x.pid)?.stock[x.size] || 0) ? 'disabled' : ''}>${i('plus')}</button></div><b class="num">${money(x.price * x.qty)}</b></li>`).join('')}</ul>` : '<p class="blank">Todavía no hay productos.</p>'}
      ${seg('sale.credit', [['true', 'En abonos'], ['false', 'De contado']], s.credit)}
      <label class="fld">Cliente<select id="sale-client" data-b="sale.clientId">${opts([['', s.credit ? 'Elige un cliente' : 'Venta al público'], ...SC.clients().map(x => [x.id, x.name])], s.clientId)}</select></label>${c && c.balance > 0 ? `<p class="note ${c.late ? 'late' : ''}">Ya debe ${money(c.balance)}${c.late ? ` y tiene ${plural(c.late, 'semana atrasada', 'semanas atrasadas')}` : ''}.</p>` : ''}
      ${s.credit ? `<div class="pair"><label class="fld">Enganche<input id="sale-down" data-b="sale.down" inputmode="decimal" placeholder="$0" value="${esc(s.down)}" autocomplete="off"></label><div class="fld">Semanas<div class="qty lg"><button type="button" data-act="weeks" data-n="-1" aria-label="Una semana menos">${i('minus')}</button><b class="num">${s.weeks}</b><button type="button" data-act="weeks" data-n="1" aria-label="Una semana más">${i('plus')}</button></div></div></div>` : ''}
      ${!s.credit || SC.num(s.down) > 0 ? `<div class="fld">Recibido en${seg('sale.method', SC.METHODS.map(m => [m, m]), s.method)}</div>` : ''}
      <div class="pair"><label class="fld">Fecha<select id="sale-date" data-b="sale.date">${opts(Array.from({ length: 14 }, (_, n) => SC.addDays(SC.today(), -n)).map(d => [d, SC.relDate(d)]), s.date)}</select></label>${!s.credit && s.method === 'Efectivo' ? `<label class="fld">Te paga con<input id="sale-cash" data-b="sale.cash" inputmode="decimal" placeholder="$0" value="${esc(s.cash)}" autocomplete="off"></label>` : ''}</div>
      <dl class="tot"><div><dt>Total</dt><dd class="fig">${money(t.total)}</dd></div>${s.credit ? `<div class="q"><dt>Cuota por semana</dt><dd class="fig">${money(t.quota)}</dd></div>` : t.change > 0 ? `<div class="q"><dt>Tu cambio</dt><dd class="fig">${money(t.change)}</dd></div>` : ''}</dl>${t.change < 0 ? `<p class="note">Le faltan ${money(-t.change)}. Si va a deber, cámbiala a abonos.</p>` : ''}`,
    bottom: `<button type="button" class="btn" data-act="save-sale" ${ready ? '' : 'disabled'}>${s.credit ? s.clientId ? 'Guardar venta' : 'Elige un cliente para guardar' : `Cobrar ${money(t.total)}`}</button>` }; };

  let prompt = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
  const canInstall = () => PZ.hosted && !matchMedia('(display-mode:standalone)').matches && !navigator.standalone;
  V.mas = () => ({ title: 'Más', body: `<ul class="list menu">${[['ventas', 'Ventas', 'De contado y en abonos', 'bag'], ['companias', 'Compañías', 'Cuánto te debe cada una', 'farm'], ['reportes', 'Reportes', 'Por día, semana, mes, año o tus fechas', 'chart'], ['movimiento', 'Movimiento por marca', 'Lo que entró, se vendió y quedó', 'truck'], ['ajustes', 'Ajustes', 'Tu cuenta, mensaje de cobro y respaldo', 'gear']].map(([k, t, s, ic]) => row({ a: 'go', d: `data-to="${k}"`, l: `<span class="ico">${i(ic)}</span>`, t, s })).join('')}${canInstall() ? row({ a: 'install', l: `<span class="ico">${i('download')}</span>`, t: 'Instalar la app', s: 'Para abrirla desde tu pantalla de inicio' }) : ''}</ul><div class="sig">${logo()}<b>Sports El Chapulín</b><p>${NUBE.status()}</p></div>` });
  V.reportes = () => {
    const p = SC.period(ui.rep), r = SC.report(p.from, p.to), bs = SC.buckets(p.from, p.to), unit = bs[0]?.unit, mv = SC.moves(p.from, p.to), show = ui.all ? mv : mv.slice(0, 8), top = SC.clients().filter(c => c.balance > 0).sort((a, b) => b.balance - a.balance).slice(0, 5), range = `data-from="${p.from}" data-to="${p.to}"`;
    return {
      title: 'Reportes', hero: PZ.picker('rep', ui.rep),
      body: `${PZ.kpis(r, p)}
        <section><h2>${bs.length ? `Dinero que entró, por ${unit}` : 'Dinero que entró'}</h2>${PZ.parts(r)}${bs.length ? PZ.chart(bs, true) : ''}</section>
        <section><h2>Cómo cuadra</h2>${PZ.balance(r, p.to >= SC.today())}</section>
        <section><h2>Caja por forma de pago</h2>${PZ.methods(r)}</section>
        ${bs.length ? `<section><h2>${{ día: 'Día por día', semana: 'Semana por semana', mes: 'Mes por mes' }[unit]}</h2><table class="mov"><thead><tr><th>${SC.cap(unit)}</th><th>Entró</th><th>Vendido</th><th>Ganancia</th></tr></thead><tbody>${bs.filter(b => !b.future).reverse().map(b => { const x = SC.report(b.from, b.to); return `<tr><th>${unit === 'día' ? `${SC.DIA[SC.dow(b.from)]} ${SC.dayMonth(b.from)}` : b.long}</th><td><b>${money(x.total)}</b></td><td>${money(x.sold)}</td><td>${money(x.profit)}</td></tr>`; }).join('')}</tbody><tfoot><tr><th>Total</th><td>${money(r.total)}</td><td>${money(r.sold)}</td><td>${money(r.profit)}</td></tr></tfoot></table></section>` : ''}
        <section><h2>Todo lo que entró</h2>${mv.length ? `<ul class="log two">${show.map(m => `<li data-act="${m.saleId ? 'sale' : 'client'}" data-id="${m.saleId || m.clientId}" role="button" tabindex="0"><span><b>${m.client ? esc(m.client.name) : 'Venta al público'}</b><small><i class="dot k-${{ abono: 'abonos', contado: 'contado', enganche: 'enganches' }[m.kind]}"></i> ${SC.KIND[m.kind]}, ${esc(m.method)}, ${SC.relDate(m.date).toLowerCase()}</small></span><b class="num">${money(m.amount)}</b></li>`).join('')}<li class="sum"><span><b>${plural(r.n, 'pago', 'pagos')} en total</b></span><b class="fig">${money(r.total)}</b></li></ul>${mv.length > show.length ? btn(`Ver los ${mv.length} pagos`, 'more', { c: 'soft', d: 'data-g="all"' }) : ''}` : '<p class="blank">No entró dinero en estas fechas.</p>'}</section>
        ${r.brands.length ? `<section><h2>Ventas por marca</h2>${hbars(r.brands)}</section><section><h2>Lo que más se vendió</h2>${hbars(r.items.slice(0, 5).map(x => ({ ...x, l: plural(x.v, 'pieza', 'piezas') })))}</section>` : ''}
        ${r.places.length ? `<section><h2>De dónde entró el dinero</h2>${hbars(r.places)}</section>` : ''}
        ${top.length ? `<section><h2>Los que más deben hoy</h2><ul class="list">${top.map(c => row({ a: 'client', d: `data-id="${c.id}"`, l: ava(c), t: esc(c.name), s: esc(c.company?.name || ''), r: `<b class="num">${money(c.balance)}</b>`, go: 0 })).join('')}</ul></section>` : ''}
        <section><h2>Pasar a Excel</h2><ul class="list menu">${[['resumen', 'Resumen de este periodo', range], ['dinero', 'Dinero que entró en este periodo', range], ['ventas', 'Ventas de este periodo', range], ['clientes', 'Clientes y saldos', ''], ['cobros', 'Cobros de la semana', ''], ['inventario', 'Inventario por talla', '']].filter(x => bs.length || x[0] !== 'resumen').map(([k, t, d]) => row({ a: 'export', d: `data-n="${k}" ${d}`, l: `<span class="ico">${i('download')}</span>`, t, go: 0 })).join('')}</ul></section>`,
    };
  };
  V.ajustes = () => { const s = SC.S.settings, ex = [...SC.clients()].sort((a, b) => b.balance - a.balance)[0]; return { title: 'Ajustes', body: `<form data-form="settings" class="form"><label class="fld">Semanas que ofreces normalmente<input id="set-weeks" name="weeks" type="number" inputmode="numeric" min="1" max="52" value="${s.weeks}"></label><label class="fld">Mensaje para recordar el pago<textarea id="set-msg" name="message" rows="5">${esc(s.message)}</textarea></label><p class="dim">Usa {nombre}, {cuota} y {saldo}. La app pone los datos de cada cliente.</p>${ex ? `<p class="bubble">${esc(SC.reminder(ex))}</p>` : ''}<button class="btn" type="submit">Guardar ajustes</button></form><section><h2>Tu cuenta</h2><p>Entraste como <b class="mail">${esc(NUBE.email)}</b></p><p class="dim">${NUBE.status()}</p><p class="dim">Con el mismo correo y contraseña ves lo mismo en la computadora.</p>${btn('Cambiar contraseña', 'password', { c: 'soft', i: 'edit' })}${btn('Cerrar sesión', 'logout', { c: 'soft', i: 'out' })}</section><section><h2>Respaldo</h2><p class="dim">Todo se guarda solo en la nube. Si quieres una copia tuya, bájala en un archivo.</p>${btn('Guardar respaldo', 'backup', { i: 'download' })}<label class="btn soft">${i('box')}Abrir un respaldo<input type="file" id="restore" accept=".json,application/json" hidden></label></section>` }; };

  /* ---------- Hojas ---------- */
  const head = (t, s = '') => `<div class="grab"><i></i></div><header class="sh"><div><h2 id="sh-t">${t}</h2>${s ? `<p>${s}</p>` : ''}</div><button type="button" data-act="close" aria-label="Cerrar">${i('x')}</button></header>`;
  const owing = () => SC.clients().filter(c => c.balance > 0);
  const D = {
    pay: { live: 1, html: ({ id, w }) => {
      const c = SC.client(id); if (!c) return ''; const q = SC.week(c.id, w || SC.thisWeek()), n = Number(ui.amt) || 0, base = q.pending || Math.min(c.quota || c.nextQ, c.balance), quick = [...new Map([[base, 'Cuota'], ...(c.arrears ? [[Math.min(c.balance, base + c.arrears), 'Con lo atrasado']] : []), [c.balance, 'Todo']].filter(x => x[0] > 0).map(x => [x[0], x])).values()], over = n > c.balance;
      return `${head(esc(c.name), `${esc(c.company?.name || '')}, saldo ${money(c.balance)}`)}<div class="payp"><div class="amt fig ${over ? 'over' : ''}" aria-live="polite">$${esc(ui.amt || '0')}</div><p class="after">${over ? `Solo debe ${money(c.balance)}` : w && w !== SC.thisWeek() ? `Se anota en la semana del ${SC.weekLabel(w)}` : `Le quedarán ${money(c.balance - n)}`}</p>
        <div class="qk">${quick.map(([v, t]) => `<button type="button" data-act="amt" data-v="${v}" aria-pressed="${v === n}"><b class="num">${money(v)}</b><small>${t}</small></button>`).join('')}</div>${seg('method', SC.METHODS.map(m => [m, m]), ui.method)}
        <div class="pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'x'].map(k => `<button type="button" data-act="key" data-k="${k}" ${k === 'x' ? 'aria-label="Borrar"' : k === '.' ? 'aria-label="Punto"' : ''}>${k === 'x' ? i('del') : k}</button>`).join('')}</div><button type="button" class="btn" data-act="do-pay" ${n > 0 && !over ? '' : 'disabled'}>Cobrar ${money(n)}</button></div>`; } },
    paid: { html: ({ id, amount }) => { const c = SC.client(id); return `<div class="grab"><i></i></div><div class="won pop"><div class="jump">${logo()}</div><h2 id="sh-t">${esc(c.name.split(' ')[0])} pagó ${money(amount)}</h2><p>${c.balance > 0 ? `Le quedan ${money(c.balance)} de saldo.` : '¡Ya no te debe nada!'}</p><a class="btn soft" target="_blank" rel="noopener" href="${esc(SC.wa(c.phone, SC.receipt(c, amount)))}">${i('chat')}Mandar recibo por WhatsApp</a>${btn('Listo', 'close')}<button type="button" class="btn text" data-act="undo">Deshacer este pago</button></div>`; } },
    who: { html: ({ next }) => !owing().length ? `${head('¿Quién te paga?')}<div class="p"><p>Nadie te debe todavía. Cuando vendas en abonos, o agregues a un cliente que ya te debe, lo vas a encontrar aquí.</p>${btn('Agregar cliente', 'edit-client', { i: 'plus' })}</div>` : `${head('¿Quién te paga?')}<div class="p">${find('pick-q', '', 'Escribe el nombre')}<ul class="list" id="pick">${owing().sort((a, b) => (b.pending > 0) - (a.pending > 0)).map(c => row({ a: next || 'pay', d: `data-id="${c.id}" data-s="${esc(SC.norm(c.name + ' ' + c.company?.name))}"`, l: ava(c), t: esc(c.name), s: esc(c.company?.name || ''), r: `<b class="num">${money(c.pending || c.balance)}</b>`, go: 0 })).join('')}</ul></div>` },
    whichProduct: { html: () => !SC.products().length ? `${head('Entrada de mercancía')}<div class="p"><p>Primero agrega el producto con las piezas que tienes. Después, aquí sumas lo que vaya llegando.</p>${btn('Agregar producto', 'edit-product', { i: 'plus' })}</div>` : `${head('¿Qué producto llegó?')}<div class="p">${find('pick-q', '', 'Producto o marca')}<ul class="list" id="pick">${SC.products().map(p => row({ a: 'stock', d: `data-id="${p.id}" data-s="${esc(SC.norm(p.name + ' ' + p.brand))}"`, l: wear(p), t: esc(p.name), s: esc(p.brand), r: `<b class="num">${p.total}</b>`, go: 0 })).join('')}</ul></div>` },
    product: { live: 1, html: ({ id }) => { const p = SC.product(id); if (!p || p.off) return ''; return `${head(esc(p.name), esc(p.brand))}<div class="p"><div class="pd"><span class="wear xl">${garment(p.cat)}</span><dl><div><dt>Precio</dt><dd class="fig">${money(p.price)}</dd></div><div><dt>Costo</dt><dd class="fig">${money(p.cost)}</dd></div><div><dt>Hay</dt><dd class="fig">${p.total}</dd></div></dl></div><ul class="sz">${SC.stockOf(p).map(([z, n]) => `<li class="${n ? '' : 'zero'}"><small>${esc(z)}</small><b class="fig">${n}</b></li>`).join('')}</ul><p class="dim">Esta semana entraron ${p.entered} y se vendieron ${p.sold}.</p>${btn('Entrada de mercancía', 'stock', { i: 'truck', d: `data-id="${p.id}"` })}${btn('Editar producto', 'edit-product', { c: 'soft', i: 'edit', d: `data-id="${p.id}"` })}</div>`; } },
    sizes: { live: 1, html: ({ id }) => { const p = SC.product(id); if (!p || p.off) return ''; return `${head(esc(p.name), `${esc(p.brand)}, ${money(p.price)}`)}<div class="p"><p class="dim">Toca la talla para agregarla.</p><ul class="sz pickz">${SC.stockOf(p).map(([z, n]) => { const k = cartQty(p.id, z); return `<li><button type="button" data-act="add" data-id="${p.id}" data-z="${esc(z)}" ${n - k <= 0 ? 'disabled' : ''} class="${k ? 'on' : ''}"><b class="fig">${esc(z)}</b><small>${k ? `${k} en la nota` : n ? `Hay ${n}` : 'No hay'}</small></button></li>`; }).join('')}</ul>${btn('Listo', 'close')}</div>`; } },
    remind: { html: ({ id }) => { const c = SC.client(id), t = SC.reminder(c); return `${head('Recordar el pago', `${esc(c.name)}, ${esc(c.phone)}`)}<div class="p"><textarea id="f-remind" rows="6" aria-label="Mensaje">${esc(t)}</textarea><a class="btn" id="wa" target="_blank" rel="noopener" href="${esc(SC.wa(c.phone, t))}">${i('chat')}Abrir WhatsApp</a>${btn('Copiar mensaje', 'copy-msg', { c: 'soft', i: 'copy' })}</div>`; } },
    editClient: { html: ({ id, co }) => `${head(id ? 'Editar cliente' : 'Nuevo cliente')}<form class="p" data-form="client" data-id="${id || ''}">${PZ.clientFields(id, co)}<button class="btn" type="submit">${id ? 'Guardar cambios' : 'Agregar cliente'}</button></form>` },
    editCompany: { html: ({ id }) => { const c = id ? SC.by('companies', id) : { day: SC.dow(SC.today()) }; return `${head(id ? 'Editar compañía' : 'Nueva compañía')}<form class="p" data-form="company" data-id="${id || ''}">${fld('Nombre', 'name', c.name, 'required')}${fld('Dónde cobras', 'place', c.place, 'placeholder="Portón, comedor, oficina"')}<label class="fld">Día que pasas a cobrar<select id="f-day" name="day">${PZ.days(c.day)}</select></label><button class="btn" type="submit">${id ? 'Guardar cambios' : 'Agregar compañía'}</button></form>`; } },
    editProduct: { html: ({ id }) => { const p = id ? SC.by('products', id) : { cat: 'Playera', min: 4 }; return `${head(id ? 'Editar producto' : 'Nuevo producto')}<form class="p" data-form="product" data-id="${id || ''}">${fld('Nombre', 'name', p.name, 'required')}<div class="pair">${fld('Marca', 'brand', p.brand, 'required list="brands"')}<label class="fld">Tipo<select id="f-cat" name="cat" ${id ? 'disabled' : ''}>${opts(SC.CATS.map(x => [x, x]), p.cat)}</select></label></div><datalist id="brands">${SC.brands().map(b => `<option value="${esc(b.brand)}">`).join('')}</datalist><div class="pair three">${fld('Costo', 'cost', p.cost, 'inputmode="decimal" required')}${fld('Precio', 'price', p.price, 'inputmode="decimal" required')}${fld('Mínimo', 'min', p.min, 'inputmode="numeric" required')}</div>${id ? '' : `<div id="sizes">${PZ.sizeInputs(p.cat)}</div>`}<button class="btn" type="submit">${id ? 'Guardar cambios' : 'Agregar producto'}</button>${id ? btn('Borrar producto', 'del-product', { c: 'text', i: 'trash', d: `data-id="${id}"` }) : ''}</form>`; } },
    stock: { html: ({ id }) => { const p = SC.product(id); return `${head('Entrada de mercancía', `${esc(p.name)}, ${esc(p.brand)}`)}<form class="p" data-form="stock" data-id="${id}"><p class="dim">¿Cuántas piezas llegaron de cada talla?</p>${PZ.sizeInputs(p.cat, p.stock)}<button class="btn" type="submit">Sumar al inventario</button></form>`; } },
    sale: { live: 1, html: ({ id }) => {
      const v = SC.sale(id); if (!v) return ''; const t = SC.saleNote(v);
      return `${head(v.old ? 'Saldo anterior' : v.weeks ? 'Venta en abonos' : 'Venta de contado', `${v.client ? esc(v.client.name) : 'Venta al público'}, ${SC.relDate(v.date).toLowerCase()}`)}<div class="p">${PZ.lines(v)}${v.old ? '' : `<a class="btn" target="_blank" rel="noopener" href="${esc(SC.wa(v.client?.phone, t))}">${i('chat')}Mandar nota por WhatsApp</a>`}${v.client && top().r !== 'cliente-' + v.clientId ? btn('Ver al cliente', 'client', { c: 'soft', i: 'users', d: `data-id="${v.clientId}"` }) : ''}${v.free ? btn(v.old ? 'Quitar este saldo' : 'Cancelar esta venta', 'cancel-sale', { c: 'text', i: 'trash', d: `data-id="${v.id}"` }) : `<p class="dim">${v.old ? 'Este saldo ya tiene abonos. Para quitarlo' : 'Esta venta ya tiene abonos. Para cancelarla'}, borra primero los pagos del cliente.</p>`}</div>`; } },
    range: { html: () => `${head('Elegir fechas')}<div class="p">${PZ.calendar(ui.cal)}${btn('Ver estas fechas', 'cal-ok', { d: ui.cal.a ? '' : 'disabled' })}</div>` },
    install: { html: () => `${head('Instalar la app')}<div class="p"><p>Queda con su icono en tu pantalla de inicio y abre completa, como cualquier otra app.</p>${prompt ? btn('Instalar', 'do-install', { i: 'download' }) : `<ol class="steps"><li><b>iPhone, en Safari:</b> toca el botón de compartir y elige «Agregar a inicio».</li><li><b>Android, en Chrome:</b> toca los tres puntos y elige «Agregar a pantalla principal».</li></ol>${btn('Entendido', 'close', { c: 'soft' })}`}</div>` },
    ask: { html: ({ t, s, yes, no, a, id }) => `${head(t)}<div class="p"><p>${s}</p>${btn(yes, a, { d: `data-id="${id || ''}" data-yes="1"` })}${btn(no || 'Cancelar', 'close', { c: 'soft' })}</div>` },
  };
  let back = null;
  function open(name, p = {}) { toastEl.classList.remove('on'); if (!ui.sheet) back = document.activeElement; ui.sheet = { name, p }; sheetEl.innerHTML = D[name].html(p); sheetEl.style.transform = ''; sheetEl.scrollTop = 0; sheetEl.classList.add('on'); shade.classList.add('on'); stackEl.inert = tabsEl.inert = true; sheetEl.focus({ preventScroll: true }); }
  function close() { if (!ui.sheet) return; ui.sheet = null; document.activeElement?.blur?.(); sheetEl.classList.remove('on'); shade.classList.remove('on'); sheetEl.style.transform = ''; stackEl.inert = tabsEl.inert = false; if (back?.isConnected) back.focus({ preventScroll: true }); }
  let tt; function toast(t, undo) { toastEl.innerHTML = `<span>${esc(t)}</span>${undo ? '<button type="button" data-act="undo">Deshacer</button>' : ''}`; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 5000); }

  /* ---------- Pila de pantallas ---------- */
  let stack = [], jump = false; const scrolls = {};
  const split = r => { const [n, id] = r.split('-'); return [n, id]; };
  const known = r => V[split(r)[0]] ? r : 'inicio';
  const isTab = r => TABS.some(t => t[0] === r);
  const tabOf = r => { let n = split(r)[0]; while (PARENT[n]) n = PARENT[n]; return n; };
  function fill(s) {
    const [n, id] = split(s.r), v = V[n](id), el = s.el, root = isTab(s.r), sc = $('.sc', el), y = sc?.scrollTop, inner = $$('.chips,.route,.days', el).map(x => x.scrollLeft), a = document.activeElement, keep = a && a.id && el.contains(a) ? { id: a.id, s: a.selectionStart, e: a.selectionEnd } : null;
    el.className = `scr ${v.home ? 'home' : root ? 'root' : ''} ${v.hero ? '' : 'nohero'} ${v.prog != null ? 'prog' : ''} ${el.dataset.anim || ''}`;
    const html = `<header class="bar">${root ? '<span></span>' : `<button type="button" data-act="back" aria-label="Regresar">${i('left')}</button>`}<b>${v.title}</b><span class="rt">${v.right || ''}</span>${v.prog != null ? meter(v.prog, 'on') : ''}</header><div class="sc"><div class="hero">${v.home ? '' : `<h1>${v.title}</h1>`}${v.hero || ''}</div><main class="bd">${v.body}</main></div>${v.bottom ? `<div class="bottom">${v.bottom}</div>` : ''}`;
    el.innerHTML = html; const ns = $('.sc', el); if (y) ns.scrollTop = y;
    $$('.chips,.route,.days', el).forEach((x, k) => { if (inner[k]) x.scrollLeft = inner[k]; });
    const bar = $('.bar', el), onS = () => { const y = ns.scrollTop; bar.classList.toggle('up', y > (v.home ? 40 : 34)); bar.classList.toggle('on', y > (v.home ? 4 : root ? 28 : 6)); }; ns.addEventListener('scroll', onS, { passive: true }); onS();
    if (keep) { const f = document.getElementById(keep.id); if (f) { f.focus({ preventScroll: true }); try { f.setSelectionRange(keep.s, keep.e); } catch { } } }
  }
  const mk = r => { const el = document.createElement('div'); stackEl.append(el); const s = { r, el }; fill(s); return s; };
  const top = () => stack[stack.length - 1];
  function tabs() { const cur = tabOf(top().r), late = SC.companies().filter(c => c.day <= SC.dow(SC.today())).reduce((n, c) => n + c.dueN - c.paidN, 0); tabsEl.innerHTML = TABS.map(([k, t, ic]) => `<a href="#${k}" data-act="tab" data-to="${k}" ${k === cur ? 'aria-current="page"' : ''}><span>${i(ic)}${k === 'cobros' && late ? `<em class="num">${late}</em>` : ''}</span>${t}</a>`).join(''); tabsEl.hidden = ['vender', 'nota', 'conteo'].includes(split(top().r)[0]); }
  const slide = (el, k, done) => { if (calm) return done(); el.dataset.anim = k; el.classList.add(k); const end = () => { el.classList.remove(k); el.dataset.anim = ''; done(); }; let ok = 0; const f = () => { if (!ok) { ok = 1; end(); } }; el.addEventListener('animationend', e => e.target === el && f()); setTimeout(f, 420); };
  function go(r) {
    r = known(r); close(); const cur = top(); if (cur && cur.r === r) return;
    if (jump) { jump = false; return build(r); }
    if (cur && isTab(cur.r)) scrolls[cur.r] = $('.sc', cur.el).scrollTop;
    if (isTab(r)) {
      const old = stack, hit = old.length > 1 && old[0].r === r ? old[0] : null;
      if (hit) { fill(hit); const gone = old.slice(1), last = gone.pop(); gone.forEach(s => s.el.remove()); stack = [hit]; slide(last.el, 'out', () => last.el.remove()); }
      else { old.forEach(s => s.el.remove()); stack = [mk(r)]; $('.sc', top().el).scrollTop = scrolls[r] || 0; top().el.classList.add('fade'); }
    } else {
      const k = stack.findIndex(s => s.r === r);
      if (k >= 0) { const gone = stack.splice(k + 1), last = gone.pop(); gone.forEach(s => s.el.remove()); fill(stack[k]); slide(last.el, 'out', () => last.el.remove()); }
      else { if (!stack.length) stack = [mk(tabOf(r))]; const s = mk(r); stack.push(s); slide(s.el, 'in', () => { }); }
    }
    stack.forEach((s, k) => s.el.inert = k < stack.length - 1); tabs();
  }
  /* Arma la pila completa de una pantalla: su pestaña, sus pantallas previas y ella */
  function build(r) { stack.forEach(s => s.el.remove()); stack = []; const chain = [r]; let p = PARENT[split(r)[0]]; while (p) { chain.unshift(p); p = PARENT[p]; } chain.forEach(k => stack.push(mk(k))); stack.forEach((s, k) => s.el.inert = k < stack.length - 1); tabs(); }
  const land = r => { jump = true; location.replace('#' + r); };
  const paint = () => { fill(top()); tabs(); };
  const nav = r => { if (location.hash.slice(1) === r) go(r); else location.hash = r; };
  const set = (path, v) => { const k = path.split('.'), l = k.pop(), o = k.reduce((x, y) => x[y], ui); o[l] = v; };
  const live = () => { if (ui.sheet && D[ui.sheet.name].live) { const h = D[ui.sheet.name].html(ui.sheet.p); h ? sheetEl.innerHTML = h : close(); } };

  /* ---------- Acciones ---------- */
  const charge = (id, amount, w) => { const c = SC.client(id), date = w && w !== SC.thisWeek() ? SC.addDays(w, c.company?.day || 0) : SC.today(); act.pay({ clientId: id, amount, method: ui.method, date }); buzz(18); };
  const pacts = PZ.periodActs(ui, { paint: () => { ui.all = ui.ven.all = false; paint(); buzz(6); }, open: n => open(n), close, redraw: f => { const y = sheetEl.scrollTop; sheetEl.innerHTML = D.range.html(); sheetEl.scrollTop = y; $(f, sheetEl)?.focus({ preventScroll: true }); buzz(6); } });
  const host = { toast: (t, u) => toast(t, u), ask: p => open('ask', p), close: () => close(), left: r => nav(r) };
  const A = {
    ...pacts, ...PZ.dataActs(host), 'otra-talla': () => PZ.addSize(sheetEl), more: d => { set(d.g, true); paint(); }, sale: d => open('sale', { id: d.id }), 'all-pays': d => { ui.pays = Number(d.id); paint(); },
    'cancel-sale': d => { const v = SC.sale(d.id); if (!d.yes) return open('ask', { t: v.old ? '¿Quitar el saldo anterior?' : '¿Cancelar esta venta?', s: PZ.cancelText(v), yes: v.old ? 'Quitar el saldo' : 'Cancelar la venta', no: 'Dejarlo como está', a: 'cancel-sale', id: d.id }); close(); act.cancelSale(d.id); toast(v.old ? 'Saldo quitado.' : 'Venta cancelada.', 1); },
    'restore-client': d => { act.restoreClient(d.id); toast('El cliente está otra vez en tu lista.', 1); }, install: () => open('install'), 'do-install': async () => { const x = prompt; prompt = null; close(); await x.prompt(); },
    go: d => nav(d.to), back: () => { const p = stack[stack.length - 2]; nav(p ? p.r : tabOf(top().r)); }, close,
    tab: d => { toastEl.classList.remove('on'); if (top().r === d.to) { const s = $('.sc', top().el); s.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); } else nav(d.to); },
    chip: d => { let v = d.v; if (d.g === 'sale.credit') v = v === 'true'; set(d.g, v); buzz(6); if (ui.sheet) live(); else paint(); },
    wk: d => { const w = SC.addDays(ui.wk, 7 * d.n); ui.wk = w > SC.thisWeek() ? SC.thisWeek() : w; paint(); },
    route: d => { ui.pay = { day: Number(d.id), f: 'faltan' }; ui.wk = SC.thisWeek(); nav('cobros'); }, debt: () => { ui.cli = { q: '', f: 'deben' }; nav('clientes'); }, late: () => { ui.cli = { q: '', f: 'atrasados' }; nav('clientes'); },
    client: d => nav('cliente-' + d.id), company: d => nav('compania-' + d.id), product: d => open('product', { id: d.id }),
    pay: d => { if (!d.id) return open('who'); const c = SC.client(d.id), q = SC.week(c.id, d.w || SC.thisWeek()); ui.amt = String(q.pending || Math.min(c.quota || c.nextQ, c.balance)); ui.fresh = true; open('pay', { id: d.id, w: d.w }); },
    amt: d => { ui.amt = d.v; ui.fresh = true; buzz(6); live(); },
    key: d => { let s = ui.fresh ? '' : ui.amt; ui.fresh = false; if (d.k === 'x') s = s.slice(0, -1); else if (d.k === '.') s = s.includes('.') ? s : (s || '0') + '.'; else if (s.replace('.', '').length < 6 && !/\.\d\d$/.test(s)) s = (s === '0' ? '' : s) + d.k; ui.amt = s; buzz(6); live(); },
    'do-pay': () => { const { id, w } = ui.sheet.p, n = Number(ui.amt); ui.sheet.name = 'paid'; ui.sheet.p = { id, amount: n }; charge(id, n, w); open('paid', { id, amount: n }); },
    unpay: d => { act.removePayment(d.id); toast('Pago borrado.', 1); }, undo: () => { act.undo(); close(); toast('Listo, se deshizo el cambio.'); },
    remind: d => open('remind', { id: d.id }), 'copy-msg': async () => toast(await SC.copy($('#f-remind').value) ? 'Mensaje copiado.' : 'No se pudo copiar. Selecciona el texto y cópialo.'),
    sell: d => { ui.sale = { ...emptySale(ui.sale.credit), clientId: String(d.id) }; nav('vender'); }, pick: d => open('sizes', { id: d.id }),
    add: d => { const p = SC.by('products', d.id), x = ui.sale.items.find(y => y.pid === p.id && y.size === d.z); x ? x.qty++ : ui.sale.items.push({ pid: p.id, name: p.name, brand: p.brand, size: d.z, qty: 1, price: p.price }); buzz(10); live(); paint(); },
    qty: d => { const x = ui.sale.items[d.n]; x.qty += Number(d.d); if (x.qty < 1) ui.sale.items.splice(d.n, 1); buzz(6); paint(); }, weeks: d => { ui.sale.weeks = Math.max(1, Math.min(52, Number(ui.sale.weeks) + Number(d.n))); buzz(6); paint(); },
    'save-sale': () => { const s = ui.sale, t = saleTotals(), v = act.addSale({ clientId: s.clientId, items: s.items, down: t.down, weeks: t.weeks, method: s.method, date: s.date }); ui.sale = emptySale(s.credit); ui.ven = { k: 'mes', n: 0, f: 'todas', all: false }; buzz(18); land(v.weeks ? 'cliente-' + v.clientId : 'ventas'); toast(v.weeks ? `Venta guardada: ${money(v.total)}.` : `Entraron ${money(v.total)} de contado.${t.change > 0 ? ` Dale ${money(t.change)} de cambio.` : ''}`, 1); },
    'edit-client': d => open('editClient', { id: d.id, co: d.co }), 'edit-company': d => open('editCompany', { id: d.id }), 'edit-product': d => open('editProduct', { id: d.id }), stock: d => open('stock', { id: d.id }), 'stock-pick': () => open('whichProduct'),
    'del-client': d => { const c = SC.client(d.id); if (!d.yes) return open('ask', { t: `¿Borrar a ${esc(c.name)}?`, s: c.balance > 0 ? `Todavía te debe ${money(c.balance)}. Si lo borras, ese saldo ya no contará en lo que te deben. Lo que ya pagó sí se queda en tus cuentas.` : 'Se quitará de tu lista. Lo que ya pagó se queda en tus cuentas.', yes: 'Borrar cliente', a: 'del-client', id: d.id }); act.removeClient(d.id); close(); nav('clientes'); toast('Cliente borrado.', 1); },
    cnt: d => { act.setCount(d.id, d.z, SC.counted(d.id, d.z) + Number(d.n)); buzz(6); }, 'cnt-next': d => { ui.ci++; if (!SC.draft().done.includes(Number(d.id))) act.toggleCount(d.id); else paint(); buzz(10); $('.sc', top().el).scrollTop = 0; },
    ci: d => { ui.ci = Math.max(0, ui.ci + Number(d.n)); paint(); }, 'ci-end': () => { ui.ci = SC.products().length; paint(); }, 'count-left': () => { ui.ci = null; paint(); }, recount: () => { ui.recount = true; ui.ci = 0; paint(); },
    'close-count': d => { const n = SC.draft().done.length, t = SC.products().length; if (!d.yes && n < t) return open('ask', { t: '¿Cerrar el conteo?', s: `Faltan ${t - n} productos por contar. Esos se quedan como están.`, yes: 'Cerrar conteo', a: 'close-count' }); ui.recount = false; ui.ci = null; act.closeCount(); close(); toast('Conteo cerrado. El inventario ya está al día.', 1); },
    bar: (d, el) => { const box = el.closest('section'); $$('.col', box).forEach(c => c.setAttribute('aria-pressed', c === el)); $('.read', box).innerHTML = d.t; },
    export: async d => toast(await SC.exportTable(d.n, ...(d.from ? [d.from, d.to] : []))),
  };
  const bad = (s, t) => { const el = $(s, sheetEl); $('.err', sheetEl)?.remove(); el.closest('label').insertAdjacentHTML('beforeend', `<small class="err" role="alert">${t}</small>`); el.focus(); };
  const F = {
    client: (v, id) => { const d = PZ.clientData(v, id); if (Array.isArray(d)) return bad(...d); const c = act.saveClient(d); close(); nav('cliente-' + c.id); toast(id ? 'Cambios guardados.' : 'Cliente agregado.', 1); },
    company: (v, id) => { if (!v.name.trim()) return bad('#f-name', 'Escribe el nombre.'); act.saveCompany({ ...(id ? { id: Number(id) } : {}), name: v.name.trim(), place: v.place.trim(), day: Number(v.day) }); close(); toast('Compañía guardada.', 1); },
    product: (v, id) => { const p = PZ.productData(v, id, sheetEl); if (Array.isArray(p)) return bad(...p); act.saveProduct(p); close(); toast(id ? 'Cambios guardados.' : 'Producto agregado.', 1); },
    stock: (v, id) => { const q = Object.fromEntries(Object.entries(v).map(([k, x]) => [k.slice(2), x])), n = sum(Object.values(q), x => Math.max(0, Math.round(Number(x)) || 0)); lost = PZ.loose(sheetEl); if (lost) return bad(...lost); if (!n) return bad('#f-z0', 'Escribe cuántas llegaron.'); act.addStock(id, q); close(); toast(`Entraron ${plural(n, 'pieza', 'piezas')}.`, 1); },
    settings: v => { act.saveSettings({ weeks: Math.max(1, Number(v.weeks) || 10), message: v.message }); ui.sale.weeks = SC.S.settings.weeks; toast('Ajustes guardados.', 1); },
  };

  let swiped = false;
  document.addEventListener('click', e => { if (swiped) { swiped = false; e.preventDefault(); return; } const el = e.target.closest('[data-act]'); if (el) { e.preventDefault(); A[el.dataset.act]?.(el.dataset, el); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-act]:not(button):not(a)')) { e.preventDefault(); e.target.click(); } if (ui.sheet?.name === 'pay' && /^[\d.]$|^Backspace$/.test(e.key)) A.key({ k: e.key === 'Backspace' ? 'x' : e.key }); });
  document.addEventListener('submit', e => { e.preventDefault(); F[e.target.dataset.form]?.(Object.fromEntries(new FormData(e.target)), e.target.dataset.id); });
  document.addEventListener('input', e => { const t = e.target, map = { 'cli-q': 'cli.q', 'inv-q': 'inv.q', 'cat-q': 'cat.q', 'sale-down': 'sale.down', 'sale-cash': 'sale.cash' }; if (map[t.id]) { set(map[t.id], t.value); paint(); } else if (t.id === 'pick-q') { const q = SC.norm(t.value); $$('#pick li').forEach(l => l.hidden = !$('[data-s]', l).dataset.s.includes(q)); } else if (t.id === 'f-remind') $('#wa').href = SC.wa(SC.client(ui.sheet.p.id).phone, t.value); });
  document.addEventListener('change', e => { const t = e.target; if (t.id === 'restore') PZ.pickFile(t, host); else if (t.dataset.b && t.tagName === 'SELECT') { set(t.dataset.b, t.value); paint(); } else if (t.id === 'f-cat' && $('#sizes')) $('#sizes').innerHTML = PZ.sizeInputs(t.value); });
  shade.addEventListener('click', close);

  /* Avisos de campos vacíos en español, sin importar el idioma del navegador */
  document.addEventListener('invalid', e => { const t = e.target; t.setCustomValidity(''); if (!t.validity.valid) t.setCustomValidity(t.validity.valueMissing ? 'Completa este dato.' : 'Revisa este dato.'); }, true);
  document.addEventListener('input', e => e.target.setCustomValidity?.(''), true);

  /* Deslizar una fila para cobrar, y arrastrar la hoja hacia abajo para cerrarla */
  let g = null;
  document.addEventListener('pointerdown', e => {
    swiped = false; const li = e.target.closest('.sw'), gr = e.target.closest('.grab,.sh');
    if (li) g = { k: 'row', el: $('.row', li), li, x: e.clientX, y: e.clientY, d: 0, id: e.pointerId }; else if (gr && !e.target.closest('button')) g = { k: 'sheet', y: e.clientY, d: 0, t: e.timeStamp, id: e.pointerId };
  });
  document.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    if (g.k === 'sheet') { g.d = Math.max(0, e.clientY - g.y); sheetEl.style.transition = 'none'; sheetEl.style.transform = `translateY(${g.d}px)`; return; }
    const dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.on) { if (Math.abs(dy) > 10) { g = null; return; } if (dx < 10) return; g.on = true; g.li.classList.add('sl'); try { g.el.setPointerCapture(e.pointerId); } catch { } }
    g.d = Math.max(0, dx); const go = g.d > g.li.offsetWidth * .38; if (go !== g.go) { g.go = go; g.li.classList.toggle('ready', go); if (go) buzz(12); } g.el.style.transform = `translateX(${g.d}px)`;
  });
  const end = e => {
    if (!g || e.pointerId !== g.id) return; const x = g; g = null;
    if (x.k === 'sheet') { sheetEl.style.transition = ''; if (x.d > 110 || (x.d > 30 && x.d / (e.timeStamp - x.t) > .6)) close(); else sheetEl.style.transform = ''; return; }
    if (!x.on) return; swiped = e.type === 'pointerup'; setTimeout(() => { swiped = false; }, 60); x.el.style.transition = 'transform .2s';
    if (x.go && e.type === 'pointerup') { x.el.style.transform = 'translateX(102%)'; const { id, amt, w } = x.li.dataset; setTimeout(() => { charge(id, Number(amt), w); const c = SC.client(id); toast(`${c.name.split(' ')[0]} pagó ${money(amt)}. Le quedan ${money(c.balance)}.`, 1); }, 190); } else { x.el.style.transform = ''; x.li.classList.remove('ready'); setTimeout(() => x.li.classList.remove('sl'), 200); }
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);

  const start = () => {
    ui.sale = emptySale(true); ui.pay.day = nextDay(); build(known(location.hash.slice(1) || 'inicio'));
    addEventListener('hashchange', () => go(location.hash.slice(1) || 'inicio'));
    SC.on(newDay => { if (newDay) { ui.wk = SC.thisWeek(); ui.pay.day = nextDay(); if (!ui.sale.items.length) ui.sale = emptySale(ui.sale.credit); } if (!document.activeElement?.closest('[data-form=settings]')) paint(); live(); });
  };
  NUBE.start({ ready: start, say: toast });

  if (PZ.hosted) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = '../telefono/manifest.webmanifest'; document.head.append(l); }
}
