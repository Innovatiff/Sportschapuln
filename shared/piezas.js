/* Piezas de pantalla que usan las dos versiones: selector de periodo, calendario, gráfica del dinero, cuadre, formularios y cuenta */
const PZ = (() => {
  'use strict';
  const { esc, money, plural, cap } = SC, { i } = ICON;
  const PARTS = [['abonos', 'Abonos'], ['contado', 'De contado'], ['enganches', 'Enganches']];
  const nice = v => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 3, 4, 6, 8, 10].map(k => k * p).find(x => x >= v) || v; };

  /* De qué se compone el dinero que entró: siempre las mismas tres partes, en el mismo orden y color */
  const parts = (r, c = '') => `<dl class="parts ${c}">${PARTS.map(([k, t]) => `<div><dt>${c ? '' : `<i class="k-${k}"></i>`}${t}</dt><dd class="num">${money(r[k])}</dd></div>`).join('')}</dl>`;

  /* Columnas apiladas del dinero que entró. En teléfono se tocan; en computadora se pasa el cursor */
  const flows = bs => bs.some(b => SC.report(b.from, b.to).total);
  const chart = (bs, tap) => {
    if (!flows(bs)) return '<p class="dim">No entró dinero en estas fechas.</p>';
    const rows = bs.map(b => ({ ...b, r: SC.report(b.from, b.to) })), top = nice(Math.max(...rows.map(x => x.r.total), 1)), done = rows.filter(x => !x.future), last = done[done.length - 1], every = Math.ceil(rows.length / (tap ? 7 : 16));
    const ticks = tap ? [1, .5, 0] : [1, .75, .5, .25, 0], say = x => `${esc(x.long)}: entraron <b>${money(x.r.total)}</b>.${x.r.total ? ` ${PARTS.filter(([k]) => x.r[k]).map(([k, t]) => `${t} ${money(x.r[k])}`).join(', ')}.` : ''}`;
    const stack = x => `<span class="plot">${x.r.total ? `<span class="stk" style="height:${x.r.total / top * 100}%">${PARTS.filter(([k]) => x.r[k]).map(([k]) => `<i class="k-${k}" style="flex-grow:${x.r[k]}"></i>`).join('')}</span>` : ''}${!tap && x === last && rows.length <= 16 ? `<b class="num" style="bottom:calc(${x.r.total / top * 100}% + 4px)">${money(x.r.total)}</b>` : ''}</span><small class="${x === last ? 'now' : ''}">${n(x) % every ? '' : esc(tap ? x.label.replace(/^(\D+) \d+$/, '$1') : x.label)}</small>`, n = x => rows.indexOf(x);
    return `<div class="cols ${rows.length > 16 ? 'thin' : ''}" ${tap ? '' : 'role="list" aria-label="Dinero que entró"'}><div class="grid">${ticks.map(t => `<span><em class="num">${money(top * t)}</em></span>`).join('')}</div>${rows.map(x => x.future ? `<span class="col">${stack(x)}</span>` : tap
      ? `<button type="button" class="col" data-act="bar" data-t="${esc(say(x))}" aria-pressed="${x === last}" aria-label="${say(x).replace(/<\/?b>/g, '')}">${stack(x)}</button>`
      : `<div class="col" role="listitem" tabindex="0" data-tiph="${esc(x.long)}" data-tip="${money(x.r.total)}|Entró en total${PARTS.map(([k, t]) => `\n${money(x.r[k])}|${t}`).join('')}">${stack(x)}</div>`).join('')}</div>${tap && last ? `<p class="read" aria-live="polite">${say(last)}</p>` : ''}`;
  };

  /* La cuenta completa del periodo, renglón por renglón */
  const balance = (r, live) => `<table class="cuadre"><tbody>
    <tr><th>Te debían al empezar</th><td class="num">${money(r.open)}</td></tr>
    <tr><th><i>+</i>Vendiste<small>${money(r.soldCash)} de contado y ${money(r.soldCredit)} en abonos</small></th><td class="num">${money(r.sold)}</td></tr>
    ${r.old ? `<tr><th><i>+</i>Saldos que ya te debían<small>Lo que anotaste al agregar clientes</small></th><td class="num">${money(r.old)}</td></tr>` : ''}
    <tr><th><i>−</i>Entró de dinero<small>${money(r.contado)} de contado, ${money(r.abonos)} de abonos y ${money(r.enganches)} de enganches</small></th><td class="num">${money(r.total)}</td></tr>
    ${r.off ? `<tr><th><i>−</i>Saldos de clientes que borraste</th><td class="num">${money(r.off)}</td></tr>` : ''}</tbody>
    <tfoot><tr><th><i>=</i>${live ? 'Te deben hoy' : 'Te debían al terminar'}</th><td class="num fig">${money(r.close)}</td></tr></tfoot></table>
    <p class="dim">Lo de contado se vende y se cobra el mismo día. Por eso suma en las dos partes y no cambia lo que te deben.</p>`;

  const methods = r => `<table class="caja"><thead><tr><th>Forma de pago</th>${PARTS.map(([, t]) => `<th>${t}</th>`).join('')}<th>Total</th></tr></thead><tbody>${r.methods.map(m => `<tr><th>${esc(m.m)}<small>${plural(m.n, 'pago', 'pagos')}</small></th>${PARTS.map(([k]) => `<td class="num">${money(m[k])}</td>`).join('')}<td class="num"><b>${money(m.total)}</b></td></tr>`).join('')}</tbody><tfoot><tr><th>Total</th>${PARTS.map(([k]) => `<td class="num">${money(r[k])}</td>`).join('')}<td class="num">${money(r.total)}</td></tr></tfoot></table>`;

  const change = (now, was) => { if (now === was) return `Igual, ${money(was)}`; if (was <= 0) return `Antes ${money(was)}`; const p = Math.round(Math.abs(now - was) / was * 100); return `${p ? `${p}% ${now > was ? 'más' : 'menos'}` : 'Casi igual'}, antes ${money(was)}`; };
  const kpis = (r, p) => { const o = p.prev && SC.report(...p.prev), d = r.close - r.open, live = p.to >= SC.today(); return `<dl class="kpis"><div><dt>Entró de dinero</dt><dd class="fig">${money(r.total)}</dd><dd>${o ? change(r.total, o.total) : plural(r.n, 'pago', 'pagos')}</dd></div><div><dt>Vendido</dt><dd class="fig">${money(r.sold)}</dd><dd>${o ? change(r.sold, o.sold) : plural(r.salesN, 'venta', 'ventas')}</dd></div><div><dt>Ganancia</dt><dd class="fig">${money(r.profit)}</dd><dd>${o ? change(r.profit, o.profit) : 'Precio menos costo'}</dd></div><div><dt>${live ? 'Te deben hoy' : 'Te debían al final'}</dt><dd class="fig">${money(r.close)}</dd><dd>${d ? `${money(Math.abs(d))} ${d > 0 ? 'más' : 'menos'} que al empezar` : 'Igual que al empezar'}</dd></div></dl>${o ? `<p class="dim vs">«Antes» es ${esc(p.vs)}: ${esc(SC.rangeLabel(...p.prev))}.</p>` : ''}`; };

  /* Selector de periodo: unidad, flechas para ir hacia atrás y fechas a escoger */
  const picker = (g, st) => {
    const p = SC.period(st), step = (n, on, t, ic) => `<button type="button" data-act="per-n" data-g="${g}" data-n="${n}" aria-label="${t}" ${on ? '' : 'disabled'}>${i(ic)}</button>`;
    return `<div class="per"><div class="chips" role="group" aria-label="Periodo">${SC.UNITS.map(([k, t]) => `<button type="button" data-act="per" data-g="${g}" data-k="${k}" aria-pressed="${k === st.k}">${t}</button>`).join('')}</div>
      <div class="step">${st.k === 'todo' || st.k === 'fechas' ? '<i></i>' : step(1, p.back, 'Periodo anterior', 'left')}<div aria-live="polite"><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></div>${st.k === 'fechas' ? `<button type="button" data-act="per" data-g="${g}" data-k="fechas" aria-label="Cambiar fechas">${i('edit')}</button>` : st.k === 'todo' ? '<i></i>' : step(-1, p.next, 'Periodo siguiente', 'right')}</div></div>`;
  };

  /* Calendario en español para escoger el primer y el último día */
  const calendar = c => {
    const t = SC.today(), end = SC.addDays(SC.addMonths(c.m, 1), -1), days = SC.daysBetween(c.m, end) + 1, b = c.b || c.a;
    return `<div class="fast" role="group" aria-label="Rangos rápidos">${[7, 15, 30, 90].map(n => `<button type="button" data-act="cal-q" data-n="${n}">Últimos ${n} días</button>`).join('')}</div>
      <div class="cal"><header><button type="button" data-act="cal-m" data-n="-1" aria-label="Mes anterior">${i('left')}</button><b aria-live="polite">${cap(SC.monthYear(c.m))}</b><button type="button" data-act="cal-m" data-n="1" aria-label="Mes siguiente" ${c.m >= SC.monthOf(t) ? 'disabled' : ''}>${i('right')}</button></header>
      <div class="week" aria-hidden="true">${SC.DIA.map(d => `<span>${d}</span>`).join('')}</div><div class="days-g">${'<span></span>'.repeat(SC.dow(c.m))}${Array.from({ length: days }, (_, n) => { const d = SC.addDays(c.m, n), edge = d === c.a || d === b, mid = c.a && d > c.a && d < b; return `<button type="button" data-act="cal-d" data-d="${d}" ${d > t ? 'disabled' : ''} class="${edge ? 'on' : mid ? 'mid' : ''} ${d === t ? 'tod' : ''}" aria-pressed="${!!(edge || mid)}" aria-label="${SC.longDate(d)}">${n + 1}</button>`; }).join('')}</div></div>
      <p class="calmsg" aria-live="polite">${!c.a ? 'Toca el primer día.' : c.b ? `Del <b>${SC.shortDate(c.a)}</b> al <b>${SC.shortDate(c.b)}</b>, ${plural(SC.daysBetween(c.a, c.b) + 1, 'día', 'días')}` : `Desde el <b>${SC.shortDate(c.a)}</b>. Ahora toca el último día.`}</p>`;
  };
  /* Acciones del selector y del calendario, iguales en las dos versiones */
  const periodActs = (ui, o) => ({
    per: d => { if (d.k !== 'fechas') { ui[d.g] = { ...ui[d.g], k: d.k, n: 0 }; return o.paint(); } const s = ui[d.g], p = SC.period(s), a = s.a || '', t = SC.today(); ui.cal = { g: d.g, a, b: s.b || '', m: SC.monthOf(a ? s.b || a : p.to > t ? t : p.to) }; o.open('range'); },
    'per-n': d => { ui[d.g].n = Math.max(0, (ui[d.g].n || 0) + Number(d.n)); o.paint(); },
    'cal-m': d => { ui.cal.m = SC.addMonths(ui.cal.m, Number(d.n)); o.redraw(`[data-act="cal-m"][data-n="${d.n}"]`); },
    'cal-d': d => { const c = ui.cal; if (!c.a || c.b || d.d < c.a) { c.a = d.d; c.b = ''; } else c.b = d.d; o.redraw(`[data-d="${d.d}"]`); },
    'cal-q': d => { const t = SC.today(); Object.assign(ui.cal, { a: SC.addDays(t, 1 - d.n), b: t, m: SC.monthOf(t) }); o.redraw('[data-act="cal-ok"]'); },
    'cal-ok': () => { const c = ui.cal; ui[c.g] = { ...ui[c.g], k: 'fechas', n: 0, a: c.a, b: c.b || c.a }; o.close(); o.paint(); },
  });

  /* Venta: lo que se llevó y cómo quedó de pagar */
  const what = (v, sep = '<br>') => v.old ? 'Saldo anterior' : v.items.map(x => `${x.qty > 1 ? `${x.qty} × ` : ''}${esc(x.name)} ${esc(x.brand)}`).join(sep);
  const terms = v => v.old ? `${money(v.quota)} por semana` : v.weeks ? `${plural(v.weeks, 'semana', 'semanas')} de ${money(v.quota)}` : 'de contado';
  const lines = v => v.old ? `<ul class="vline"><li class="sum"><span>Ya te debía</span><b class="num fig">${money(v.total)}</b></li></ul><p>Lo anotaste el ${SC.shortDate(v.date)}, cuando lo agregaste. Quedó en ${money(v.quota)} por semana.</p>` : `<ul class="vline">${v.items.map(x => `<li><span>${x.qty > 1 ? `${x.qty} × ` : ''}<b>${esc(x.name)}</b> ${esc(x.brand)}${x.size === 'Única' ? '' : `, talla ${esc(x.size)}`}</span><b class="num">${money(x.price * x.qty)}</b></li>`).join('')}<li class="sum"><span>Total</span><b class="num fig">${money(v.total)}</b></li></ul>
    <p>${v.weeks ? `En abonos: ${v.down ? `${money(v.down)} de enganche${v.paid ? ` (${esc(v.paid.method)})` : ''} y ` : 'sin enganche, '}${plural(v.weeks, 'semana', 'semanas')} de ${money(v.quota)}.` : `De contado${v.paid ? `, pagado en ${esc(v.paid.method)}` : ''}.`}</p>`;
  const cancelText = v => v.old ? 'Ya no contará en lo que te deben.' : `${SC.sum(v.items, x => x.qty) === 1 ? 'La pieza regresa' : 'Las piezas regresan'} al inventario${v.paid ? ` y se quitan los ${money(v.paid.amount)} que entraron` : ''}.`;

  /* ---------- Primeros pasos: salen en Inicio mientras falte alguno ---------- */
  const steps = () => {
    const l = [[SC.companies().length, 'Agrega las compañías', 'Dónde trabajan tus clientes y qué día pasas a cobrar', 'edit-company', 'compañía', 'compañías', 'Otra'], [SC.S.clients.length, 'Agrega a tus clientes', 'Nombre, teléfono y lo que ya te deben', 'edit-client', 'cliente', 'clientes', 'Otro'], [SC.products().length, 'Agrega tus productos', 'Marca, precio y cuántas piezas tienes de cada talla', 'edit-product', 'producto', 'productos', 'Otro']], first = l.findIndex(x => !x[0]);
    return first < 0 ? '' : `<section><h2>Prepara tu tienda</h2><ol class="first">${l.map(([n, t, s, a, one, many, more]) => `<li class="${n ? 'hecho' : ''}">${n ? i('check') : ''}<span><b>${t}</b><small>${n ? `Ya tienes ${plural(n, one, many)}` : s}</small></span><button type="button" data-act="${a}" aria-label="${t}">${n ? more : 'Agregar'}</button></li>`).join('')}</ol></section>`;
  };

  /* ---------- Formularios ---------- */
  const opts = (list, val) => list.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(t)}</option>`).join('');
  const fld = (l, n, v, o = '') => `<label class="fld">${l}<input id="f-${n}" name="${n}" value="${esc(v ?? '')}" autocomplete="off" ${o}></label>`;
  const where = c => [SC.DIAL[c.day], c.place].filter(Boolean).map(esc).join(', ');
  const days = v => opts(SC.DIAL.map((d, n) => [n, d]), v);
  /* La compañía se puede crear aquí mismo, y lo que el cliente ya debía queda como su primer saldo */
  const clientFields = (id, co) => {
    const c = id ? SC.by('clients', id) : {}, cos = SC.companies().sort((a, b) => a.name.localeCompare(b.name, 'es')), none = !cos.length;
    return `${fld('Nombre completo', 'name', c.name, 'required autocapitalize="words" enterkeyhint="next"')}${fld('Teléfono', 'phone', c.phone, 'type="tel" required')}
      ${none ? '' : `<label class="fld">Compañía donde trabaja<select id="f-companyId" name="companyId" required>${opts([...(c.companyId || co || cos.length < 2 ? [] : [['', 'Elige la compañía']]), ...cos.map(x => [x.id, x.name]), ['nueva', 'Agregar otra compañía…']], c.companyId || co || (cos.length < 2 ? cos[0].id : ''))}</select></label>`}
      <div class="pair" id="nueva" ${none ? '' : 'hidden'}>${fld('Compañía', 'coName', '', none ? 'required' : 'disabled required')}<label class="fld">Día que cobras ahí<select id="f-coDay" name="coDay">${days(SC.dow(SC.today()))}</select></label></div>
      ${id && SC.S.sales.some(v => v.old && v.clientId === c.id) ? '' : `<fieldset class="antes"><legend>¿Ya te debe de antes? <small>Opcional</small></legend><div class="pair">${fld('Cuánto te debe', 'oldTotal', '', 'inputmode="decimal" placeholder="$0"')}${fld('Te paga por semana', 'oldQuota', '', 'inputmode="decimal" placeholder="$0"')}</div></fieldset>`}
      <label class="fld">Notas<textarea id="f-notes" name="notes" rows="2">${esc(c.notes || '')}</textarea></label>`;
  };
  /* Estas dos regresan los datos listos para guardar, o [campo, aviso] si algo está mal */
  const clientData = (v, id) => {
    const d = { name: v.name.trim(), phone: v.phone.trim(), notes: v.notes.trim() }, total = SC.num(v.oldTotal), quota = SC.num(v.oldQuota); if (id) d.id = Number(id);
    if (!d.name) return ['#f-name', 'Escribe el nombre.'];
    if (v.coName !== undefined) { if (!v.coName.trim()) return ['#f-coName', 'Escribe el nombre de la compañía.']; d.company = { name: v.coName.trim(), place: '', day: Number(v.coDay) }; } else d.companyId = Number(v.companyId);
    if (total < 0 || (!total && String(v.oldTotal || v.oldQuota || '').trim())) return ['#f-oldTotal', 'Escribe cuánto te debe.'];
    if (total) { if (quota < 0) return ['#f-oldQuota', 'Revisa esta cantidad.']; d.old = { total: Math.round(total * 100) / 100, quota: Math.min(total, quota || SC.quotaFor(total, SC.S.settings.weeks)) }; }
    return d;
  };
  const size = (z, k, n) => `<label class="fld">${esc(z)}${n == null ? '' : ` <small>hay ${n}</small>`}<input id="f-z${k}" name="z:${esc(z)}" inputmode="numeric" placeholder="0" autocomplete="off"></label>`;
  const sizeInputs = (cat, stock) => `<div class="szs">${[...new Set([...Object.keys(stock || {}), ...SC.sizesFor(cat)])].sort(SC.bySize).map((z, k) => size(z, k, stock && (stock[z] || 0))).join('')}</div><div class="otra"><label class="fld">¿Falta una talla?<input id="f-otra" maxlength="12" autocomplete="off" placeholder="XXL, 9.5, 32"></label><button type="button" data-act="otra-talla">Agregar</button></div>`;
  const addSize = root => {
    const f = root.querySelector('#f-otra'), z = f.value.replace(/_{2,}/g, '').trim(), box = root.querySelector('.szs'); if (!z) return f.focus();
    const had = [...box.querySelectorAll('input')].find(x => SC.norm(x.name) === SC.norm('z:' + z)); if (!had) box.insertAdjacentHTML('beforeend', size(z, box.children.length)); f.value = ''; (had || box.lastElementChild.querySelector('input')).focus();
  };
  const loose = root => root.querySelector('#f-otra')?.value.trim() && ['#f-otra', 'Toca «Agregar» y escribe cuántas hay de esta talla.'];
  const productData = (v, id, root) => {
    const p = { name: v.name.trim(), brand: v.brand.trim(), cost: SC.num(v.cost), price: SC.num(v.price), min: Math.max(0, Math.round(SC.num(v.min))) };
    if (!p.name) return ['#f-name', 'Escribe el nombre.']; if (!p.brand) return ['#f-brand', 'Escribe la marca.']; if (!(p.cost >= 0)) return ['#f-cost', 'Revisa el costo.']; if (!(p.price > 0)) return ['#f-price', 'Revisa el precio.'];
    if (id) return { ...p, id: Number(id) }; const lost = loose(root); if (lost) return lost;
    const all = Object.entries(v).filter(([k]) => k.startsWith('z:')).map(([k, x]) => [k.slice(2), x.trim()]), some = all.filter(x => x[1] !== '');   // si llenó algunas tallas, solo maneja esas
    return { ...p, cat: v.cat, stock: Object.fromEntries((some.length ? some : all).map(([z, x]) => [z, Math.max(0, Math.round(Number(x)) || 0)])) };
  };
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'f-otra') { e.preventDefault(); addSize(e.target.form); } });
  document.addEventListener('change', e => { if (e.target.id !== 'f-companyId') return; const on = e.target.value === 'nueva', f = document.getElementById('f-coName'); document.getElementById('nueva').hidden = !on; f.disabled = !on; if (on) f.focus(); });

  /* ---------- Cuenta, respaldo y borrar, iguales en las dos versiones ---------- */
  let file = null;
  const useFile = o => { SC.act.restore(file); file = null; o.close(); o.toast('Respaldo abierto. Tus datos ya están aquí.', 1); };
  const pickFile = async (el, o) => {
    const x = el.files[0] && SC.read(await el.files[0].text()); el.value = ''; if (!x) return o.toast('Ese archivo no es un respaldo de El Chapulín.'); file = x;
    ['companies', 'clients', 'products', 'sales'].some(k => SC.S[k].length) ? o.ask({ t: '¿Cambiar todo por el respaldo?', s: 'Lo que tienes ahora se reemplaza con lo del archivo, en el teléfono y en la computadora.', yes: 'Usar el respaldo', a: 'use-file' }) : useFile(o);
  };
  const dataActs = o => ({
    'use-file': () => useFile(o), backup: () => o.toast(SC.backup()), password: async () => o.toast(await NUBE.reset()),
    logout: async d => { if (!d.yes) return o.ask({ t: '¿Cerrar sesión?', s: 'Tus datos se quedan en la nube. Para volver a entrar vas a necesitar internet y tu contraseña.', yes: 'Cerrar sesión', a: 'logout' }); o.close(); const t = await NUBE.logout(); if (t) o.toast(t); },
    'del-company': d => { const c = SC.by('companies', d.id); if (!d.yes) return o.ask({ t: `¿Borrar ${esc(c.name)}?`, s: 'Se quita de tu ruta. Lo que ya entró de ahí se queda en tus cuentas.', yes: 'Borrar compañía', a: 'del-company', id: d.id }); o.close(); o.left('companias'); SC.act.removeCompany(d.id); o.toast('Compañía borrada.', 1); },
    'del-product': d => { const p = SC.product(d.id); if (!d.yes) return o.ask({ t: `¿Borrar ${esc(p.name)} ${esc(p.brand)}?`, s: `${p.total ? `Todavía hay ${plural(p.total, 'pieza', 'piezas')}. ` : ''}Se quita de tu inventario. Lo que ya vendiste se queda en tus cuentas.`, yes: 'Borrar producto', a: 'del-product', id: d.id }); o.close(); SC.act.removeProduct(d.id); o.toast('Producto borrado.', 1); },
  });

  const hosted = /^https?:$/.test(location.protocol);
  return { PARTS, nice, parts, flows, chart, balance, methods, kpis, picker, calendar, periodActs, what, terms, lines, cancelText, steps, opts, fld, where, days, clientFields, clientData, sizeInputs, addSize, loose, productData, pickFile, dataActs, hosted };
})();
