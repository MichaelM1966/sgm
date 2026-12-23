// Trainingsplaner – Service Worker für den Offline-Start (ab Version 2.8)
// Nur die Seite selbst (index.html) wird zwischengespeichert. Anmeldung und
// SharePoint-Zugriffe (andere Adressen) laufen unverändert am Service Worker vorbei.
// Mit Netz kommt immer die aktuelle Fassung von GitHub; ohne Netz (oder wenn
// GitHub länger als 4 s braucht) die zuletzt geladene.
const CACHE = 'trainingsplaner-v1';
const PAGE = './';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add(PAGE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.mode !== 'navigate' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(req).then((res) => {
      if (res.ok) cache.put(PAGE, res.clone());
      return res;
    });
    try {
      return await Promise.race([net, new Promise((_, rej) => setTimeout(() => rej(new Error('langsam')), 4000))]);
    } catch (err) {
      const hit = await cache.match(PAGE);
      if (hit) { net.catch(() => {}); return hit; }
      return net;                                   // nichts gespeichert: auf das Netz warten
    }
  })());
});
