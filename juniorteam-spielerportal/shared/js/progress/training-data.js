/**
 * Datenzugriff des Trainingscoachs: Einheiten starten, Übungen abhaken,
 * abschließen oder abbrechen. Jede Änderung wird sofort gespeichert.
 */
import { getAll } from '../storage/db.js';
import { getActiveProfile, saveRecord } from '../storage/repositories.js';
import { loadContent } from '../content.js';
import { nowIso } from '../ids.js';
import { awardBadges } from './arena-data.js';

export async function loadTrainingContent() {
  const [exercises, plans] = await Promise.all([loadContent('exercises'), loadContent('training-plans')]);
  const active = (x) => (x.status || 'aktiv') === 'aktiv';
  return {
    exercises: exercises.items.filter(active),
    exercisesById: new Map(exercises.items.map((e) => [e.id, e])), // auch archivierte, für alte Trainings
    plans: plans.items.filter(active),
    plansById: new Map(plans.items.map((p) => [p.id, p])),
    contentVersion: plans.contentVersion,
  };
}

export async function loadSessions() {
  const profile = await getActiveProfile();
  const sessions = (await getAll('trainingSessions'))
    .filter((s) => s.profileId === profile.id && !s.deleted)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  return { profile, sessions, running: sessions.find((s) => s.status === 'laufend') || null };
}

export async function getSession(id) {
  const { sessions } = await loadSessions();
  return sessions.find((s) => s.id === id) || null;
}

export async function startSession(plan, contentVersion) {
  const { profile, running } = await loadSessions();
  if (running) await saveRecord('trainingSessions', { ...running, status: 'abgebrochen', abortReason: 'sonstiges', finishedAt: nowIso() });
  return saveRecord('trainingSessions', {
    profileId: profile.id,
    planId: plan.id,
    area: plan.area,
    durationMinutes: plan.durationMinutes,
    contentVersion,
    status: 'laufend',
    abortReason: null,
    blocks: plan.blocks.map((b) => ({ exerciseId: b.exerciseId, durationSeconds: b.durationSeconds, done: false, doneAt: null })),
    currentIndex: 0,
    startedAt: nowIso(),
    finishedAt: null,
    feeling: null,
  });
}

export async function updateSession(session, changes) {
  return saveRecord('trainingSessions', { ...session, ...changes });
}

export async function setBlockDone(session, index, done) {
  const blocks = session.blocks.map((b, i) => (i === index ? { ...b, done, doneAt: done ? nowIso() : null } : b));
  return updateSession(session, { blocks });
}

/** Schließt ab und vergibt Abzeichen. */
export async function finishSession(session) {
  const saved = await updateSession(session, { status: 'abgeschlossen', finishedAt: nowIso() });
  const badges = await awardBadges();
  return { session: saved, badges };
}

export async function abortSession(session, reason) {
  return updateSession(session, { status: 'abgebrochen', abortReason: reason, finishedAt: nowIso() });
}
