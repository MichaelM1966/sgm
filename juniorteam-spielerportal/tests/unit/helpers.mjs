import { makeEnvelope } from '../../shared/js/exchange/envelope.js';

export const DEVICE = '11111111-1111-4111-8111-111111111111';
export const PROFILE = '22222222-2222-4222-8222-222222222222';
export const T = '2026-12-01T10:00:00.000Z';
export const NOW = Date.parse('2026-12-17T12:00:00.000Z');

let n = 0;
export function uuidN() {
  n++;
  return `aaaaaaaa-aaaa-4aaa-8aaa-${String(n).padStart(12, '0')}`;
}

export function sync(extra = {}) {
  return { id: uuidN(), profileId: PROFILE, createdAt: T, updatedAt: T, deviceId: DEVICE, rev: 1, deleted: false, ...extra };
}

export function result(extra = {}) {
  return sync({ challengeId: 'jonglieren-bestleistung', value: 30, unit: 'anzahl', performedAt: T, ...extra });
}

export function backupData(overrides = {}) {
  return {
    profiles: [{ id: PROFILE, nickname: 'Kicker7', avatar: 'ball', teamCode: null, createdAt: T, updatedAt: T, deviceId: DEVICE, rev: 1, deleted: false }],
    challengeResults: [result(), result({ value: 42 })],
    teamContributions: [],
    trainingSessions: [sync({ planId: 'technik-ballkontrolle-10', status: 'abgeschlossen', durationMinutes: 10, blocks: [{ exerciseId: 'aufwaermen-01', done: true, doneAt: T }], startedAt: T, finishedAt: T })],
    earnedBadges: [sync({ badgeId: 'jonglieren-30', earnedAt: T })],
    teamStatus: [],
    collectedContributions: [],
    settings: [],
    ...overrides,
  };
}

export async function backupText(data = backupData(), envelopeOverrides = {}) {
  const env = await makeEnvelope('sicherung', data, { deviceId: DEVICE, appVersion: '0.1.0', schemaVersion: 1, exportedAt: T });
  return JSON.stringify({ ...env, ...envelopeOverrides });
}
