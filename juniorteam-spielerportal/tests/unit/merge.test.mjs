import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isNewer, decide, planMerge, keyOf } from '../../shared/js/exchange/merge.js';

const base = { id: 'a', rev: 2, updatedAt: '2026-12-01T10:00:00.000Z', deviceId: 'bbbb' };

test('höheres rev gewinnt, auch bei älterem Zeitstempel', () => {
  assert.equal(isNewer({ ...base, rev: 3, updatedAt: '2020-01-01T00:00:00.000Z' }, base), true);
  assert.equal(isNewer({ ...base, rev: 1, updatedAt: '2030-01-01T00:00:00.000Z' }, base), false);
});

test('gleiches rev: späteres updatedAt gewinnt, dann deviceId', () => {
  assert.equal(isNewer({ ...base, updatedAt: '2026-12-02T10:00:00.000Z' }, base), true);
  assert.equal(isNewer({ ...base, deviceId: 'cccc' }, base), true);
  assert.equal(isNewer({ ...base, deviceId: 'aaaa' }, base), false);
  assert.equal(isNewer({ ...base }, base), false);
});

test('Entscheidung ist symmetrisch (beide Geräte kommen zum selben Ergebnis)', () => {
  const a = { ...base, deviceId: 'aaaa' };
  const b = { ...base, deviceId: 'ffff' };
  assert.notEqual(isNewer(a, b), isNewer(b, a));
});

test('Löschmarkierung mit höherem rev setzt sich durch', () => {
  assert.equal(decide('challengeResults', { ...base, rev: 3, deleted: true }, base), 'aktualisiert');
});

test('Einstellungen des Geräts werden beim Zusammenführen nicht überschrieben', () => {
  assert.equal(decide('settings', { key: 'ton', value: 'aus' }, { key: 'ton', value: 'an' }), 'unveraendert');
  assert.equal(decide('settings', { key: 'ton', value: 'aus' }, undefined), 'neu');
});

test('Teamstand: neuerer Stand gewinnt', () => {
  const old = { teamChallengeId: 't', total: 100, statusAt: '2026-12-01T10:00:00.000Z' };
  assert.equal(decide('teamStatus', { ...old, total: 200, statusAt: '2026-12-02T10:00:00.000Z' }, old), 'aktualisiert');
  assert.equal(decide('teamStatus', { ...old, total: 50, statusAt: '2026-11-30T10:00:00.000Z' }, old), 'unveraendert');
});

test('planMerge zählt neu/aktualisiert/unverändert; zweiter Import ändert nichts', () => {
  const existing = new Map([['a', base]]);
  const incoming = [{ ...base }, { ...base, id: 'b' }, { ...base, id: 'c' }];
  const plan = planMerge('challengeResults', incoming, existing);
  assert.deepEqual([plan.neu, plan.aktualisiert, plan.unveraendert], [2, 0, 1]);
  for (const r of plan.toPut) existing.set(keyOf('challengeResults', r), r);
  const again = planMerge('challengeResults', incoming, existing);
  assert.equal(again.toPut.length, 0);
});
