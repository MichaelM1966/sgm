/** Persönliche Trainingshistorie (nur eigene Einträge, nur auf diesem Gerät). */
import { h } from '../../../shared/js/dom.js';
import { card, stat } from '../../../shared/components/card.js';
import { loadTrainingContent, loadSessions } from '../../../shared/js/progress/training-data.js';
import { trainingStats, sessionProgress } from '../../../shared/js/progress/training.js';
import { AREA, backLink, formatDate } from './common.js';

const STATUS = { abgeschlossen: 'abgeschlossen', abgebrochen: 'beendet', laufend: 'läuft noch' };
const FEELING = { 3: '😃', 2: '🙂', 1: '😓' };

export async function historyView() {
  const [content, data] = await Promise.all([loadTrainingContent(), loadSessions()]);
  const s = trainingStats(data.sessions);
  const entries = data.sessions.slice(0, 100).map((session) => {
    const plan = content.plansById.get(session.planId);
    const p = sessionProgress(session);
    const href = `#/training/${session.id}`;
    return h('li', { class: 'history-item' },
      h('a', { class: 'entry entry-link', href, 'data-session': session.id },
        h('span', { class: `entry__check${session.status === 'abgeschlossen' ? ' entry__check--ok' : ''}`, 'aria-hidden': 'true' },
          session.status === 'abgeschlossen' ? '✓' : session.status === 'laufend' ? '▶' : '–'),
        h('span', { class: 'entry__main' },
          h('span', { class: 'entry__title' }, plan ? plan.name : 'Training'),
          h('span', { class: 'small muted entry__sub' },
            [formatDate(session.finishedAt || session.startedAt), `${session.durationMinutes} Min.`, AREA[session.area] ? AREA[session.area].short : null,
              STATUS[session.status], session.status !== 'abgeschlossen' ? `${p.done}/${p.total}` : null].filter(Boolean).join(' · '))),
        session.feeling ? h('span', { 'aria-label': 'Gefühl', class: 'entry__feeling' }, FEELING[session.feeling] || '') : null));
  });

  return h('div', { class: 'training-history' },
    backLink('#/', 'Trainingscoach'),
    h('h1', {}, 'Mein Verlauf'),
    h('div', { class: 'grid-2' },
      stat(s.total, 'Trainings abgeschlossen'),
      stat(s.minutes, 'Minuten insgesamt')),
    entries.length
      ? card({ title: 'Alle Trainings' }, h('ul', { class: 'list-plain' }, entries))
      : card({ title: 'Noch kein Training', text: 'Starte dein erstes Training – schon 5 Minuten zählen!' },
        h('a', { class: 'btn btn--block', href: '#/' }, 'Training auswählen')));
}
