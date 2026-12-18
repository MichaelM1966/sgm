/**
 * Modul B – Challenge-Arena: individuelle Challenges, Mannschafts-Challenges,
 * Abzeichen und Rekorde. Eigenständig lauffähig; nutzt nur shared/.
 */
import { startApp } from '../../shared/js/app-shell.js';
import { on } from '../../shared/js/events.js';
import { overviewView } from './views/overview.js';
import { challengeView, enterView } from './views/challenge.js';
import { teamView } from './views/team.js';
import { achievementsView } from './views/achievements.js';

const app = await startApp({
  moduleId: 'challenges',
  title: 'Challenge-Arena',
  routes: [
    { path: '/', view: overviewView },
    { path: '/challenge/:id', view: challengeView },
    { path: '/challenge/:id/eintragen', view: enterView },
    { path: '/team/:id', view: (params) => teamView(params) },
    { path: '/erfolge', view: achievementsView },
  ],
});

// Änderungen aus einem anderen Fenster: Übersichten neu anzeigen (keine Eingabemasken)
on('data-changed', (detail) => {
  if (!detail.remote || !app) return;
  const current = app.router.current();
  if (current && ['/', '/erfolge'].includes(current.route.path)) app.router.render();
});
