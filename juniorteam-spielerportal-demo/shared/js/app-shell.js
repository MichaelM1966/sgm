/**
 * Gemeinsamer App-Rahmen für alle Module: Kopf mit Offline-Punkt und Zahnrad,
 * Inhaltsbereich mit Router, untere Navigation (5 Reiter), Karte und Einstellungen,
 * Service Worker und Datenbankstart.
 */
import { h, icon, ICONS } from './dom.js';
import { appUrl } from './paths.js';
import { createRouter } from './router.js';
import { on } from './events.js';
import { openDb } from './storage/db.js';
import { getDeviceId, getActiveProfile, requestPersistentStorage, setMeta, getMeta, hasAnyData } from './storage/repositories.js';
import { registerServiceWorker, onOfflineStatus, describeStatus, applyUpdate } from './offline.js';
import { meView, settingsView, needsReminder } from './profile/me-view.js';
import { maybeShowIntro } from './intro.js';
import './install.js'; // fängt beforeinstallprompt früh ab

/**
 * Untere Leiste: fünf feste Reiter. „Saison“ ist eine Seite der Challenge-Arena,
 * „Karte“ (#/ich) gibt es in jedem Modul. Einstellungen hängen am Zahnrad oben.
 */
const NAV = [
  { id: 'portal', label: 'Start', module: 'portal', path: '', hash: '/', icon: ICONS.home },
  { id: 'training', label: 'Training', module: 'training', path: 'modules/training/', hash: '/', icon: ICONS.run },
  { id: 'saison', label: 'Saison', module: 'challenges', path: 'modules/challenges/', hash: '/saison', icon: ICONS.star },
  { id: 'challenges', label: 'Challenges', module: 'challenges', path: 'modules/challenges/', hash: '/', icon: ICONS.trophy },
  { id: 'karte', label: 'Karte', module: null, path: null, hash: '/ich', icon: ICONS.card },
];

/** Welcher Reiter gehört zu einer Seite? */
export function navTabFor(moduleId, path) {
  if (path.startsWith('/ich')) return 'karte';
  if (path.startsWith('/einstellungen')) return null;
  if (moduleId === 'challenges' && path.startsWith('/saison')) return 'saison';
  return moduleId;
}

function checkBrowser() {
  const missing = [];
  if (!('indexedDB' in window)) missing.push('IndexedDB');
  if (!window.crypto || !crypto.subtle) missing.push('Web Crypto');
  if (typeof Promise === 'undefined' || typeof fetch === 'undefined') missing.push('fetch');
  return missing;
}

function fatal(message) {
  document.body.replaceChildren(h('main', { class: 'app-fatal' },
    h('h1', {}, 'Mein Fußball'),
    h('p', { class: 'notice notice--error', role: 'alert' }, message)));
}

function buildHeader(title) {
  const text = h('span', { class: 'status-pill__text' }, '…');
  const pill = h('span', { class: 'status-pill', role: 'status', 'aria-live': 'polite' }, text);
  onOfflineStatus((s) => {
    const d = describeStatus(s);
    pill.dataset.state = d.key;
    pill.title = d.text;
    text.textContent = d.text;
  });
  const gear = h('a', { class: 'app-header__settings', href: '#/einstellungen', 'aria-label': 'Einstellungen', 'data-nav': 'einstellungen' },
    icon(ICONS.gear, { size: 26 }), h('span', { class: 'app-header__badge', hidden: true }));
  return h('header', { class: 'app-header' },
    h('span', { class: 'app-header__title' }, `${title} · DEMO`),
    pill,
    gear);
}

/** Punkt am Zahnrad, wenn eine Sicherung fällig ist. */
async function updateSettingsBadge() {
  const badge = document.querySelector('.app-header__badge');
  if (!badge) return;
  try {
    const [anyData, backupMeta] = await Promise.all([hasAnyData(), getMeta('backup')]);
    const due = needsReminder(anyData, backupMeta);
    badge.hidden = !due;
    badge.closest('a').setAttribute('aria-label', due ? 'Einstellungen (Sicherung fällig)' : 'Einstellungen');
  } catch { badge.hidden = true; }
}

function buildNav(moduleId) {
  const links = NAV.map((item) => {
    const href = item.module === null || item.module === moduleId ? `#${item.hash}` : appUrl(item.path + (item.hash === '/' ? '' : `#${item.hash}`));
    return h('a', { class: 'app-nav__item', href, 'data-nav': item.id }, icon(item.icon), h('span', {}, item.label));
  });
  const nav = h('nav', { class: 'app-nav', 'aria-label': 'Hauptnavigation' }, links);
  return {
    nav,
    setActive(id) {
      for (const link of links) {
        if (link.dataset.nav === id) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
    },
  };
}

function buildUpdateBar() {
  const bar = h('div', { class: 'notice update-bar', role: 'status', hidden: true },
    h('p', { class: 'notice__text' }, 'Neue Version bereit.'),
    h('button', { type: 'button', class: 'btn', onclick: () => applyUpdate() }, 'Aktualisieren'));
  onOfflineStatus((s) => { bar.hidden = !s.updateAvailable; });
  return bar;
}

/**
 * Startet ein Modul.
 * @param {{moduleId: string, title: string, routes: Array<{path: string, view: Function}>}} options
 */
export async function startApp({ moduleId, title, routes }) {
  const missing = checkBrowser();
  if (missing.length) {
    fatal(`Dein Browser ist zu alt für diese App (es fehlt: ${missing.join(', ')}). Bitte aktualisiere Safari bzw. Chrome.`);
    return null;
  }

  document.title = `${title} – Mein Fußball`;
  const main = h('main', { class: 'app-main', id: 'main', tabindex: '-1' });
  const dbNotice = h('div', { class: 'app-main app-main--notice', hidden: true });
  const { nav, setActive } = buildNav(moduleId);
  document.body.replaceChildren(buildHeader('Mein Fußball'), dbNotice, main, buildUpdateBar(), nav);

  try {
    await openDb();
    await getDeviceId();
    await getActiveProfile();
  } catch (err) {
    console.error(err);
    fatal('Die Daten auf diesem Gerät können nicht geöffnet werden. Im privaten Modus des Browsers funktioniert die App nicht. Bitte normal öffnen.');
    return null;
  }

  on('db-outdated', () => {
    dbNotice.hidden = false;
    dbNotice.replaceChildren(h('div', { class: 'notice notice--warning', role: 'alert' },
      h('p', { class: 'notice__text' }, 'Die App wurde in einem anderen Fenster aktualisiert.'),
      h('button', { type: 'button', class: 'btn', onclick: () => location.reload() }, 'Neu laden')));
  });

  registerServiceWorker();
  requestPersistentStorage().then((result) => setMeta('storage', { persist: result })).catch(() => {});

  const allRoutes = [...routes, { path: '/ich', view: () => meView() }, { path: '/einstellungen', view: () => settingsView() }];
  const router = createRouter(allRoutes, main, {
    onRoute: ({ path }) => { setActive(navTabFor(moduleId, path)); updateSettingsBadge(); },
  });
  on('data-changed', () => updateSettingsBadge());
  await router.render();
  maybeShowIntro({ onDone: (changed) => { if (changed) router.render(); } }).catch((err) => console.error(err));
  return { router };
}
