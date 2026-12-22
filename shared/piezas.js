/* Piezas de pantalla que usan las dos versiones: selector de periodo, calendario, gráfica del dinero y cuadre */
const PZ = (() => {
  'use strict';
  const { esc, money, plural, cap } = SC, { i } = ICON;
  const PARTS = [['abonos', 'Abonos'], ['contado', 'De contado'], ['enganches', 'Enganches']];
  const nice = v => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 3, 4, 6, 8, 10].map(k => k * p).find(x => x >= v) || v; };

  /* De qué se compone el dinero que entró: siempre las mismas tres partes, en el mismo orden y color */
  const parts = (r, c = '') => `<dl class="parts ${c}">${PARTS.map(([k, t]) => `<div><dt>${c ? '' : `<i class="k-${k}"></i>`}${t}</dt><dd class="num">${money(r[k])}</dd></div>`).join('')}</dl>`;

  /* Columnas apiladas del dinero que entró. En teléfono se tocan; en computadora se pasa el cursor */
  const chart = (bs, tap) => {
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
  const lines = v => `<ul class="vline">${v.items.map(x => `<li><span>${x.qty > 1 ? `${x.qty} × ` : ''}<b>${esc(x.name)}</b> ${esc(x.brand)}${x.size === 'Única' ? '' : `, talla ${esc(x.size)}`}</span><b class="num">${money(x.price * x.qty)}</b></li>`).join('')}<li class="sum"><span>Total</span><b class="num fig">${money(v.total)}</b></li></ul>
    <p>${v.weeks ? `En abonos: ${v.down ? `${money(v.down)} de enganche${v.paid ? ` (${esc(v.paid.method)})` : ''} y ` : 'sin enganche, '}${plural(v.weeks, 'semana', 'semanas')} de ${money(v.quota)}.` : `De contado${v.paid ? `, pagado en ${esc(v.paid.method)}` : ''}.`}</p>`;
  const cancelText = v => `${SC.sum(v.items, x => x.qty) === 1 ? 'La pieza regresa' : 'Las piezas regresan'} al inventario${v.paid ? ` y se quitan los ${money(v.paid.amount)} que entraron` : ''}.`;

  const hosted = /^https?:$/.test(location.protocol) && !window.claude;
  return { PARTS, nice, parts, chart, balance, methods, kpis, picker, calendar, periodActs, lines, cancelText, hosted };
})();
