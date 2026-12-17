/**
 * Hinweis „App auf den Startbildschirm“.
 * Android/Chrome: das Ereignis beforeinstallprompt wird aufgefangen, damit
 * die App einen eigenen Knopf zeigen kann. iOS/Safari kennt das nicht:
 * dort zeigt die App eine kurze Anleitung (Teilen → Zum Home-Bildschirm).
 */
let deferred = null;
const listeners = new Set();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferred = event;
    listeners.forEach((fn) => fn());
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    listeners.forEach((fn) => fn());
  });
}

export function isStandalone() {
  return Boolean((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone);
}

export function isIos() {
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/** 'installiert' | 'knopf' (Android-Dialog verfügbar) | 'ios' | 'menue' (Anleitung über das Browser-Menü) */
export function installMode() {
  if (isStandalone()) return 'installiert';
  if (deferred) return 'knopf';
  if (isIos()) return 'ios';
  return 'menue';
}

export async function promptInstall() {
  if (!deferred) return 'nicht-verfuegbar';
  const event = deferred;
  deferred = null;
  await event.prompt();
  const choice = await event.userChoice.catch(() => ({ outcome: 'dismissed' }));
  listeners.forEach((fn) => fn());
  return choice.outcome;
}

export function onInstallChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const INSTALL_TEXT = {
  ios: 'Tippe in Safari unten auf das Teilen-Symbol (Quadrat mit Pfeil) und dann auf „Zum Home-Bildschirm“. Am besten gleich zu Beginn: Safari und die App auf dem Home-Bildschirm speichern getrennt.',
  menue: 'Öffne das Browser-Menü (⋮ oben rechts) und tippe auf „App installieren“ oder „Zum Startbildschirm hinzufügen“.',
  knopf: 'Mit einem Tipp liegt „Mein Fußball“ wie eine App auf deinem Startbildschirm – und startet auch ohne Internet.',
};
