/** Übersicht der Challenge-Arena: eigene Challenges, Mannschaft, Erfolge. */
import { h, ICONS } from '../../../shared/js/dom.js';
import { card } from '../../../shared/components/card.js';
import { progressBar } from '../../../shared/components/progress.js';
import { loadArena } from '../../../shared/js/progress/arena-data.js';
import { personalBest, challengeLevel, nextLevel, progressToNext, formatValue } from '../../../shared/js/progress/stats.js';
import { levelName } from './common.js';
import { firstVisitHint } from '../../../shared/js/intro.js';

/** Bei Varianten (links/rechts) zählt der schwächere Wert; fehlt einer, gibt es noch keinen. */
export function weakestBest(c, results) {
  const bests = c.variants.map((v) => personalBest(c, results, v));
  if (bests.some((b) => b === null)) return null;
  return c.metric.better === 'niedriger' ? Math.max(...bests) : Math.min(...bests);
}

export async function overviewView() {
  const arena = await loadArena();

  const individual = arena.challenges.map((c) => {
    const level = challengeLevel(c, arena.results);
    const best = c.variants ? null : personalBest(c, arena.results);
    const progressBase = c.variants ? weakestBest(c, arena.results) : best;
    const hasResults = arena.results.some((r) => r.challengeId === c.id);
    const next = nextLevel(c, level);
    return card({ title: c.name, href: `#/challenge/${c.id}`, className: 'challenge-card' },
      h('div', { class: 'chip-row' },
        h('span', { class: `chip${level ? ' chip--done' : ''}` }, level ? `Stufe ${level} · ${levelName(c, level)}` : 'Neu'),
        hasResults && best !== null ? h('span', { class: 'chip' }, `Rekord ${formatValue(c, best)}`) : null),
      next && hasResults ? progressBar({ value: progressToNext(c, progressBase, level), max: 100, label: `Bis ${next.name}`, valueText: `${progressToNext(c, progressBase, level)} %` }) : null,
      !hasResults ? h('p', { class: 'card__text' }, c.shortText) : null);
  });

  const team = arena.teamChallenges.map((tc) => {
    const t = arena.team[tc.id];
    return card({ title: tc.name, href: `#/team/${tc.id}`, className: 'team-card' },
      progressBar({ value: Math.min(t.total, tc.goal), max: tc.goal, label: 'Mannschaft', valueText: `${t.total.toLocaleString('de-DE')} / ${tc.goal.toLocaleString('de-DE')}` }));
  });

  const hint = await firstVisitHint('arena', 'So funktionieren die Challenges', [
    'Such dir eine Challenge aus und lies, wie sie geht.',
    'Mach die Challenge – am besten mit jemandem, der zählt oder die Zeit stoppt – und trag dein Ergebnis ein.',
    'Bei jeder Challenge gibt es Stufen. Du vergleichst dich nur mit dir selbst.',
    'Bei „Mit der Mannschaft“ sammelt ihr gemeinsam für ein Teamziel.',
  ]);

  return h('div', { class: 'arena-overview' },
    h('h1', {}, 'Challenges'),
    card({ title: '⚔️ Duelle', text: 'Fordere Mitspieler heraus – gegen Stärkere gibt es mehr Punkte.', href: '#/duelle', className: 'duel-entry' }),
    h('h2', { class: 'section-title' }, 'Deine Challenges'),
    individual,
    h('h2', { class: 'section-title' }, 'Mit der Mannschaft'),
    team,
    card({ title: 'Meine Erfolge', text: `${arena.earned.length} von ${arena.badges.length} Abzeichen`, href: '#/erfolge', iconPaths: ICONS.trophy }),
    hint);
}
