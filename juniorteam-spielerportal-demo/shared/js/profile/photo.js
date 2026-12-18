/**
 * Spielerfoto für die Spielerkarte. Das Foto bleibt nur auf diesem Gerät:
 * Es liegt im gerätebezogenen Speicher „meta“ (Schlüssel „photo“), der weder
 * in Sicherungen noch in Team-Beiträgen oder Teamständen enthalten ist.
 * „Alle Daten löschen“ entfernt es mit.
 */
import { h } from '../dom.js';
import { getMeta, setMeta } from '../storage/repositories.js';
import { withTransaction, request } from '../storage/db.js';

export const PHOTO_SIZE = 320;
export const PHOTO_NOTE = 'Dein Foto bleibt nur auf diesem Handy. Es ist nicht in der Sicherung und wird nie an die Sammelstelle oder an andere geschickt. Frag deine Eltern, bevor du ein Foto von dir verwendest.';

export async function getPhoto() {
  const entry = await getMeta('photo').catch(() => null);
  return entry && typeof entry.dataUrl === 'string' && entry.dataUrl.startsWith('data:image/') ? entry.dataUrl : null;
}

export async function savePhoto(dataUrl) {
  await setMeta('photo', { dataUrl, at: new Date().toISOString() });
}

export async function removePhoto() {
  await withTransaction(['meta'], 'readwrite', (tx) => request(tx.objectStore('meta').delete('photo')));
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Das Bild konnte nicht geöffnet werden.')); };
    img.src = url;
  });
}

/**
 * Zuschneiden auf den Kreis: Bild verschieben (ziehen) und zoomen (Regler).
 * @returns {Promise<string|null>} JPEG als data-URL oder null bei Abbruch
 */
export async function cropPhoto(file) {
  const img = await loadImage(file);
  const VIEW = 260;
  const canvas = h('canvas', { class: 'crop__canvas', width: VIEW, height: VIEW, 'aria-label': 'Foto-Ausschnitt' });
  const base = VIEW / Math.min(img.naturalWidth, img.naturalHeight);
  const state = { zoom: 1, x: 0, y: 0 };

  function clamp() {
    const s = base * state.zoom;
    const maxX = Math.max(0, (img.naturalWidth * s - VIEW) / 2);
    const maxY = Math.max(0, (img.naturalHeight * s - VIEW) / 2);
    state.x = Math.max(-maxX, Math.min(maxX, state.x));
    state.y = Math.max(-maxY, Math.min(maxY, state.y));
  }
  function draw(target, size) {
    const c = target.getContext('2d');
    const f = size / VIEW;
    const s = base * state.zoom * f;
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, size, size);
    c.drawImage(img, size / 2 - (img.naturalWidth * s) / 2 + state.x * f, size / 2 - (img.naturalHeight * s) / 2 + state.y * f, img.naturalWidth * s, img.naturalHeight * s);
  }
  const redraw = () => { clamp(); draw(canvas, VIEW); };

  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, sx: state.x, sy: state.y }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; state.x = drag.sx + (e.clientX - drag.x); state.y = drag.sy + (e.clientY - drag.y); redraw(); });
  canvas.addEventListener('pointerup', () => { drag = null; });
  canvas.addEventListener('pointercancel', () => { drag = null; });

  const zoom = h('input', { type: 'range', min: '1', max: '3', step: '0.05', value: '1', class: 'crop__zoom', id: 'crop-zoom', 'data-action': 'crop-zoom' });
  zoom.addEventListener('input', () => { state.zoom = Number(zoom.value); redraw(); });

  return new Promise((resolve) => {
    const dialog = h('dialog', { class: 'dialog crop', 'aria-labelledby': 'crop-title' },
      h('h2', { class: 'dialog__title', id: 'crop-title' }, 'Foto zuschneiden'),
      h('p', { class: 'small muted' }, 'Verschiebe das Foto mit dem Finger, bis dein Gesicht im Kreis ist.'),
      h('div', { class: 'crop__frame' }, canvas),
      h('label', { class: 'field__label', for: 'crop-zoom' }, 'Zoom'),
      zoom,
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'crop-ok', onclick: () => {
          const out = h('canvas', { width: PHOTO_SIZE, height: PHOTO_SIZE });
          draw(out, PHOTO_SIZE);
          close(out.toDataURL('image/jpeg', 0.85));
        } }, 'Übernehmen'),
        h('button', { type: 'button', class: 'btn btn--secondary btn--block', 'data-action': 'crop-cancel', onclick: () => close(null) }, 'Abbrechen')));
    let done = false;
    function close(result) {
      if (done) return;
      done = true;
      if (dialog.open) dialog.close();
      dialog.remove();
      resolve(result);
    }
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(null); });
    document.body.appendChild(dialog);
    dialog.showModal();
    redraw();
  });
}
