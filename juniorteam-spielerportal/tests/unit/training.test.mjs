import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { trainingStats, sessionProgress, nextOpenIndex, materialsFor, formatDuration, weekStart } from '../../shared/js/progress/training.js';

const plans = JSON.parse(readFileSync(new URL('../../content/training-plans.json', import.meta.url))).items;
const exercises = JSON.parse(readFileSync(new URL('../../content/exercises.json', import.meta.url))).items;

const s = (date, extra = {}) => ({ status: 'abgeschlossen', deleted: false, durationMinutes: 10, startedAt: date, finishedAt: date, ...extra });

test('Fortschritt einer Einheit und nächste offene Übung', () => {
  const session = { blocks: [{ done: true }, { done: false }, { done: true }, { done: false }] };
  assert.deepEqual(sessionProgress(session), { done: 2, total: 4, allDone: false });
  assert.equal(nextOpenIndex(session, 1), 3);
  assert.equal(nextOpenIndex(session, 3), 1);
  assert.equal(nextOpenIndex({ blocks: [{ done: true }] }, 0), null);
});

test('Wochenzahlen, Minuten und Serie (nur abgeschlossene Trainings)', () => {
  const now = new Date(2027, 0, 13, 12); // Mittwoch
  const sessions = [
    s(new Date(2027, 0, 11, 17).toISOString()), // diese Woche
    s(new Date(2027, 0, 5, 17).toISOString(), { durationMinutes: 20 }), // letzte Woche
    s(new Date(2026, 11, 29, 17).toISOString(), { durationMinutes: 5 }), // vorletzte
    s(new Date(2026, 11, 15, 17).toISOString()), // Lücke davor
    s(new Date(2027, 0, 12, 17).toISOString(), { status: 'abgebrochen' }),
    s(new Date(2027, 0, 12, 17).toISOString(), { deleted: true }),
  ];
  assert.deepEqual(trainingStats(sessions, now), { total: 4, thisWeek: 1, minutes: 45, streak: 3 });
  // ohne Training in dieser Woche läuft die Serie aus den Vorwochen weiter
  assert.equal(trainingStats(sessions.slice(1), now).streak, 2);
  assert.equal(trainingStats([], now).streak, 0);
});

test('Wochenbeginn ist Montag', () => {
  assert.equal(weekStart(new Date(2027, 0, 17, 10)).getDay(), 1); // Sonntag → Montag davor
  assert.equal(weekStart(new Date(2027, 0, 17, 10)).getDate(), 11);
});

test('Jede Einheit gibt es für 5, 10 oder 20 Minuten, in Technik und Fitness', () => {
  for (const area of ['technik', 'fitness']) {
    for (const minutes of [5, 10, 20]) {
      assert.ok(plans.some((p) => p.area === area && p.durationMinutes === minutes), `${area} ${minutes} min fehlt`);
    }
  }
});

test('Material einer Einheit ohne Doppelungen', () => {
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const m = materialsFor(plans.find((p) => p.id === 'technik-passen-10'), byId);
  assert.ok(m.includes('Ball') && m.includes('Wand'));
  assert.equal(new Set(m).size, m.length);
});

test('Dauer-Anzeige', () => {
  assert.equal(formatDuration(90), '1:30 min');
  assert.equal(formatDuration(120), '2 min');
  assert.equal(formatDuration(45), '45 s');
});
