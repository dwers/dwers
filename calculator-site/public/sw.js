// Service worker for the dwers.com calculators. Replaces the old Dwers app worker at this scope.
const VERSION = 'dwers-calc-105fdc374c';
const PRECACHE = ['/', '/assets/site.css?v=d0d32b4a5b', '/assets/render.js?v=0524734a74', '/assets/calc.js?v=afe03aee21', '/assets/home.js?v=92ec66e808'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(PRECACHE)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; })
      .catch(() => caches.match(req).then(h => h || caches.match('/'))));
    return;
  }
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/engines/') || url.pathname.startsWith('/icons/')) {
    e.respondWith(caches.match(req).then(hit => { const net = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; }).catch(() => hit); return hit || net; }));
  }
});
