/**
 * Trainingscoach – Phase 1: eigenständig lauffähige Modulseite mit gemeinsamem
 * App-Rahmen. Fachliche Inhalte folgen in Phase 3.
 */
import { startApp } from '../../shared/js/app-shell.js';
import { h } from '../../shared/js/dom.js';
import { card } from '../../shared/components/card.js';

function homeView() {
  return h('div', {},
    h('h1', {}, 'Trainingscoach'),
    card({ title: 'Bald verfügbar', text: 'Hier findest du bald Trainingseinheiten mit 5, 10 oder 20 Minuten.' }));
}

await startApp({
  moduleId: 'training',
  title: 'Trainingscoach',
  routes: [{ path: '/', view: homeView }],
});
