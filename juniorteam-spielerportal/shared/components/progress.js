import { h } from '../js/dom.js';

/** Fortschrittsbalken mit Beschriftung, barrierearm als role=progressbar. */
export function progressBar({ value, max, label, valueText }) {
  const ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const bar = h('div', { class: 'progress__bar' });
  bar.style.width = `${Math.round(ratio * 100)}%`;
  return h('div', { class: 'progress' },
    h('div', { class: 'progress__label' },
      h('span', {}, label),
      h('span', {}, valueText ?? `${value} / ${max}`)),
    h('div', {
      class: 'progress__track', role: 'progressbar',
      'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': value,
    }, bar));
}
