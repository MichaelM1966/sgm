/** Kleine gemeinsame Bausteine der Arena-Ansichten. */
import { h, icon, ICONS } from '../../../shared/js/dom.js';

export function backLink(href, label) {
  return h('a', { class: 'back-link', href }, icon(ICONS.back, { size: 20 }), label);
}

export const formatDate = (iso) => new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
export const formatDay = (ymd) => formatDate(`${ymd}T12:00:00Z`);

export function levelName(challenge, level) {
  const l = (challenge.levels || []).find((x) => x.level === level);
  return l ? l.name : 'Noch keine Stufe';
}

export const VARIANT_LABELS = { rechts: 'Rechter Fuß', links: 'Linker Fuß', beide: 'Beide Füße' };

/** Liest Dateien aus einem Datei-Auswahlfeld als Text. */
export async function readFiles(input) {
  const files = Array.from(input.files || []);
  input.value = '';
  return Promise.all(files.map(async (file) => ({ name: file.name, text: file.size > 5 * 1024 * 1024 ? '' : await file.text() })));
}
