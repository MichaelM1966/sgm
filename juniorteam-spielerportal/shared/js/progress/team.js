/**
 * Mannschafts-Challenges: eigener Beitrag, angezeigter Teamstand,
 * Zusammenrechnen auf der Sammelstelle.
 * Reine Logik, in Node testbar. Siehe docs/SYNCHRONISATION.md, Abschnitt 1.
 */

const DAY = 24 * 60 * 60 * 1000;

/** Liegt ein Zeitpunkt im Zeitraum der Challenge (± 1 Tag Toleranz)? */
export function inPeriod(teamChallenge, iso) {
  const t = Date.parse(iso);
  const from = Date.parse(`${teamChallenge.period.from}T00:00:00Z`) - DAY;
  const to = Date.parse(`${teamChallenge.period.to}T23:59:59Z`) + DAY;
  return t >= from && t <= to;
}

/** Ist die Challenge heute aktiv? */
export function isRunning(teamChallenge, now = Date.now()) {
  const from = Date.parse(`${teamChallenge.period.from}T00:00:00Z`);
  const to = Date.parse(`${teamChallenge.period.to}T23:59:59Z`);
  return now >= from - DAY && now <= to + DAY;
}

/**
 * Eigene Beiträge zu einer Team-Challenge. Bei „trainingseinheiten“ werden sie
 * aus abgeschlossenen Trainings abgeleitet (ID = Trainings-ID, Menge 1).
 * sentMap: { [beitragsId]: Zeitpunkt des ersten Sendens } (aus meta).
 */
export function ownContributions(teamChallenge, { contributions = [], sessions = [], profileId, sentMap = {} }) {
  if (teamChallenge.contribution.source === 'trainingseinheiten') {
    return sessions
      .filter((s) => !s.deleted && s.status === 'abgeschlossen' && s.profileId === profileId && inPeriod(teamChallenge, s.finishedAt || s.startedAt))
      .map((s) => ({ id: s.id, teamChallengeId: teamChallenge.id, profileId, amount: 1, performedAt: s.finishedAt || s.startedAt, rev: s.rev, deleted: false, sentAt: sentMap[s.id] || null }));
  }
  return contributions
    .filter((c) => c.teamChallengeId === teamChallenge.id && c.profileId === profileId)
    .map((c) => ({ ...c, sentAt: sentMap[c.id] || null }));
}

/** Ergänzt die Sendezeitpunkte: Beiträge, die noch nie gesendet wurden, bekommen „jetzt“. */
export function markSent(sentMap, contributions, nowIso) {
  const next = { ...sentMap };
  for (const c of contributions) if (!next[c.id]) next[c.id] = nowIso;
  return next;
}

export function sumAmounts(list) {
  return list.filter((c) => !c.deleted).reduce((sum, c) => sum + c.amount, 0);
}

/**
 * Angezeigter Teamfortschritt auf einem Spielergerät:
 * letzter importierter Teamstand + eigene Beiträge, die darin noch nicht
 * enthalten sein können (nicht gesendet oder nach dem Teamstand gesendet).
 */
export function displayedTotal(status, own) {
  const base = status ? status.total : 0;
  const statusAt = status ? status.statusAt : '';
  const pending = own.filter((c) => !c.deleted && (!c.sentAt || c.sentAt > statusAt));
  return base + sumAmounts(pending);
}

export function reachedMilestones(teamChallenge, total) {
  return (teamChallenge.milestones || []).filter((m) => total >= m);
}

/**
 * Rechnet auf der Sammelstelle alle eingelesenen Beiträge zusammen.
 * Ungültige (außerhalb des Zeitraums, über dem Maximum) werden markiert
 * und nicht gezählt.
 */
export function aggregate(teamChallenge, collected) {
  const counted = [];
  const flagged = [];
  for (const c of collected) {
    if (c.teamChallengeId !== teamChallenge.id || c.deleted) continue;
    if (c.amount > teamChallenge.contribution.max || c.amount < 0) flagged.push({ ...c, reason: 'zu-hoch' });
    else if (c.performedAt && !inPeriod(teamChallenge, c.performedAt)) flagged.push({ ...c, reason: 'zeitraum' });
    else counted.push(c);
  }
  const total = sumAmounts(counted);
  const participants = new Set(counted.map((c) => c.profileId)).size;
  return { total, participants, reachedMilestones: reachedMilestones(teamChallenge, total), counted, flagged };
}

/** Übersicht der Sammelstelle je Spieler: nur Spitzname und Anzahl Einträge (keine Rangliste). */
export function contributorsOverview(teamChallengeId, collected) {
  const byProfile = new Map();
  for (const c of collected) {
    if (c.teamChallengeId !== teamChallengeId || c.deleted) continue;
    const entry = byProfile.get(c.profileId) || { profileId: c.profileId, nickname: c.nickname || '', entries: 0, lastImportAt: '' };
    entry.entries++;
    if ((c.importedAt || '') > entry.lastImportAt) entry.lastImportAt = c.importedAt || '';
    if (c.nickname) entry.nickname = c.nickname;
    byProfile.set(c.profileId, entry);
  }
  // alphabetisch, damit keine Reihenfolge nach Leistung entsteht
  return [...byProfile.values()].sort((a, b) => (a.nickname || '~').localeCompare(b.nickname || '~', 'de'));
}
