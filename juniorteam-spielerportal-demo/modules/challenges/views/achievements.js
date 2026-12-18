/** Erfolge: eigene Abzeichen und persönliche Rekorde (keine Vergleiche mit anderen). */
import { h } from '../../../shared/js/dom.js';
import { card } from '../../../shared/components/card.js';
import { badge } from '../../../shared/components/badge.js';
import { loadArena } from '../../../shared/js/progress/arena-data.js';
import { personalBest, challengeLevel, formatValue } from '../../../shared/js/progress/stats.js';
import { backLink, formatDate, levelName, VARIANT_LABELS } from './common.js';

export async function achievementsView() {
  const arena = await loadArena();
  const earnedById = new Map(arena.earned.map((e) => [e.badgeId, e]));
  const sorted = [...arena.badges].sort((a, b) => Number(earnedById.has(b.id)) - Number(earnedById.has(a.id)));

  const badgeCard = card({ title: `Abzeichen (${earnedById.size} von ${arena.badges.length})` },
    h('div', { class: 'badge-grid' }, sorted.map((b) => {
      const e = earnedById.get(b.id);
      const node = badge({ symbol: b.symbol || '🏅', name: b.name, earned: Boolean(e) });
      node.title = e ? `${b.description} – am ${formatDate(e.earnedAt)}` : b.description;
      node.dataset.badge = b.id;
      return node;
    })),
    h('p', { class: 'small muted' }, 'Tippe in einer Challenge auf „Ergebnis eintragen“, um neue Abzeichen zu sammeln.'));

  const records = arena.challenges.filter((c) => arena.results.some((r) => r.challengeId === c.id));
  const recordCard = card({ title: 'Meine Rekorde' },
    records.length
      ? h('ul', { class: 'list-plain' }, records.map((c) => {
        const level = challengeLevel(c, arena.results);
        const value = c.variants
          ? c.variants.map((v) => `${VARIANT_LABELS[v] || v}: ${formatValue(c, personalBest(c, arena.results, v))}`).join(' · ')
          : formatValue(c, personalBest(c, arena.results));
        return h('li', { class: 'entry' },
          h('a', { class: 'entry__main', href: `#/challenge/${c.id}` }, c.name),
          h('span', { class: 'kv__value' }, value),
          h('span', { class: `chip${level ? ' chip--done' : ''}` }, level ? levelName(c, level) : '–'));
      }))
      : h('p', { class: 'card__text' }, 'Noch keine Rekorde – leg los!'));

  return h('div', { class: 'achievements' },
    backLink('#/', 'Challenge-Arena'),
    h('h1', {}, 'Meine Erfolge'),
    badgeCard,
    recordCard);
}
