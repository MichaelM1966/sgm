import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { seasonWeeks, pickSeason, tasksForWeek, seasonProgress, unlockedCosmetics, dayKey, weekKeyOf } from '../../shared/js/progress/season.js';
import { playerCard, trainingBonus, cardChanges, minutesByCategory } from '../../shared/js/progress/card.js';
import { ruleMet } from '../../shared/js/progress/badges.js';

const load = (name) => JSON.parse(readFileSync(new URL(`../../content/${name}.json`, import.meta.url)));
const seasonFile = load('season');
const season = seasonFile.items[0];
const cosmetics = load('cosmetics').items;
const challenges = load('challenges').items;
const exercises = load('exercises').items;
const exercisesById = new Map(exercises.map((e) => [e.id, e]));

// lokale Zeit (Mittag), damit Tage und Wochen unabhängig von der Zeitzone stimmen
const at = (day, hour = 12) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, hour).toISOString(); };
const training = (day, extra = {}) => ({ status: 'abgeschlossen', deleted: false, area: 'technik', durationMinutes: 10, startedAt: at(day), finishedAt: at(day), blocks: [], ...extra });
const res = (challengeId, value, day, extra = {}) => ({ challengeId, value, performedAt: at(day), createdAt: at(day), deleted: false, ...extra });

test('Wintersaison: 12 Wochen ab Montag 04.01.2027, Aufgaben für jede Woche', () => {
  const weeks = seasonWeeks(season);
  assert.equal(weeks.length, 12);
  assert.equal(weeks[0], '2027-01-04');
  assert.equal(weeks[11], '2027-03-22');
  for (const w of weeks) assert.equal(tasksForWeek(season, w, seasonFile.templates).length, 3);
  assert.ok(weeks.every((w) => season.weeks[w]), 'alle Wochen vom Trainer vorgegeben');
});

test('Saison laufend, kommend oder vorbei', () => {
  assert.equal(pickSeason(seasonFile.items, new Date(2026, 11, 18)).state, 'kommt');
  assert.equal(pickSeason(seasonFile.items, new Date(2027, 0, 5, 8)).state, 'laeuft');
  assert.equal(pickSeason(seasonFile.items, new Date(2027, 2, 28, 22)).state, 'laeuft');
  assert.equal(pickSeason(seasonFile.items, new Date(2027, 2, 29)).state, 'vorbei');
});

test('Vorlagen springen ein, wenn eine Woche nicht festgelegt ist', () => {
  const s = { ...season, weeks: {} };
  const a = tasksForWeek(s, '2027-01-04', seasonFile.templates).map((t) => t.id);
  const b = tasksForWeek(s, '2027-01-11', seasonFile.templates).map((t) => t.id);
  assert.equal(a.length, 3);
  assert.notDeepEqual(a, b);
});

test('Wochenaufgaben, Punkte und Wochenbonus (Woche 1)', () => {
  // Woche 1: 1 Training (100), 2 verschiedene Challenges (150), 30 Minuten (200)
  const data = {
    sessions: [training('2027-01-05'), training('2027-01-06', { durationMinutes: 20 })],
    results: [res('jonglieren-bestleistung', 10, '2027-01-07'), res('zielpassen-zehn-versuche', 5, '2027-01-07')],
    challenges,
  };
  const p = seasonProgress(season, data, { now: new Date(2027, 0, 8), templates: seasonFile.templates });
  const w1 = p.weeks[0];
  assert.deepEqual(w1.tasks.map((t) => t.done), [true, true, true]);
  assert.equal(w1.points, 100 + 150 + 200 + 50);
  assert.equal(p.points, 500);
  assert.equal(p.level, 2);
  assert.equal(p.currentWeek.week, '2027-01-04');
  assert.deepEqual(p.unlocked.map((u) => u.reward), ['titel-neuling', 'rahmen-kreide']);
});

test('Schutz vor Mehrfachzählung: max. 2 Trainings je Tag, 1 Ergebnis je Challenge und Tag, Gelöschtes zählt nicht, vor der Saison zählt nicht', () => {
  const data = {
    sessions: [training('2027-01-12'), training('2027-01-12'), training('2027-01-12'), training('2027-01-12', { deleted: true }), training('2027-01-04')],
    results: [res('jonglieren-bestleistung', 10, '2027-01-12'), res('jonglieren-bestleistung', 12, '2027-01-12')],
    challenges,
  };
  const p = seasonProgress(season, data, { now: new Date(2027, 0, 13), templates: seasonFile.templates });
  const w2 = p.weeks[1];
  const trainings = w2.tasks.find((t) => t.task.type === 'trainings');
  assert.equal(trainings.current, 2);
  assert.equal(p.weeks[0].tasks.find((t) => t.task.type === 'trainings').current, 0, '04.01. liegt vor dem Saisonstart');
});

test('Rekord-Aufgabe: nur eine echte Verbesserung zählt, das erste Ergebnis nicht', () => {
  const week4 = '2027-01-25';
  const base = { sessions: [], challenges };
  const first = seasonProgress(season, { ...base, results: [res('jonglieren-bestleistung', 10, '2027-01-26')] }, { now: new Date(2027, 0, 27) });
  const task = (p) => p.weeks.find((w) => w.week === week4).tasks.find((t) => t.task.type === 'rekord');
  assert.equal(task(first).done, false);
  const better = seasonProgress(season, { ...base, results: [res('jonglieren-bestleistung', 10, '2026-12-20'), res('jonglieren-bestleistung', 11, '2027-01-27')] }, { now: new Date(2027, 0, 28) });
  assert.equal(task(better).done, true);
  const slower = seasonProgress(season, { ...base, results: [res('slalom-sechs-huetchen', 12, '2026-12-20'), res('slalom-sechs-huetchen', 13, '2027-01-27')] }, { now: new Date(2027, 0, 28) });
  assert.equal(task(slower).done, false, 'langsamere Zeit ist kein Rekord');
});

test('Stufe 20 auch mit verpassten Wochen erreichbar; höchstens Stufe 20', () => {
  // Wer alle Aufgaben schafft: 12 × 500 = 6000 SP → Stufe 20 (gedeckelt); 10 volle Wochen = 5000 SP
  assert.ok(10 * 500 >= 20 * 250);
  const p = seasonProgress(season, { sessions: [], results: [], challenges }, { now: new Date(2027, 1, 1) });
  assert.equal(p.level, 0);
  assert.equal(p.maxLevel, 20);
  assert.equal(season.rewards.length, 20);
});

test('Freigeschaltete Optik: Standard plus Belohnungen bis zur Stufe', () => {
  const ids = unlockedCosmetics(cosmetics, { 'winter-2027': 3 }, seasonFile.items);
  assert.ok(ids.has('rahmen-standard') && ids.has('hg-standard'));
  assert.ok(ids.has('titel-neuling') && ids.has('rahmen-kreide') && ids.has('titel-ballzauberer'));
  assert.ok(!ids.has('hg-nacht'));
  const all = new Set(cosmetics.map((c) => c.id));
  for (const r of season.rewards) if (!r.reward.startsWith('badge:')) assert.ok(all.has(r.reward), r.reward);
});

test('Saison-Abzeichen bei Stufe 20', () => {
  const rule = { type: 'saison-stufe', seasonId: 'winter-2027', level: 20 };
  assert.equal(ruleMet(rule, { challenges, results: [], sessions: [], seasonLevels: { 'winter-2027': 19 } }), false);
  assert.equal(ruleMet(rule, { challenges, results: [], sessions: [], seasonLevels: { 'winter-2027': 20 } }), true);
});

test('Spielerkarte: Start bei 40, Training zählt nur abgehakte Übungen', () => {
  const empty = playerCard({ exercisesById, challenges });
  assert.ok(empty.attributes.every((a) => a.value === 40));
  assert.equal(empty.overall, 40);
  assert.equal(empty.form, 'ruhig');
  const s = training('2026-12-15', { blocks: [
    { exerciseId: 'ballkontrolle-sohle', durationSeconds: 600, done: true },
    { exerciseId: 'schusstechnik-spann', durationSeconds: 600, done: false },
  ] });
  const minutes = minutesByCategory([s], exercisesById);
  assert.equal(minutes.ballkontrolle, 10);
  assert.equal(minutes.schusstechnik, undefined);
  const c = playerCard({ sessions: [s], exercisesById, challenges }, new Date(2026, 11, 18));
  assert.equal(c.attributes.find((a) => a.id === 'ballgefuehl').value, 48);
  assert.equal(c.attributes.find((a) => a.id === 'schuss').value, 40);
  assert.equal(c.form, 'aktiv');
  assert.deepEqual(cardChanges(empty, c), [{ name: 'Ballgefühl', diff: 8 }]);
});

test('Spielerkarte: Trainingskurve und Challenge-Stufen, höchstens 99', () => {
  assert.equal(trainingBonus(0), 0);
  assert.equal(trainingBonus(10), 8);
  assert.equal(trainingBonus(60), 22);
  assert.equal(trainingBonus(300), 39);
  assert.equal(trainingBonus(5000), 45);
  const results = [res('jonglieren-bestleistung', 1000, '2026-12-01'), res('ballkontakte-eine-minute', 1000, '2026-12-01'), res('koordination-ball-um-huefte', 1000, '2026-12-01')];
  const c = playerCard({ results, challenges, exercisesById });
  const ball = c.attributes.find((a) => a.id === 'ballgefuehl');
  assert.equal(ball.challenge, 14, 'gedeckelt auf +14');
  assert.ok(ball.value <= 99);
  const big = playerCard({ sessions: [training('2026-12-01', { blocks: [{ exerciseId: 'ballkontrolle-sohle', durationSeconds: 600 * 60, done: true }] })], results, challenges, exercisesById });
  assert.equal(big.attributes.find((a) => a.id === 'ballgefuehl').value, 99);
});

test('Jede Übungskategorie außer Aufwärmen gehört zu genau einem Wert', async () => {
  const { ATTRIBUTES } = await import('../../shared/js/progress/card.js');
  const cats = new Set(exercises.map((e) => e.category));
  cats.delete('aufwaermen');
  for (const cat of cats) assert.equal(ATTRIBUTES.filter((a) => a.categories.includes(cat)).length, 1, cat);
  for (const a of ATTRIBUTES) for (const id of a.challenges) assert.ok(challenges.some((c) => c.id === id), id);
});

test('Datumshilfen: lokaler Tag und Wochenmontag', () => {
  assert.equal(dayKey(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
  assert.equal(weekKeyOf(new Date(2027, 0, 10, 20)), '2027-01-04');
});

test('Saison-Symbole in cosmetics.json und im Code stimmen überein', async () => {
  const { SEASON_AVATARS } = await import('../../shared/js/profile/avatars.js');
  const symbols = cosmetics.filter((c) => c.kind === 'symbol');
  assert.deepEqual(symbols.map((c) => [c.id, c.value]), SEASON_AVATARS);
});
