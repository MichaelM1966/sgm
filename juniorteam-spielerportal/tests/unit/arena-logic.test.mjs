import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { personalBest, levelFor, challengeLevel, isNewRecord, progressToNext, resultsFor } from '../../shared/js/progress/stats.js';
import { ruleMet, newlyEarned } from '../../shared/js/progress/badges.js';
import { aggregate, displayedTotal, ownContributions, markSent, inPeriod, contributorsOverview } from '../../shared/js/progress/team.js';

const load = (name) => JSON.parse(readFileSync(new URL(`../../content/${name}.json`, import.meta.url))).items;
const challenges = load('challenges');
const teamChallenges = load('team-challenges');
const badges = load('badges');
const C = (id) => challenges.find((c) => c.id === id);

let n = 0;
const r = (challengeId, value, extra = {}) => ({
  id: `r${++n}`, profileId: 'p', challengeId, value, unit: 'anzahl', variant: null, deleted: false,
  performedAt: `2026-12-${String(10 + (n % 9)).padStart(2, '0')}T10:00:00.000Z`, createdAt: '2026-12-01T00:00:00.000Z', ...extra,
});

test('Rekord: höher ist besser (Jonglieren), gelöschte zählen nicht', () => {
  const c = C('jonglieren-bestleistung');
  const results = [r(c.id, 12), r(c.id, 35), r(c.id, 80, { deleted: true }), r('anders', 500)];
  assert.equal(personalBest(c, results), 35);
  assert.equal(levelFor(c, 35), 2);
  assert.equal(levelFor(c, 9), 0);
  assert.equal(resultsFor(results, c.id).length, 2);
});

test('Rekord: niedriger ist besser (Slalom-Zeit)', () => {
  const c = C('slalom-sechs-huetchen');
  const results = [r(c.id, 22.4), r(c.id, 17.9), r(c.id, 30)];
  assert.equal(personalBest(c, results), 17.9);
  assert.equal(levelFor(c, 17.9), 2);
  assert.equal(levelFor(c, 12.5), 3);
  assert.equal(isNewRecord(c, results, 17.5), true);
  assert.equal(isNewRecord(c, results, 18), false);
  assert.ok(progressToNext(c, 15.5, 2) > 0 && progressToNext(c, 15.5, 2) < 100);
});

test('Beidfüßigkeit: Stufe richtet sich nach dem schwächeren Fuß', () => {
  const c = C('beidfuessig-passen');
  const results = [r(c.id, 25, { variant: 'rechts' }), r(c.id, 11, { variant: 'links' })];
  assert.equal(personalBest(c, results, 'rechts'), 25);
  assert.equal(challengeLevel(c, results), 1);
  assert.equal(isNewRecord(c, results, 12, 'links'), true);
  assert.equal(challengeLevel(c, [results[0]]), 0);
});

test('erster Wert ist immer ein Rekord', () => {
  assert.equal(isNewRecord(C('zielpassen-zehn-versuche'), [], 0), true);
});

test('Abzeichen-Regeln: Anzahl, Rekord, Stufe, alle Challenges', () => {
  const results = [r('jonglieren-bestleistung', 31)];
  const ctx = { challenges, teamChallenges, results, sessions: [], teamTotals: {} };
  const ids = newlyEarned(badges, [], ctx).map((b) => b.id);
  assert.deepEqual(ids.sort(), ['erste-challenge', 'jonglieren-30']);
  assert.equal(ruleMet({ type: 'alle-challenges' }, ctx), false);
  const all = challenges.map((c) => r(c.id, c.metric.better === 'niedriger' ? 12 : c.levels[2].target, { variant: c.variants ? 'rechts' : null }))
    .concat([r('beidfuessig-passen', 30, { variant: 'links' })]);
  const ctx2 = { ...ctx, results: all };
  assert.equal(ruleMet({ type: 'alle-challenges' }, ctx2), true);
  assert.equal(ruleMet({ type: 'anzahl-level', level: 3, count: 3 }, ctx2), true);
  assert.equal(ruleMet({ type: 'level', challengeId: 'beidfuessig-passen', level: 2 }, ctx2), true);
});

test('Abzeichen werden nicht doppelt vergeben', () => {
  const ctx = { challenges, teamChallenges, results: [r('jonglieren-bestleistung', 5)], sessions: [], teamTotals: {} };
  const earned = [{ badgeId: 'erste-challenge', deleted: false }];
  assert.deepEqual(newlyEarned(badges, earned, ctx).map((b) => b.id), []);
});

test('Team-Ziel-Abzeichen und Trainings-Regeln', () => {
  const ctx = { challenges, teamChallenges, results: [], sessions: [], teamTotals: { 'team-fairplay': 100 } };
  assert.equal(ruleMet({ type: 'team-ziel', teamChallengeId: 'team-fairplay' }, ctx), true);
  assert.equal(ruleMet({ type: 'team-ziel', teamChallengeId: 'team-1000-ballkontakte' }, ctx), false);
  const s = (week, extra = {}) => ({ id: `s${week}`, status: 'abgeschlossen', deleted: false, area: 'technik', durationMinutes: 10, finishedAt: new Date(Date.UTC(2026, 11, 1 + week * 7)).toISOString(), ...extra });
  const ctx2 = { ...ctx, sessions: [s(0), s(1), s(2), s(4), s(5, { status: 'abgebrochen' })] };
  assert.equal(ruleMet({ type: 'anzahl-trainings', count: 4 }, ctx2), true);
  assert.equal(ruleMet({ type: 'trainingsminuten', minutes: 40 }, ctx2), true);
  assert.equal(ruleMet({ type: 'wochen-serie', weeks: 3 }, ctx2), true);
  assert.equal(ruleMet({ type: 'wochen-serie', weeks: 4 }, ctx2), false);
});

const tc = teamChallenges.find((t) => t.id === 'team-1000-ballkontakte');
const contrib = (id, profileId, amount, extra = {}) => ({ id, teamChallengeId: tc.id, profileId, nickname: profileId, amount, performedAt: '2026-12-20T10:00:00.000Z', rev: 1, deleted: false, ...extra });

test('Sammelstelle: Summe, Teilnehmende, Meilensteine, ungültige markiert', () => {
  const agg = aggregate(tc, [
    contrib('a', 'p1', 200), contrib('b', 'p1', 100), contrib('c', 'p2', 300),
    contrib('d', 'p3', 5000), contrib('e', 'p3', 50, { performedAt: '2026-06-01T10:00:00.000Z' }),
    contrib('f', 'p4', 100, { deleted: true }), { ...contrib('g', 'p5', 100), teamChallengeId: 'team-fairplay' },
  ]);
  assert.equal(agg.total, 600);
  assert.equal(agg.participants, 2);
  assert.deepEqual(agg.reachedMilestones, [250, 500]);
  assert.deepEqual(agg.flagged.map((f) => f.reason).sort(), ['zeitraum', 'zu-hoch']);
});

test('Übersicht der Sammelstelle ist alphabetisch, ohne Summen', () => {
  const list = contributorsOverview(tc.id, [contrib('a', 'p1', 900, { nickname: 'Zora' }), contrib('b', 'p2', 1, { nickname: 'Anton' })]);
  assert.deepEqual(list.map((x) => x.nickname), ['Anton', 'Zora']);
  assert.equal('amount' in list[0], false);
});

test('Spieler: angezeigter Stand zählt eigene Beiträge nicht doppelt', () => {
  const own0 = [contrib('a', 'p1', 100), contrib('b', 'p1', 50)];
  assert.equal(displayedTotal(null, own0), 150);
  // a und b gesendet um 12 Uhr, Teamstand um 13 Uhr (enthält sie)
  const sent = markSent({}, own0, '2026-12-20T12:00:00.000Z');
  const status = { total: 400, statusAt: '2026-12-20T13:00:00.000Z' };
  let own = own0.map((c) => ({ ...c, sentAt: sent[c.id] }));
  assert.equal(displayedTotal(status, own), 400);
  // neuer Beitrag c, noch nicht gesendet
  own = [...own, { ...contrib('c', 'p1', 30), sentAt: null }];
  assert.equal(displayedTotal(status, own), 430);
  // c um 14 Uhr gesendet, a/b behalten ihren ersten Sendezeitpunkt
  const sent2 = markSent(sent, own, '2026-12-20T14:00:00.000Z');
  assert.equal(sent2.a, '2026-12-20T12:00:00.000Z');
  own = own.map((c) => ({ ...c, sentAt: sent2[c.id] }));
  assert.equal(displayedTotal(status, own), 430);
});

test('Trainings-Challenge: Beiträge aus abgeschlossenen Trainings', () => {
  const t = teamChallenges.find((x) => x.id === 'team-50-trainings');
  const sessions = [
    { id: 's1', profileId: 'p', status: 'abgeschlossen', finishedAt: '2026-12-20T10:00:00.000Z', rev: 2, deleted: false },
    { id: 's2', profileId: 'p', status: 'abgebrochen', finishedAt: '2026-12-20T10:00:00.000Z', rev: 2, deleted: false },
    { id: 's3', profileId: 'p', status: 'abgeschlossen', finishedAt: '2026-01-20T10:00:00.000Z', rev: 2, deleted: false },
  ];
  const own = ownContributions(t, { sessions, profileId: 'p', sentMap: { s1: '2026-12-21T00:00:00.000Z' } });
  assert.deepEqual(own.map((c) => [c.id, c.amount, c.sentAt]), [['s1', 1, '2026-12-21T00:00:00.000Z']]);
  assert.equal(inPeriod(t, '2026-12-14T12:00:00.000Z'), true); // 1 Tag Toleranz
});
