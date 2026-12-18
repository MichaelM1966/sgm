/**
 * Spielerkarte: 6 Werte (40–99) aus abgehakten Übungen und Challenge-Stufen.
 * Reine Logik, in Node testbar. Werte werden nie gespeichert und sinken nie.
 * Siehe docs/KONZEPT-SAISONPASS-SPIELERKARTE.md, Abschnitt 2.
 */
import { challengeLevel } from './stats.js';

export const ATTRIBUTES = [
  { id: 'ballgefuehl', name: 'Ballgefühl', short: 'BAL', categories: ['ballkontrolle', 'jonglieren', 'koordination-ball'], challenges: ['jonglieren-bestleistung', 'ballkontakte-eine-minute', 'koordination-ball-um-huefte'], tip: 'Ballgefühl' },
  { id: 'dribbling', name: 'Dribbling', short: 'DRI', categories: ['dribbling', 'richtungswechsel'], challenges: ['slalom-sechs-huetchen'], tip: 'Dribbling' },
  { id: 'passen', name: 'Passen', short: 'PAS', categories: ['passspiel', 'zielpassen', 'beidfuessigkeit'], challenges: ['zielpassen-zehn-versuche', 'passgenauigkeit-wand', 'beidfuessig-passen'], tip: 'Passen' },
  { id: 'schuss', name: 'Schuss', short: 'SCH', categories: ['schusstechnik'], challenges: ['schuss-zielschiessen'], tip: 'Schuss' },
  { id: 'fitness', name: 'Fitness', short: 'FIT', categories: ['koordination', 'stabilitaet', 'koerperkontrolle'], challenges: [], tip: 'Koordination oder Stabilität' },
  { id: 'beweglichkeit', name: 'Beweglichkeit', short: 'BEW', categories: ['beweglichkeit', 'mobilisation', 'regeneration'], challenges: [], tip: 'Beweglichkeit oder Regeneration' },
];

export const BASE = 40;
export const MAX_TRAINING = 45;
export const PER_LEVEL = 3;
export const MAX_CHALLENGE = 14;
export const FORM_DAYS = 14;

/** Trainingsbonus: schnell am Anfang, später langsamer, höchstens +45. */
export const trainingBonus = (minutes) => Math.min(MAX_TRAINING, Math.round(11.5 * Math.log(1 + Math.max(0, minutes) / 10)));

/** Minuten je Übungskategorie aus abgeschlossenen Trainings (nur abgehakte Übungen). */
export function minutesByCategory(sessions, exercisesById) {
  const result = {};
  for (const s of sessions) {
    if (s.deleted || s.status !== 'abgeschlossen') continue;
    for (const b of s.blocks || []) {
      if (!b.done) continue;
      const ex = exercisesById.get(b.exerciseId);
      if (!ex) continue;
      const seconds = b.durationSeconds || ex.durationSeconds || 0;
      result[ex.category] = (result[ex.category] || 0) + seconds / 60;
    }
  }
  return result;
}

/**
 * Berechnet die Karte.
 * @returns {{ attributes: Array<{id,name,short,value,minutes,training,challenge,levels}>, overall, form: 'aktiv'|'ruhig' }}
 */
export function playerCard({ sessions = [], results = [], challenges = [], exercisesById }, now = new Date()) {
  const minutes = minutesByCategory(sessions, exercisesById);
  const byId = new Map(challenges.map((c) => [c.id, c]));
  const attributes = ATTRIBUTES.map((a) => {
    const m = a.categories.reduce((sum, c) => sum + (minutes[c] || 0), 0);
    const training = trainingBonus(m);
    const levels = a.challenges
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((c) => ({ id: c.id, name: c.name, level: challengeLevel(c, results), levelName: (c.levels.find((l) => l.level === challengeLevel(c, results)) || {}).name || null }));
    const challenge = Math.min(MAX_CHALLENGE, levels.reduce((s, l) => s + l.level * PER_LEVEL, 0));
    return { ...a, minutes: Math.round(m), training, challenge, levels, value: Math.min(99, BASE + training + challenge) };
  });
  const overall = Math.round(attributes.reduce((s, a) => s + a.value, 0) / attributes.length);
  const since = now.getTime() - FORM_DAYS * 24 * 60 * 60 * 1000;
  const active = sessions.some((s) => !s.deleted && s.status === 'abgeschlossen' && Date.parse(s.finishedAt || s.startedAt) >= since);
  return { attributes, overall, form: active ? 'aktiv' : 'ruhig' };
}

/** Veränderte Werte zwischen zwei Karten, z. B. für „Ballgefühl +2“. */
export function cardChanges(before, after) {
  return after.attributes
    .map((a, i) => ({ name: a.name, diff: a.value - before.attributes[i].value }))
    .filter((x) => x.diff > 0);
}

export const POSITIONS = [
  { id: 'tor', name: 'Tor' }, { id: 'abwehr', name: 'Abwehr' },
  { id: 'mittelfeld', name: 'Mittelfeld' }, { id: 'sturm', name: 'Sturm' },
];
