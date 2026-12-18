/**
 * Export: Sicherung erstellen und als Datei teilen oder herunterladen.
 */
import { getAll } from '../storage/db.js';
import { BACKUP_STORES, SCHEMA_VERSION } from '../storage/schema.js';
import { getDeviceId, setMeta } from '../storage/repositories.js';
import { APP_VERSION } from '../version.js';
import { makeEnvelope, fileNameFor } from './envelope.js';

export async function buildBackupEnvelope() {
  const data = {};
  for (const storeName of BACKUP_STORES) data[storeName] = await getAll(storeName);
  return makeEnvelope('sicherung', data, {
    deviceId: await getDeviceId(),
    appVersion: APP_VERSION,
    schemaVersion: SCHEMA_VERSION,
  });
}

/**
 * Übergibt eine Datei an das Teilen-Menü des Handys (falls vorhanden)
 * oder lädt sie herunter.
 * @returns {Promise<'geteilt'|'heruntergeladen'|'abgebrochen'>}
 */
export async function deliverFile(envelope, fileName, { method = 'auto' } = {}) {
  const json = JSON.stringify(envelope, null, 2);
  const blob = new Blob([json], { type: 'application/json' });

  if (method === 'auto' && typeof File === 'function' && navigator.canShare) {
    const file = new File([blob], fileName, { type: 'application/json' });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: fileName });
        return 'geteilt';
      } catch (err) {
        if (err && err.name === 'AbortError') return 'abgebrochen';
        // Teilen nicht möglich (z. B. fehlende Berechtigung): Download als Rückfall
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return 'heruntergeladen';
}

/** Erstellt eine Sicherung und gibt sie aus. Merkt sich das Datum. */
export async function exportBackup({ method = 'auto' } = {}) {
  const envelope = await buildBackupEnvelope();
  const result = await deliverFile(envelope, fileNameFor('sicherung'), { method });
  if (result !== 'abgebrochen') {
    await setMeta('backup', { lastExportAt: envelope.exportedAt });
  }
  return result;
}

/** Legt eine automatische Sicherung im Gerät ab (vor Import oder Migration). */
export async function saveAutoBackup(reason) {
  const envelope = await buildBackupEnvelope();
  await setMeta('autoBackup', { createdAt: envelope.exportedAt, reason, envelope });
  return envelope;
}
