/**
 * Import einer Sicherung: prüfen, Vorschau berechnen, übernehmen.
 * Zusammenführen ist Standard; Ersetzen nur nach ausdrücklicher Bestätigung.
 * Vor jedem Import wird der aktuelle Stand automatisch gesichert.
 */
import { getAll, request, withTransaction } from '../storage/db.js';
import { BACKUP_STORES, PROFILE_OWNED_STORES, SCHEMA_VERSION } from '../storage/schema.js';
import { getActiveProfile, getDeviceId, stampRecord } from '../storage/repositories.js';
import { emit } from '../events.js';
import { nowIso } from '../ids.js';
import { parseAndValidate, ImportError } from './validate.js';
import { planMerge, keyOf, decide } from './merge.js';
import { saveAutoBackup } from './export.js';

export { ImportError };

export async function readFileText(file) {
  if (!file) throw new ImportError('keine-datei', 'Keine Datei ausgewählt.');
  if (file.size > 5 * 1024 * 1024) throw new ImportError('zu-gross', 'Die Datei ist zu groß (mehr als 5 MB). Das ist keine Juniorteam-Datei.');
  try {
    return await file.text();
  } catch {
    throw new ImportError('lesefehler', 'Die Datei konnte nicht gelesen werden.');
  }
}

/** Das Profil einer Sicherung: das zuletzt geänderte, nicht gelöschte. */
function backupProfile(records) {
  return (records.profiles || [])
    .filter((p) => !p.deleted)
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))[0] || null;
}

/**
 * Prüft eine Sicherung und berechnet, was beim Zusammenführen passieren würde.
 */
export async function analyzeBackup(text) {
  const result = await parseAndValidate(text, { schemaVersion: SCHEMA_VERSION, allowedKinds: ['sicherung'] });
  const counts = {};
  for (const storeName of BACKUP_STORES) {
    const existing = new Map((await getAll(storeName)).map((r) => [keyOf(storeName, r), r]));
    const plan = planMerge(storeName, result.records[storeName] || [], existing);
    counts[storeName] = { gesamt: (result.records[storeName] || []).length, neu: plan.neu, aktualisiert: plan.aktualisiert, unveraendert: plan.unveraendert };
  }
  const active = await getActiveProfile();
  const imported = backupProfile(result.records);
  return {
    ...result,
    counts,
    importedProfile: imported,
    activeProfile: active,
    switchesProfile: Boolean(imported && imported.id !== active.id),
  };
}

/**
 * Übernimmt eine geprüfte Sicherung.
 * @param analysis Ergebnis von analyzeBackup
 * @param {'zusammenfuehren'|'ersetzen'} mode
 */
export async function applyBackup(analysis, mode = 'zusammenfuehren') {
  if (!['zusammenfuehren', 'ersetzen'].includes(mode)) throw new Error('Unbekannter Importmodus');
  await saveAutoBackup(mode === 'ersetzen' ? 'vor-ersetzen' : 'vor-import');
  const deviceId = await getDeviceId();
  const { records, importedProfile, activeProfile } = analysis;
  const stats = { geschrieben: 0 };

  await withTransaction([...BACKUP_STORES, 'meta'], 'readwrite', async (tx) => {
    const meta = tx.objectStore('meta');

    if (mode === 'ersetzen') {
      for (const storeName of BACKUP_STORES) {
        const store = tx.objectStore(storeName);
        await request(store.clear());
        for (const record of records[storeName] || []) {
          await request(store.put(record));
          stats.geschrieben++;
        }
      }
      if (importedProfile) await request(meta.put({ key: 'activeProfile', profileId: importedProfile.id }));
      else await request(meta.delete('activeProfile'));
    } else {
      for (const storeName of BACKUP_STORES) {
        const store = tx.objectStore(storeName);
        for (const incoming of records[storeName] || []) {
          const existing = await request(store.get(keyOf(storeName, incoming)));
          if (decide(storeName, incoming, existing) !== 'unveraendert') {
            await request(store.put(incoming));
            stats.geschrieben++;
          }
        }
      }
      // Ein Profil je Gerät (V1): Die Sicherung bringt ihr Profil mit. Eigene
      // Einträge des bisherigen Profils werden dem übernommenen Profil zugeordnet.
      if (importedProfile && activeProfile && importedProfile.id !== activeProfile.id) {
        for (const storeName of PROFILE_OWNED_STORES) {
          const store = tx.objectStore(storeName);
          const all = await request(store.getAll());
          for (const record of all) {
            if (record.profileId === activeProfile.id) {
              await request(store.put(stampRecord({ ...record, profileId: importedProfile.id }, record, deviceId)));
            }
          }
        }
        const profiles = tx.objectStore('profiles');
        const old = await request(profiles.get(activeProfile.id));
        if (old) await request(profiles.put(stampRecord({ ...old, deleted: true }, old, deviceId)));
        await request(meta.put({ key: 'activeProfile', profileId: importedProfile.id }));
      }
    }
    await request(meta.put({ key: 'lastImport', importedAt: nowIso(), mode, sourceDeviceId: analysis.envelope.deviceId }));
  });

  emit('data-changed', { store: '*' }, { broadcast: true });
  return stats;
}
