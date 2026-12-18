/** Saison-Pass: Stufe, Wochenaufgaben, Pfad mit Belohnungen je Stufe, Rückblick. */
import { h } from '../../../shared/js/dom.js';
import { card } from '../../../shared/components/card.js';
import { notice } from '../../../shared/components/notice.js';
import { progressBar } from '../../../shared/components/progress.js';
import { appUrl } from '../../../shared/js/paths.js';
import { loadPlayerState } from '../../../shared/js/progress/season-data.js';
import { backLink, formatDay } from './common.js';
import { firstVisitHint } from '../../../shared/js/intro.js';
import { DEFAULT_RULES } from '../../../shared/js/progress/season.js';

const KIND = { rahmen: 'Rahmen für deine Karte', hintergrund: 'Hintergrund für deine Karte', titel: 'Titel für deine Karte', symbol: 'Symbol für dein Profil' };

export function taskList(week) {
  return h('ul', { class: 'list-plain season-tasks' }, week.tasks.map((t) => h('li', { class: `entry${t.done ? ' entry--done-task' : ''}`, 'data-task': t.task.id, 'data-done': String(t.done) },
    h('span', { class: `entry__check${t.done ? ' entry__check--ok' : ''}`, 'aria-hidden': 'true' }, t.done ? '✓' : ''),
    h('span', { class: 'entry__main' },
      h('span', { class: 'entry__title' }, t.task.text),
      h('span', { class: 'small muted entry__sub' }, t.done ? 'geschafft ✓' : `${t.current} von ${t.target} erledigt`)),
    h('span', { class: `chip${t.done ? ' chip--done' : ''}` }, `+${t.task.points} Punkte`))));
}

function rewardLabel(reward, state) {
  if (reward.startsWith('badge:')) return { name: 'Saison-Abzeichen', kind: 'Abzeichen für deine Erfolge', preview: h('span', { class: 'reward-preview reward-preview--emoji' }, '🏅') };
  const c = state.cosmeticsById.get(reward);
  if (!c) return { name: reward, kind: '', preview: h('span', { class: 'reward-preview reward-preview--emoji' }, '🎁') };
  const preview = c.kind === 'rahmen' ? h('span', { class: `reward-preview reward-preview--frame pc-${c.id}` })
    : c.kind === 'hintergrund' ? h('span', { class: `reward-preview reward-preview--bg pc-${c.id}` })
      : c.kind === 'symbol' ? h('span', { class: 'reward-preview reward-preview--emoji' }, c.value || '⭐')
        : h('span', { class: 'reward-preview reward-preview--emoji' }, '🏷️');
  return { name: c.kind === 'titel' ? `„${c.name}“` : c.name, kind: KIND[c.kind] || c.kind, preview };
}

/** Pfad durch die Saison: jede Stufe mit Punkten, Belohnung und Stand. */
function seasonPath(season, progress, state, when) {
  const byLevel = new Map(season.rewards.map((r) => [r.level, r]));
  const steps = [];
  for (let level = 1; level <= progress.maxLevel; level += 1) {
    const got = level <= progress.level;
    const current = !got && level === progress.level + 1;
    const r = byLevel.get(level);
    const label = r ? rewardLabel(r.reward, state) : null;
    const need = level * progress.perLevel - progress.points;
    steps.push(h('li', { class: `path-step entry${got ? ' path-step--done entry--unlocked' : current ? ' path-step--current' : ' path-step--locked'}`, 'data-level': level },
      h('span', { class: 'path-step__node', 'aria-hidden': 'true' }, got ? '✓' : String(level)),
      h('div', { class: 'path-step__body' },
        h('p', { class: 'path-step__head' },
          h('strong', {}, `Stufe ${level}`),
          h('span', { class: 'small muted' }, ` · ab ${(level * progress.perLevel).toLocaleString('de-DE')} Punkten`)),
        label ? h('div', { class: 'path-step__reward' }, label.preview,
          h('span', {}, h('span', { class: 'path-step__name' }, label.name), h('span', { class: 'small muted path-step__kind' }, label.kind))) : null,
        got ? h('p', { class: 'small path-step__state path-step__state--ok' }, 'Geschafft – freigeschaltet!')
          : current && when !== 'vorbei' ? h('div', { class: 'path-step__state' },
            h('p', { class: 'small path-step__here' }, when === 'kommt' ? 'Hier startest du.' : `📍 Du bist hier – noch ${need} Punkte`),
            progressBar({ value: progress.inLevel, max: progress.perLevel, label: 'Punkte', valueText: `${progress.inLevel} / ${progress.perLevel}` }))
            : h('p', { class: 'small muted path-step__state' }, `🔒 noch ${need.toLocaleString('de-DE')} Punkte`))));
  }
  return h('section', { class: 'card season-rewards season-path', 'aria-label': 'Dein Weg durch die Saison' },
    h('h2', { class: 'card__title' }, 'Dein Weg durch die Saison'),
    h('p', { class: 'small muted' }, 'Jede Stufe bringt eine Belohnung. Freigeschaltetes wählst du unter ', h('a', { href: '#/ich' }, 'Ich → Karte gestalten'), '.'),
    h('ol', { class: 'list-plain path' }, steps));
}

export async function seasonView() {
  const state = await loadPlayerState();
  if (!state.season) {
    return h('div', {}, backLink('#/', 'Challenge-Arena'), h('h1', {}, 'Saison-Pass'), notice('Zurzeit ist keine Saison geplant.'));
  }
  const { season, state: when, progress } = state.season;
  const rules = { ...DEFAULT_RULES, ...((state.arena.seasonContent || {}).rules || {}) };
  const hint = await firstVisitHint('saison', 'So funktioniert der Saison-Pass', [
    'Jeden Montag gibt es 3 neue Wochenaufgaben, z. B. „Schaffe 2 Trainings“.',
    `Für jede geschaffte Aufgabe bekommst du Punkte. Schaffst du alle 3, gibt es ${rules.weekBonus} Bonuspunkte.`,
    `Alle ${rules.pointsPerLevel} Punkte steigst du eine Stufe auf – bis Stufe ${progress.maxLevel}.`,
    'Mit jeder Stufe schaltest du eine Belohnung frei: Rahmen, Hintergründe, Titel oder Symbole für deine Spielerkarte.',
    `Pro Tag zählen höchstens ${rules.maxTrainingsPerDay} Trainings. Deine Punkte sieht nur du.`,
  ]);
  const weekLabel = (key) => { const [y, m, d] = key.split('-').map(Number); const end = new Date(y, m - 1, d + 6); return `${formatDay(key)} – ${end.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}`; };

  const intro = when === 'kommt'
    ? notice(`Die ${season.name} startet am ${formatDay(season.from)}. Ab dann gibt es jede Woche Aufgaben, für die du Punkte bekommst.`, { type: 'info' })
    : when === 'vorbei' ? notice(`Die ${season.name} ist vorbei. Du hast Stufe ${progress.level} erreicht. Deine Belohnungen bleiben.`, { type: 'info' }) : null;

  const howTo = h('ol', { class: 'season-how', 'aria-label': 'So kommst du weiter' },
    h('li', {}, h('span', { 'aria-hidden': 'true' }, '✅'), 'Aufgaben erledigen'),
    h('li', {}, h('span', { 'aria-hidden': 'true' }, '⭐'), 'Punkte sammeln'),
    h('li', {}, h('span', { 'aria-hidden': 'true' }, '🎁'), 'Belohnung freischalten'));

  const nextReward = season.rewards.find((r) => r.level === progress.level + 1);
  const levelCard = h('section', { class: 'card season-level' },
    h('div', { class: 'season-level__value' }, h('span', {}, 'Stufe '), h('strong', {}, String(progress.level)), h('span', { class: 'muted' }, ` von ${progress.maxLevel}`)),
    progress.level < progress.maxLevel
      ? [progressBar({ value: progress.inLevel, max: progress.perLevel, label: `Bis Stufe ${progress.level + 1}`, valueText: `${progress.inLevel} / ${progress.perLevel} Punkte` }),
        nextReward ? h('p', { class: 'card__text' }, `Nächste Belohnung: ${rewardLabel(nextReward.reward, state).name}`) : null]
      : h('p', { class: 'card__text' }, 'Alle Stufen geschafft – Saisonheld!'),
    h('p', { class: 'small muted' }, `${progress.points.toLocaleString('de-DE')} Punkte insgesamt`));

  const firstWeek = progress.weeks[0];
  const weekCard = when === 'laeuft' && progress.currentWeek
    ? card({ title: `Deine Aufgaben diese Woche (${weekLabel(progress.currentWeek.week)})`, className: 'season-week' },
      taskList(progress.currentWeek),
      h('p', { class: 'small muted' }, progress.currentWeek.allDone ? `Alle geschafft – Bonus +${progress.currentWeek.bonus} Punkte!` : `Schaffst du alle 3, gibt es +${rules.weekBonus} Bonuspunkte. Neue Aufgaben jeden Montag.`))
    : when === 'kommt' && firstWeek
      ? card({ title: 'So sehen die Aufgaben der ersten Woche aus', className: 'season-week' }, taskList(firstWeek))
      : null;

  const rewards = seasonPath(season, progress, state, when);

  const past = progress.weeks.filter((w) => w.past);
  const history = when !== 'kommt' && past.length
    ? card({ title: 'Vergangene Wochen' }, h('ul', { class: 'list-plain' }, past.slice().reverse().map((w) => h('li', { class: 'entry' },
      h('span', { class: 'entry__main' }, weekLabel(w.week)),
      h('span', { class: 'small muted' }, `${w.tasks.filter((t) => t.done).length}/3 Aufgaben · ${w.points} Punkte`)))))
    : null;

  return h('div', { class: 'season-view' },
    backLink('#/', 'Challenge-Arena'),
    h('h1', {}, 'Saison-Pass'),
    h('p', { class: 'muted' }, `${season.name} · ${formatDay(season.from)} – ${formatDay(season.to)}`),
    hint, howTo, intro, levelCard, weekCard, rewards, history,
    h('a', { class: 'btn btn--secondary btn--block', href: appUrl('modules/training/') }, 'Zum Trainingscoach'));
}
