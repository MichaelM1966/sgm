import { h, icon } from '../js/dom.js';

/** Karte; mit href als großflächiger Link. */
export function card({ title, text, href, iconPaths, className = '' }, ...children) {
  const body = h('div', { class: 'card__body' },
    title ? h('p', { class: 'card__title' }, title) : null,
    text ? h('p', { class: 'card__text' }, text) : null,
    ...children);
  const content = iconPaths
    ? [h('span', { class: 'card__icon' }, icon(iconPaths, { size: 32 })), body]
    : [body];
  const cls = `card${iconPaths ? ' card--tile' : ''} ${className}`.trim();
  return href ? h('a', { class: cls, href }, content) : h('section', { class: cls }, content);
}

export function stat(value, label) {
  return h('section', { class: 'card stat' },
    h('div', { class: 'stat__value' }, String(value)),
    h('div', { class: 'stat__label' }, label));
}
