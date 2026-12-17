/**
 * Challenge-Arena – Phase 1: eigenständig lauffähige Modulseite mit gemeinsamem
 * App-Rahmen. Fachliche Inhalte folgen in Phase 2.
 */
import { startApp } from '../../shared/js/app-shell.js';
import { h } from '../../shared/js/dom.js';
import { card } from '../../shared/components/card.js';

function homeView() {
  return h('div', {},
    h('h1', {}, 'Challenge-Arena'),
    card({ title: 'Bald verfügbar', text: 'Hier findest du bald Challenges für dich und deine Mannschaft.' }));
}

await startApp({
  moduleId: 'challenges',
  title: 'Challenge-Arena',
  routes: [{ path: '/', view: homeView }],
});
