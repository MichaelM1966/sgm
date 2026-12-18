/**
 * Laufendes Training: eine Übung nach der anderen, mit Countdown,
 * Abhaken, Überspringen, Abbrechen. Jede Änderung wird sofort gespeichert,
 * deshalb kann ein Training nach dem Schließen der App fortgesetzt werden.
 */
import { h, appendChildren } from '../../../shared/js/dom.js';
import { card } from '../../../shared/components/card.js';
import { notice } from '../../../shared/components/notice.js';
import { progressBar } from '../../../shared/components/progress.js';
import { countdown } from '../../../shared/components/timer.js';
import { loadTrainingContent, getSession, updateSession, setBlockDone, finishSession, abortSession } from '../../../shared/js/progress/training-data.js';
import { sessionProgress, nextOpenIndex, formatDuration } from '../../../shared/js/progress/training.js';
import { activeItems } from '../../../shared/js/content.js';
import { snapshot, describeChanges } from '../../../shared/js/progress/season-data.js';
import { CATEGORY, DIFFICULTY, SAFETY_TEXT, backLink, pictogram, formatDate } from './common.js';

/** Ab wie vielen erledigten Übungen ein Training abgeschlossen werden darf. */
export const minDoneToFinish = (total) => Math.ceil(total / 2);

const ABORT_REASONS = [
  { id: 'beschwerden', label: 'Schmerzen oder Beschwerden' },
  { id: 'keine-zeit', label: 'Keine Zeit mehr' },
  { id: 'sonstiges', label: 'Anderer Grund' },
];

export function exerciseDetails(ex, { withPicture = true } = {}) {
  return [
    withPicture ? pictogram(ex) : null,
    h('div', { class: 'exercise-meta chip-row' },
      h('span', { class: 'chip' }, CATEGORY[ex.category] || ex.category),
      h('span', { class: 'chip' }, DIFFICULTY[ex.difficulty] || ''),
      ex.repetitions ? h('span', { class: 'chip' }, `${ex.repetitions} Wiederholungen`) : null),
    h('p', {}, ex.description),
    h('p', { class: 'small' }, h('strong', {}, 'Ziel: '), ex.goal),
    h('p', { class: 'small' }, h('strong', {}, 'Material: '), ex.materials.length ? ex.materials.join(', ') : 'keins'),
    h('h3', { class: 'card__title' }, 'So geht’s'),
    h('ol', { class: 'steps' }, ex.steps.map((s) => h('li', {}, s))),
    ex.hints.length ? h('h3', { class: 'card__title' }, 'Achte darauf') : null,
    ex.hints.length ? h('ul', { class: 'hint-list' }, ex.hints.map((s) => h('li', {}, s))) : null,
    (ex.safety || []).map((s) => notice(s, { type: 'warning', role: 'note' })),
  ];
}

export async function runView({ id }) {
  const [content, initial] = await Promise.all([loadTrainingContent(), getSession(id)]);
  if (!initial) throw new Error('Dieses Training gibt es nicht (mehr).');
  if (initial.status !== 'laufend') return summaryView(initial, content);

  let session = initial;
  const plan = content.plansById.get(session.planId);
  const root = h('div', { class: 'training-run' });

  async function save(changes) {
    session = await updateSession(session, changes);
  }

  async function goTo(index) {
    await save({ currentIndex: index });
    render();
    window.scrollTo(0, 0);
    root.querySelector('#exercise-title')?.focus({ preventScroll: true });
  }

  async function markDone() {
    const i = session.currentIndex;
    session = await setBlockDone(session, i, true);
    const next = nextOpenIndex(session, i);
    if (next === null) { root.replaceWith(await finishFlow(session, content)); return; }
    await goTo(next);
  }

  async function skip() {
    const next = nextOpenIndex(session, session.currentIndex);
    await goTo(next === null ? session.currentIndex : next);
  }

  async function finishEarly() {
    root.replaceWith(await finishFlow(session, content));
  }

  function abortPanel() {
    const panel = card({ title: 'Training beenden?', className: 'abort-panel' },
      h('p', { class: 'card__text' }, 'Warum möchtest du aufhören? Das Training wird dann nicht als abgeschlossen gezählt.'),
      h('div', { class: 'btn-row' },
        ABORT_REASONS.map((r) => h('button', {
          type: 'button', class: 'btn btn--secondary btn--block', 'data-abort': r.id,
          onclick: async () => {
            session = await abortSession(session, r.id);
            root.replaceWith(abortedView(session, plan));
          },
        }, r.label)),
        h('button', { type: 'button', class: 'btn btn--link', 'data-action': 'abort-cancel', onclick: () => render() }, 'Doch weitermachen')));
    return panel;
  }

  function render(showAbort = false) {
    const idx = Math.min(session.currentIndex || 0, session.blocks.length - 1);
    const block = session.blocks[idx];
    const ex = content.exercisesById.get(block.exerciseId);
    const p = sessionProgress(session);
    const canFinish = p.done >= minDoneToFinish(p.total);

    const exerciseCard = ex
      ? h('section', { class: 'card exercise-card', 'aria-labelledby': 'exercise-title' },
        h('p', { class: 'small muted' }, `Übung ${idx + 1} von ${p.total}${block.done ? ' · schon erledigt' : ''}`),
        h('h2', { id: 'exercise-title', tabindex: '-1' }, ex.name),
        countdown(block.durationSeconds || ex.durationSeconds || 60),
        ...exerciseDetails(ex))
      : card({ title: 'Übung nicht gefunden', text: 'Diese Übung ist nicht mehr vorhanden. Überspring sie einfach.' });

    root.replaceChildren();
    appendChildren(root,
      backLink('#/', 'Trainingscoach'),
      h('h1', {}, plan ? plan.name : 'Training'),
      progressBar({ value: p.done, max: p.total, label: 'Erledigt', valueText: `${p.done} von ${p.total}` }),
      exerciseCard,
      block.done ? null : h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'done', onclick: markDone }, '✓ Erledigt'),
        h('button', { type: 'button', class: 'btn btn--secondary btn--block', 'data-action': 'skip', onclick: skip }, 'Überspringen')),
      block.done ? h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'skip', onclick: skip }, 'Zur nächsten offenen Übung')) : null,
      card({ title: 'Ablauf' },
        h('ol', { class: 'list-plain plan-list' }, session.blocks.map((b, i) => {
          const e = content.exercisesById.get(b.exerciseId);
          return h('li', { class: `plan-step${b.done ? ' entry--done' : ''}${i === idx ? ' entry--current' : ''}` },
            h('button', {
              type: 'button', class: 'entry-button entry', 'data-block': i,
              'aria-current': i === idx ? 'step' : null,
              onclick: () => goTo(i),
            },
            h('span', { class: 'entry__check', 'aria-hidden': 'true' }, b.done ? '✓' : String(i + 1)),
            h('span', { class: 'entry__main' }, e ? e.name : b.exerciseId,
              h('span', { class: 'visually-hidden' }, b.done ? ' (erledigt)' : ' (offen)')),
            h('span', { class: 'small muted' }, formatDuration(b.durationSeconds))));
        }))),
      canFinish && !p.allDone
        ? h('button', { type: 'button', class: 'btn btn--secondary btn--block', 'data-action': 'finish', onclick: finishEarly }, 'Training jetzt abschließen')
        : null,
      !canFinish ? h('p', { class: 'small muted' }, `Abschließen kannst du, sobald mindestens ${minDoneToFinish(p.total)} Übungen erledigt sind.`) : null,
      notice(SAFETY_TEXT, { type: 'warning', role: 'note' }),
      showAbort ? abortPanel() : h('button', { type: 'button', class: 'btn btn--link', 'data-action': 'abort', onclick: () => render(true) }, 'Training beenden'));
    if (showAbort) root.querySelector('.abort-panel button')?.focus();
  }

  render();
  return root;
}

function abortedView(session, plan) {
  const health = session.abortReason === 'beschwerden';
  return h('div', { class: 'training-aborted' },
    h('h1', {}, 'Training beendet'),
    health
      ? notice('Gut, dass du aufgehört hast. Ruh dich aus. Wenn die Schmerzen nicht weggehen, sag deinen Eltern oder deinem Trainer Bescheid.', { type: 'warning', role: 'alert' })
      : notice('Kein Problem – beim nächsten Mal geht es weiter.', { type: 'info' }),
    h('div', { class: 'btn-row' },
      h('a', { class: 'btn btn--block', href: '#/' }, 'Zum Trainingscoach'),
      plan && !health ? h('a', { class: 'btn btn--secondary btn--block', href: `#/einheit/${plan.id}` }, 'Einheit noch mal ansehen') : null));
}

const FEELINGS = [
  { value: 3, symbol: '😃', label: 'Super' },
  { value: 2, symbol: '🙂', label: 'Okay' },
  { value: 1, symbol: '😓', label: 'Anstrengend' },
];

/** Schließt ab und zeigt Glückwunsch, Gefühl-Auswahl und neue Abzeichen. */
async function finishFlow(session, content) {
  const before = await snapshot().catch(() => null);
  const { session: saved, badges } = await finishSession(session);
  const after = before ? await snapshot().catch(() => null) : null;
  const progress = before && after ? describeChanges(before, after) : [];
  return summaryView(saved, content, { badges, fresh: true, progress });
}

async function trainingTeamChallenge(day) {
  const list = await activeItems('team-challenges');
  return list.find((tc) => tc.contribution.source === 'trainingseinheiten' && tc.period.from <= day && day <= tc.period.to) || null;
}

async function summaryView(session, content, { badges = [], fresh = false, progress = [] } = {}) {
  const plan = content.plansById.get(session.planId);
  const p = sessionProgress(session);
  let current = session;
  const thanks = h('p', { class: 'small muted', 'aria-live': 'polite' });
  const feelingButtons = FEELINGS.map((f) => h('button', {
    type: 'button', class: 'toggle', 'aria-pressed': String(current.feeling === f.value), 'data-feeling': f.value,
    'aria-label': f.label, title: f.label,
    onclick: async () => {
      current = await updateSession(current, { feeling: f.value });
      for (const b of feelingButtons) b.setAttribute('aria-pressed', String(Number(b.dataset.feeling) === f.value));
      thanks.textContent = 'Gespeichert. Danke!';
    },
  }, f.symbol));

  if (session.status === 'abgebrochen') {
    return h('div', { class: 'training-summary' },
      backLink('#/verlauf', 'Mein Verlauf'),
      h('h1', {}, plan ? plan.name : 'Training'),
      h('p', { class: 'muted' }, `${formatDate(session.startedAt)} · beendet, nicht abgeschlossen · ${p.done} von ${p.total} Übungen`));
  }

  const day = (session.finishedAt || session.startedAt).slice(0, 10);
  const tc = await trainingTeamChallenge(day);

  return h('div', { class: 'training-summary' },
    fresh ? null : backLink('#/verlauf', 'Mein Verlauf'),
    h('section', { class: 'card celebrate', role: 'status' },
      h('div', { class: 'celebrate__symbol', 'aria-hidden': 'true' }, fresh ? '🎉' : '✅'),
      h('h1', {}, fresh ? 'Training geschafft!' : (plan ? plan.name : 'Training')),
      h('div', { class: 'celebrate__value' }, `${session.durationMinutes} Minuten`),
      h('p', { class: 'muted' }, `${plan ? plan.name : ''} · ${p.done} von ${p.total} Übungen`),
      fresh ? null : h('p', { class: 'small muted' }, formatDate(session.finishedAt || session.startedAt))),
    badges.map((b) => notice(`${b.symbol || '🏅'} Neues Abzeichen: ${b.name}`, { type: 'success' })),
    progress.map((m) => notice(m.text, { type: m.type })),
    tc ? notice(`Zählt auch für die Mannschafts-Challenge „${tc.name}“. Schick deinen Beitrag in der Challenge-Arena.`, { type: 'info' }) : null,
    card({ title: 'Wie war’s?' },
      h('div', { class: 'feeling-row', role: 'group', 'aria-label': 'Wie war das Training?' }, feelingButtons),
      thanks),
    h('div', { class: 'btn-row' },
      h('a', { class: 'btn btn--block', href: '#/', 'data-action': 'to-home' }, 'Zum Trainingscoach'),
      tc ? h('a', { class: 'btn btn--secondary btn--block', href: `../challenges/#/team/${tc.id}` }, 'Zur Mannschafts-Challenge') : null));
}
