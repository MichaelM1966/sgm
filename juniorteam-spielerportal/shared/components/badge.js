import { h } from '../js/dom.js';

/** Abzeichen-Anzeige (Grundform; Inhalte folgen in Phase 2). */
export function badge({ symbol, name, earned }) {
  return h('div', { class: `badge${earned ? '' : ' badge--locked'}` },
    h('span', { class: 'badge__icon', 'aria-hidden': 'true' }, symbol),
    h('span', {}, name),
    earned ? null : h('span', { class: 'visually-hidden' }, '(noch nicht erreicht)'));
}
