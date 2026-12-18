/**
 * Schlanker Promise-Wrapper um IndexedDB (ohne Fremdbibliothek).
 */
import { DB_NAME, SCHEMA_VERSION } from './schema.js';
import { applyMigrations } from './migrations.js';
import { emit } from '../events.js';

let dbPromise = null;

export function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in self)) {
      reject(new Error('IndexedDB wird von diesem Browser nicht unterstützt.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, SCHEMA_VERSION);
    req.onupgradeneeded = (e) => applyMigrations(req.result, req.transaction, e.oldVersion, e.newVersion);
    req.onsuccess = () => {
      const db = req.result;
      // Eine neuere App-Version in einem anderen Tab will die Datenbank umbauen:
      // Verbindung freigeben und um Neuladen bitten.
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
        emit('db-outdated');
      };
      resolve(db);
    };
    req.onerror = () => { dbPromise = null; reject(req.error); };
    req.onblocked = () => emit('db-blocked');
  });
  return dbPromise;
}

export function request(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function transactionDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new DOMException('Transaktion abgebrochen', 'AbortError'));
  });
}

/**
 * Führt fn innerhalb einer Transaktion aus. In fn nur auf IndexedDB-Anfragen
 * warten (request(...)), sonst schließt der Browser die Transaktion vorzeitig.
 * Wirft fn einen Fehler, wird die gesamte Transaktion zurückgerollt.
 */
export async function withTransaction(storeNames, mode, fn) {
  const db = await openDb();
  const tx = db.transaction(storeNames, mode);
  const done = transactionDone(tx);
  let result;
  try {
    result = await fn(tx);
  } catch (err) {
    try { tx.abort(); } catch { /* bereits beendet */ }
    await done.catch(() => {});
    throw err;
  }
  await done;
  return result;
}

export async function get(storeName, key) {
  return withTransaction([storeName], 'readonly', (tx) => request(tx.objectStore(storeName).get(key)));
}

export async function getAll(storeName) {
  return withTransaction([storeName], 'readonly', (tx) => request(tx.objectStore(storeName).getAll()));
}

export async function getAllByIndex(storeName, indexName, query) {
  return withTransaction([storeName], 'readonly', (tx) =>
    request(tx.objectStore(storeName).index(indexName).getAll(query)));
}

export async function count(storeName) {
  return withTransaction([storeName], 'readonly', (tx) => request(tx.objectStore(storeName).count()));
}

export async function put(storeName, value) {
  return withTransaction([storeName], 'readwrite', (tx) => request(tx.objectStore(storeName).put(value)));
}
