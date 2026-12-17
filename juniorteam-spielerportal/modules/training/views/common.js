/** Gemeinsame Bausteine der Trainingscoach-Ansichten. */
import { h, icon, ICONS } from '../../../shared/js/dom.js';
import { appUrl } from '../../../shared/js/paths.js';

export function backLink(href, label) {
  return h('a', { class: 'back-link', href }, icon(ICONS.back, { size: 20 }), label);
}

export const AREA = {
  technik: { name: 'Fußballtechnik', short: 'Technik', text: 'Ballkontrolle, Dribbling, Passen, Schießen' },
  fitness: { name: 'Fitness und Beweglichkeit', short: 'Fitness', text: 'Koordination, Stabilität, Beweglichkeit, Regeneration' },
};

export const CATEGORY = {
  ballkontrolle: 'Ballkontrolle', jonglieren: 'Jonglieren', dribbling: 'Dribbling', richtungswechsel: 'Richtungswechsel',
  passspiel: 'Passspiel', zielpassen: 'Zielpassen', schusstechnik: 'Schusstechnik', beidfuessigkeit: 'Beidfüßigkeit',
  'koordination-ball': 'Koordination mit Ball', koordination: 'Koordination', stabilitaet: 'Stabilität',
  koerperkontrolle: 'Körperkontrolle', beweglichkeit: 'Beweglichkeit', mobilisation: 'Mobilisation',
  aufwaermen: 'Aufwärmen', regeneration: 'Regeneration und Dehnen',
};

export const DIFFICULTY = { 1: 'leicht', 2: 'mittel', 3: 'schwer' };

export const formatDate = (iso) => new Date(iso).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });

export function pictogram(exercise) {
  if (!exercise.media || !exercise.media.src) return null;
  return h('img', { class: 'pictogram', src: appUrl(exercise.media.src), alt: exercise.media.alt || exercise.name, width: 240, height: 180, loading: 'lazy' });
}

export const SAFETY_TEXT = 'Bei Schmerzen oder Beschwerden: sofort aufhören und einem Erwachsenen Bescheid sagen.';
