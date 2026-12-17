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

async function homeView() {
  const [profile, modules, counts] = await Promise.all([
    getActiveProfile(),
    activeItems('modules').catch(() => null),
    countOwnRecords(),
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
    card({ title: 'Aktuelle Challenge', text: 'Die ersten Challenges kommen bald.' }),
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
