/** Übungsbibliothek: alle Übungen, nach Bereich und Kategorie, zum Nachlesen. */
import { h, icon, ICONS } from '../../../shared/js/dom.js';
import { card } from '../../../shared/components/card.js';
import { loadTrainingContent } from '../../../shared/js/progress/training-data.js';
import { formatDuration } from '../../../shared/js/progress/training.js';
import { AREA, CATEGORY, backLink } from './common.js';
import { exerciseDetails } from './run.js';

let lastArea = 'technik';

export async function libraryView() {
  const { exercises } = await loadTrainingContent();
  const list = h('div', { class: 'library-list', 'aria-live': 'polite' });
  const buttons = Object.entries(AREA).map(([key, a]) => h('button', {
    type: 'button', class: 'toggle', 'aria-pressed': 'false', 'data-area': key, onclick: () => select(key),
  }, a.short));

  function select(area) {
    lastArea = area;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.area === area));
    const groups = new Map();
    for (const ex of exercises.filter((e) => e.area === area)) {
      if (!groups.has(ex.category)) groups.set(ex.category, []);
      groups.get(ex.category).push(ex);
    }
    list.replaceChildren(...[...groups.entries()].map(([cat, items]) => card({ title: CATEGORY[cat] || cat },
      h('ul', { class: 'list-plain' }, items.map((ex) => h('li', {},
        h('a', { class: 'entry entry-link', href: `#/uebung/${ex.id}` },
          h('span', { class: 'entry__main' }, ex.name),
          h('span', { class: 'small muted' }, ex.repetitions ? `${ex.repetitions}×` : formatDuration(ex.durationSeconds)))))))));
  }
  select(AREA[lastArea] ? lastArea : 'technik');

  return h('div', { class: 'training-library' },
    backLink('#/', 'Trainingscoach'),
    h('h1', {}, 'Übungsbibliothek'),
    h('div', { class: 'toggle-row', role: 'group', 'aria-label': 'Bereich' }, buttons),
    h('div', { class: 'section-gap' }),
    list);
}

export async function exerciseView({ id }) {
  const { exercisesById } = await loadTrainingContent();
  const ex = exercisesById.get(id);
  if (!ex) throw new Error('Diese Übung gibt es nicht (mehr).');
  return h('div', { class: 'exercise-view' },
    h('a', { class: 'back-link', href: '#/bibliothek', onclick: (e) => { if (history.length > 1) { e.preventDefault(); history.back(); } } }, icon(ICONS.back, { size: 20 }), 'Zurück'),
    h('h1', {}, ex.name),
    h('p', { class: 'small muted' }, `${AREA[ex.area] ? AREA[ex.area].name : ''} · ${ex.repetitions ? `${ex.repetitions} Wiederholungen` : formatDuration(ex.durationSeconds)}`),
    h('section', { class: 'card' }, ...exerciseDetails(ex)));
}
