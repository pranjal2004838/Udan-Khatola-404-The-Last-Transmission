// Offline support. Key rule: an unknown URL must still be answered with status 404, never 200.
const CACHE = 'hack404-v15';
const PRECACHE = [
  '/', '/about', '/projects', '/contact', '/search', '/404.html', '/assets/terrace-scene.jpg',
  '/vendor/matter.min.js',
  '/styles/tv.css', '/styles/site.css',
  '/shared/theme.js', '/shared/matcher.js', '/shared/visits.js', '/shared/audio.js',
  '/shared/i18n.js', '/shared/a11y.js', '/shared/signal.js',
  '/shared/physics-world.js', '/shared/canvas-renderer.js', '/shared/ufo-draw.js', '/shared/ufo-nav.js',
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(PRECACHE.map(async url => {
      try {
        const r = await fetch(url, { cache: 'reload' });
        if (r.status !== 206) await cache.put(url, r.clone());
      } catch { /* ignore */ }
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.ok) {
        const c = await caches.open(CACHE);
        c.put(req, res.clone());
      }
      return res;
    } catch {
      const hit = await caches.match(req);
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const nf = await caches.match('/404.html');
        if (nf) return new Response(await nf.text(), { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
      return new Response('Offline', { status: 503 });
    }
  })());
});
