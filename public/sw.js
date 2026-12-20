/* Dwers offline support. Change VERSION after each update so phones get the new files. */
const VERSION = 'dwers-v14';
const SHELL = ['/', '/index.html', '/style.css', '/icons.js', '/pdf.js', '/locale.js', '/sync.js', '/app.js', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate') { const pth = new URL(req.url).pathname; e.respondWith(fetch(req).then(r => { if (pth === '/' || pth === '/index.html') { const c = r.clone(); caches.open(VERSION).then(x => x.put('/index.html', c)); } return r; }).catch(() => caches.match('/index.html'))); return; }
  if (url.origin === location.origin && !url.pathname.startsWith('/__/')) {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; }).catch(() => caches.match(req)));
    return;
  }
  if ( (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) || url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com') {
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
