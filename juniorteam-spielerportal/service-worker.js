/*
 * Service Worker – Mein Fußball · Juniorteam Sechta
 *
 * Ein einziger Service Worker für Portal und alle Module (Scope = App-Ordner).
 * - Installation lädt ALLE Dateien aus precache-manifest.js in einen
 *   versionierten Cache. Fehlt eine Datei, schlägt die Installation fehl
 *   (kein halbfertiger Offline-Stand).
 * - Auslieferung: Cache zuerst. Spielerdaten liegen in IndexedDB und werden
 *   hier nie angefasst.
 * - Neue Versionen warten, bis der Spieler „Aktualisieren“ tippt.
 * - Andere Apps auf derselben Domain (z. B. matchday) bleiben unberührt:
 *   Es werden nur eigene Caches mit dem Präfix „juniorteam-“ gelöscht.
 * Siehe docs/ARCHITEKTUR.md, Abschnitt 5.
 */
/* global self, caches, clients */
importScripts('./precache-manifest.js');

const CACHE_PREFIX = 'juniorteam-';
const { version: VERSION, files: FILES } = self.__PRECACHE;
const CACHE = `${CACHE_PREFIX}${VERSION}`;
const SCOPE = self.registration.scope;
const BATCH = 6;

const absolute = (path) => new URL(path, SCOPE).href;

async function notifyClients(message) {
  const all = await clients.matchAll({ includeUncontrolled: true, type: 'window' });
  for (const client of all) client.postMessage(message);
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      let done = 0;
      for (let i = 0; i < FILES.length; i += BATCH) {
        const batch = FILES.slice(i, i + BATCH);
        await Promise.all(batch.map(async (file) => {
          const url = absolute(file);
          const response = await fetch(new Request(url, { cache: 'reload', credentials: 'same-origin' }));
          if (!response.ok) throw new Error(`Precache fehlgeschlagen: ${file} (${response.status})`);
          await cache.put(url, response);
        }));
        done += batch.length;
        await notifyClients({ type: 'PRECACHE_PROGRESS', done, total: FILES.length, version: VERSION });
      }
    } catch (err) {
      await caches.delete(CACHE);
      throw err;
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE)
      .map((key) => caches.delete(key)));
    await clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const msg = event.data || {};
  if (msg.type === 'SKIP_WAITING') self.skipWaiting();
  if (msg.type === 'GET_STATUS' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ version: VERSION, files: FILES.length });
  }
});

/** Sucht eine Seite im Cache; Ordner-Adressen werden auf index.html abgebildet. */
async function matchPage(cache, url) {
  const clean = new URL(url);
  clean.search = '';
  clean.hash = '';
  const candidates = [clean.href];
  if (clean.pathname.endsWith('/')) candidates.push(`${clean.href}index.html`);
  else if (!/\.[a-z0-9]+$/i.test(clean.pathname)) candidates.push(`${clean.href}/index.html`);
  for (const candidate of candidates) {
    const hit = await cache.match(candidate);
    if (hit) return hit;
  }
  return null;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !request.url.startsWith(SCOPE)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      const page = await matchPage(cache, request.url);
      if (page) return page;
      try {
        return await fetch(request);
      } catch {
        return (await cache.match(absolute('offline.html'))) || Response.error();
      }
    }
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      return await fetch(request);
    } catch {
      return Response.error();
    }
  })());
});
