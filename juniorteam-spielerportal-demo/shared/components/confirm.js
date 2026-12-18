import { h } from '../js/dom.js';

/**
 * Bestätigungsdialog – nur für Aktionen, die Daten verändern oder ersetzen.
 * @returns {Promise<boolean>}
 */
export function confirmDialog({ title, text, confirmLabel = 'Bestätigen', cancelLabel = 'Abbrechen', danger = false }) {
  return new Promise((resolve) => {
    const dialog = h('dialog', { class: 'dialog', 'aria-labelledby': 'confirm-title' },
      h('h2', { class: 'dialog__title', id: 'confirm-title' }, title),
      h('p', {}, text),
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: `btn btn--block ${danger ? 'btn--danger-solid' : ''}`, 'data-action': 'confirm', onclick: () => close(true) }, confirmLabel),
        h('button', { type: 'button', class: 'btn btn--block btn--secondary', 'data-action': 'cancel', onclick: () => close(false) }, cancelLabel)));
    let done = false;
    function close(result) {
      if (done) return;
      done = true;
      if (dialog.open) dialog.close();
      dialog.remove();
      resolve(result);
    }
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(false); });
    document.body.appendChild(dialog);
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      // Sehr alte Browser ohne <dialog>: einfache Rückfrage des Systems
      close(window.confirm(`${title}\n\n${text}`));
    }
  });
}
