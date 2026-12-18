/** Vorschau einer Einheit: Ablauf, Material, Start. */
import { h } from '../../../shared/js/dom.js';
import { card } from '../../../shared/components/card.js';
import { notice } from '../../../shared/components/notice.js';
import { confirmDialog } from '../../../shared/components/confirm.js';
import { loadTrainingContent, loadSessions, startSession } from '../../../shared/js/progress/training-data.js';
import { materialsFor, formatDuration } from '../../../shared/js/progress/training.js';
import { AREA, DIFFICULTY, SAFETY_TEXT, backLink } from './common.js';

export async function planView({ id }) {
  const [content, data] = await Promise.all([loadTrainingContent(), loadSessions()]);
  const plan = content.plansById.get(id);
  if (!plan || (plan.status && plan.status !== 'aktiv')) throw new Error('Diese Trainingseinheit gibt es nicht (mehr).');
  const materials = materialsFor(plan, content.exercisesById);
  const message = h('div', { 'aria-live': 'polite' });

  async function start() {
    if (data.running) {
      const same = data.running.planId === plan.id;
      if (same) { location.hash = `#/training/${data.running.id}`; return; }
      const ok = await confirmDialog({
        title: 'Anderes Training läuft noch',
        text: 'Wenn du diese Einheit startest, wird das laufende Training beendet (nicht abgeschlossen).',
        confirmLabel: 'Neu starten',
      });
      if (!ok) return;
    }
    try {
      const session = await startSession(plan, content.contentVersion);
      location.hash = `#/training/${session.id}`;
    } catch (err) {
      console.error(err);
      message.replaceChildren(notice('Das Training konnte nicht gestartet werden.', { type: 'error' }));
    }
  }

  return h('div', { class: 'training-plan' },
    backLink(`#/bereich/${plan.area}`, AREA[plan.area] ? AREA[plan.area].short : 'Zurück'),
    h('h1', {}, plan.name),
    h('p', { class: 'muted' }, plan.description),
    h('div', { class: 'chip-row' },
      h('span', { class: 'chip' }, `${plan.durationMinutes} Minuten`),
      h('span', { class: 'chip' }, `${plan.blocks.length} Übungen`),
      h('span', { class: 'chip' }, `Schwierigkeit: ${DIFFICULTY[plan.difficulty] || '–'}`)),
    card({ title: 'Du brauchst' },
      h('p', { class: 'card__text' }, materials.length ? materials.join(', ') : 'Kein Material – nur etwas Platz.')),
    card({ title: 'Ablauf' },
      h('ol', { class: 'list-plain plan-list' }, plan.blocks.map((b, i) => {
        const ex = content.exercisesById.get(b.exerciseId);
        return h('li', { class: 'entry' },
          h('span', { class: 'entry__check', 'aria-hidden': 'true' }, String(i + 1)),
          h('a', { class: 'entry__main', href: `#/uebung/${b.exerciseId}` }, ex ? ex.name : b.exerciseId),
          h('span', { class: 'small muted' }, formatDuration(b.durationSeconds)));
      }))),
    notice(SAFETY_TEXT, { type: 'warning', role: 'note' }),
    message,
    data.running && data.running.planId === plan.id
      ? h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'start-training', onclick: start }, 'Weitermachen')
      : h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'start-training', onclick: start }, 'Training starten'));
}
