// Service worker for the dwers.com calculators. Replaces the old Dwers app worker at this scope.
const VERSION = 'dwers-calc-f8ffaf42de';
const PRECACHE = ['/', '/assets/site.css?v=13dd15884c', '/assets/render.js?v=dea2825448', '/assets/calc.js?v=091b2d6c07', '/assets/home.js?v=af27d5ccf6'];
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
