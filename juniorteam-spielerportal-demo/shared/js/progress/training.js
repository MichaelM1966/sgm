/**
 * Auswertung der Trainings: Fortschritt einer Einheit, Wochenzahlen, Serien.
 * Reine Logik, in Node testbar.
 */

export const completed = (sessions) => sessions.filter((s) => !s.deleted && s.status === 'abgeschlossen');

/** Montag 00:00 (lokale Zeit) der Woche von `date`. */
export function weekStart(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

export function sessionProgress(session) {
  const total = session.blocks.length;
  const done = session.blocks.filter((b) => b.done).length;
  return { done, total, allDone: total > 0 && done === total };
}

/** Nächste noch nicht erledigte Übung ab Position `from` (mit Umlauf), sonst null. */
export function nextOpenIndex(session, from) {
  const n = session.blocks.length;
  for (let k = 1; k <= n; k++) {
    const i = (from + k) % n;
    if (!session.blocks[i].done) return i;
  }
  return null;
}

const dayKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/**
 * Kennzahlen für Trainingscoach und Portal (nur eigene Werte).
 * streak: Wochen in Folge mit mindestens einem Training, bis zur aktuellen
 * Woche (die laufende Woche ohne Training unterbricht die Serie noch nicht).
 */
export function trainingStats(sessions, now = new Date()) {
  const done = completed(sessions);
  const current = weekStart(now);
  const thisWeek = done.filter((s) => new Date(s.finishedAt || s.startedAt) >= current).length;
  const minutes = done.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
  const weeks = new Set(done.map((s) => dayKey(weekStart(s.finishedAt || s.startedAt))));
  const cursor = new Date(current);
  if (!weeks.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 7);
  let streak = 0;
  while (weeks.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 7);
  }
  return { total: done.length, thisWeek, minutes, streak };
}

/** Benötigtes Material einer Einheit (ohne Doppelungen). */
export function materialsFor(plan, exercisesById) {
  const set = new Set();
  for (const b of plan.blocks) for (const m of (exercisesById.get(b.exerciseId)?.materials || [])) set.add(m);
  return [...set];
}

export function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m && s ? `${m}:${String(s).padStart(2, '0')} min` : m ? `${m} min` : `${s} s`;
}
