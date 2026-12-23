/* Service Worker – SGM Tools (nur die Startseite)
   Kümmert sich ausschließlich um die Startseite und ihre Bilder. Alle Tools in den
   Unterordnern laufen unverändert weiter und behalten ihren eigenen Offline-Speicher.
   Seite: zuerst Netz, sonst Zwischenspeicher. Bilder: aus dem Speicher, im Hintergrund aktualisiert. */
const PREFIX = 'sgmtools-', CACHE = PREFIX + 'v1';
const ROOT = new URL('./', self.registration.scope).href;
const eigene = p => new URL(p, ROOT).href;
const SEITE = eigene('./');
const BILDER = ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest',
  'matchday/icon-192.png', 'Hallenplaner/icon-192.png', 'bewegungs-challenge/icon-192.png',
  'juniorteam-spielerportal/assets/icons/icon-192.png', 'juniorteam-spielerportal-demo/assets/icons/icon-192.png'].map(eigene);

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.add(new Request(SEITE, { cache: 'no-cache' }));
  await Promise.allSettled(BILDER.map(b => c.add(b)));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url); u.search = ''; u.hash = '';
  const istSeite = u.href === SEITE || u.href === SEITE + 'index.html';
  if (!istSeite && !BILDER.includes(u.href)) return;          // Tools nie anfassen
  const key = istSeite ? SEITE : u.href;
  const laden = async () => {
    const r = await fetch(key, { cache: 'no-cache' });
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  };
  e.respondWith((async () => {
    const hit = await (await caches.open(CACHE)).match(key);
    if (!hit) return laden();
    const neu = laden();
    if (!istSeite) { e.waitUntil(neu.catch(() => {})); return hit; }
    e.waitUntil(neu.catch(() => {}));
    try {
      const r = await Promise.race([neu, new Promise((_, x) => setTimeout(x, 3000))]);
      return r.ok ? r : hit;
    } catch { return hit; }
  })());
});
