/** Bereich: Einheiten nach Dauer (5, 10, 20 Minuten). */
import { h } from '../../../shared/js/dom.js';
import { card } from '../../../shared/components/card.js';
import { loadTrainingContent } from '../../../shared/js/progress/training-data.js';
import { AREA, DIFFICULTY, backLink } from './common.js';

const DURATIONS = [5, 10, 20];
let lastDuration = 10;

export async function areaView({ area }) {
  const a = AREA[area];
  if (!a) throw new Error('Diesen Trainingsbereich gibt es nicht.');
  const { plans } = await loadTrainingContent();
  const inArea = plans.filter((p) => p.area === area);
  const list = h('div', { class: 'plan-cards', 'aria-live': 'polite' });

  const buttons = DURATIONS.map((d) => h('button', {
    type: 'button', class: 'toggle', 'aria-pressed': 'false', 'data-duration': d,
    onclick: () => select(d),
  }, `${d} Min.`));

  function select(d) {
    lastDuration = d;
    for (const b of buttons) b.setAttribute('aria-pressed', String(Number(b.dataset.duration) === d));
    const matching = inArea.filter((p) => p.durationMinutes === d);
    list.replaceChildren(...(matching.length
      ? matching.map((p) => card({ title: p.name, text: p.description, href: `#/einheit/${p.id}`, className: 'plan-card' },
        h('div', { class: 'chip-row' },
          h('span', { class: 'chip' }, `${p.durationMinutes} Min.`),
          h('span', { class: 'chip' }, `${p.blocks.length} Übungen`),
          h('span', { class: 'chip' }, DIFFICULTY[p.difficulty] || ''))))
      : [h('p', { class: 'card__text' }, 'Für diese Dauer gibt es hier noch keine Einheit.')]));
  }
  select(DURATIONS.includes(lastDuration) ? lastDuration : 10);

  return h('div', { class: 'training-area' },
    backLink('#/', 'Trainingscoach'),
    h('h1', {}, a.name),
    h('p', { class: 'muted' }, a.text),
    h('div', { class: 'field' },
      h('span', { class: 'field__label', id: 'duration-label' }, 'Wie viel Zeit hast du?'),
      h('div', { class: 'toggle-row toggle-row--3', role: 'group', 'aria-labelledby': 'duration-label' }, buttons)),
    list);
}
