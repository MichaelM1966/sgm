import { h } from '../js/dom.js';

/**
 * Große Zahleneingabe mit Plus/Minus. Kommazahlen (z. B. Sekunden) werden
 * als Text mit Dezimaltastatur eingegeben, damit „17,5“ auf iOS und Android
 * gleich funktioniert.
 * @returns {HTMLElement & { getValue(): number|null, setValue(v: number): void }}
 */
export function numberInput({ id, label, value = 0, min = 0, max = 9999, step = 1, onChange = () => {} }) {
  const decimals = step < 1 ? 1 : 0;
  const clamp = (v) => Math.max(min, Math.min(max, v));
  const format = (v) => (decimals ? v.toFixed(1).replace('.', ',') : String(v));
  const parse = (text) => {
    const v = Number(String(text).trim().replace(',', '.'));
    return text !== '' && Number.isFinite(v) ? v : null;
  };
  const input = h('input', {
    id, class: 'input', type: decimals ? 'text' : 'number', inputmode: decimals ? 'decimal' : 'numeric',
    min, max, step, value: format(value), autocomplete: 'off',
  });
  const set = (v) => {
    const next = clamp(Math.round((Number.isFinite(v) ? v : min) * 10 ** decimals) / 10 ** decimals);
    input.value = format(next);
    onChange(next);
  };
  input.addEventListener('change', () => { const v = parse(input.value); if (v !== null) set(v); });
  const wrapper = h('div', { class: 'field' },
    h('label', { class: 'field__label', for: id }, label),
    h('div', { class: 'number-input' },
      h('button', { type: 'button', class: 'btn btn--secondary', 'aria-label': `${label}: weniger`, onclick: () => set((parse(input.value) ?? value) - step) }, '−'),
      input,
      h('button', { type: 'button', class: 'btn btn--secondary', 'aria-label': `${label}: mehr`, onclick: () => set((parse(input.value) ?? value) + step) }, '+')));
  wrapper.getValue = () => parse(input.value);
  wrapper.setValue = (v) => set(v);
  return wrapper;
}
