/** Startseite des Trainingscoachs: Bereich wählen, laufendes Training, Zahlen. */
import { h, ICONS } from '../../../shared/js/dom.js';
import { card, stat } from '../../../shared/components/card.js';
import { notice } from '../../../shared/components/notice.js';
import { progressBar } from '../../../shared/components/progress.js';
import { loadTrainingContent, loadSessions } from '../../../shared/js/progress/training-data.js';
import { trainingStats, sessionProgress } from '../../../shared/js/progress/training.js';
import { AREA, SAFETY_TEXT } from './common.js';

export function runningCard(running, plansById) {
  if (!running) return null;
  const plan = plansById.get(running.planId);
  const p = sessionProgress(running);
  return card({ title: `Training läuft: ${plan ? plan.name : 'Einheit'}`, href: `#/training/${running.id}`, className: 'running-card' },
    progressBar({ value: p.done, max: p.total, label: 'Übungen erledigt', valueText: `${p.done} von ${p.total}` }),
    h('span', { class: 'btn btn--block', 'data-action': 'resume' }, 'Weitermachen'));
}

export async function homeView() {
  const [content, data] = await Promise.all([loadTrainingContent(), loadSessions()]);
  const s = trainingStats(data.sessions);
  return h('div', { class: 'training-home' },
    h('h1', {}, 'Trainingscoach'),
    h('p', { class: 'muted' }, 'Wähle einen Bereich und eine Einheit mit 5, 10 oder 20 Minuten.'),
    runningCard(data.running, content.plansById),
    h('h2', { class: 'section-title' }, 'Was möchtest du trainieren?'),
    Object.entries(AREA).map(([key, a]) => card({ title: a.name, text: a.text, href: `#/bereich/${key}`, iconPaths: key === 'technik' ? ICONS.ball : ICONS.run, className: `area-card area-card--${key}` })),
    h('h2', { class: 'section-title' }, 'Dein Training'),
    h('div', { class: 'grid-2' },
      stat(s.thisWeek, 'Trainings diese Woche'),
      stat(s.total, 'Trainings insgesamt'),
      stat(s.minutes, 'Minuten insgesamt'),
      stat(s.streak, s.streak === 1 ? 'Woche in Folge' : 'Wochen in Folge')),
    card({ title: 'Mein Verlauf', text: 'Alle deine Trainings', href: '#/verlauf', iconPaths: ICONS.check }),
    card({ title: 'Übungsbibliothek', text: `${content.exercises.length} Übungen zum Nachlesen`, href: '#/bibliothek', iconPaths: ICONS.ball }),
    notice(SAFETY_TEXT, { type: 'warning', role: 'note' }));
}
