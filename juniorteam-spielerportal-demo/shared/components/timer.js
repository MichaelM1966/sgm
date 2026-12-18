import { h } from '../js/dom.js';

/**
 * Countdown für eine Übung: Start, Pause, Zurücksetzen. Am Ende kurze
 * Vibration (falls vom Gerät unterstützt), kein Ton, kein Pop-up.
 * Stoppt sich selbst, sobald er nicht mehr angezeigt wird.
 */
export function countdown(seconds, { onEnd = () => {} } = {}) {
  let remaining = seconds;
  let endAt = null;
  let timer = null;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.ceil(s % 60) === 60 ? 0 : Math.ceil(s % 60)).padStart(2, '0')}`;
  const display = h('span', { class: 'stopwatch__time', role: 'timer', 'aria-live': 'off' }, fmt(seconds));
  const startBtn = h('button', { type: 'button', class: 'btn btn--secondary', 'data-action': 'timer' }, 'Start');
  const resetBtn = h('button', { type: 'button', class: 'btn btn--link', 'data-action': 'timer-reset' }, 'Neu');
  const status = h('span', { class: 'visually-hidden', 'aria-live': 'polite' });
  const node = h('div', { class: 'stopwatch timer' }, display, startBtn, resetBtn, status);

  function stop() { clearInterval(timer); timer = null; }
  function tick() {
    if (!node.isConnected) { stop(); return; }
    remaining = Math.max(0, (endAt - Date.now()) / 1000);
    display.textContent = fmt(Math.ceil(remaining));
    if (remaining <= 0) {
      stop();
      startBtn.textContent = 'Start';
      node.classList.add('timer--done');
      display.textContent = 'Zeit um!';
      status.textContent = 'Zeit um!';
      if (navigator.vibrate) navigator.vibrate(300);
      remaining = seconds;
      onEnd();
    }
  }
  startBtn.addEventListener('click', () => {
    if (timer) {
      stop();
      startBtn.textContent = 'Weiter';
    } else {
      node.classList.remove('timer--done');
      endAt = Date.now() + remaining * 1000;
      timer = setInterval(tick, 250);
      startBtn.textContent = 'Pause';
    }
  });
  resetBtn.addEventListener('click', () => {
    stop();
    remaining = seconds;
    display.textContent = fmt(seconds);
    startBtn.textContent = 'Start';
    node.classList.remove('timer--done');
  });
  node.stop = stop;
  return node;
}
