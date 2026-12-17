import { h } from '../js/dom.js';

/** Hinweisleiste im Seitenfluss (kein Pop-up). type: info | success | warning | error */
export function notice(text, { type = 'info', action = null, role } = {}) {
  return h('div', { class: `notice notice--${type}`, role: role || (type === 'error' ? 'alert' : 'status') },
    h('p', { class: 'notice__text' }, text),
    action ? h('button', { type: 'button', class: 'btn btn--secondary', onclick: action.onClick }, action.label) : null);
}
