/**
 * Service-Worker-Registrierung, Offline-Status und Update-Ablauf
 * (docs/ARCHITEKTUR.md, Abschnitt 5).
 */
import { appUrl } from './paths.js';
import { emit, on } from './events.js';

const state = {
  sw: 'preparing',      // preparing | ready | unavailable
  progress: null,       // { done, total } während der Erstinstallation
  online: navigator.onLine,
  version: null,
  updateAvailable: false,
};

let registration = null;
let updateRequested = false;

function setState(changes) {
  Object.assign(state, changes);
  emit('offline-status', { ...state });
}

export function getOfflineStatus() {
  return { ...state };
}

export function onOfflineStatus(handler) {
  handler({ ...state });
  return on('offline-status', handler);
}

/** Text und Kennung für die Statusanzeige. */
export function describeStatus(s = state) {
  if (s.sw === 'unavailable') {
    return { key: s.online ? 'unavailable' : 'offline-unready', text: s.online ? 'Nicht offline verfügbar' : 'Offline – eingeschränkt' };
  }
  if (s.sw === 'preparing') {
    const pct = s.progress && s.progress.total ? Math.floor((s.progress.done / s.progress.total) * 100) : null;
    return { key: 'preparing', text: pct === null ? 'Offline wird vorbereitet …' : `Offline wird vorbereitet … ${pct} %` };
  }
  return s.online
    ? { key: 'ready', text: 'Offline bereit' }
    : { key: 'offline-ready', text: 'Offline – alles verfügbar' };
}

function askVersion(worker) {
  return new Promise((resolve) => {
    if (!worker) { resolve(null); return; }
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(null), 2000);
    channel.port1.onmessage = (e) => { clearTimeout(timer); resolve(e.data || null); };
    worker.postMessage({ type: 'GET_STATUS' }, [channel.port2]);
  });
}

function watchForUpdates(reg) {
  const markIfWaiting = () => {
    if (reg.waiting && navigator.serviceWorker.controller) setState({ updateAvailable: true });
  };
  markIfWaiting();
  reg.addEventListener('updatefound', () => {
    const worker = reg.installing;
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed') markIfWaiting();
    });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && navigator.onLine) reg.update().catch(() => {});
  });
}

export async function registerServiceWorker() {
  window.addEventListener('online', () => setState({ online: true }));
  window.addEventListener('offline', () => setState({ online: false }));

  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    setState({ sw: 'unavailable' });
    return null;
  }

  navigator.serviceWorker.addEventListener('message', (e) => {
    const msg = e.data || {};
    if (msg.type === 'PRECACHE_PROGRESS' && state.sw === 'preparing') {
      setState({ progress: { done: msg.done, total: msg.total } });
    }
  });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (updateRequested) window.location.reload();
  });

  try {
    registration = await navigator.serviceWorker.register(appUrl('service-worker.js'), {
      scope: appUrl(''),
      updateViaCache: 'none',
    });
  } catch (err) {
    console.error('Service Worker konnte nicht registriert werden', err);
    setState({ sw: 'unavailable' });
    return null;
  }

  watchForUpdates(registration);

  // ready erfüllt sich erst, wenn ein Service Worker aktiv ist –
  // also nachdem alle Dateien vollständig zwischengespeichert wurden.
  navigator.serviceWorker.ready.then(async (reg) => {
    const info = await askVersion(reg.active);
    setState({ sw: 'ready', progress: null, version: info && info.version });
  });

  return registration;
}

/** Wechselt auf die wartende neue Version. Vorher speichern offene Ansichten. */
export function applyUpdate() {
  if (!registration || !registration.waiting) return false;
  emit('before-update');
  updateRequested = true;
  registration.waiting.postMessage({ type: 'SKIP_WAITING' });
  return true;
}
