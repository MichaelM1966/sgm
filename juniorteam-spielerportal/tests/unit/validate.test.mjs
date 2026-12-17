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
