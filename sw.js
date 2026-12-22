/* Guarda la app para que abra sin señal: primero la red, y si no hay, lo último que se guardó */
const CACHE = 'chapulin-v1';
const FILES = ['telefono.html', 'computadora.html', 'shared/base.css', 'shared/icons.js', 'shared/core.js', 'telefono/app.css', 'telefono/app.js', 'computadora/app.css', 'computadora/app.js', 'iconos/icono.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request)));
});
