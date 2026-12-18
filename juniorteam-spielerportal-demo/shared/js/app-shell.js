/**
 * Gemeinsamer App-Rahmen für alle Module: Kopf mit Offline-Anzeige,
 * Inhaltsbereich mit Router, untere Navigation, „Ich“-Bereich,
 * Service Worker und Datenbankstart.
 */
import { h, icon, ICONS } from './dom.js';
import { appUrl } from './paths.js';
import { createRouter } from './router.js';
import { on } from './events.js';
import { openDb } from './storage/db.js';
import { getDeviceId, getActiveProfile, requestPersistentStorage, setMeta } from './storage/repositories.js';
import { registerServiceWorker, onOfflineStatus, describeStatus, applyUpdate } from './offline.js';
import { meView } from './profile/me-view.js';
import { maybeShowIntro } from './intro.js';
import './install.js'; // fängt beforeinstallprompt früh ab

const NAV = [
  { id: 'portal', label: 'Start', path: '', icon: ICONS.home },
  { id: 'challenges', label: 'Arena', path: 'modules/challenges/', icon: ICONS.trophy },
  { id: 'training', label: 'Training', path: 'modules/training/', icon: ICONS.run },
  { id: 'ich', label: 'Ich', path: null, icon: ICONS.user },
];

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
  const pill = h('span', { class: 'status-pill', role: 'status', 'aria-live': 'polite' }, '…');
  onOfflineStatus((s) => {
    const d = describeStatus(s);
    pill.dataset.state = d.key;
    pill.textContent = d.text;
  });
  return h('header', { class: 'app-header' },
    h('img', { class: 'app-header__logo', src: appUrl('assets/images/logo-platzhalter.svg'), alt: 'Logo (Platzhalter)' }),
    h('span', { class: 'app-header__title' }, `${title} · DEMO`),
    pill);
}

function buildNav(moduleId) {
  const links = NAV.map((item) => {
    const href = item.path === null ? '#/ich' : (item.id === moduleId ? '#/' : appUrl(item.path));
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
  document.body.replaceChildren(buildHeader(title), dbNotice, main, buildUpdateBar(), nav);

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

  const allRoutes = [...routes, { path: '/ich', view: () => meView() }];
  const router = createRouter(allRoutes, main, {
    onRoute: ({ path }) => setActive(path.startsWith('/ich') ? 'ich' : moduleId),
  });
  await router.render();
  maybeShowIntro({ onDone: (changed) => { if (changed) router.render(); } }).catch((err) => console.error(err));
  return { router };
}
