/* Iconos y logotipo de Sports El Chapulín. Todo es SVG dibujado aquí, sin archivos externos. */
const ICON = (() => {
  const line = {
    home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
    users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.8 19.5c.4-3.6 2.8-5.6 6.2-5.6s5.8 2 6.2 5.6M15.6 4.9a3.4 3.4 0 0 1 0 6.2M17.6 14.3c2.1.7 3.4 2.5 3.7 5.2"/>',
    farm: '<path d="M3 20V10.5L8 6l5 4.5V20zM13 20h8V9.5a4 4 0 0 0-8 0M6.5 20v-5h3v5M17 13v3"/>',
    box: '<path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.200zM4.200 7.300 12 11.500l7.800-4.200M12 11.500V21M8 5.200l8 4.200"/>',
    bag: '<path d="M5 8h14l1 12.500H4zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500"/>',
    chart: '<path d="M4 20h16M7 16.500v-5M12 16.500V6M17 16.500v-8"/>',
    gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    left: '<path d="m14.500 5-7 7 7 7"/>', right: '<path d="m9.500 5 7 7-7 7"/>', down: '<path d="m5 9.500 7 7 7-7"/>',
    check: '<path d="m5 12.500 4.600 4.700L19 7.500"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
    phone: '<path d="M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>',
    chat: '<path d="M4 20l1.200-4A8 8 0 1 1 8 18.800zM9 10.500h6M9 13.500h4"/>',
    alert: '<path d="M12 4 2.800 19.500h18.400zM12 10v4.500M12 17v.2"/>',
    clock: '<circle cx="12" cy="12" r="8.200"/><path d="M12 7.500V12l3 2"/>',
    download: '<path d="M12 4v11M7.500 11 12 15.500 16.500 11M4.500 19.500h15"/>',
    print: '<path d="M7 8V3.500h10V8M7 17H3.500V9.500a1.500 1.500 0 0 1 1.500-1.500h14a1.500 1.500 0 0 1 1.500 1.500V17H17M7 14h10v6.500H7z"/>',
    copy: '<rect x="8.500" y="8.500" width="11" height="11" rx="2"/><path d="M15.500 5.500v-1h-11v11h1"/>',
    truck: '<path d="M2.500 6.500h11v10h-11zM13.500 10h4l3.500 3.500v3h-7.500z"/><circle cx="7" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>',
    edit: '<path d="m4.500 19.500 1-4L16 5l3 3L8.500 18.500zM13.500 7.500l3 3"/>',
    trash: '<path d="M4.500 7h15M9 7V4.500h6V7M6.500 7l1 12.500h9l1-12.500M10.500 10.500v5.500M13.500 10.500v5.500"/>',
    clip: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5a3 3 0 0 1 6 0v1.500H9zM8.500 13l2.300 2.300 4.500-4.600"/>',
    more: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    pin: '<path d="M12 21c4.500-4.600 6.800-8 6.800-11a6.800 6.800 0 0 0-13.600 0c0 3 2.300 6.400 6.800 11z"/><circle cx="12" cy="10" r="2.400"/>',
    back: '<path d="M9 5 4 10l5 5M4.500 10H14a5.500 5.500 0 0 1 0 11h-3"/>',
    cloud: '<path d="M7.200 18.500a4.200 4.200 0 0 1-.4-8.400 5.600 5.600 0 0 1 10.800 1.100 3.700 3.700 0 0 1-.3 7.300z"/>', cloudoff: '<path d="M7.200 18.500a4.200 4.200 0 0 1-.4-8.400M9.300 7.200a5.600 5.600 0 0 1 8.300 4 3.700 3.700 0 0 1 2.300 5.700M16.500 18.500H7.200M4 4l16 16"/>',
    out: '<path d="M10 4.500H5.500v15H10M10 12h10M16 8l4 4-4 4"/>',
    del: '<path d="M8.500 5.500H21v13H8.500L3 12zM12 9.500l5 5M17 9.500l-5 5"/>',
  };
  /* Prendas: siluetas rellenas con una línea clara para dar volumen */
  const wear = {
    Playera: '<path d="M15 9 5 15l4 9 5-2v18h20V22l5 2 4-9-10-6c-1 3.500-4.500 5.500-9 5.500S16 12.500 15 9z"/><path class="k" d="M14 22v-4M34 22v-4M17 10.500c1.200 4 3.800 6.500 7 6.500s5.800-2.500 7-6.500"/>',
    Jersey: '<path d="M15 9 5 15l4 9 5-2v18h20V22l5 2 4-9-10-6-9 7z"/><path class="k" d="M14 22v-4M34 22v-4M15.500 10 24 18l8.500-8M21 25h6l-3.500 9"/>',
    Tenis: '<path d="M5 17c3 2.500 7 2.500 10-1l4-3 9 9c3 2.500 7 3 11 3.500 3 .5 5 2.500 5 5.500v3H5z"/><path class="k" d="M5 30h39M20 19l4-3M23 22l4-3M26 25l4-2.500"/>',
    Gorra: '<path d="M7 29C7 18 14 11 24 11c8 0 13.500 5 14.500 13 4 1 6.500 3 7 6-6 0-10-1.500-16-1.500S16 32 7 29z"/><path class="k" d="M24 11c-4 4-6 10-6 17.500M24 11c4 3 6.500 8 7 15M8 25c8-2 20-3 30-1"/>',
    Sudadera: '<path d="M17 11c-1-4 3-6.500 7-6.500s8 2.500 7 6.500l8 4 4 23h-7l-2-12v15H14V26l-2 12H5l4-23z"/><path class="k" d="M17 11c1 4 4 6 7 6s6-2 7-6M18 33l2-6h8l2 6M22 17v5M26 17v5"/>',
    'Pantalón': '<path d="M14 6h20l3 36h-9l-4-23-4 23h-9z"/><path class="k" d="M14 11h20M17.500 14 15 41M30.500 14 33 41"/>',
    Short: '<path d="M11 11h26l4 24H27l-3-10-3 10H7z"/><path class="k" d="M11 16h26M24 16v9M12.500 19 10 34M35.500 19 38 34"/>',
    Chamarra: '<path d="M18 7h12l9 6 4 25h-7l-2-11v15H14V27l-2 11H5l4-25z"/><path class="k" d="M24 9v33M18 7l6 6 6-6M14 27v-6M34 27v-6M28 29h4M16 29h4"/>',
    Calcetas: '<path d="M14 6h12v18l8 7c4 3.500 1 11-5 9.500-2-.5-4-1.500-6-3L15 31c-1-1-1-2-1-3z"/><path class="k" d="M14 12h12M14 15.500h12M26 24c-3 0-5 2-5 5M31 34c-2 0-3.500 2-3 5"/>',
    Balón: '<circle cx="24" cy="24" r="18"/><path class="k" d="m24 16 7.500 5.500-2.900 8.800h-9.200l-2.900-8.800zM24 16V7M31.500 21.500l9-3M28.600 30.300l5.400 7.500M19.400 30.300 14 37.800M16.500 21.500l-9-3"/>',
    Mochila: '<path d="M17 11c0-9 14-9 14 0 5 1.500 7 5 7 10v17c0 2-1 3-3 3H13c-2 0-3-1-3-3V21c0-5 2-8.500 7-10z"/><path class="k" d="M20.500 10.500c0-4 7-4 7 0M15 27h18v9H15zM22 27v4M15 20h18"/>',
  };
  wear.Otro = wear.Mochila;
  const i = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${line[n] || ''}</svg>`;
  const garment = n => `<svg class="w" viewBox="0 0 48 48" aria-hidden="true">${wear[n] || wear.Playera}</svg>`;
  const logo = (c = '') => `<svg class="logo ${c}" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
    <path d="M6 45.500C17 37 29 30.500 40 26.500c7-2.500 14-1.500 16.500 3.200 2.300 4.500-.8 9.300-6.500 11C37 44.500 21 48 6 45.500z"/>
    <path d="M39.500 37.500c-2.800 3.200-8 2.700-10-1.200L18.300 14.800c-1.600-3 2-5.600 4.300-3.200l16 18.200c2.300 2.700 2.800 5.700.9 7.700z" stroke="var(--logo-cut,#b91d2f)" stroke-width="2"/>
    <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="3" d="M20 13.500 11.500 52H5M46 41l4.500 8.500h5M37.500 43.500 40 53h5"/><path stroke-width="2.200" d="M50 27c0-8-4.500-14.500-13-17.500M54 28c3.500-6.500 3.500-13 .5-18.500"/></g>
    <circle cx="50.500" cy="32.800" r="2.100" fill="var(--logo-cut,#b91d2f)"/></svg>`;
  return { i, garment, logo };
})();
