/**
 * Abzeichen-Regeln (docs/DATENMODELL.md, Abschnitt 2.4).
 * Reine Logik: entscheidet, welche Abzeichen neu erreicht sind.
 * Keine Regel vergleicht Spieler untereinander.
 */
import { personalBest, challengeLevel, levelFor } from './stats.js';

const active = (list) => (list || []).filter((r) => !r.deleted);

/** Montag der Woche (UTC) als Schlüssel, für Wochen-Serien. */
function weekKey(iso) {
  const d = new Date(iso);
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day);
  return d.toISOString().slice(0, 10);
}

function longestWeekStreak(dates) {
  const weeks = [...new Set(dates.map(weekKey))].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const w of weeks) {
    run = prev && Date.parse(w) - Date.parse(prev) === 7 * 24 * 60 * 60 * 1000 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = w;
  }
  return best;
}

/**
 * Prüft eine Regel.
 * ctx: { challenges, teamChallenges, results, sessions, teamTotals: {id: total} }
 */
export function ruleMet(rule, ctx) {
  const challenge = (id) => ctx.challenges.find((c) => c.id === id);
  const results = active(ctx.results);
  const sessions = active(ctx.sessions).filter((s) => s.status === 'abgeschlossen');
  switch (rule.type) {
    case 'anzahl-ergebnisse':
      return results.filter((r) => !rule.challengeId || r.challengeId === rule.challengeId).length >= rule.count;
    case 'alle-challenges':
      return ctx.challenges.length > 0 && ctx.challenges.every((c) => results.some((r) => r.challengeId === c.id));
    case 'rekord': {
      const c = challenge(rule.challengeId);
      if (!c) return false;
      const best = personalBest(c, results);
      if (best === null) return false;
      if (rule.atLeast !== undefined) return best >= rule.atLeast;
      if (rule.atMost !== undefined) return best <= rule.atMost;
      return false;
    }
    case 'level': {
      const c = challenge(rule.challengeId);
      if (!c) return false;
      const level = rule.allVariants === false && c.variants
        ? Math.max(...c.variants.map((v) => levelFor(c, personalBest(c, results, v))))
        : challengeLevel(c, results);
      return level >= rule.level;
    }
    case 'anzahl-level':
      return ctx.challenges.filter((c) => challengeLevel(c, results) >= rule.level).length >= rule.count;
    case 'anzahl-trainings':
      return sessions.filter((s) => !rule.area || s.area === rule.area).length >= rule.count;
    case 'trainingsminuten':
      return sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0) >= rule.minutes;
    case 'wochen-serie':
      return longestWeekStreak(sessions.map((s) => s.finishedAt || s.startedAt)) >= rule.weeks;
    case 'team-ziel': {
      const tc = (ctx.teamChallenges || []).find((t) => t.id === rule.teamChallengeId);
      return Boolean(tc) && (ctx.teamTotals?.[tc.id] || 0) >= tc.goal;
    }
    case 'saison-stufe':
      return (ctx.seasonLevels?.[rule.seasonId] || 0) >= rule.level;
    default:
      return false;
  }
}

/** Liefert die Abzeichen, die erreicht, aber noch nicht vergeben sind. */
export function newlyEarned(badges, earned, ctx) {
  const have = new Set(active(earned).map((e) => e.badgeId));
  return badges.filter((b) => !have.has(b.id) && ruleMet(b.rule || {}, ctx));
}

export const KNOWN_RULES = ['anzahl-ergebnisse', 'alle-challenges', 'rekord', 'level', 'anzahl-level', 'anzahl-trainings', 'trainingsminuten', 'wochen-serie', 'team-ziel', 'saison-stufe'];
