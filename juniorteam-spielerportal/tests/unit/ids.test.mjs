import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uuid, UUID_RE, isIsoDate, SLUG_RE } from '../../shared/js/ids.js';
import { stableStringify } from '../../shared/js/exchange/checksum.js';

test('uuid erzeugt gültige, eindeutige UUIDs (auch im Rückfallweg)', () => {
  const ids = new Set(Array.from({ length: 1000 }, () => uuid()));
  assert.equal(ids.size, 1000);
  for (const id of ids) assert.match(id, UUID_RE);
  const original = crypto.randomUUID;
  try {
    Object.defineProperty(crypto, 'randomUUID', { value: undefined, configurable: true });
    assert.match(uuid(), UUID_RE);
  } finally {
    Object.defineProperty(crypto, 'randomUUID', { value: original, configurable: true });
  }
});

test('isIsoDate akzeptiert nur UTC-ISO-Zeitstempel', () => {
  assert.equal(isIsoDate('2026-12-17T17:45:00.000Z'), true);
  assert.equal(isIsoDate('2026-12-17T17:45:00Z'), true);
  assert.equal(isIsoDate('2026-12-17'), false);
  assert.equal(isIsoDate('2026-13-45T00:00:00Z'), false);
  assert.equal(isIsoDate(12345), false);
});

test('Slugs für Inhalts-IDs', () => {
  assert.match('jonglieren-bestleistung', SLUG_RE);
  assert.doesNotMatch('Jonglieren', SLUG_RE);
  assert.doesNotMatch('a--b', SLUG_RE);
});

test('stableStringify sortiert Schlüssel rekursiv', () => {
  assert.equal(stableStringify({ b: 1, a: { d: [2, { y: 1, x: 2 }], c: null } }), '{"a":{"c":null,"d":[2,{"x":2,"y":1}]},"b":1}');
  assert.equal(stableStringify({ a: undefined, b: 1 }), '{"b":1}');
});
