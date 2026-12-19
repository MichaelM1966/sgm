/**
 * Saison-Pass und Spielerkarte: verbindet die reine Logik mit den Daten
 * auf dem Gerät. Liefert alles, was Ansichten und Rückmeldungen brauchen.
 */
import { loadContent } from '../content.js';
import { loadArena } from './arena-data.js';
import { pickSeason, seasonProgress, unlockedCosmetics } from './season.js';
import { playerCard, cardChanges } from './card.js';
import { getPhoto } from '../profile/photo.js';
import { DUEL_RULES, GIANT_SLAYER_TITLE, giantSlayerWins } from './duel.js';

export async function loadPlayerState() {
  const [arena, exercises, cosmeticsFile, photo] = await Promise.all([
    loadArena(),
    loadContent('exercises'),
    loadContent('cosmetics').catch(() => ({ items: [] })),
    getPhoto(),
  ]);
  const exercisesById = new Map(exercises.items.map((e) => [e.id, e]));
  const cosmetics = cosmeticsFile.items.filter((c) => (c.status || 'aktiv') === 'aktiv');
  const cosmeticsById = new Map(cosmetics.map((c) => [c.id, c]));
  const seasonContent = arena.seasonContent;
  const seasons = seasonContent ? seasonContent.items.filter((s) => (s.status || 'aktiv') === 'aktiv') : [];
  const picked = pickSeason(seasons);
  const season = picked
    ? { ...picked, progress: seasonProgress(picked.season, arena, { templates: seasonContent.templates, rules: seasonContent.rules }) }
    : null;
  const unlocked = unlockedCosmetics(cosmetics, arena.seasonLevels, seasons);
  if (giantSlayerWins(arena.results) >= DUEL_RULES.giantSlayerWins && cosmeticsById.has(GIANT_SLAYER_TITLE)) unlocked.add(GIANT_SLAYER_TITLE);
  const card = playerCard({ sessions: arena.sessions, results: arena.results, challenges: arena.challenges, exercisesById });
  return { arena, profile: arena.profile, season, card, cosmetics, cosmeticsById, unlocked, photo };
}

/** Optik des Profils (nur Freigeschaltetes; sonst Standard). */
export function chosenLook(profile, state) {
  const pick = (id, kind, fallback) => (id && state.unlocked.has(id) && state.cosmeticsById.get(id)?.kind === kind ? id : fallback);
  return {
    frame: pick(profile.frame, 'rahmen', 'rahmen-standard'),
    background: pick(profile.background, 'hintergrund', 'hg-standard'),
    title: pick(profile.title, 'titel', null),
    effect: pick(profile.effect, 'effekt', null),
  };
}

/** Kurzer Stand für Vorher/Nachher-Vergleiche. */
export async function snapshot() {
  const s = await loadPlayerState();
  const week = s.season && s.season.state === 'laeuft' ? s.season.progress.currentWeek : null;
  return {
    state: s,
    level: s.season ? s.season.progress.level : 0,
    points: s.season ? s.season.progress.points : 0,
    done: new Set(week ? week.tasks.filter((t) => t.done).map((t) => t.task.id) : []),
    bonus: Boolean(week && week.allDone),
  };
}

/** Texte für Rückmeldungen nach einem Training oder Ergebnis. */
export function describeChanges(before, after) {
  const messages = [];
  const s = after.state;
  if (s.season && s.season.state === 'laeuft' && s.season.progress.currentWeek) {
    for (const t of s.season.progress.currentWeek.tasks) {
      if (t.done && !before.done.has(t.task.id)) messages.push({ type: 'success', text: `✅ Wochenaufgabe geschafft: ${t.task.text} (+${t.task.points} Punkte)` });
    }
    if (after.bonus && !before.bonus) messages.push({ type: 'success', text: `🔥 Alle Wochenaufgaben geschafft! Bonus +${s.season.progress.currentWeek.bonus} Punkte` });
    if (after.level > before.level) {
      const rewards = s.season.season.rewards.filter((r) => r.level > before.level && r.level <= after.level);
      const names = rewards.map((r) => (r.reward.startsWith('badge:') ? 'Saison-Abzeichen' : s.cosmeticsById.get(r.reward)?.name)).filter(Boolean);
      messages.push({ type: 'success', text: `⭐ Saison-Pass Stufe ${after.level}!${names.length ? ` Neu: ${names.join(', ')}` : ''}` });
    }
  }
  const changes = cardChanges(before.state.card, s.card);
  if (changes.length) messages.push({ type: 'info', text: `🃏 Spielerkarte: ${changes.map((c) => `${c.name} +${c.diff}`).join(', ')}` });
  return messages;
}
