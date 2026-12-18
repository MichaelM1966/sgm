/**
 * Demo-Steuerung (nur Demo-Version): Zeit vorspulen und Spieleraktivität
 * simulieren, um zu sehen, wie sich Saison-Pass, Spielerkarte und Abzeichen
 * entwickeln. Alle Daten liegen in einer eigenen Demo-Datenbank.
 */
import { saveRecord, getActiveProfile, clearAllData } from '../shared/js/storage/repositories.js';
import { activeItems, loadContent } from '../shared/js/content.js';
import { loadArena, awardBadges, saveResult, addTeamContribution } from '../shared/js/progress/arena-data.js';
import { personalBest } from '../shared/js/progress/stats.js';
import { pickSeason, seasonProgress, weekKeyOf } from '../shared/js/progress/season.js';
import { weekStart } from '../shared/js/progress/training.js';

const clock = window.__demoClock;
const DAY = 24 * 60 * 60 * 1000;
const fmt = (ms) => new Date(ms).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });

/** Führt fn mit vorübergehend gesetzter Uhr aus. */
async function at(ms, fn) {
  clock.setTemporary(ms);
  try { return await fn(); } finally { clock.restore(); }
}

let plansCache = null;
async function plans() {
  if (!plansCache) plansCache = (await loadContent('training-plans')).items.filter((p) => (p.status || 'aktiv') === 'aktiv');
  return plansCache;
}

let rotation = 0;
async function simulateTraining({ area, duration } = {}) {
  const all = await plans();
  const pool = all.filter((p) => (!area || p.area === area) && (!duration || p.durationMinutes === duration));
  const list = pool.length ? pool : all;
  const plan = list[rotation++ % list.length];
  const profile = await getActiveProfile();
  const now = new Date().toISOString();
  await saveRecord('trainingSessions', {
    profileId: profile.id, planId: plan.id, area: plan.area, durationMinutes: plan.durationMinutes, contentVersion: 'demo',
    status: 'abgeschlossen', abortReason: null,
    blocks: plan.blocks.map((b) => ({ exerciseId: b.exerciseId, durationSeconds: b.durationSeconds, done: true, doneAt: now })),
    currentIndex: plan.blocks.length - 1, startedAt: now, finishedAt: now, feeling: 1 + (rotation % 3),
  });
  await awardBadges();
  return plan.durationMinutes;
}

/** Ergebnis, das den bisherigen Rekord etwas verbessert (oder ein erstes Ergebnis). */
async function simulateResult(challengeId) {
  const arena = await loadArena();
  const c = challengeId ? arena.challenges.find((x) => x.id === challengeId) : arena.challenges[rotation++ % arena.challenges.length];
  const variant = c.variants ? c.variants[rotation % c.variants.length] : null;
  const best = personalBest(c, arena.results, variant || undefined);
  const lower = c.metric.better === 'niedriger';
  const first = lower ? c.levels[0].target + 3 : Math.max(c.metric.min, Math.round(c.levels[0].target * 0.8));
  const step = c.metric.step && c.metric.step < 1 ? 0.8 : Math.max(1, Math.round((c.levels[c.levels.length - 1].target - c.levels[0].target) / 8));
  let value = best === null ? first : lower ? best - step : best + step;
  value = Math.min(c.metric.max, Math.max(c.metric.min, Math.round(value * 10) / 10));
  await saveResult(c, { value, variant });
  return c.id;
}

async function simulateTeam() {
  const list = await activeItems('team-challenges');
  const tc = list.find((t) => t.contribution.source === 'manuell');
  if (!tc) return;
  await addTeamContribution(tc, Math.min(tc.contribution.max, tc.contribution.max >= 50 ? 50 : 3));
}

/** Erster nutzbarer Wochentag (0 = Montag): in der ersten Saisonwoche erst ab Saisonstart. */
let firstDay = 0;
async function setFirstDay() {
  const season = (await loadContent('season')).items[0];
  const ws = weekStart(new Date());
  const [y, m, d] = season.from.split('-').map(Number);
  const diff = Math.round((new Date(y, m - 1, d, 12) - new Date(ws.getFullYear(), ws.getMonth(), ws.getDate(), 12)) / DAY);
  firstDay = Math.min(6, Math.max(0, diff));
}
/** Uhrzeit am d-ten nutzbaren Tag der aktuellen Woche. */
const slot = (d, hour) => {
  const ws = weekStart(new Date());
  const day = firstDay + (d % (7 - firstDay));
  return new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + day, hour).getTime();
};

/** Erfüllt alle (oder nur eine) noch offenen Aufgaben der aktuellen Woche, verteilt auf die Wochentage. */
async function fulfillWeek(onlyTaskId = null) {
  const arena = await loadArena();
  const picked = pickSeason(arena.seasonContent.items);
  if (!picked || picked.state !== 'laeuft') return false;
  const p = seasonProgress(picked.season, arena, { templates: arena.seasonContent.templates, rules: arena.seasonContent.rules });
  const week = p.currentWeek;
  if (!week) return false;
  await setFirstDay();
  let t = 0; // Trainings: höchstens 1 pro Tag, ab Montag
  let r = 0;
  const training = (opts) => at(slot(t++ % 7, 18), () => simulateTraining(opts));
  const result = (id) => at(slot(r++ % 7, 17), () => simulateResult(id));
  for (const item of week.tasks.filter((x) => !x.done && (!onlyTaskId || x.task.id === onlyTaskId))) {
    const { task } = item;
    const missing = item.target - item.current;
    switch (task.type) {
      case 'trainings': for (let i = 0; i < missing; i++) await training(); break;
      case 'training-bereich': for (let i = 0; i < missing; i++) await training({ area: task.area }); break;
      case 'training-dauer': for (let i = 0; i < missing; i++) await training({ duration: task.duration }); break;
      case 'training-minuten': { let m = missing; while (m > 0) m -= await training(); break; }
      case 'challenge': await result(task.challengeId); break;
      case 'challenge-beliebig': for (let i = 0; i < missing; i++) await result(arena.challenges[(i + rotation) % arena.challenges.length].id); break;
      case 'team-beitrag': await at(slot(2, 16), simulateTeam); break;
      case 'rekord': { const id = arena.challenges[0].id; await at(slot(0, 16), () => simulateResult(id)); await at(slot(3, 16), () => simulateResult(id)); break; }
      default: break;
    }
  }
  return true;
}

/** Eine „normale“ Woche: 2 Trainings und 1 Ergebnis. */
async function normalWeek() {
  await setFirstDay();
  await at(slot(1, 18), () => simulateTraining());
  await at(slot(4, 18), () => simulateTraining());
  await at(slot(5, 11), () => simulateResult());
}

const nextMonday = () => { const ws = weekStart(new Date()); return new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + 7, 8).getTime(); };

const ACTIONS = {
  'training': () => simulateTraining(),
  'result': () => simulateResult(),
  'team': simulateTeam,
  'fulfill': () => fulfillWeek(),
  'day': () => clock.set(clock.now() + DAY),
  'week': () => clock.set(clock.now() + 7 * DAY),
  'normal-next': async () => { await normalWeek(); clock.set(nextMonday()); },
  'perfect-next': async () => { await fulfillWeek(); clock.set(nextMonday()); },
  'four-weeks': async () => { for (let i = 0; i < 4; i++) { await fulfillWeek(); clock.set(nextMonday()); } },
  'season-end': () => clock.set(new Date(2027, 2, 28, 20).getTime()),
  'reset': async () => {
    if (!window.confirm('Demo zurücksetzen? Alle Demo-Daten werden gelöscht und die Zeit springt auf den 05.01.2027.')) return false;
    await clearAllData();
    clock.reset();
    return true;
  },
};

async function status() {
  try {
    const arena = await loadArena();
    const picked = pickSeason(arena.seasonContent.items);
    if (!picked) return '';
    if (picked.state === 'kommt') return 'Saison noch nicht gestartet';
    const p = seasonProgress(picked.season, arena, { templates: arena.seasonContent.templates, rules: arena.seasonContent.rules });
    const done = p.currentWeek ? p.currentWeek.tasks.filter((x) => x.done).length : 0;
    return `Saison-Pass Stufe ${p.level} · ${p.points} Punkte${p.currentWeek ? ` · Woche ${done}/3` : ''} · ${arena.sessions.filter((s) => s.status === 'abgeschlossen').length} Trainings`;
  } catch { return ''; }
}

function button(label, action, primary = false) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.dataset.demo = action;
  if (primary) b.className = 'demo-primary';
  return b;
}

function group(label, ...buttons) {
  const l = document.createElement('p');
  l.className = 'demo-sheet__label';
  l.textContent = label;
  const g = document.createElement('div');
  g.className = 'demo-sheet__grid';
  g.append(...buttons);
  return [l, g];
}

async function mount() {
  // Kleiner runder Knopf: Reagenzglas und simuliertes Datum (Tag.Monat)
  const today = new Date();
  const fab = button('', 'open');
  fab.className = 'demo-fab';
  const date = document.createElement('span');
  date.className = 'demo-fab__date';
  date.textContent = today.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
  fab.append('🧪', date);
  fab.setAttribute('aria-label', `Demo-Steuerung, simuliertes Datum ${today.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}`);
  fab.title = fab.getAttribute('aria-label');
  const sheet = document.createElement('section');
  sheet.className = 'demo-sheet';
  sheet.hidden = true;
  sheet.setAttribute('aria-label', 'Demo-Steuerung');
  const title = document.createElement('h2');
  title.textContent = `Demo-Steuerung · ${fmt(clock.now())}`;
  const info = document.createElement('p');
  info.className = 'demo-sheet__status';
  info.textContent = await status();
  const note = document.createElement('p');
  note.textContent = 'Nur zum Ausprobieren: Diese Daten sind getrennt von der echten App. Nach jeder Aktion lädt die Seite neu.';
  const busy = document.createElement('p');
  busy.className = 'demo-busy';
  busy.setAttribute('aria-live', 'polite');

  sheet.append(title, info,
    ...group('Woche durchspielen', button('Perfekte Woche ➜', 'perfect-next', true), button('Normale Woche ➜', 'normal-next', true), button('4 perfekte Wochen ➜', 'four-weeks'), button('Aufgaben dieser Woche erfüllen', 'fulfill')),
    ...group('Einzeln', button('Training machen', 'training'), button('Challenge-Ergebnis', 'result'), button('Team-Beitrag', 'team')),
    ...group('Zeit', button('+1 Tag', 'day'), button('+1 Woche', 'week'), button('Saisonende (28.03.)', 'season-end'), button('Demo zurücksetzen', 'reset')),
    busy, note, button('Schließen', 'close'));

  fab.addEventListener('click', () => { sheet.hidden = false; fab.hidden = true; });
  sheet.addEventListener('click', async (e) => {
    const action = e.target.closest('button')?.dataset.demo;
    if (!action) return;
    if (action === 'close') { sheet.hidden = true; fab.hidden = false; return; }
    for (const b of sheet.querySelectorAll('button')) b.disabled = true;
    busy.textContent = 'Wird simuliert …';
    try {
      const outcome = await ACTIONS[action]();
      if (outcome === false && action === 'reset') { busy.textContent = ''; for (const b of sheet.querySelectorAll('button')) b.disabled = false; return; }
      sessionStorage.setItem('jtdemo-open', '1');
      location.reload();
    } catch (err) {
      console.error(err);
      busy.textContent = `Fehler: ${err.message}`;
      for (const b of sheet.querySelectorAll('button')) b.disabled = false;
    }
  });
  document.body.append(fab, sheet);
  if (sessionStorage.getItem('jtdemo-open')) { sessionStorage.removeItem('jtdemo-open'); sheet.hidden = false; fab.hidden = true; }
}

/**
 * Direkt auf der Saison-Seite: jede offene Wochenaufgabe bekommt einen
 * Knopf „Abhaken“, unter den Aufgaben gibt es „Nächste Woche“.
 */
async function runInline(button, fn) {
  for (const b of document.querySelectorAll('.demo-inline')) b.disabled = true;
  button.textContent = 'Wird simuliert …';
  try {
    await fn();
    location.reload();
  } catch (err) {
    console.error(err);
    button.textContent = `Fehler: ${err.message}`;
  }
}

function inlineButton(label, cls, fn) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `demo-inline ${cls}`;
  b.textContent = label;
  b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); runInline(b, fn); });
  return b;
}

function decorateSeason() {
  const week = document.querySelector('.season-view .season-week');
  if (!week || week.dataset.demo) return;
  if (!week.querySelector('.card__title')?.textContent.startsWith('Deine Missionen diese Woche')) return;
  week.dataset.demo = '1';
  for (const li of week.querySelectorAll('li[data-task][data-done="false"]')) {
    li.append(inlineButton('✓ Abhaken', 'demo-tick', () => fulfillWeek(li.dataset.task)));
  }
  week.querySelector('.card__body').append(inlineButton('Nächste Woche ➜', 'demo-next', () => clock.set(nextMonday())));
}

// Erst einhängen, wenn der App-Rahmen steht (er ersetzt beim Start den Seiteninhalt)
const wait = setInterval(() => {
  if (document.querySelector('.app-nav')) {
    clearInterval(wait);
    mount();
    decorateSeason();
    new MutationObserver(decorateSeason).observe(document.body, { childList: true, subtree: true });
  }
}, 100);
