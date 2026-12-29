// Hält die App offline startbereit. Seite: erst Netz, dann Kopie. Bibliotheken: erst Kopie (feste Versionen).
const C = 'inventur-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.add(new Request('./', { cache: 'no-cache' })))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (r.mode === 'navigate' && u.origin === location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(C);
      try {
        const n = await fetch(u.pathname, { cache: 'no-cache', signal: AbortSignal.timeout(5000) });
        if (!n.ok) throw 0;
        c.put('./', n.clone()); return n;
      } catch { return (await c.match('./')) || Response.error(); }
    })());
  } else if (/(^|\.)jsdelivr\.net$/.test(u.hostname)) {
    e.respondWith((async () => {
      const c = await caches.open(C), k = await c.match(r.url);
      if (k) return k;
      const n = await fetch(r); if (n.ok) c.put(r.url, n.clone()); return n;
    })());
  }
});
