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
const TYPES = ['modules', 'challenges', 'team-challenges', 'badges', 'exercises', 'training-plans', 'season', 'cosmetics'];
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

// Challenges: Messgröße und Stufen
const UNITS = ['anzahl', 'sekunden', 'treffer', 'prozent'];
for (const c of content.challenges || []) {
  const m = c.metric || {};
  if (!UNITS.includes(m.unit)) fail('challenges', `${c.id}: unbekannte Einheit „${m.unit}“`);
  if (!['hoeher', 'niedriger'].includes(m.better)) fail('challenges', `${c.id}: metric.better muss „hoeher“ oder „niedriger“ sein`);
  if (!(typeof m.min === 'number' && typeof m.max === 'number' && m.min < m.max)) fail('challenges', `${c.id}: metric.min/max ungültig`);
  if (!m.label) fail('challenges', `${c.id}: metric.label fehlt`);
  if (!Array.isArray(c.instructions) || !c.instructions.length) fail('challenges', `${c.id}: Anleitung fehlt`);
  const levels = c.levels || [];
  if (!levels.length) fail('challenges', `${c.id}: keine Stufen`);
  levels.forEach((l, i) => {
    if (l.level !== i + 1) fail('challenges', `${c.id}: Stufen müssen 1, 2, 3 … nummeriert sein`);
    if (l.target < m.min || l.target > m.max) fail('challenges', `${c.id}: Stufe ${l.level} liegt außerhalb von min/max`);
    if (i > 0) {
      const prev = levels[i - 1].target;
      if (m.better === 'niedriger' ? l.target >= prev : l.target <= prev) fail('challenges', `${c.id}: Stufe ${l.level} muss schwerer sein als Stufe ${l.level - 1}`);
    }
  });
}

// Mannschafts-Challenges
for (const t of content['team-challenges'] || []) {
  const c = t.contribution || {};
  if (!['manuell', 'trainingseinheiten'].includes(c.source)) fail('team-challenges', `${t.id}: unbekannte Quelle „${c.source}“`);
  if (!(c.min >= 0 && c.max >= c.min)) fail('team-challenges', `${t.id}: contribution.min/max ungültig`);
  if (!(t.goal > 0)) fail('team-challenges', `${t.id}: goal fehlt`);
  const ms = t.milestones || [];
  if (ms.some((x, i) => i > 0 && x <= ms[i - 1]) || ms[ms.length - 1] !== t.goal) fail('team-challenges', `${t.id}: Meilensteine müssen aufsteigen und mit dem Ziel enden`);
  if (!t.period || !/^\d{4}-\d{2}-\d{2}$/.test(t.period.from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(t.period.to || '') || t.period.from > t.period.to) fail('team-challenges', `${t.id}: Zeitraum ungültig`);
}

// Übungen: Pflichtfelder laut Lastenheft A 4.3
for (const e of content.exercises || []) {
  for (const field of ['name', 'description', 'goal', 'difficulty']) if (!e[field]) fail('exercises', `${e.id}: ${field} fehlt`);
  if (!['technik', 'fitness'].includes(e.area)) fail('exercises', `${e.id}: area muss „technik“ oder „fitness“ sein`);
  if (!Array.isArray(e.materials)) fail('exercises', `${e.id}: materials fehlt`);
  if (!(e.durationSeconds > 0)) fail('exercises', `${e.id}: durationSeconds fehlt`);
  if (!Array.isArray(e.steps) || !e.steps.length) fail('exercises', `${e.id}: Durchführung (steps) fehlt`);
  if (!Array.isArray(e.hints) || !e.hints.length) fail('exercises', `${e.id}: Hinweise (hints) fehlen`);
  if (![1, 2, 3].includes(e.difficulty)) fail('exercises', `${e.id}: difficulty muss 1, 2 oder 3 sein`);
}
// Technik-Einheiten beginnen mit Aufwärmen
for (const plan of content['training-plans'] || []) {
  const first = (plan.blocks || [])[0];
  if (plan.area === 'technik' && first && !first.exerciseId.startsWith('aufwaermen-')) fail('training-plans', `${plan.id}: Technik-Einheit muss mit Aufwärmen beginnen`);
  if (!['technik', 'fitness'].includes(plan.area)) fail('training-plans', `${plan.id}: unbekannter Bereich`);
}

// Abzeichen: bekannte Regeln
const { KNOWN_RULES } = await import('../shared/js/progress/badges.js');
for (const b of content.badges || []) {
  if (!KNOWN_RULES.includes(b.rule && b.rule.type)) fail('badges', `${b.id}: unbekannte Regel „${b.rule && b.rule.type}“`);
  if (!b.symbol) fail('badges', `${b.id}: symbol fehlt`);
  if (!b.description) fail('badges', `${b.id}: description fehlt`);
}

// Optik (Saison-Belohnungen)
const KINDS = ['rahmen', 'hintergrund', 'titel', 'symbol'];
const cosmeticIds = idsOf('cosmetics');
for (const c of content.cosmetics || []) {
  if (!KINDS.includes(c.kind)) fail('cosmetics', `${c.id}: unbekannte Art „${c.kind}“`);
  if (c.kind === 'symbol' && !c.value) fail('cosmetics', `${c.id}: Symbol ohne value`);
}
for (const kind of ['rahmen', 'hintergrund']) {
  if (!(content.cosmetics || []).some((c) => c.kind === kind && c.default)) fail('cosmetics', `kein Standard für ${kind}`);
}

// Saison-Pass
const { seasonWeeks, TASK_TYPES } = await import('../shared/js/progress/season.js');
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const POINTS = { leicht: 100, mittel: 150, schwer: 200 };
const checkTask = (where, t) => {
  if (!t || !SLUG.test(t.id || '')) fail('season', `${where}: Aufgabe ohne gültige id`);
  if (!TASK_TYPES.includes(t.type)) fail('season', `${where}/${t.id}: unbekannter Aufgabentyp „${t.type}“`);
  if (POINTS[t.difficulty] !== t.points) fail('season', `${where}/${t.id}: Punkte passen nicht zur Schwierigkeit`);
  if (!t.text) fail('season', `${where}/${t.id}: text fehlt`);
  if (t.type === 'challenge' && !challengeIds.has(t.challengeId)) fail('season', `${where}/${t.id}: unbekannte Challenge „${t.challengeId}“`);
  if (t.type === 'training-bereich' && !['technik', 'fitness'].includes(t.area)) fail('season', `${where}/${t.id}: Bereich fehlt`);
  if (t.type === 'training-dauer' && ![5, 10, 20].includes(t.duration)) fail('season', `${where}/${t.id}: Dauer muss 5, 10 oder 20 sein`);
  if (t.type === 'training-minuten' && !(t.minutes > 0)) fail('season', `${where}/${t.id}: minutes fehlt`);
};
for (const s of content.season || []) {
  if (!DAY.test(s.from || '') || !DAY.test(s.to || '') || s.from > s.to) { fail('season', `${s.id}: Zeitraum ungültig`); continue; }
  if (!(s.levels > 0)) fail('season', `${s.id}: levels fehlt`);
  const levels = (s.rewards || []).map((r) => r.level);
  if (new Set(levels).size !== levels.length || levels.some((l) => l < 1 || l > s.levels)) fail('season', `${s.id}: Belohnungsstufen ungültig`);
  for (const r of s.rewards || []) {
    if (r.reward.startsWith('badge:')) { if (!badgeIds.has(r.reward.slice(6))) fail('season', `${s.id}: unbekanntes Abzeichen „${r.reward}“`); }
    else if (!cosmeticIds.has(r.reward)) fail('season', `${s.id}: unbekannte Belohnung „${r.reward}“`);
  }
  const weeks = new Set(seasonWeeks(s));
  for (const [week, tasks] of Object.entries(s.weeks || {})) {
    if (!weeks.has(week)) fail('season', `${s.id}: Woche ${week} ist kein Montag innerhalb der Saison`);
    if (!Array.isArray(tasks) || tasks.length !== 3) fail('season', `${s.id}: Woche ${week} braucht genau 3 Aufgaben`);
    for (const t of tasks || []) checkTask(`${s.id}/${week}`, t);
  }
}
const seasonFile = JSON.parse(await readFile(join(ROOT, 'content', 'season.json'), 'utf8').catch(() => '{}'));
if (!Array.isArray(seasonFile.templates) || seasonFile.templates.length < 3) fail('season', 'templates: mindestens 3 Vorlagen nötig');
for (const t of seasonFile.templates || []) checkTask('templates', t);

if (errors.length) {
  console.error(`Inhaltsprüfung: ${errors.length} Fehler\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Inhaltsprüfung bestanden (${TYPES.map((t) => `${t}: ${(content[t] || []).length}`).join(', ')})`);
