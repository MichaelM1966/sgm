import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAndValidate, ImportError } from '../../shared/js/exchange/validate.js';
import { makeEnvelope } from '../../shared/js/exchange/envelope.js';
import { backupData, backupText, result, DEVICE, NOW, T } from './helpers.mjs';

const opts = { schemaVersion: 1, allowedKinds: ['sicherung'], now: NOW };

async function rejects(text, code, options = opts) {
  await assert.rejects(parseAndValidate(text, options), (err) => {
    assert.ok(err instanceof ImportError, `ImportError erwartet, bekommen: ${err}`);
    assert.equal(err.code, code);
    assert.ok(err.message.length > 0);
    return true;
  });
}

test('gültige Sicherung wird vollständig angenommen', async () => {
  const res = await parseAndValidate(await backupText(), opts);
  assert.equal(res.envelope.kind, 'sicherung');
  assert.equal(res.records.challengeResults.length, 2);
  assert.equal(res.records.trainingSessions.length, 1);
  assert.equal(res.skipped, 0);
});

test('Prüfsumme hängt nicht von Formatierung oder Schlüsselreihenfolge ab', async () => {
  const parsed = JSON.parse(await backupText());
  const reordered = { data: parsed.data, ...parsed };
  const res = await parseAndValidate(JSON.stringify(reordered, null, 4), opts);
  assert.equal(res.total, 5);
  assert.equal(res.skipped, 0);
});

test('leere Datei, kein JSON, fremdes JSON werden abgelehnt', async () => {
  await rejects('', 'leer');
  await rejects('hallo welt', 'kein-json');
  await rejects('{"foo":1}', 'fremdes-format');
  await rejects('[1,2,3]', 'fremdes-format');
});

test('Byte-Order-Mark am Dateianfang wird toleriert', async () => {
  const res = await parseAndValidate(`\uFEFF${await backupText()}`, opts);
  assert.equal(res.skipped, 0);
});

test('veränderte Daten werden über die Prüfsumme erkannt', async () => {
  const parsed = JSON.parse(await backupText());
  parsed.data.challengeResults[0].value = 9999;
  await rejects(JSON.stringify(parsed), 'pruefsumme');
});

test('Dateien aus neuerer App-Version werden abgelehnt', async () => {
  const data = backupData();
  const env = await makeEnvelope('sicherung', data, { deviceId: DEVICE, appVersion: '9.0.0', schemaVersion: 2, exportedAt: T });
  await rejects(JSON.stringify(env), 'zu-neu');
  await rejects(await backupText(data, { formatVersion: 2 }), 'zu-neu');
});

test('Team-Dateien im Sicherungs-Import geben einen Hinweis', async () => {
  const env = await makeEnvelope('team-stand', { teamChallengeId: 'x' }, { deviceId: DEVICE, appVersion: '0.1.0', schemaVersion: 1, exportedAt: T });
  await rejects(JSON.stringify(env), 'falsche-art');
});

test('einzelne ungültige Einträge werden übersprungen und gezählt', async () => {
  const data = backupData({
    challengeResults: [result(), result(), result(), result({ value: -5 }), result({ unit: 'meter' })],
  });
  const res = await parseAndValidate(await backupText(data), opts);
  assert.equal(res.records.challengeResults.length, 3);
  assert.equal(res.skipped, 2);
  assert.equal(res.skippedByStore.challengeResults, 2);
});

test('mehr als die Hälfte ungültig: Import wird abgebrochen', async () => {
  const data = backupData({
    profiles: [],
    trainingSessions: [],
    earnedBadges: [],
    challengeResults: [result(), result({ id: 'kaputt' }), result({ rev: 0 })],
  });
  await rejects(await backupText(data), 'zu-viele-fehler');
});

test('Zeitstempel weit in der Zukunft sind ungültig', async () => {
  const data = backupData({ challengeResults: [result(), result(), result({ performedAt: '2030-01-01T00:00:00.000Z' })] });
  const res = await parseAndValidate(await backupText(data), opts);
  assert.equal(res.skipped, 1);
});

test('doppelte IDs innerhalb einer Datei zählen nur einmal', async () => {
  const r = result();
  const data = backupData({ challengeResults: [r, { ...r }, result()] });
  const res = await parseAndValidate(await backupText(data), opts);
  assert.equal(res.records.challengeResults.length, 2);
  assert.equal(res.skipped, 1);
});

test('falscher Aufbau (keine Liste) wird erkannt', async () => {
  const data = backupData({ challengeResults: { a: 1 } });
  await rejects(await backupText(data), 'struktur');
});

test('Team-Beitrag: gültig, mit Einzelfehlern, andere Art abgelehnt', async () => {
  const data = {
    teamChallengeId: 'team-1000-ballkontakte', profileId: '22222222-2222-4222-8222-222222222222', nickname: 'Kicker7',
    contributions: [
      { id: '33333333-3333-4333-8333-333333333331', amount: 120, performedAt: T, rev: 1, deleted: false },
      { id: '33333333-3333-4333-8333-333333333332', amount: 80, performedAt: T, rev: 1, deleted: false },
      { id: 'kaputt', amount: 80, performedAt: T, rev: 1, deleted: false },
    ],
  };
  const env = await makeEnvelope('team-beitrag', data, { deviceId: DEVICE, appVersion: '0.2.0', schemaVersion: 1, exportedAt: T });
  const res = await parseAndValidate(JSON.stringify(env), { schemaVersion: 1, allowedKinds: ['team-beitrag'], now: NOW });
  assert.equal(res.records.contributions.length, 2);
  assert.equal(res.skipped, 1);
  await rejects(JSON.stringify(env), 'falsche-art', { schemaVersion: 1, allowedKinds: ['team-stand'], now: NOW });
});

test('Teamstand: gültig und beschädigt', async () => {
  const ok = { teamChallengeId: 'team-fairplay', total: 40, participants: 5, reachedMilestones: [25], statusAt: T };
  const env = await makeEnvelope('team-stand', ok, { deviceId: DEVICE, appVersion: '0.2.0', schemaVersion: 1, exportedAt: T });
  const res = await parseAndValidate(JSON.stringify(env), { schemaVersion: 1, allowedKinds: ['team-stand'], now: NOW });
  assert.equal(res.records.teamStatus.total, 40);
  const bad = await makeEnvelope('team-stand', { ...ok, total: -1 }, { deviceId: DEVICE, appVersion: '0.2.0', schemaVersion: 1, exportedAt: T });
  await rejects(JSON.stringify(bad), 'struktur', { schemaVersion: 1, allowedKinds: ['team-stand'], now: NOW });
});
