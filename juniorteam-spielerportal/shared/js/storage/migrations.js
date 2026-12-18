/**
 * Schema-Migrationen. Je Versionssprung eine Funktion, ausgeführt in
 * onupgradeneeded. Neue Versionen: Funktion ergänzen, SCHEMA_VERSION erhöhen.
 * Migrationen mit Datenumbau legen vorher eine Sicherung in meta ab
 * (ab Schema-Version 2 relevant, siehe docs/DATENMODELL.md 3.8).
 */
import { STORES } from './schema.js';

function createStore(db, name, def) {
  const store = db.createObjectStore(name, { keyPath: def.keyPath });
  for (const [indexName, keyPath, options] of def.indexes || []) {
    store.createIndex(indexName, keyPath, options || {});
  }
  return store;
}

export const MIGRATIONS = {
  /** 0 → 1: Erstanlage aller Stores. */
  1(db) {
    for (const [name, def] of Object.entries(STORES)) {
      if (!db.objectStoreNames.contains(name)) createStore(db, name, def);
    }
  },
};

export function applyMigrations(db, tx, oldVersion, newVersion) {
  for (let v = oldVersion + 1; v <= newVersion; v++) {
    const step = MIGRATIONS[v];
    if (!step) throw new Error(`Keine Migration für Schema-Version ${v}`);
    step(db, tx);
  }
}
