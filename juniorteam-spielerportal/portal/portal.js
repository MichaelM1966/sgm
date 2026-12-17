/**
 * Modul A – Spielerportal (Startseite).
 * Phase 1: Grundgerüst mit Modulkacheln aus der Modul-Registry und
 * Platzhaltern für Challenge, Fortschritt und Erfolge (Inhalte ab Phase 2–4).
 */
import { startApp } from '../shared/js/app-shell.js';
import { h, ICONS } from '../shared/js/dom.js';
import { appUrl } from '../shared/js/paths.js';
import { activeItems } from '../shared/js/content.js';
import { card, stat } from '../shared/components/card.js';
import { notice } from '../shared/components/notice.js';
import { getActiveProfile, countOwnRecords } from '../shared/js/storage/repositories.js';
import { avatarSymbol } from '../shared/js/profile/me-view.js';
import { on } from '../shared/js/events.js';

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

async function homeView() {
  const [profile, modules, counts, challenges] = await Promise.all([
    getActiveProfile(),
    activeItems('modules').catch(() => null),
    countOwnRecords(),
    activeItems('challenges').catch(() => []),
  ]);
  const name = profile.nickname || 'Spieler';

  const tiles = modules
    ? modules
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((m) => card({ title: m.name, text: m.description, href: appUrl(m.path), iconPaths: MODULE_ICONS[m.icon] || ICONS.ball }))
    : [notice('Die Module konnten nicht geladen werden.', { type: 'error' })];

  return h('div', { class: 'portal-home' },
    h('section', { class: 'portal-hello' },
      h('span', { class: 'portal-hello__avatar', 'aria-hidden': 'true' }, avatarSymbol(profile.avatar)),
      h('div', {},
        h('h1', { class: 'portal-hello__title' }, `Hallo ${name}!`),
        h('p', { class: 'muted portal-hello__text' }, 'Bereit für dein Training?'))),
    tiles,
    currentChallengeCard(challenges),
    h('div', { class: 'grid-2' },
      stat(counts.trainingSessions, 'Trainings'),
      stat(counts.earnedBadges, 'Abzeichen')),
  );
}

const app = await startApp({
  moduleId: 'portal',
  title: 'Mein Fußball',
  routes: [{ path: '/', view: homeView }],
});

// Startseite aktualisieren, wenn in einem anderen Fenster Daten geändert wurden
on('data-changed', () => {
  const current = app && app.router.current();
  if (current && current.path === '/') app.router.render();
});
