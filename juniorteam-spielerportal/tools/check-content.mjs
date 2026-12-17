#!/usr/bin/env node
/**
 * Prüft die Inhaltsdateien in content/: Aufbau, eindeutige und stabile IDs,
 * Verweise zwischen Inhalten, Pflichtfelder und vorhandene Mediendateien.
 * Aufruf: node tools/check-content.mjs [App-Ordner]   (Exit-Code 1 bei Fehlern)
 */
import { readFile, stat } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..'));
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TYPES = ['modules', 'challenges', 'team-challenges', 'badges', 'exercises', 'training-plans'];
const MAX_MEDIA_BYTES = 100 * 1024;

const errors = [];
const fail = (type, msg) => errors.push(`${type}: ${msg}`);
const exists = async (rel) => Boolean(await stat(join(ROOT, rel)).catch(() => null));

const content = {};
for (const type of TYPES) {
  try {
    const json = JSON.parse(await readFile(join(ROOT, 'content', `${type}.json`), 'utf8'));
    if (json.contentType !== type) fail(type, `contentType ist „${json.contentType}“`);
    if (typeof json.contentVersion !== 'string' || !json.contentVersion) fail(type, 'contentVersion fehlt');
    if (!Array.isArray(json.items)) { fail(type, 'items ist keine Liste'); continue; }
    content[type] = json.items;
    const ids = new Set();
    for (const [i, item] of json.items.entries()) {
      if (!item || !SLUG.test(item.id || '')) fail(type, `Eintrag ${i}: ungültige id „${item && item.id}“`);
      else if (ids.has(item.id)) fail(type, `doppelte id „${item.id}“`);
      else ids.add(item.id);
      if (item && !item.name) fail(type, `${item.id}: name fehlt`);
      if (item && item.status && !['aktiv', 'archiviert', 'geplant'].includes(item.status)) fail(type, `${item.id}: unbekannter status „${item.status}“`);
      if (item && item.media && item.media.src) {
        const info = await stat(join(ROOT, item.media.src)).catch(() => null);
        if (!info) fail(type, `${item.id}: Mediendatei fehlt (${item.media.src})`);
        else if (info.size > MAX_MEDIA_BYTES) fail(type, `${item.id}: Mediendatei größer als 100 KB (${item.media.src})`);
        if (!item.media.alt) fail(type, `${item.id}: Alternativtext (media.alt) fehlt`);
      }
    }
  } catch (err) {
    fail(type, `Datei fehlt oder ist kein gültiges JSON (${err.message})`);
  }
}

// Modul-Registry: Pfade müssen existieren
for (const m of content.modules || []) {
  if (m.status === 'aktiv' && !(await exists(join(m.path || '', 'index.html')))) fail('modules', `${m.id}: ${m.path}index.html fehlt`);
}

// Verweise
const idsOf = (type) => new Set((content[type] || []).map((x) => x.id));
const exerciseIds = idsOf('exercises');
const challengeIds = idsOf('challenges');
const teamIds = idsOf('team-challenges');
const badgeIds = idsOf('badges');

for (const plan of content['training-plans'] || []) {
  if (![5, 10, 20].includes(plan.durationMinutes)) fail('training-plans', `${plan.id}: durationMinutes muss 5, 10 oder 20 sein`);
  const blocks = Array.isArray(plan.blocks) ? plan.blocks : [];
  if (!blocks.length) fail('training-plans', `${plan.id}: keine Übungen`);
  let seconds = 0;
  for (const b of blocks) {
    if (!exerciseIds.has(b.exerciseId)) fail('training-plans', `${plan.id}: unbekannte Übung „${b.exerciseId}“`);
    seconds += Number(b.durationSeconds) || 0;
  }
  if (blocks.length && Math.abs(seconds / 60 - plan.durationMinutes) > 1) fail('training-plans', `${plan.id}: Übungen dauern ${Math.round(seconds / 60)} statt ${plan.durationMinutes} Minuten`);
}
for (const badge of content.badges || []) {
  const r = badge.rule || {};
  if (r.challengeId && !challengeIds.has(r.challengeId)) fail('badges', `${badge.id}: unbekannte Challenge „${r.challengeId}“`);
  if (r.teamChallengeId && !teamIds.has(r.teamChallengeId)) fail('badges', `${badge.id}: unbekannte Team-Challenge „${r.teamChallengeId}“`);
}
for (const tc of content['team-challenges'] || []) {
  if (tc.badgeId && !badgeIds.has(tc.badgeId)) fail('team-challenges', `${tc.id}: unbekanntes Abzeichen „${tc.badgeId}“`);
}

if (errors.length) {
  console.error(`Inhaltsprüfung: ${errors.length} Fehler\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Inhaltsprüfung bestanden (${TYPES.map((t) => `${t}: ${(content[t] || []).length}`).join(', ')})`);
