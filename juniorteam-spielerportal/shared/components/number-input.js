import { h } from '../js/dom.js';

/** Große Zahleneingabe mit Plus/Minus für Ergebnisse. */
export function numberInput({ id, label, value = 0, min = 0, max = 9999, step = 1, onChange = () => {} }) {
  const clamp = (v) => Math.max(min, Math.min(max, v));
  const input = h('input', {
    id, class: 'input', type: 'number', inputmode: 'numeric', min, max, step, value: String(value),
  });
  const set = (v) => {
    const next = clamp(Number.isFinite(v) ? v : min);
    input.value = String(next);
    onChange(next);
  };
  input.addEventListener('change', () => set(Number(input.value)));
  return h('div', { class: 'field' },
    h('label', { class: 'field__label', for: id }, label),
    h('div', { class: 'number-input' },
      h('button', { type: 'button', class: 'btn btn--secondary', 'aria-label': `${label} verringern`, onclick: () => set(Number(input.value) - step) }, '−'),
      input,
      h('button', { type: 'button', class: 'btn btn--secondary', 'aria-label': `${label} erhöhen`, onclick: () => set(Number(input.value) + step) }, '+')));
}
