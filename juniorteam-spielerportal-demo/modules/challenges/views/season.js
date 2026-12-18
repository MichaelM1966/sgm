/** Saison-Pass: Stufe, Wochenaufgaben, Pfad mit Belohnungen je Stufe, Rückblick. */
import { h } from '../../../shared/js/dom.js';
import { card } from '../../../shared/components/card.js';
import { notice } from '../../../shared/components/notice.js';
import { progressBar } from '../../../shared/components/progress.js';
import { loadPlayerState } from '../../../shared/js/progress/season-data.js';
import { formatDay } from './common.js';
import { firstVisitHint } from '../../../shared/js/intro.js';
import { DEFAULT_RULES, seasonRank, perfectStreak } from '../../../shared/js/progress/season.js';
import { getMeta, setMeta } from '../../../shared/js/storage/repositories.js';

const KIND = { effekt: 'Effekt für deine Karte', rahmen: 'Rahmen für deine Karte', hintergrund: 'Hintergrund für deine Karte', titel: 'Titel für deine Karte', symbol: 'Symbol für dein Profil' };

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
      : c.kind === 'symbol' || c.kind === 'effekt' ? h('span', { class: `reward-preview reward-preview--emoji${c.kind === 'effekt' ? ' reward-preview--effekt' : ''}` }, c.value || '⭐')
        : h('span', { class: 'reward-preview reward-preview--emoji' }, '🏷️');
  return { name: c.kind === 'titel' ? `„${c.name}“` : c.name, kind: KIND[c.kind] || c.kind, preview };
}

/** Pfad durch die Saison: jede Stufe mit Punkten, Belohnung und Stand. */
function seasonPath(season, progress, state, when) {
  const byLevel = new Map();
  for (const r of season.rewards) byLevel.set(r.level, [...(byLevel.get(r.level) || []), r]);
  const steps = [];
  for (let level = 1; level <= progress.maxLevel; level += 1) {
    const got = level <= progress.level;
    const current = !got && level === progress.level + 1;
    const labels = (byLevel.get(level) || []).map((r) => rewardLabel(r.reward, state));
    const need = level * progress.perLevel - progress.points;
    const rank = seasonRank(level);
    const milestone = rank.from === level;
    steps.push(h('li', { class: `path-step entry${got ? ' path-step--done entry--unlocked' : current ? ' path-step--current' : ' path-step--locked'}${milestone ? ` path-step--milestone rank-${rank.id}` : ''}`, 'data-level': level },
      h('span', { class: 'path-step__node', 'aria-hidden': 'true' }, got ? '✓' : milestone ? '★' : String(level)),
      h('div', { class: 'path-step__body' },
        milestone ? h('p', { class: 'path-step__rank' }, `Rang-Aufstieg: ${rank.name}`) : null,
        h('p', { class: 'path-step__head' },
          h('strong', {}, `Stufe ${level}`),
          h('span', { class: 'small muted' }, ` · ab ${(level * progress.perLevel).toLocaleString('de-DE')} Punkten`)),
        labels.map((label) => h('div', { class: 'path-step__reward' }, label.preview,
          h('span', {}, h('span', { class: 'path-step__name' }, label.name), h('span', { class: 'small muted path-step__kind' }, label.kind)))),
        got ? h('p', { class: 'small path-step__state path-step__state--ok' }, 'Geschafft – freigeschaltet! ✓')
          : current && when !== 'vorbei' ? h('div', { class: 'path-step__state' },
            h('p', { class: 'small path-step__here' }, when === 'kommt' ? 'Hier startest du.' : `📍 Du bist hier – noch ${need} Punkte`),
            progressBar({ value: progress.inLevel, max: progress.perLevel, label: 'Punkte', valueText: `${progress.inLevel} / ${progress.perLevel}` }))
            : h('p', { class: 'small muted path-step__state' }, `🔒 noch ${need.toLocaleString('de-DE')} Punkte`))));
  }
  return h('section', { class: 'card season-rewards season-path', 'aria-label': 'Dein Weg durch die Saison' },
    h('h2', { class: 'card__title' }, 'Dein Weg durch die Saison'),
    h('p', { class: 'small muted' }, 'Jede Stufe bringt eine Belohnung, viele sogar mehrere. Freigeschaltetes wählst du im Reiter „Karte“ bei „Karte gestalten“.'),
    h('ol', { class: 'list-plain path' }, steps));
}

function countdown(now = new Date()) {
  const day = (now.getDay() + 6) % 7; // 0 = Montag
  const left = 7 - day;
  return left === 1 ? 'Neue Missionen morgen' : `Noch ${left} Tage für diese Missionen`;
}

/** Ansporn-Zeile: was als Nächstes am meisten bringt. */
function pushLine({ week, need, level, maxLevel, when }) {
  let text;
  if (when === 'kommt') text = '🚀 Bald geht’s los – mach dich schon warm!';
  else if (when === 'vorbei') text = '🏁 Saison vorbei – stark gespielt!';
  else if (level >= maxLevel) text = '👑 Du hast alles geholt. Legende!';
  else if (week) {
    const open = week.tasks.filter((t) => !t.done);
    const levelTask = open.find((t) => t.task.points >= need);
    if (!open.length) text = '🔥 Woche komplett! Am Montag warten neue Missionen.';
    else if (levelTask) text = `🎯 Schaff „${levelTask.task.text}“ – dann steigst du auf!`;
    else text = `💪 Noch ${open.length} ${open.length === 1 ? 'Mission' : 'Missionen'} offen – hol dir +${open.reduce((sum, t) => sum + t.task.points, 0)} Punkte!`;
  } else text = '💪 Weiter so!';
  return h('p', { class: 'sp-push' }, text);
}

/** Zeigt „Stufe erreicht!“, wenn die Stufe seit dem letzten Besuch gestiegen ist. */
async function levelUpCheck(season, progress, state) {
  const seen = (await getMeta('seasonSeen').catch(() => null)) || {};
  const before = seen.seasonId === season.id ? seen.level : 0;
  if (progress.level !== before) await setMeta('seasonSeen', { seasonId: season.id, level: progress.level });
  if (progress.level <= before || typeof HTMLDialogElement === 'undefined') return null;
  const rewards = season.rewards.filter((r) => r.level > before && r.level <= progress.level).map((r) => rewardLabel(r.reward, state));
  const rankUp = seasonRank(progress.level).id !== seasonRank(before).id ? seasonRank(progress.level) : null;
  const dialog = h('dialog', { class: 'dialog levelup', 'aria-labelledby': 'levelup-title' },
    h('div', { class: 'levelup__burst', 'aria-hidden': 'true' }),
    h('p', { class: 'levelup__kicker' }, 'Level up!'),
    h('h2', { class: 'levelup__title', id: 'levelup-title' }, `Stufe ${progress.level}`),
    rankUp ? h('p', { class: `levelup__rank rank-${rankUp.id}` }, `Neuer Rang: ${rankUp.name}`) : null,
    rewards.length ? h('ul', { class: 'levelup__rewards' }, rewards.map((r) => h('li', {}, r.preview, h('span', {}, h('strong', {}, r.name), h('span', { class: 'small' }, r.kind))))) : null,
    h('button', { type: 'button', class: 'btn btn--block levelup__ok', 'data-action': 'levelup-ok', onclick: () => { dialog.close(); dialog.remove(); } }, 'Weiter geht’s! 🔥'));
  dialog.addEventListener('cancel', () => dialog.remove());
  // Öffnen, sobald die Ansicht eingehängt ist
  let tries = 0;
  const open = () => { if (dialog.isConnected) dialog.showModal(); else if (tries++ < 50) requestAnimationFrame(open); };
  requestAnimationFrame(open);
  return dialog;
}

export async function seasonView() {
  const state = await loadPlayerState();
  if (!state.season) {
    return h('div', {}, h('h1', {}, 'Saison-Pass'), notice('Zurzeit ist keine Saison geplant.'));
  }
  const { season, state: when, progress } = state.season;
  const rules = { ...DEFAULT_RULES, ...((state.arena.seasonContent || {}).rules || {}) };
  const hint = await firstVisitHint('saison', 'So funktioniert der Saison-Pass', [
    'Jeden Montag gibt es 3 neue Missionen, z. B. „Schaffe 2 Trainings“.',
    `Für jede geschaffte Mission bekommst du Punkte. Schaffst du alle 3, gibt es ${rules.weekBonus} Bonuspunkte.`,
    `Alle ${rules.pointsPerLevel} Punkte steigst du eine Stufe auf – bis Stufe ${progress.maxLevel}. Alle 5 Stufen gibt es einen neuen Rang: Bronze, Silber, Gold, Elite, Legende.`,
    'Mit jeder Stufe schaltest du eine Belohnung frei: Rahmen, Hintergründe, Titel oder Symbole für deine Spielerkarte.',
    `Pro Tag zählen höchstens ${rules.maxTrainingsPerDay} Trainings. Deine Punkte sieht nur du.`,
  ]);
  const weekLabel = (key) => { const [y, m, d] = key.split('-').map(Number); const end = new Date(y, m - 1, d + 6); return `${formatDay(key)} – ${end.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}`; };

  const intro = when === 'kommt'
    ? notice(`Die ${season.name} startet am ${formatDay(season.from)}. Ab dann gibt es jede Woche Aufgaben, für die du Punkte bekommst.`, { type: 'info' })
    : when === 'vorbei' ? notice(`Die ${season.name} ist vorbei. Du hast Stufe ${progress.level} erreicht. Deine Belohnungen bleiben.`, { type: 'info' }) : null;

  const howTo = h('ol', { class: 'season-how', 'aria-label': 'So kommst du weiter' },
    h('li', {}, h('span', { 'aria-hidden': 'true' }, '🎯'), 'Missionen erledigen'),
    h('li', {}, h('span', { 'aria-hidden': 'true' }, '⚡'), 'Punkte sammeln'),
    h('li', {}, h('span', { 'aria-hidden': 'true' }, '🎁'), 'Belohnung holen'));

  const rank = seasonRank(progress.level);
  const nextRank = [5, 10, 15, 20].map(seasonRank).find((r) => r.from > progress.level);
  const nextRewards = season.rewards.filter((r) => r.level === progress.level + 1);
  const need = progress.perLevel - progress.inLevel;
  const week = when === 'laeuft' ? progress.currentWeek : null;
  const streak = when === 'kommt' ? 0 : perfectStreak(progress.weeks);
  const levelCard = h('section', { class: `card season-level sp-hero rank-${rank.id}` },
    h('div', { class: 'sp-hero__top' },
      h('div', { class: 'sp-emblem', 'aria-hidden': 'true' }, h('span', { class: 'sp-emblem__level' }, String(progress.level))),
      h('div', { class: 'sp-hero__text' },
        h('p', { class: 'sp-hero__rank' }, `Rang ${rank.name}`),
        h('div', { class: 'season-level__value' }, h('span', {}, 'Stufe '), h('strong', {}, String(progress.level)), h('span', { class: 'muted' }, ` von ${progress.maxLevel}`)),
        nextRank ? h('p', { class: 'small sp-hero__next-rank' }, `${nextRank.name} ab Stufe ${nextRank.from}`) : null)),
    progress.level < progress.maxLevel
      ? [progressBar({ value: progress.inLevel, max: progress.perLevel, label: `Bis Stufe ${progress.level + 1}`, valueText: `${progress.inLevel} / ${progress.perLevel} Punkte` }),
        nextRewards.length ? h('p', { class: 'card__text sp-hero__reward' }, `🎁 Nächste ${nextRewards.length > 1 ? 'Belohnungen' : 'Belohnung'}: ${nextRewards.map((r) => rewardLabel(r.reward, state).name).join(', ')}`) : null]
      : h('p', { class: 'card__text' }, '🏆 Alle Stufen geschafft – Saison-Legende!'),
    h('div', { class: 'sp-stats' },
      h('span', { class: 'sp-stat' }, h('strong', {}, progress.points.toLocaleString('de-DE')), ' Punkte'),
      h('span', { class: 'sp-stat' }, h('strong', {}, `🔥 ${streak}`), streak === 1 ? ' perfekte Woche' : ' perfekte Wochen in Folge')),
    pushLine({ week, need, level: progress.level, maxLevel: progress.maxLevel, when }));

  const firstWeek = progress.weeks[0];
  const weekCard = when === 'laeuft' && progress.currentWeek
    ? card({ title: `Deine Missionen diese Woche (${weekLabel(progress.currentWeek.week)})`, className: 'season-week' },
      h('p', { class: 'sp-countdown' }, `⏱ ${countdown()}`),
      taskList(progress.currentWeek),
      h('p', { class: 'small muted' }, progress.currentWeek.allDone ? `Alle geschafft – Bonus +${progress.currentWeek.bonus} Punkte!` : `Schaffst du alle 3, gibt es +${rules.weekBonus} Bonuspunkte. Neue Aufgaben jeden Montag.`))
    : when === 'kommt' && firstWeek
      ? card({ title: 'So sehen die Missionen der ersten Woche aus', className: 'season-week' }, taskList(firstWeek))
      : null;

  const rewards = seasonPath(season, progress, state, when);

  const past = progress.weeks.filter((w) => w.past);
  const history = when !== 'kommt' && past.length
    ? h('details', { class: 'hint-details season-history' }, h('summary', {}, `📅 Vergangene Wochen (${past.length})`), h('ul', { class: 'list-plain' }, past.slice().reverse().map((w) => h('li', { class: 'entry' },
      h('span', { class: 'entry__main' }, weekLabel(w.week)),
      h('span', { class: 'small muted' }, `${w.tasks.filter((t) => t.done).length}/3 Aufgaben · ${w.points} Punkte`)))))
    : null;

  const levelUp = await levelUpCheck(season, progress, state);
  return h('div', { class: 'season-view sp-theme' },
    levelUp,
    h('h1', {}, 'Saison-Pass'),
    h('p', { class: 'muted' }, `${season.name} · ${formatDay(season.from)} – ${formatDay(season.to)}`),
    howTo, intro, levelCard, weekCard, rewards, history, hint);
}
