/* Guarda la app para que abra sin señal: primero la red, y si no contesta pronto, lo último que se guardó */
const CACHE = 'chapulin-v4';
const FILES = ['./', 'telefono/', 'computadora/', 'shared/entrada.js', 'shared/base.css', 'shared/icons.js', 'shared/core.js', 'shared/firebase-config.js', 'shared/firebase.js', 'shared/nube.js', 'shared/piezas.js', 'shared/letra/archivo.woff2', 'telefono/app.css', 'telefono/app.js', 'telefono/manifest.webmanifest', 'computadora/app.css', 'computadora/app.js', 'iconos/icono.svg', 'iconos/icono-180.png', 'iconos/icono-192.png'];
// /telefono, /telefono/ y /telefono/index.html son la misma página
const page = u => { const p = u.pathname.replace(/index\.html$/, ''); return u.origin + (p.endsWith('/') ? p : p + '/'); };
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // lo de Firebase pasa directo
  const key = e.request.mode === 'navigate' ? page(u) : e.request;
  const net = fetch(e.request).then(r => { if (r.ok && !r.redirected) { const copy = r.clone(); return caches.open(CACHE).then(c => c.put(key, copy)).then(() => r, () => r); } return r; });
  e.waitUntil(net.catch(() => { }));
  e.respondWith((async () => { const hit = await caches.match(key); if (!hit) return net.catch(() => Response.error()); return Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(ok, 3000, hit))]); })());
});
