/** Gemeinsame Hülle aller Austauschdateien (docs/DATENMODELL.md, Abschnitt 4). */
import { checksumOf } from './checksum.js';

export const FORMAT = 'juniorteam-sechta';
export const FORMAT_VERSION = 1;
export const KINDS = ['sicherung', 'team-beitrag', 'team-stand'];

export async function makeEnvelope(kind, data, { deviceId, appVersion, schemaVersion, exportedAt = new Date().toISOString() }) {
  return {
    format: FORMAT,
    kind,
    formatVersion: FORMAT_VERSION,
    schemaVersion,
    appVersion,
    exportedAt,
    deviceId,
    checksum: await checksumOf(data),
    data,
  };
}

export function fileNameFor(kind, date = new Date(), suffix = '') {
  const day = date.toISOString().slice(0, 10);
  const prefix = { sicherung: 'juniorteam-sicherung', 'team-beitrag': 'juniorteam-beitrag', 'team-stand': 'juniorteam-teamstand' }[kind];
  return `${prefix}${suffix ? `-${suffix}` : ''}-${day}.json`;
}
