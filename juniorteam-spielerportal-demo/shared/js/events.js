/**
 * Ereignisse innerhalb einer Seite und – über BroadcastChannel – zwischen
 * gleichzeitig geöffneten Seiten der App (z. B. Portal und Arena in zwei Tabs).
 */
const bus = new EventTarget();
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('juniorteam-demo') : null;

if (channel) {
  channel.onmessage = (e) => {
    if (e.data && typeof e.data.type === 'string') {
      bus.dispatchEvent(new CustomEvent(e.data.type, { detail: { ...e.data.detail, remote: true } }));
    }
  };
}

export function emit(type, detail = {}, { broadcast = false } = {}) {
  bus.dispatchEvent(new CustomEvent(type, { detail }));
  if (broadcast && channel) channel.postMessage({ type, detail });
}

export function on(type, handler) {
  const listener = (e) => handler(e.detail || {});
  bus.addEventListener(type, listener);
  return () => bus.removeEventListener(type, listener);
}
