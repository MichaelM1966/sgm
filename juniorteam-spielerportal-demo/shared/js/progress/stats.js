/**
 * Auswertung individueller Challenges: Rekorde, Stufen, Verlauf.
 * Reine Logik (ohne DOM/Datenbank), in Node testbar.
 * Rekorde werden nicht gespeichert, sondern immer aus den Ergebnissen berechnet
 * (docs/DATENMODELL.md, Abschnitt 3.1).
 */

const active = (list) => list.filter((r) => !r.deleted);

/** Ist Wert a besser als Wert b für diese Challenge? */
export function isBetter(challenge, a, b) {
  if (b === null || b === undefined) return true;
  return challenge.metric.better === 'niedriger' ? a < b : a > b;
}

/** Ergebnisse einer Challenge (optional einer Variante), neueste zuerst. */
export function resultsFor(results, challengeId, variant = undefined) {
  return active(results)
    .filter((r) => r.challengeId === challengeId && (variant === undefined || (r.variant || null) === variant))
    .sort((a, b) => b.performedAt.localeCompare(a.performedAt) || b.createdAt.localeCompare(a.createdAt));
}

/** Bester Wert (oder null). */
export function personalBest(challenge, results, variant = undefined) {
  let best = null;
  for (const r of resultsFor(results, challenge.id, variant)) {
    if (isBetter(challenge, r.value, best)) best = r.value;
  }
  return best;
}

/** Höchste erreichte Stufe (0 = noch keine) für einen Wert. */
export function levelFor(challenge, value) {
  if (value === null || value === undefined) return 0;
  let reached = 0;
  for (const level of challenge.levels || []) {
    const ok = challenge.metric.better === 'niedriger' ? value <= level.target : value >= level.target;
    if (ok && level.level > reached) reached = level.level;
  }
  return reached;
}

/**
 * Stufe einer Challenge. Bei Challenges mit Varianten (links/rechts) zählt
 * die schwächere Variante – Beidfüßigkeit heißt: beide Füße.
 */
export function challengeLevel(challenge, results) {
  if (Array.isArray(challenge.variants) && challenge.variants.length) {
    return Math.min(...challenge.variants.map((v) => levelFor(challenge, personalBest(challenge, results, v))));
  }
  return levelFor(challenge, personalBest(challenge, results));
}

/** Nächste Stufe (oder null, wenn alle erreicht). */
export function nextLevel(challenge, currentLevel) {
  return (challenge.levels || []).find((l) => l.level === currentLevel + 1) || null;
}

/**
 * Fortschritt zur nächsten Stufe in Prozent (0–100), für die Anzeige.
 * Bei „niedriger ist besser“ wird vom Startwert der Skala aus gerechnet.
 */
export function progressToNext(challenge, best, currentLevel) {
  const next = nextLevel(challenge, currentLevel);
  if (!next) return 100;
  if (best === null || best === undefined) return 0;
  if (challenge.metric.better === 'niedriger') {
    const start = (challenge.levels.find((l) => l.level === currentLevel) || { target: challenge.metric.max }).target;
    if (start <= next.target) return 100;
    return Math.max(0, Math.min(100, Math.round(((start - best) / (start - next.target)) * 100)));
  }
  return Math.max(0, Math.min(100, Math.round((best / next.target) * 100)));
}

/**
 * Prüft, ob ein neuer Wert ein neuer Rekord ist (verglichen mit den
 * Ergebnissen VOR dem Speichern).
 */
export function isNewRecord(challenge, previousResults, value, variant = undefined) {
  const before = personalBest(challenge, previousResults, variant);
  return before === null || isBetter(challenge, value, before);
}

/** Einheiten-Anzeige. */
export function formatValue(challenge, value) {
  if (value === null || value === undefined) return '–';
  if (challenge.metric.unit === 'sekunden') return `${value.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
  return value.toLocaleString('de-DE');
}
