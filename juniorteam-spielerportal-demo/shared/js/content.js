/**
 * Lädt Inhaltsdateien aus content/ (offline aus dem Cache des Service Workers).
 */
import { appUrl } from './paths.js';

const cache = new Map();

export async function loadContent(type) {
  if (!/^[a-z-]+$/.test(type)) throw new Error(`Ungültiger Inhaltstyp: ${type}`);
  if (!cache.has(type)) {
    cache.set(type, (async () => {
      const res = await fetch(appUrl(`content/${type}.json`));
      if (!res.ok) throw new Error(`Inhalt „${type}“ konnte nicht geladen werden (${res.status}).`);
      const json = await res.json();
      if (json.contentType !== type || !Array.isArray(json.items)) {
        throw new Error(`Inhalt „${type}“ hat einen ungültigen Aufbau.`);
      }
      return json;
    })().catch((err) => { cache.delete(type); throw err; }));
  }
  return cache.get(type);
}

/** Nur aktive Einträge eines Inhaltstyps. */
export async function activeItems(type) {
  const { items } = await loadContent(type);
  return items.filter((item) => (item.status || 'aktiv') === 'aktiv');
}
