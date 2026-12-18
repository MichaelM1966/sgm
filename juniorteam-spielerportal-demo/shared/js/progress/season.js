/**
 * Saison-Pass: Wochenaufgaben, Saisonpunkte (SP), Stufen, Belohnungen.
 * Reine Logik (ohne DOM/Datenbank), in Node testbar. Alles wird aus den
 * vorhandenen Spielerdaten berechnet, nichts davon wird gespeichert.
 * Siehe docs/KONZEPT-SAISONPASS-SPIELERKARTE.md.
 */
import { weekStart } from './training.js';
import { isBetter } from './stats.js';
import { scoreDuels } from './duel.js';

export const DEFAULT_RULES = { pointsPerLevel: 250, weekBonus: 50, maxTrainingsPerDay: 2 };

/** Lokales Datum als JJJJ-MM-TT. */
export function dayKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
/** Montag der Woche als JJJJ-MM-TT. */
export const weekKeyOf = (date) => dayKey(weekStart(date));

const parseDay = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d, 12); };

/** Alle Wochen (Montage) einer Saison. */
export function seasonWeeks(season) {
  const weeks = [];
  const end = parseDay(season.to);
  for (let d = weekStart(parseDay(season.from)); d <= end; d.setDate(d.getDate() + 7)) weeks.push(dayKey(d));
  return weeks;
}

/** Laufende Saison, sonst die nächste kommende, sonst die zuletzt beendete. */
export function pickSeason(seasons, now = new Date()) {
  const today = dayKey(now);
  const list = [...(seasons || [])].sort((a, b) => a.from.localeCompare(b.from));
  const running = list.find((s) => s.from <= today && today <= s.to);
  if (running) return { season: running, state: 'laeuft' };
  const next = list.find((s) => s.from > today);
  if (next) return { season: next, state: 'kommt' };
  const last = list[list.length - 1];
  return last ? { season: last, state: 'vorbei' } : null;
}

/** Aufgaben einer Woche: vom Trainer festgelegt oder aus der Vorlagenliste. */
export function tasksForWeek(season, weekKey, templates = []) {
  if (season.weeks && season.weeks[weekKey]) return season.weeks[weekKey];
  if (!templates.length) return [];
  const index = seasonWeeks(season).indexOf(weekKey);
  const start = ((index < 0 ? 0 : index) * 3) % templates.length;
  return [0, 1, 2].map((i) => templates[(start + i) % templates.length]);
}

/**
 * Bereitet die Spieleraktivität innerhalb der Saison auf, mit Schutz vor
 * Mehrfachzählung: höchstens n Trainings je Tag, ein Ergebnis je Challenge
 * und Tag, gelöschte Datensätze zählen nicht.
 */
export function seasonActivity(season, { sessions = [], results = [], contributions = [], challenges = [] }, rules = DEFAULT_RULES) {
  const inSeason = (iso) => { const d = dayKey(iso); return d >= season.from && d <= season.to; };
  const perDay = new Map();
  const trainings = sessions
    .filter((s) => !s.deleted && s.status === 'abgeschlossen' && inSeason(s.finishedAt || s.startedAt))
    .sort((a, b) => (a.finishedAt || a.startedAt).localeCompare(b.finishedAt || b.startedAt))
    .filter((s) => {
      const d = dayKey(s.finishedAt || s.startedAt);
      perDay.set(d, (perDay.get(d) || 0) + 1);
      return perDay.get(d) <= rules.maxTrainingsPerDay;
    })
    .map((s) => ({ week: weekKeyOf(s.finishedAt || s.startedAt), area: s.area, minutes: s.durationMinutes || 0, duration: s.durationMinutes }));

  // Rekorde über alle Ergebnisse bestimmen (auch vor der Saison), zählen nur in der Saison
  const byId = new Map(challenges.map((c) => [c.id, c]));
  const sorted = results.filter((r) => !r.deleted).sort((a, b) => a.performedAt.localeCompare(b.performedAt) || (a.createdAt || '').localeCompare(b.createdAt || ''));
  const bests = new Map();
  const seen = new Set();
  const challengeEvents = [];
  for (const r of sorted) {
    const c = byId.get(r.challengeId);
    const key = `${r.challengeId}|${r.variant || ''}`;
    const prev = bests.has(key) ? bests.get(key) : null;
    const record = Boolean(c) && prev !== null && isBetter(c, r.value, prev) && r.value !== prev;
    if (c && isBetter(c, r.value, prev)) bests.set(key, r.value);
    if (!inSeason(r.performedAt)) continue;
    const dedupe = `${r.challengeId}|${dayKey(r.performedAt)}`;
    const first = !seen.has(dedupe);
    seen.add(dedupe);
    challengeEvents.push({ week: weekKeyOf(r.performedAt), challengeId: r.challengeId, counts: first, record });
  }

  const team = contributions
    .filter((c) => !c.deleted && inSeason(c.createdAt))
    .map((c) => ({ week: weekKeyOf(c.createdAt) }));

  // Duelle: Punkte je Woche mit den Grenzen aus duel.js
  const duels = scoreDuels(results.filter((r) => inSeason(r.performedAt)), weekKeyOf, rules.duel);

  return { trainings, challengeEvents, team, duels };
}

/** Stand einer Aufgabe in einer Woche: { current, target, done }. */
export function taskProgress(task, activity, week) {
  const tr = activity.trainings.filter((t) => t.week === week);
  const ch = activity.challengeEvents.filter((e) => e.week === week);
  let current = 0;
  let target = task.count || 1;
  switch (task.type) {
    case 'trainings': current = tr.length; break;
    case 'training-bereich': current = tr.filter((t) => t.area === task.area).length; break;
    case 'training-dauer': current = tr.filter((t) => t.duration === task.duration).length; break;
    case 'training-minuten': current = tr.reduce((s, t) => s + t.minutes, 0); target = task.minutes; break;
    case 'challenge': current = ch.some((e) => e.challengeId === task.challengeId && e.counts) ? 1 : 0; target = 1; break;
    case 'challenge-beliebig': current = new Set(ch.filter((e) => e.counts).map((e) => e.challengeId)).size; break;
    case 'team-beitrag': current = activity.team.filter((t) => t.week === week).length; break;
    case 'rekord': current = ch.filter((e) => e.record).length; break;
    default: current = 0;
  }
  return { current: Math.min(current, target), target, done: current >= target };
}

export const TASK_TYPES = ['trainings', 'training-bereich', 'training-dauer', 'training-minuten', 'challenge', 'challenge-beliebig', 'team-beitrag', 'rekord'];

/**
 * Gesamtstand des Saison-Passes.
 * @returns {{ points, level, maxLevel, inLevel, perLevel, weeks: Array, currentWeek, unlocked: Array }}
 */
export function seasonProgress(season, data, { now = new Date(), templates = [], rules: r = {} } = {}) {
  const rules = { ...DEFAULT_RULES, ...r };
  const activity = seasonActivity(season, data, rules);
  const currentWeek = weekKeyOf(now);
  let points = 0;
  const weeks = seasonWeeks(season).map((week) => {
    const tasks = tasksForWeek(season, week, templates).map((task) => {
      const p = taskProgress(task, activity, week);
      return { task, ...p, points: p.done ? task.points : 0 };
    });
    const allDone = tasks.length > 0 && tasks.every((t) => t.done);
    const duel = activity.duels.filter((d) => d.week === week).reduce((s, d) => s + d.points, 0);
    const total = tasks.reduce((s, t) => s + t.points, 0) + (allDone ? rules.weekBonus : 0) + duel;
    points += total;
    return { week, tasks, allDone, bonus: allDone ? rules.weekBonus : 0, duel, points: total, past: week < currentWeek, current: week === currentWeek };
  });
  const maxLevel = season.levels || 20;
  const level = Math.min(maxLevel, Math.floor(points / rules.pointsPerLevel));
  const unlocked = (season.rewards || []).filter((x) => x.level <= level);
  return {
    points, level, maxLevel, perLevel: rules.pointsPerLevel,
    inLevel: level >= maxLevel ? rules.pointsPerLevel : points - level * rules.pointsPerLevel,
    weeks, currentWeek: weeks.find((w) => w.current) || null, unlocked,
  };
}

/** Freigeschaltete Optik (IDs) über alle Saisons plus Standardauswahl. */
export function unlockedCosmetics(cosmetics, seasonLevels, seasons) {
  const ids = new Set(cosmetics.filter((c) => c.default).map((c) => c.id));
  for (const s of seasons) {
    const level = seasonLevels[s.id] || 0;
    for (const r of s.rewards || []) if (r.level <= level && !r.reward.startsWith('badge:')) ids.add(r.reward);
  }
  return ids;
}

/** Ränge im Saison-Pass (je 5 Stufen ein Rang, Stufe 20 = Legende). */
export const RANKS = [
  { id: 'bronze', name: 'Bronze', from: 0 },
  { id: 'silber', name: 'Silber', from: 5 },
  { id: 'gold', name: 'Gold', from: 10 },
  { id: 'elite', name: 'Elite', from: 15 },
  { id: 'legende', name: 'Legende', from: 20 },
];

export function seasonRank(level) {
  return [...RANKS].reverse().find((r) => level >= r.from) || RANKS[0];
}

/** Wochen in Folge mit allen 3 Aufgaben (bis zur letzten vergangenen bzw. aktuellen, falls fertig). */
export function perfectStreak(weeks) {
  const relevant = weeks.filter((w) => w.past || (w.current && w.allDone));
  let streak = 0;
  for (let i = relevant.length - 1; i >= 0 && relevant[i].allDone; i -= 1) streak += 1;
  return streak;
}
