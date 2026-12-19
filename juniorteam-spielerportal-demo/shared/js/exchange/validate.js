/**
 * Prüfung importierter Dateien (docs/DATENMODELL.md, Abschnitt 5).
 * Reine Logik ohne DOM und ohne Datenbank, damit sie auch in Node testbar ist.
 */
import { FORMAT, FORMAT_VERSION, KINDS } from './envelope.js';
import { checksumOf } from './checksum.js';
import { UUID_RE, SLUG_RE, isIsoDate } from '../ids.js';

export const MAX_FILE_BYTES = 5 * 1024 * 1024;
const FUTURE_TOLERANCE_MS = 24 * 60 * 60 * 1000;

export class ImportError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'ImportError';
    this.code = code;
  }
}

/* ---------- Feldprüfungen ---------- */

const isUuid = (v) => typeof v === 'string' && UUID_RE.test(v);
const isSlug = (v) => typeof v === 'string' && v.length <= 80 && SLUG_RE.test(v);
const isInt = (v, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isInteger(v) && v >= min && v <= max;
const isNum = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const isStr = (v, max) => typeof v === 'string' && v.length <= max;
const isBool = (v) => typeof v === 'boolean';
const isOptional = (v, check) => v === null || v === undefined || check(v);

function isPlausibleDate(v, now) {
  return isIsoDate(v) && Date.parse(v) <= now + FUTURE_TOLERANCE_MS && Date.parse(v) >= Date.parse('2020-01-01T00:00:00Z');
}

function syncFieldsOk(r, now, { needsProfile = true } = {}) {
  return isUuid(r.id)
    && (!needsProfile || isUuid(r.profileId))
    && isPlausibleDate(r.createdAt, now)
    && isPlausibleDate(r.updatedAt, now)
    && isUuid(r.deviceId)
    && isInt(r.rev, 1)
    && isBool(r.deleted);
}

/** Duell-Angaben an einem Challenge-Ergebnis (siehe progress/duel.js). */
const isDuel = (d) => d && typeof d === 'object'
  && d.opponent && typeof d.opponent === 'object'
  && typeof d.opponent.nick === 'string' && /^[A-Z0-9]{1,12}$/.test(d.opponent.nick)
  && isSlug(d.opponent.avatar)
  && isInt(d.opponent.ovr, 40, 99)
  && isInt(d.myOvr, 40, 99)
  && isNum(d.opponentValue, 0, 1_000_000)
  && ['sieg', 'niederlage', 'unentschieden'].includes(d.outcome);

const UNITS = ['anzahl', 'sekunden', 'treffer', 'prozent'];
const SESSION_STATUS = ['laufend', 'abgeschlossen', 'abgebrochen'];

/** Prüfregeln je Store. Jede Regel liefert true (gültig) oder false. */
export const RECORD_RULES = {
  profiles: (r, now) => syncFieldsOk(r, now, { needsProfile: false })
    && isStr(r.nickname ?? '', 30)
    && isOptional(r.avatar, isSlug)
    && isOptional(r.teamCode, (v) => isStr(v, 40))
    && isOptional(r.title, isSlug)
    && isOptional(r.frame, isSlug)
    && isOptional(r.background, isSlug)
    && isOptional(r.effect, isSlug)
    && isOptional(r.position, isSlug),

  challengeResults: (r, now) => syncFieldsOk(r, now)
    && isSlug(r.challengeId)
    && isNum(r.value, 0, 1_000_000)
    && UNITS.includes(r.unit)
    && isPlausibleDate(r.performedAt, now)
    && isOptional(r.level, (v) => isInt(v, 1, 10))
    && isOptional(r.variant, isSlug)
    && isOptional(r.note, (v) => isStr(v, 200))
    && isOptional(r.duel, isDuel),

  teamContributions: (r, now) => syncFieldsOk(r, now)
    && isSlug(r.teamChallengeId)
    && isNum(r.amount, 0, 100_000)
    && isPlausibleDate(r.performedAt, now)
    && isOptional(r.sentAt, (v) => isPlausibleDate(v, now)),

  trainingSessions: (r, now) => syncFieldsOk(r, now)
    && isSlug(r.planId)
    && SESSION_STATUS.includes(r.status)
    && Array.isArray(r.blocks) && r.blocks.length <= 100
    && r.blocks.every((b) => b && isSlug(b.exerciseId) && isBool(b.done) && isOptional(b.doneAt, (v) => isPlausibleDate(v, now)))
    && isPlausibleDate(r.startedAt, now)
    && isOptional(r.finishedAt, (v) => isPlausibleDate(v, now))
    && isOptional(r.durationMinutes, (v) => [5, 10, 20].includes(v)),

  earnedBadges: (r, now) => syncFieldsOk(r, now)
    && isSlug(r.badgeId)
    && isPlausibleDate(r.earnedAt, now),

  teamStatus: (r, now) => isSlug(r.teamChallengeId)
    && isNum(r.total, 0, 10_000_000)
    && isInt(r.participants, 0, 1000)
    && isPlausibleDate(r.statusAt, now)
    && isOptional(r.reachedMilestones, (v) => Array.isArray(v) && v.every((m) => isNum(m, 0, 10_000_000))),

  collectedContributions: (r) => isUuid(r.id)
    && isSlug(r.teamChallengeId)
    && isUuid(r.profileId)
    && isNum(r.amount, 0, 100_000)
    && isInt(r.rev, 1)
    && isBool(r.deleted),

  settings: (r) => isStr(r.key, 60) && r.key.length > 0,
};

/** Welche Stores eine Datei je Art enthalten darf. */
export const KIND_STORES = {
  sicherung: ['profiles', 'challengeResults', 'teamContributions', 'trainingSessions', 'earnedBadges', 'teamStatus', 'collectedContributions', 'settings'],
};

/**
 * Liest und prüft eine Austauschdatei.
 * @returns {Promise<{envelope, records, total, skipped, skippedByStore}>}
 * @throws {ImportError} mit verständlicher Meldung
 */
export async function parseAndValidate(text, { schemaVersion, allowedKinds = KINDS, now = Date.now() } = {}) {
  // 1. Größe und JSON
  if (typeof text !== 'string' || text.trim() === '') {
    throw new ImportError('leer', 'Die Datei ist leer.');
  }
  if (new TextEncoder().encode(text).length > MAX_FILE_BYTES) {
    throw new ImportError('zu-gross', 'Die Datei ist zu groß (mehr als 5 MB). Das ist keine Juniorteam-Datei.');
  }
  let envelope;
  try {
    envelope = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    throw new ImportError('kein-json', 'Das ist keine Juniorteam-Datei.');
  }

  // 2. Format und Art
  if (!envelope || typeof envelope !== 'object' || envelope.format !== FORMAT) {
    throw new ImportError('fremdes-format', 'Das ist keine Juniorteam-Datei.');
  }
  if (!KINDS.includes(envelope.kind)) {
    throw new ImportError('unbekannte-art', 'Diese Juniorteam-Datei kennt die App nicht.');
  }
  if (!allowedKinds.includes(envelope.kind)) {
    throw new ImportError('falsche-art', kindHint(envelope.kind));
  }

  // 3. Versionen
  if (!isInt(envelope.formatVersion, 1) || !isInt(envelope.schemaVersion, 1)) {
    throw new ImportError('version-fehlt', 'Die Datei ist beschädigt (Versionsangabe fehlt).');
  }
  if (envelope.formatVersion > FORMAT_VERSION || envelope.schemaVersion > schemaVersion) {
    throw new ImportError('zu-neu', 'Diese Datei stammt aus einer neueren App-Version. Bitte zuerst die App aktualisieren.');
  }

  // 4. Prüfsumme
  if (!envelope.data || typeof envelope.data !== 'object' || Array.isArray(envelope.data)) {
    throw new ImportError('daten-fehlen', 'Die Datei ist beschädigt (keine Daten).');
  }
  if (typeof envelope.checksum !== 'string' || envelope.checksum !== await checksumOf(envelope.data)) {
    throw new ImportError('pruefsumme', 'Die Datei ist beschädigt oder wurde verändert.');
  }

  if (envelope.kind === 'team-beitrag') return validateTeamContribution(envelope, now);
  if (envelope.kind === 'team-stand') return validateTeamStatus(envelope, now);

  // 5./6. Datensätze
  const storeNames = KIND_STORES[envelope.kind] || [];
  const records = {};
  const skippedByStore = {};
  let total = 0;
  let skipped = 0;
  for (const storeName of storeNames) {
    const list = envelope.data[storeName];
    if (list === undefined) { records[storeName] = []; continue; }
    if (!Array.isArray(list)) {
      throw new ImportError('struktur', 'Die Datei ist beschädigt (falscher Aufbau).');
    }
    const rule = RECORD_RULES[storeName];
    const seen = new Set();
    records[storeName] = [];
    skippedByStore[storeName] = 0;
    for (const record of list) {
      total++;
      const key = record && (storeName === 'teamStatus' ? record.teamChallengeId : storeName === 'settings' ? record.key : record.id);
      const ok = record && typeof record === 'object' && !Array.isArray(record) && rule(record, now) && !seen.has(key);
      if (ok) {
        seen.add(key);
        records[storeName].push(record);
      } else {
        skipped++;
        skippedByStore[storeName]++;
      }
    }
  }
  if (total > 0 && skipped * 2 > total) {
    throw new ImportError('zu-viele-fehler', `Die Datei ist beschädigt: ${skipped} von ${total} Einträgen sind ungültig.`);
  }

  return { envelope, records, total, skipped, skippedByStore };
}

const contributionOk = (c, now) => c && typeof c === 'object'
  && isUuid(c.id) && isNum(c.amount, 0, 100_000) && isPlausibleDate(c.performedAt, now) && isInt(c.rev, 1) && isBool(c.deleted);

function validateTeamContribution(envelope, now) {
  const d = envelope.data;
  if (!isSlug(d.teamChallengeId) || !isUuid(d.profileId) || !isStr(d.nickname ?? '', 30) || !Array.isArray(d.contributions) || d.contributions.length > 5000) {
    throw new ImportError('struktur', 'Der Team-Beitrag ist beschädigt (falscher Aufbau).');
  }
  const seen = new Set();
  const contributions = [];
  let skipped = 0;
  for (const c of d.contributions) {
    if (contributionOk(c, now) && !seen.has(c.id)) { seen.add(c.id); contributions.push(c); } else skipped++;
  }
  const total = d.contributions.length;
  if (total > 0 && skipped * 2 > total) {
    throw new ImportError('zu-viele-fehler', `Der Team-Beitrag ist beschädigt: ${skipped} von ${total} Einträgen sind ungültig.`);
  }
  return {
    envelope,
    records: { teamChallengeId: d.teamChallengeId, profileId: d.profileId, nickname: d.nickname || '', contributions },
    total, skipped, skippedByStore: { contributions: skipped },
  };
}

function validateTeamStatus(envelope, now) {
  const d = envelope.data;
  if (!RECORD_RULES.teamStatus(d, now)) {
    throw new ImportError('struktur', 'Der Teamstand ist beschädigt (falscher Aufbau).');
  }
  const status = {
    teamChallengeId: d.teamChallengeId, total: d.total, participants: d.participants,
    reachedMilestones: d.reachedMilestones || [], statusAt: d.statusAt,
  };
  return { envelope, records: { teamStatus: status }, total: 1, skipped: 0, skippedByStore: {} };
}

function kindHint(kind) {
  if (kind === 'team-beitrag') return 'Das ist ein Team-Beitrag eines Spielers. Er wird von der Sammelstelle unter „Beiträge einlesen“ geöffnet.';
  if (kind === 'team-stand') return 'Das ist ein Teamstand. Bitte unter „Challenges“ bei der Mannschafts-Challenge unter „Teamstand einlesen“ öffnen.';
  return 'Das ist eine Sicherung. Bitte beim Zahnrad ⚙️ oben rechts unter „Datensicherung“ → „Sicherung einlesen“ öffnen.';
}
