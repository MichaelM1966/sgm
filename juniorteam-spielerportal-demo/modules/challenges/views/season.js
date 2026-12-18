/** Saison-Pass: Stufe, Wochenaufgaben, Belohnungen, Rückblick. */
import { h } from '../../../shared/js/dom.js';
import { card } from '../../../shared/components/card.js';
import { notice } from '../../../shared/components/notice.js';
import { progressBar } from '../../../shared/components/progress.js';
import { appUrl } from '../../../shared/js/paths.js';
import { loadPlayerState } from '../../../shared/js/progress/season-data.js';
import { backLink, formatDay } from './common.js';

const KIND = { rahmen: 'Kartenrahmen', hintergrund: 'Kartenhintergrund', titel: 'Titel', symbol: 'Profilsymbol' };

export function taskList(week) {
  return h('ul', { class: 'list-plain season-tasks' }, week.tasks.map((t) => h('li', { class: `entry${t.done ? ' entry--done-task' : ''}`, 'data-task': t.task.id },
    h('span', { class: `entry__check${t.done ? ' entry__check--ok' : ''}`, 'aria-hidden': 'true' }, t.done ? '✓' : ''),
    h('span', { class: 'entry__main' },
      h('span', { class: 'entry__title' }, t.task.text),
      h('span', { class: 'small muted entry__sub' }, t.done ? 'geschafft' : `${t.current} von ${t.target}`)),
    h('span', { class: 'chip' }, `${t.task.points} SP`))));
}

function rewardLabel(reward, state) {
  if (reward.startsWith('badge:')) return { name: 'Saison-Abzeichen', kind: 'Abzeichen' };
  const c = state.cosmeticsById.get(reward);
  return c ? { name: c.value ? `${c.value} ${c.name}` : c.name, kind: KIND[c.kind] || c.kind } : { name: reward, kind: '' };
}

export async function seasonView() {
  const state = await loadPlayerState();
  if (!state.season) {
    return h('div', {}, backLink('#/', 'Challenge-Arena'), h('h1', {}, 'Saison-Pass'), notice('Zurzeit ist keine Saison geplant.'));
  }
  const { season, state: when, progress } = state.season;
  const weekLabel = (key) => { const [y, m, d] = key.split('-').map(Number); const end = new Date(y, m - 1, d + 6); return `${formatDay(key)} – ${end.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}`; };

  const intro = when === 'kommt'
    ? notice(`Die ${season.name} startet am ${formatDay(season.from)}. Ab dann zählen deine Trainings, Ergebnisse und Team-Beiträge für den Pass.`, { type: 'info' })
    : when === 'vorbei' ? notice(`Die ${season.name} ist vorbei. Du hast Stufe ${progress.level} erreicht. Deine Belohnungen bleiben.`, { type: 'info' }) : null;

  const levelCard = h('section', { class: 'card season-level' },
    h('div', { class: 'season-level__value' }, h('span', {}, 'Stufe '), h('strong', {}, String(progress.level)), h('span', { class: 'muted' }, ` von ${progress.maxLevel}`)),
    progress.level < progress.maxLevel
      ? progressBar({ value: progress.inLevel, max: progress.perLevel, label: `Bis Stufe ${progress.level + 1}`, valueText: `${progress.inLevel} / ${progress.perLevel} SP` })
      : h('p', { class: 'card__text' }, 'Alle Stufen geschafft – Saisonheld!'),
    h('p', { class: 'small muted' }, `${progress.points.toLocaleString('de-DE')} Saisonpunkte (SP) insgesamt`));

  const firstWeek = progress.weeks[0];
  const weekCard = when === 'laeuft' && progress.currentWeek
    ? card({ title: `Wochenaufgaben (${weekLabel(progress.currentWeek.week)})`, className: 'season-week' },
      taskList(progress.currentWeek),
      h('p', { class: 'small muted' }, progress.currentWeek.allDone ? `Alle geschafft – Bonus +${progress.currentWeek.bonus} SP!` : 'Schaffst du alle 3, gibt es +50 SP Bonus. Neue Aufgaben jeden Montag.'))
    : when === 'kommt' && firstWeek
      ? card({ title: 'So sehen die Aufgaben der ersten Woche aus', className: 'season-week' }, taskList(firstWeek))
      : null;

  const rewards = card({ title: 'Belohnungen', className: 'season-rewards' },
    h('ol', { class: 'list-plain' }, season.rewards.map((r) => {
      const got = r.level <= progress.level;
      const label = rewardLabel(r.reward, state);
      return h('li', { class: `entry${got ? ' entry--unlocked' : ''}`, 'data-level': r.level },
        h('span', { class: `entry__check${got ? ' entry__check--ok' : ''}` }, got ? '✓' : String(r.level)),
        h('span', { class: 'entry__main' }, h('span', { class: 'entry__title' }, label.name), h('span', { class: 'small muted entry__sub' }, `Stufe ${r.level} · ${label.kind}`)));
    })),
    h('p', { class: 'small muted' }, 'Rahmen, Hintergründe und Titel wählst du unter ', h('a', { href: '#/ich' }, 'Ich → Meine Spielerkarte'), '.'));

  const past = progress.weeks.filter((w) => w.past);
  const history = when !== 'kommt' && past.length
    ? card({ title: 'Vergangene Wochen' }, h('ul', { class: 'list-plain' }, past.slice().reverse().map((w) => h('li', { class: 'entry' },
      h('span', { class: 'entry__main' }, weekLabel(w.week)),
      h('span', { class: 'small muted' }, `${w.tasks.filter((t) => t.done).length}/3 · ${w.points} SP`)))))
    : null;

  return h('div', { class: 'season-view' },
    backLink('#/', 'Challenge-Arena'),
    h('h1', {}, 'Saison-Pass'),
    h('p', { class: 'muted' }, `${season.name} · ${formatDay(season.from)} – ${formatDay(season.to)}`),
    intro, levelCard, weekCard, rewards, history,
    h('p', { class: 'small muted' }, 'Nur deine eigenen Punkte, kein Vergleich mit anderen. Pro Tag zählen höchstens 2 Trainings.'),
    h('a', { class: 'btn btn--secondary btn--block', href: appUrl('modules/training/') }, 'Zum Trainingscoach'));
}
