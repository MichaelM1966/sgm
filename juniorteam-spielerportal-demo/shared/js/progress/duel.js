/**
 * Challenge-Duelle: zwei Spieler machen dieselbe Challenge, der Sieger
 * bekommt Saisonpunkte. Je stärker der Gegner (Gesamtwert der Spielerkarte),
 * desto mehr Punkte. Verlierer verlieren nie Punkte.
 * Reine Logik ohne DOM und Datenbank, in Node testbar.
 */
import { AVATARS, SEASON_AVATARS } from '../profile/avatars.js';

export const DUEL_RULES = {
  base: 20, // Punkte für einen Sieg gegen einen gleich starken Gegner
  perPoint: 2, // je Punkt Unterschied im Kartenwert
  min: 5,
  max: 40,
  underdogBonus: 5, // Mut-Punkte für den Schwächeren bei Niederlage oder Unentschieden
  perOpponentPerWeek: 2, // so viele Duelle gegen denselben Gegner zählen je Woche
  weeklyCap: 120, // höchstens so viele Duellpunkte je Woche
  giantSlayerWins: 3, // Siege gegen Stärkere für den Titel „Riesentöter“
};

export const GIANT_SLAYER_TITLE = 'titel-riesentoeter';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Punkte für ein Duell aus Sicht des Spielers. outcome: 'sieg' | 'niederlage' | 'unentschieden'. */
export function duelPoints(myOvr, opponentOvr, outcome, rules = DUEL_RULES) {
  const diff = opponentOvr - myOvr;
  if (outcome === 'sieg') return clamp(rules.base + rules.perPoint * diff, rules.min, rules.max);
  return diff > 0 ? rules.underdogBonus : 0;
}

/** Ausgang aus Sicht des Spielers, abhängig davon, ob höhere oder niedrigere Werte besser sind. */
export function duelOutcome(challenge, mine, theirs) {
  if (mine === theirs) return 'unentschieden';
  const lowerWins = challenge.metric.better === 'niedriger';
  return (lowerWins ? mine < theirs : mine > theirs) ? 'sieg' : 'niederlage';
}

/** Challenges, die sich für Duelle eignen (ohne Varianten wie linker/rechter Fuß). */
export const duelChallenges = (challenges) => challenges.filter((c) => !c.variants);

/* ---------- Duell-Code: Spitzname, Symbol und Kartenwert zum Abtippen ---------- */

const ALL_AVATARS = [...AVATARS, ...SEASON_AVATARS].map(([key]) => key);
const SALT = 'jt-duell-1';
// Ohne leicht verwechselbare Zeichen (0/O, 1/I/L)
const SAFE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** Spitzname in Code-Form: Großbuchstaben und Ziffern, Umlaute umschrieben, höchstens 12 Zeichen. */
export function codeName(nickname) {
  return String(nickname || '')
    .toUpperCase()
    .replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/ß/g, 'SS')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 12);
}

function checksum(text) {
  let hash = 0x811c9dc5;
  for (const ch of text) {
    hash ^= ch.charCodeAt(0);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  const n = hash % (SAFE.length * SAFE.length);
  return SAFE[Math.floor(n / SAFE.length)] + SAFE[n % SAFE.length];
}

/** Erzeugt den Duell-Code, z. B. „KOBRA-81-K-CA“. */
export function makeDuelCode({ nickname, avatar, ovr }) {
  const name = codeName(nickname);
  if (!name) throw new RangeError('Gib deiner Karte zuerst einen Spitznamen.');
  const av = Math.max(0, ALL_AVATARS.indexOf(avatar));
  const value = clamp(Math.round(ovr), 40, 99);
  const avChar = SAFE[av];
  return `${name}-${value}-${avChar}-${checksum(`${name}|${value}|${avChar}|${SALT}`)}`;
}

/** Liest einen Duell-Code. Wirft RangeError mit verständlicher Meldung. */
export function parseDuelCode(input) {
  const parts = String(input || '').toUpperCase().trim().split(/[\s\-–_.]+/).filter(Boolean);
  if (parts.length !== 4) throw new RangeError('Der Code hat vier Teile, z. B. KOBRA-81-K-CA.');
  const [name, ovrText, avChar, check] = parts;
  const ovr = Number(ovrText);
  if (!/^[A-Z0-9]{1,12}$/.test(name) || !Number.isInteger(ovr) || ovr < 40 || ovr > 99 || SAFE.indexOf(avChar) < 0) {
    throw new RangeError('Dieser Code stimmt nicht. Bitte nochmal genau abschreiben.');
  }
  if (checksum(`${name}|${ovr}|${avChar}|${SALT}`) !== check) throw new RangeError('Dieser Code stimmt nicht. Bitte nochmal genau abschreiben.');
  const avatar = ALL_AVATARS[SAFE.indexOf(avChar)] || ALL_AVATARS[0];
  return { nick: name, avatar, ovr };
}

/* ---------- Auswertung gespeicherter Duelle ---------- */

/** Duelle sind Challenge-Ergebnisse mit dem Feld duel. */
export const duelResults = (results) => results.filter((r) => !r.deleted && r.duel && r.duel.opponent);

/**
 * Punkte je Duell mit den Grenzen: je Gegner höchstens n Duelle pro Woche,
 * höchstens weeklyCap Punkte pro Woche. weekOf(iso) liefert den Wochenschlüssel.
 * @returns {Array<{ result, week, raw, points, limited: null|'gegner'|'woche' }>}
 */
export function scoreDuels(results, weekOf, rules = DUEL_RULES) {
  const list = duelResults(results).sort((a, b) => a.performedAt.localeCompare(b.performedAt) || (a.createdAt || '').localeCompare(b.createdAt || ''));
  const perOpponent = new Map();
  const perWeek = new Map();
  return list.map((r) => {
    const week = weekOf(r.performedAt);
    const raw = duelPoints(r.duel.myOvr, r.duel.opponent.ovr, r.duel.outcome, rules);
    const key = `${week}|${r.duel.opponent.nick}`;
    const count = (perOpponent.get(key) || 0) + 1;
    perOpponent.set(key, count);
    if (count > rules.perOpponentPerWeek) return { result: r, week, raw, points: 0, limited: 'gegner' };
    const used = perWeek.get(week) || 0;
    const points = Math.min(raw, Math.max(0, rules.weeklyCap - used));
    perWeek.set(week, used + points);
    return { result: r, week, raw, points, limited: points < raw ? 'woche' : null };
  });
}

/** Siege gegen stärkere Gegner (für den Titel „Riesentöter“). */
export const giantSlayerWins = (results) => duelResults(results)
  .filter((r) => r.duel.outcome === 'sieg' && r.duel.opponent.ovr > r.duel.myOvr).length;

/** Bekannte Gegner aus bisherigen Duellen, neuester Stand je Spitzname. */
export function knownOpponents(results) {
  const map = new Map();
  for (const r of duelResults(results).sort((a, b) => a.performedAt.localeCompare(b.performedAt))) map.set(r.duel.opponent.nick, r.duel.opponent);
  return [...map.values()];
}

/** Duell-Bilanz: Siege, Niederlagen, Unentschieden. */
export function duelRecord(results) {
  const all = duelResults(results);
  return {
    total: all.length,
    wins: all.filter((r) => r.duel.outcome === 'sieg').length,
    losses: all.filter((r) => r.duel.outcome === 'niederlage').length,
    draws: all.filter((r) => r.duel.outcome === 'unentschieden').length,
    giant: giantSlayerWins(results),
  };
}
