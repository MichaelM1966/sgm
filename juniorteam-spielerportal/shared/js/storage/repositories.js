/**
 * Zugriffsfunktionen auf die lokalen Daten. Module greifen nur hierüber auf
 * die Datenbank zu, damit Synchronisationsfelder überall gleich gepflegt werden.
 */
import { get, put, request, withTransaction, count } from './db.js';
import { PROFILE_OWNED_STORES, STORES } from './schema.js';
import { uuid, nowIso } from '../ids.js';
import { APP_VERSION } from '../version.js';
import { SCHEMA_VERSION } from './schema.js';
import { emit } from '../events.js';

let deviceIdCache = null;

/** Liefert die Geräte-ID; legt sie beim ersten Start an. */
export async function getDeviceId() {
  if (deviceIdCache) return deviceIdCache;
  return withTransaction(['meta'], 'readwrite', async (tx) => {
    const store = tx.objectStore('meta');
    let device = await request(store.get('device'));
    if (!device) {
      device = { key: 'device', deviceId: uuid(), createdAt: nowIso(), schemaVersion: SCHEMA_VERSION, appVersion: APP_VERSION };
      await request(store.put(device));
    } else if (device.appVersion !== APP_VERSION || device.schemaVersion !== SCHEMA_VERSION) {
      device = { ...device, appVersion: APP_VERSION, schemaVersion: SCHEMA_VERSION };
      await request(store.put(device));
    }
    deviceIdCache = device.deviceId;
    return device.deviceId;
  });
}

export async function getMeta(key) {
  const entry = await get('meta', key);
  return entry || null;
}

export async function setMeta(key, value) {
  await put('meta', { ...value, key });
}

/** Ergänzt Synchronisationsfelder für neue oder geänderte Datensätze. */
export function stampRecord(record, existing, deviceId) {
  const now = nowIso();
  return {
    ...record,
    id: record.id || uuid(),
    createdAt: existing?.createdAt || record.createdAt || now,
    updatedAt: now,
    deviceId,
    rev: (existing?.rev || 0) + 1,
    deleted: record.deleted === true,
  };
}

/** Speichert einen Datensatz eines synchronisierten Stores. */
export async function saveRecord(storeName, record) {
  const deviceId = await getDeviceId();
  const saved = await withTransaction([storeName], 'readwrite', async (tx) => {
    const store = tx.objectStore(storeName);
    const existing = record.id ? await request(store.get(record.id)) : null;
    const next = stampRecord(record, existing, deviceId);
    await request(store.put(next));
    return next;
  });
  emit('data-changed', { store: storeName }, { broadcast: true });
  return saved;
}

/** Aktives Spielerprofil; wird beim ersten Start angelegt (ohne Namen). */
export async function getActiveProfile() {
  const deviceId = await getDeviceId();
  return withTransaction(['meta', 'profiles'], 'readwrite', async (tx) => {
    const meta = tx.objectStore('meta');
    const profiles = tx.objectStore('profiles');
    const active = await request(meta.get('activeProfile'));
    if (active) {
      const profile = await request(profiles.get(active.profileId));
      if (profile && !profile.deleted) return profile;
    }
    const profile = stampRecord({ nickname: '', avatar: 'ball', teamCode: null }, null, deviceId);
    await request(profiles.put(profile));
    await request(meta.put({ key: 'activeProfile', profileId: profile.id }));
    return profile;
  });
}

export async function updateProfile(changes) {
  const profile = await getActiveProfile();
  return saveRecord('profiles', { ...profile, ...changes, id: profile.id });
}

/** Zählt eigene, nicht gelöschte Datensätze je Store (für Übersichten). */
export async function countOwnRecords() {
  const result = {};
  for (const storeName of PROFILE_OWNED_STORES) {
    result[storeName] = await withTransaction([storeName], 'readonly', async (tx) => {
      const all = await request(tx.objectStore(storeName).getAll());
      return all.filter((r) => !r.deleted).length;
    });
  }
  return result;
}

export async function hasAnyData() {
  for (const storeName of PROFILE_OWNED_STORES) {
    if (await count(storeName)) return true;
  }
  return false;
}

/**
 * Bittet den Browser, die Daten dauerhaft zu speichern (Schutz vor
 * automatischer Löschung bei Speicherknappheit).
 */
export async function requestPersistentStorage() {
  if (!navigator.storage || typeof navigator.storage.persist !== 'function') return 'nicht-unterstuetzt';
  try {
    if (await navigator.storage.persisted()) return 'dauerhaft';
    return (await navigator.storage.persist()) ? 'dauerhaft' : 'nicht-dauerhaft';
  } catch {
    return 'nicht-unterstuetzt';
  }
}

/**
 * Löscht alle Daten dieses Geräts (Profil, Ergebnisse, Trainings, Abzeichen,
 * Team-Daten, Einstellungen, Sicherungs-Infos) in einem Schritt.
 * Erhalten bleibt nur die Geräte-ID, damit offene Fenster konsistent bleiben.
 * Die Offline-Dateien der App (Cache) bleiben ebenfalls erhalten.
 */
export async function clearAllData() {
  const names = Object.keys(STORES);
  await withTransaction(names, 'readwrite', async (tx) => {
    for (const name of names) {
      if (name === 'meta') {
        const keys = await request(tx.objectStore('meta').getAllKeys());
        for (const key of keys) if (key !== 'device') await request(tx.objectStore('meta').delete(key));
      } else {
        await request(tx.objectStore(name).clear());
      }
    }
  });
  emit('data-changed', { store: '*' }, { broadcast: true });
}
