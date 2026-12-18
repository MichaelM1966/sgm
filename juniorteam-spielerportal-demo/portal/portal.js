/**
 * Modul A – Spielerportal (Startseite): Begrüßung, laufendes Training,
 * Module, Challenge der Woche, eigene Zahlen, neue Abzeichen,
 * Mannschafts-Fortschritt und Hinweis zum Installieren.
 */
import { startApp } from '../shared/js/app-shell.js';
import { h, ICONS } from '../shared/js/dom.js';
import { appUrl } from '../shared/js/paths.js';
import { activeItems, loadContent } from '../shared/js/content.js';
import { card, stat } from '../shared/components/card.js';
import { notice } from '../shared/components/notice.js';
import { progressBar } from '../shared/components/progress.js';
import { avatarSymbol } from '../shared/js/profile/me-view.js';
import { loadPlayerState, chosenLook } from '../shared/js/progress/season-data.js';
import { playerCardMini } from '../shared/components/player-card.js';
import { trainingStats, sessionProgress } from '../shared/js/progress/training.js';
import { getMeta, setMeta } from '../shared/js/storage/repositories.js';
import { installMode, promptInstall, onInstallChange, INSTALL_TEXT } from '../shared/js/install.js';
import { on } from '../shared/js/events.js';
import { seasonRank } from '../shared/js/progress/season.js';

const MODULE_ICONS = { trophy: ICONS.trophy, run: ICONS.run, ball: ICONS.ball };

/**
 * Aktuelle Challenge: eine im Inhalt hervorgehobene (featuredFrom/To),
 * sonst wöchentlich wechselnd.
 */
export function pickCurrentChallenge(challenges, now = new Date()) {
  if (!challenges.length) return null;
  const today = now.toISOString().slice(0, 10);
  const featured = challenges.find((c) => c.featuredFrom && c.featuredTo && c.featuredFrom <= today && today <= c.featuredTo);
  if (featured) return featured;
  const week = Math.floor(now.getTime() / (7 * 24 * 60 * 60 * 1000));
  return challenges[week % challenges.length];
}

function currentChallengeCard(challenges) {
  const c = pickCurrentChallenge(challenges);
  if (!c) return card({ title: 'Aktuelle Challenge', text: 'Die Challenges konnten nicht geladen werden.' });
  return card({ title: `Challenge der Woche: ${c.name}`, text: c.shortText, href: appUrl(`modules/challenges/#/challenge/${c.id}`), iconPaths: ICONS.trophy, className: 'current-challenge' });
}

function runningTrainingCard(sessions, plans) {
  const running = sessions.find((s) => s.status === 'laufend');
  if (!running) return null;
  const plan = plans.find((p) => p.id === running.planId);
  const p = sessionProgress(running);
  return card({ title: 'Weiter trainieren', href: appUrl(`modules/training/#/training/${running.id}`), iconPaths: ICONS.run, className: 'running-training' },
    h('p', { class: 'card__text' }, `${plan ? plan.name : 'Training'} · ${p.done} von ${p.total} Übungen erledigt`));
}

function recentBadges(arena) {
  if (!arena.earned.length) return null;
  const byId = new Map(arena.badges.map((b) => [b.id, b]));
  const latest = [...arena.earned].sort((a, b) => b.earnedAt.localeCompare(a.earnedAt)).slice(0, 3)
    .map((e) => byId.get(e.badgeId)).filter(Boolean);
  if (!latest.length) return null;
  return card({ title: 'Neueste Abzeichen', href: appUrl('modules/challenges/#/erfolge'), className: 'recent-badges' },
    h('div', { class: 'chip-row' }, latest.map((b) => h('span', { class: 'chip chip--done' }, `${b.symbol || '🏅'} ${b.name}`))));
}

function teamCard(arena) {
  if (!arena.teamChallenges.length) return null;
  return card({ title: 'Mit der Mannschaft', href: appUrl('modules/challenges/'), className: 'team-mini' },
    arena.teamChallenges.map((tc) => {
      const total = arena.team[tc.id].total;
      return progressBar({ value: Math.min(total, tc.goal), max: tc.goal, label: tc.name, valueText: `${total.toLocaleString('de-DE')} / ${tc.goal.toLocaleString('de-DE')}` });
    }));
}

async function installCard(rerender) {
  const mode = installMode();
  const meta = await getMeta('installHint');
  if (mode === 'installiert' || (meta && meta.dismissed)) return null;
  const hide = h('button', {
    type: 'button', class: 'btn btn--link', 'data-action': 'install-dismiss',
    onclick: async () => { await setMeta('installHint', { dismissed: true, at: new Date().toISOString() }); rerender(); },
  }, 'Ausblenden');
  const action = mode === 'knopf'
    ? h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'install', onclick: async () => { await promptInstall(); rerender(); } }, 'App installieren')
    : null;
  return card({ title: 'Als App auf den Startbildschirm', className: 'install-hint' },
    h('p', { class: 'card__text' }, INSTALL_TEXT[mode]),
    action,
    h('p', { class: 'small muted' }, 'Die Anleitung findest du jederzeit unter „Ich“.'),
    hide);
}

function seasonMini(season) {
  if (!season) return null;
  const { season: s, state, progress } = season;
  const href = appUrl('modules/challenges/#/saison');
  if (state === 'kommt') {
    const [y, m, d] = s.from.split('-').map(Number);
    return card({ title: 'Saison-Pass', text: `Die ${s.name} startet am ${new Date(y, m - 1, d).toLocaleDateString('de-DE')}. Schau dir schon die Belohnungen an!`, href, iconPaths: ICONS.star, className: 'season-mini' });
  }
  const week = state === 'laeuft' ? progress.currentWeek : null;
  return card({ title: `Saison-Pass · Stufe ${progress.level}`, href, iconPaths: ICONS.star, className: 'season-mini' },
    h('p', { class: 'season-mini__rank' }, `Rang ${seasonRank(progress.level).name}`),
    progress.level < progress.maxLevel ? progressBar({ value: progress.inLevel, max: progress.perLevel, label: `Noch ${progress.perLevel - progress.inLevel} Punkte bis Stufe ${progress.level + 1}`, valueText: `${progress.inLevel} / ${progress.perLevel}` }) : h('p', { class: 'card__text' }, 'Alle Stufen geschafft!'),
    week ? h('p', { class: 'small muted' }, 'Deine Missionen diese Woche:') : null,
    week ? h('ul', { class: 'list-plain season-mini__tasks' }, week.tasks.map((t) => h('li', { class: 'small' }, `${t.done ? '✓' : '○'} ${t.task.text}`))) : null);
}

async function homeView() {
  const [player, modules, plans] = await Promise.all([
    loadPlayerState(),
    activeItems('modules').catch(() => null),
    loadContent('training-plans').then((c) => c.items).catch(() => []),
  ]);
  const { arena, profile } = player;
  const name = profile.nickname || 'Spieler';
  const s = trainingStats(arena.sessions);
  const root = h('div', { class: 'portal-home' });

  const tiles = modules
    ? modules
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((m) => card({ title: m.name, text: m.description, href: appUrl(m.path), iconPaths: MODULE_ICONS[m.icon] || ICONS.ball }))
    : [notice('Die Module konnten nicht geladen werden.', { type: 'error' })];

  const install = await installCard(async () => root.replaceWith(await homeView()));

  root.append(...[
    h('section', { class: 'portal-hello' },
      h('span', { class: `portal-hello__avatar${player.photo ? ' has-photo' : ''}`, 'aria-hidden': 'true' }, player.photo ? h('img', { class: 'avatar-photo', src: player.photo, alt: '' }) : avatarSymbol(profile.avatar)),
      h('div', {},
        h('h1', { class: 'portal-hello__title' }, `Hallo ${name}!`),
        h('p', { class: 'muted portal-hello__text' }, s.thisWeek ? `Diese Woche schon ${s.thisWeek}× trainiert – stark!` : 'Bereit für dein Training?'))),
    runningTrainingCard(arena.sessions, plans)
      || h('a', { class: 'btn btn--block start-cta', href: appUrl('modules/training/'), 'data-action': 'start-training' }, '▶ Jetzt trainieren'),
    playerCardMini({ profile, card: player.card, look: chosenLook(profile, player), href: '#/ich', seasonLevel: player.season ? player.season.progress.level : 0, photo: player.photo }),
    seasonMini(player.season),
    ...tiles,
    currentChallengeCard(arena.challenges),
    h('h2', { class: 'section-title' }, 'Dein Fortschritt'),
    h('div', { class: 'grid-2 portal-stats' },
      stat(s.thisWeek, 'Trainings diese Woche'),
      stat(s.minutes, 'Trainingsminuten'),
      stat(`${arena.earned.length}/${arena.badges.length}`, 'Abzeichen'),
      stat(s.streak, s.streak === 1 ? 'Woche in Folge' : 'Wochen in Folge')),
    recentBadges(arena),
    teamCard(arena),
    install,
  ].filter(Boolean));
  return root;
}

const app = await startApp({
  moduleId: 'portal',
  title: 'Mein Fußball',
  routes: [{ path: '/', view: homeView }],
});

// Startseite aktualisieren, wenn in einem anderen Fenster Daten geändert wurden
// oder der Installationsdialog verfügbar wird
const refresh = () => {
  const current = app && app.router.current();
  if (current && current.path === '/') app.router.render();
};
on('data-changed', refresh);
onInstallChange(refresh);
