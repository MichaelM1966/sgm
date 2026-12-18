/**
 * Datenzugriff der Challenge-Arena: Ergebnisse, Abzeichen, Team-Beiträge,
 * Teamstand und Sammelstelle. Verbindet die reine Logik (stats, badges, team)
 * mit Datenbank und Austauschdateien.
 */
import { getAll, request, withTransaction } from '../storage/db.js';
import { getActiveProfile, getDeviceId, getMeta, saveRecord, setMeta } from '../storage/repositories.js';
import { SCHEMA_VERSION } from '../storage/schema.js';
import { activeItems, loadContent } from '../content.js';
import { seasonProgress } from './season.js';
import { nowIso } from '../ids.js';
import { emit } from '../events.js';
import { APP_VERSION } from '../version.js';
import { makeEnvelope, fileNameFor } from '../exchange/envelope.js';
import { deliverFile } from '../exchange/export.js';
import { parseAndValidate, ImportError } from '../exchange/validate.js';
import { isNewer } from '../exchange/merge.js';
import { isNewRecord, challengeLevel } from './stats.js';
import { newlyEarned } from './badges.js';
import { ownContributions, displayedTotal, markSent, aggregate } from './team.js';

export { ImportError };

const sentKey = (teamChallengeId) => `teamSent-${teamChallengeId}`;

/** Lädt alles, was die Arena und das Portal zur Anzeige brauchen. */
export async function loadArena() {
  const [profile, challenges, teamChallenges, badges, allResults, allSessions, allContributions, statuses, earnedAll, collectorMeta] = await Promise.all([
    getActiveProfile(),
    activeItems('challenges'),
    activeItems('team-challenges'),
    activeItems('badges'),
    getAll('challengeResults'),
    getAll('trainingSessions'),
    getAll('teamContributions'),
    getAll('teamStatus'),
    getAll('earnedBadges'),
    getMeta('collector'),
  ]);
  const own = (r) => r.profileId === profile.id && !r.deleted;
  const results = allResults.filter(own);
  const sessions = allSessions.filter(own);
  const contributions = allContributions.filter(own);
  const earned = earnedAll.filter(own);
  const statusById = Object.fromEntries(statuses.map((s) => [s.teamChallengeId, s]));

  const team = {};
  for (const tc of teamChallenges) {
    const sentMeta = await getMeta(sentKey(tc.id));
    const mine = ownContributions(tc, { contributions, sessions, profileId: profile.id, sentMap: sentMeta ? sentMeta.sent : {} });
    const status = statusById[tc.id] || null;
    team[tc.id] = { status, own: mine, total: displayedTotal(status, mine) };
  }
  const teamTotals = Object.fromEntries(Object.entries(team).map(([id, t]) => [id, t.total]));

  // Saison-Pass: erreichte Stufe je Saison (für Abzeichen und Optik)
  const seasonContent = await loadContent('season').catch(() => null);
  const seasonLevels = {};
  if (seasonContent) {
    for (const s of seasonContent.items) {
      seasonLevels[s.id] = seasonProgress(s, { sessions, results, contributions, challenges }, { templates: seasonContent.templates, rules: seasonContent.rules }).level;
    }
  }

  return {
    profile, challenges, teamChallenges, badges, results, sessions, contributions, earned, team, teamTotals, seasonContent, seasonLevels,
    collector: Boolean(collectorMeta && collectorMeta.enabled),
  };
}

/** Vergibt neu erreichte Abzeichen und liefert sie zurück. */
export async function awardBadges(arena = null) {
  const a = arena || await loadArena();
  const fresh = newlyEarned(a.badges, a.earned, a);
  const now = nowIso();
  const saved = [];
  for (const badge of fresh) {
    try {
      saved.push({ badge, record: await saveRecord('earnedBadges', { profileId: a.profile.id, badgeId: badge.id, earnedAt: now }) });
    } catch (err) {
      if (err && err.name !== 'ConstraintError') throw err; // bereits vergeben (anderes Fenster)
    }
  }
  return saved.map((s) => s.badge);
}

/** Speichert ein Ergebnis und wertet Rekord, Stufe und Abzeichen aus. */
export async function saveResult(challenge, { value, variant = null, note = '', duel = null }) {
  const before = await loadArena();
  const m = challenge.metric;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < m.min || value > m.max) {
    throw new RangeError(`Bitte einen Wert zwischen ${m.min} und ${m.max} eingeben.`);
  }
  if (challenge.variants && !challenge.variants.includes(variant)) {
    throw new RangeError('Bitte wähle aus, mit welchem Fuß du die Challenge gemacht hast.');
  }
  const rounded = m.step && m.step < 1 ? Math.round(value * 10) / 10 : Math.round(value);
  const variantArg = challenge.variants ? variant : undefined;
  const newRecord = isNewRecord(challenge, before.results, rounded, variantArg);
  const levelBefore = challengeLevel(challenge, before.results);
  const record = await saveRecord('challengeResults', {
    profileId: before.profile.id,
    challengeId: challenge.id,
    value: rounded,
    unit: m.unit,
    variant: challenge.variants ? variant : null,
    note: String(note || '').slice(0, 200),
    performedAt: nowIso(),
    ...(duel ? { duel } : {}),
  });
  const after = await loadArena();
  const levelAfter = challengeLevel(challenge, after.results);
  const badges = await awardBadges(after);
  return { record, newRecord, firstResult: before.results.every((r) => r.challengeId !== challenge.id), levelBefore, levelAfter, badges };
}

/** Löscht ein Ergebnis (Löschmarkierung). Abzeichen bleiben erhalten. */
export async function deleteResult(result) {
  await saveRecord('challengeResults', { ...result, deleted: true });
}

/** Eigener Beitrag zu einer Team-Challenge (nur Quelle „manuell“). */
export async function addTeamContribution(teamChallenge, amount) {
  const c = teamChallenge.contribution;
  if (!Number.isInteger(amount) || amount < c.min || amount > c.max) {
    throw new RangeError(`Bitte eine Zahl zwischen ${c.min} und ${c.max} eingeben.`);
  }
  const profile = await getActiveProfile();
  await saveRecord('teamContributions', { profileId: profile.id, teamChallengeId: teamChallenge.id, amount, performedAt: nowIso() });
  return awardBadges();
}

/** Erstellt die Datei „Team-Beitrag“ und übergibt sie (Teilen oder Download). */
export async function sendTeamContribution(teamChallenge, { method = 'auto' } = {}) {
  const arena = await loadArena();
  const mine = arena.team[teamChallenge.id].own;
  if (!mine.length) throw new ImportError('leer', 'Du hast noch keinen Beitrag eingetragen.');
  const data = {
    teamChallengeId: teamChallenge.id,
    profileId: arena.profile.id,
    nickname: arena.profile.nickname || '',
    contributions: mine.map(({ id, amount, performedAt, rev, deleted }) => ({ id, amount, performedAt, rev, deleted })),
  };
  const envelope = await makeEnvelope('team-beitrag', data, { deviceId: await getDeviceId(), appVersion: APP_VERSION, schemaVersion: SCHEMA_VERSION });
  const outcome = await deliverFile(envelope, fileNameFor('team-beitrag', new Date(), teamChallenge.id), { method });
  if (outcome !== 'abgebrochen') {
    const meta = await getMeta(sentKey(teamChallenge.id));
    await setMeta(sentKey(teamChallenge.id), { sent: markSent(meta ? meta.sent : {}, mine, envelope.exportedAt) });
    emit('data-changed', { store: 'meta' }, { broadcast: true });
  }
  return outcome;
}

/** Liest einen Teamstand ein. */
export async function importTeamStatus(text, teamChallenge) {
  const { records } = await parseAndValidate(text, { schemaVersion: SCHEMA_VERSION, allowedKinds: ['team-stand'] });
  const status = records.teamStatus;
  if (status.teamChallengeId !== teamChallenge.id) {
    const other = (await activeItems('team-challenges')).find((t) => t.id === status.teamChallengeId);
    throw new ImportError('andere-challenge', other
      ? `Dieser Teamstand gehört zur Challenge „${other.name}“. Bitte dort einlesen.`
      : 'Dieser Teamstand gehört zu einer Challenge, die es in dieser App nicht gibt.');
  }
  const updated = await withTransaction(['teamStatus'], 'readwrite', async (tx) => {
    const store = tx.objectStore('teamStatus');
    const existing = await request(store.get(status.teamChallengeId));
    if (existing && existing.statusAt >= status.statusAt) return false;
    await request(store.put({ ...status, importedAt: nowIso() }));
    return true;
  });
  emit('data-changed', { store: 'teamStatus' }, { broadcast: true });
  const badges = await awardBadges();
  return { updated, status, badges };
}

/* ---------- Sammelstelle ---------- */

export async function setCollector(enabled) {
  await setMeta('collector', { enabled: Boolean(enabled) });
  emit('data-changed', { store: 'meta' }, { broadcast: true });
}

/**
 * Liest Team-Beiträge ein (mehrere Dateien). Doppelt eingelesene Beiträge
 * werden über ihre ID erkannt. Liefert je Datei ein Ergebnis.
 */
export async function importContributions(files, teamChallenge) {
  const report = [];
  for (const { name, text } of files) {
    try {
      const { records, skipped } = await parseAndValidate(text, { schemaVersion: SCHEMA_VERSION, allowedKinds: ['team-beitrag'] });
      if (records.teamChallengeId !== teamChallenge.id) {
        throw new ImportError('andere-challenge', 'Dieser Beitrag gehört zu einer anderen Mannschafts-Challenge.');
      }
      const importedAt = nowIso();
      const counts = await withTransaction(['collectedContributions'], 'readwrite', async (tx) => {
        const store = tx.objectStore('collectedContributions');
        let neu = 0;
        let aktualisiert = 0;
        for (const c of records.contributions) {
          const existing = await request(store.get(c.id));
          if (existing && !isNewer(c, existing)) continue;
          await request(store.put({
            ...c, teamChallengeId: records.teamChallengeId, profileId: records.profileId, nickname: records.nickname, importedAt,
          }));
          if (existing) aktualisiert++; else neu++;
        }
        return { neu, aktualisiert };
      });
      report.push({ name, ok: true, nickname: records.nickname, ...counts, skipped });
    } catch (err) {
      if (!(err instanceof ImportError)) console.error(err);
      report.push({ name, ok: false, message: err instanceof ImportError ? err.message : 'Die Datei konnte nicht gelesen werden.' });
    }
  }
  emit('data-changed', { store: 'collectedContributions' }, { broadcast: true });
  return report;
}

/** Alle eingelesenen Beiträge plus die eigenen Beiträge dieses Geräts. */
export async function collectedFor(teamChallenge) {
  const arena = await loadArena();
  const collected = (await getAll('collectedContributions')).filter((c) => c.teamChallengeId === teamChallenge.id);
  const ids = new Set(collected.map((c) => c.id));
  const mine = arena.team[teamChallenge.id].own
    .filter((c) => !ids.has(c.id))
    .map((c) => ({ ...c, teamChallengeId: teamChallenge.id, profileId: arena.profile.id, nickname: arena.profile.nickname || '' }));
  return [...collected, ...mine];
}

/** Rechnet zusammen, speichert den Teamstand lokal und gibt die Datei aus. */
export async function shareTeamStatus(teamChallenge, { method = 'auto' } = {}) {
  const agg = aggregate(teamChallenge, await collectedFor(teamChallenge));
  const status = {
    teamChallengeId: teamChallenge.id, total: agg.total, participants: agg.participants,
    reachedMilestones: agg.reachedMilestones, statusAt: nowIso(),
  };
  await withTransaction(['teamStatus'], 'readwrite', (tx) => request(tx.objectStore('teamStatus').put({ ...status, importedAt: status.statusAt })));
  const envelope = await makeEnvelope('team-stand', status, { deviceId: await getDeviceId(), appVersion: APP_VERSION, schemaVersion: SCHEMA_VERSION });
  // Eigene Beiträge der Sammelstelle sind im Teamstand enthalten
  const arena = await loadArena();
  const meta = await getMeta(sentKey(teamChallenge.id));
  await setMeta(sentKey(teamChallenge.id), { sent: markSent(meta ? meta.sent : {}, arena.team[teamChallenge.id].own, status.statusAt) });
  emit('data-changed', { store: 'teamStatus' }, { broadcast: true });
  await awardBadges();
  const outcome = await deliverFile(envelope, fileNameFor('team-stand', new Date(), teamChallenge.id), { method });
  return { outcome, status, flagged: agg.flagged };
}
