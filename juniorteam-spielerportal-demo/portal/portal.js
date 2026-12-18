/**
 * Modul A – Spielerportal (Startseite), bewusst kurz: Begrüßung, „Jetzt
 * trainieren“ (oder laufendes Training), Saison-Stand, Spielerkarte,
 * Challenge der Woche und ggf. Hinweis zum Installieren. Zahlen stehen
 * im Training, Abzeichen und Mannschaft unter „Challenges“.
 */
import { startApp } from '../shared/js/app-shell.js';
import { h, ICONS } from '../shared/js/dom.js';
import { appUrl } from '../shared/js/paths.js';
import { loadContent } from '../shared/js/content.js';
import { card } from '../shared/components/card.js';
import { progressBar } from '../shared/components/progress.js';
import { avatarSymbol } from '../shared/js/profile/me-view.js';
import { loadPlayerState, chosenLook } from '../shared/js/progress/season-data.js';
import { playerCardMini } from '../shared/components/player-card.js';
import { trainingStats, sessionProgress } from '../shared/js/progress/training.js';
import { getMeta, setMeta } from '../shared/js/storage/repositories.js';
import { installMode, promptInstall, onInstallChange, INSTALL_TEXT } from '../shared/js/install.js';
import { on } from '../shared/js/events.js';
import { seasonRank } from '../shared/js/progress/season.js';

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
  if (!c) return null;
  return card({ title: 'Challenge der Woche', text: c.name, href: appUrl(`modules/challenges/#/challenge/${c.id}`), iconPaths: ICONS.trophy, className: 'current-challenge' });
}

function runningTrainingCard(sessions, plans) {
  const running = sessions.find((s) => s.status === 'laufend');
  if (!running) return null;
  const plan = plans.find((p) => p.id === running.planId);
  const p = sessionProgress(running);
  return card({ title: 'Weiter trainieren', href: appUrl(`modules/training/#/training/${running.id}`), iconPaths: ICONS.run, className: 'running-training' },
    h('p', { class: 'card__text' }, `${plan ? plan.name : 'Training'} · ${p.done} von ${p.total} Übungen erledigt`));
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
    h('p', { class: 'small muted' }, 'Die Anleitung findest du jederzeit beim Zahnrad ⚙️ oben rechts.'),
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
  const open = week ? week.tasks.filter((t) => !t.done).length : 0;
  return h('a', { class: 'card season-mini', href },
    h('div', { class: 'season-mini__head' },
      h('p', { class: 'card__title' }, `Saison · Stufe ${progress.level}`),
      h('span', { class: 'season-mini__rank' }, `Rang ${seasonRank(progress.level).name}`)),
    progress.level < progress.maxLevel ? progressBar({ value: progress.inLevel, max: progress.perLevel, label: `Noch ${progress.perLevel - progress.inLevel} Punkte bis Stufe ${progress.level + 1}`, valueText: `${progress.inLevel} / ${progress.perLevel}` }) : h('p', { class: 'card__text' }, 'Alle Stufen geschafft!'),
    week ? h('p', { class: 'season-mini__go' }, h('span', {}, open ? `${open} von 3 Missionen offen` : 'Alle Missionen geschafft ✓'), h('span', { 'aria-hidden': 'true' }, '›')) : null);
}

async function homeView() {
  const [player, plans] = await Promise.all([
    loadPlayerState(),
    loadContent('training-plans').then((c) => c.items).catch(() => []),
  ]);
  const { arena, profile } = player;
  const name = profile.nickname || 'Spieler';
  const s = trainingStats(arena.sessions);
  const root = h('div', { class: 'portal-home' });

  const install = await installCard(async () => root.replaceWith(await homeView()));

  root.append(...[
    h('section', { class: 'portal-hello' },
      h('span', { class: `portal-hello__avatar${player.photo ? ' has-photo' : ''}`, 'aria-hidden': 'true' }, player.photo ? h('img', { class: 'avatar-photo', src: player.photo, alt: '' }) : avatarSymbol(profile.avatar)),
      h('div', {},
        h('h1', { class: 'portal-hello__title' }, `Hallo ${name}!`),
        h('p', { class: 'muted portal-hello__text' }, s.thisWeek ? `Diese Woche schon ${s.thisWeek}× trainiert – stark!` : 'Bereit für dein Training?'))),
    runningTrainingCard(arena.sessions, plans)
      || h('a', { class: 'btn btn--block start-cta', href: appUrl('modules/training/'), 'data-action': 'start-training' }, '▶ Jetzt trainieren'),
    seasonMini(player.season),
    playerCardMini({ profile, card: player.card, look: chosenLook(profile, player), href: '#/ich', seasonLevel: player.season ? player.season.progress.level : 0, photo: player.photo }),
    currentChallengeCard(arena.challenges),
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
