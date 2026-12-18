/**
 * Modul C – Trainingscoach: Bereiche, Einheiten mit 5/10/20 Minuten,
 * geführter Ablauf mit Countdown, Verlauf und Übungsbibliothek.
 * Eigenständig lauffähig; nutzt nur shared/.
 */
import { startApp } from '../../shared/js/app-shell.js';
import { on } from '../../shared/js/events.js';
import { homeView } from './views/home.js';
import { areaView } from './views/area.js';
import { planView } from './views/plan.js';
import { runView } from './views/run.js';
import { historyView } from './views/history.js';
import { libraryView, exerciseView } from './views/library.js';

const app = await startApp({
  moduleId: 'training',
  title: 'Trainingscoach',
  routes: [
    { path: '/', view: homeView },
    { path: '/bereich/:area', view: areaView },
    { path: '/einheit/:id', view: planView },
    { path: '/training/:id', view: runView },
    { path: '/verlauf', view: historyView },
    { path: '/bibliothek', view: libraryView },
    { path: '/uebung/:id', view: exerciseView },
  ],
});

// Änderungen aus einem anderen Fenster: nur Übersichten neu anzeigen
on('data-changed', (detail) => {
  if (!detail.remote || !app) return;
  const current = app.router.current();
  if (current && ['/', '/verlauf'].includes(current.route.path)) app.router.render();
});
