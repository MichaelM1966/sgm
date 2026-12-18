/** Mannschafts-Challenge: Teamfortschritt, eigener Beitrag, Austausch, Sammelstelle. */
import { h, appendChildren } from '../../../shared/js/dom.js';
import { card, stat } from '../../../shared/components/card.js';
import { notice } from '../../../shared/components/notice.js';
import { progressBar } from '../../../shared/components/progress.js';
import { numberInput } from '../../../shared/components/number-input.js';
import {
  loadArena, addTeamContribution, sendTeamContribution, importTeamStatus,
  importContributions, collectedFor, shareTeamStatus, ImportError,
} from '../../../shared/js/progress/arena-data.js';
import { sumAmounts, isRunning, aggregate, contributorsOverview } from '../../../shared/js/progress/team.js';
import { backLink, formatDate, formatDay, readFiles } from './common.js';

export async function teamView({ id }, flash = null) {
  const arena = await loadArena();
  const tc = arena.teamChallenges.find((t) => t.id === id);
  if (!tc) throw new Error('Diese Mannschafts-Challenge gibt es nicht (mehr).');
  const t = arena.team[tc.id];
  const root = h('div', { class: 'team-detail' });
  // Nur neu zeichnen, solange diese Ansicht noch angezeigt wird
  const rerender = async (message) => {
    const next = await teamView({ id }, message);
    if (root.isConnected) root.replaceWith(next);
  };
  const unit = tc.contribution.label;
  const fmt = (v) => v.toLocaleString('de-DE');

  const ownTotal = sumAmounts(t.own);
  const pending = t.own.filter((c) => !c.sentAt);
  const running = isRunning(tc);
  const reached = t.total >= tc.goal;

  /* Teamfortschritt */
  const progressCard = card({ title: 'Mannschaft' },
    progressBar({ value: Math.min(t.total, tc.goal), max: tc.goal, label: `Ziel: ${fmt(tc.goal)} ${unit}`, valueText: `${fmt(t.total)} / ${fmt(tc.goal)}` }),
    h('div', { class: 'chip-row' }, tc.milestones.map((m) => h('span', { class: `chip${t.total >= m ? ' chip--done' : ''}` }, `${t.total >= m ? '✓ ' : ''}${fmt(m)}`))),
    h('p', { class: 'small muted' }, t.status
      ? `Teamstand vom ${formatDate(t.status.statusAt)} · ${t.status.participants} dabei${t.total > t.status.total ? ' · plus deine neuen Beiträge' : ''}`
      : 'Noch kein Teamstand eingelesen. Du siehst nur deine eigenen Beiträge.'));

  /* Eigener Beitrag */
  const message = h('div', { 'aria-live': 'polite' });
  let amountInput = null;
  if (tc.contribution.source === 'manuell') {
    amountInput = numberInput({ id: 'team-amount', label: `Neue ${unit}`, value: tc.contribution.min, min: tc.contribution.min, max: tc.contribution.max, step: 1 });
  }
  async function add() {
    try {
      const badges = await addTeamContribution(tc, amountInput.getValue());
      await rerender({ type: 'success', text: `Beitrag gespeichert.${badges.length ? ` Neues Abzeichen: ${badges.map((b) => b.name).join(', ')}` : ''}` });
    } catch (err) {
      if (!(err instanceof RangeError)) console.error(err);
      message.replaceChildren(notice(err instanceof RangeError ? err.message : 'Der Beitrag konnte nicht gespeichert werden.', { type: 'error' }));
    }
  }
  async function send(method) {
    try {
      const outcome = await sendTeamContribution(tc, { method });
      if (outcome !== 'abgebrochen') await rerender({ type: 'success', text: outcome === 'geteilt' ? 'Beitrag geteilt. Danke!' : 'Beitrag als Datei gespeichert. Schick sie an die Sammelstelle.' });
    } catch (err) {
      message.replaceChildren(notice(err instanceof ImportError ? err.message : 'Der Beitrag konnte nicht erstellt werden.', { type: 'error' }));
    }
  }
  const ownCard = card({ title: 'Mein Beitrag' },
    h('div', { class: 'grid-2' }, stat(fmt(ownTotal), unit), stat(pending.length, 'noch nicht gesendet')),
    tc.contribution.source === 'manuell'
      ? [amountInput, h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'add-contribution', onclick: add, disabled: !running }, 'Beitrag eintragen')]
      : h('p', { class: 'card__text' }, 'Jedes abgeschlossene Training im Trainingscoach zählt automatisch als dein Beitrag.'),
    message,
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn btn--block btn--secondary', 'data-action': 'send-contribution', onclick: () => send('auto'), disabled: !t.own.length }, 'Beitrag senden'),
      h('button', { type: 'button', class: 'btn btn--link', 'data-action': 'send-contribution-download', onclick: () => send('download'), disabled: !t.own.length }, 'Beitrag als Datei herunterladen')),
    h('p', { class: 'small muted' }, 'Schick die Datei an die Sammelstelle (z. B. per Messenger direkt an den Trainer). Sie enthält deinen Spitznamen und deine Zahlen.'));

  /* Teamstand einlesen */
  const statusResult = h('div', { 'aria-live': 'polite' });
  const statusInput = h('input', { type: 'file', accept: '.json,application/json,text/plain', class: 'visually-hidden', 'data-testid': 'team-status-file' });
  statusInput.addEventListener('change', async () => {
    const [file] = await readFiles(statusInput);
    if (!file) return;
    try {
      const { updated, badges } = await importTeamStatus(file.text, tc);
      if (!updated) { statusResult.replaceChildren(notice('Diesen oder einen neueren Teamstand hast du schon.', { type: 'info' })); return; }
      await rerender({ type: 'success', text: `Teamstand eingelesen.${badges.length ? ` Neues Abzeichen: ${badges.map((b) => b.name).join(', ')}` : ''}` });
    } catch (err) {
      if (!(err instanceof ImportError)) console.error(err);
      statusResult.replaceChildren(notice(err instanceof ImportError ? err.message : 'Die Datei konnte nicht gelesen werden.', { type: 'error' }));
    }
  });
  const statusCard = card({ title: 'Teamstand einlesen', text: 'Die Sammelstelle schickt dir den aktuellen Teamstand als Datei.' },
    h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn btn--block btn--secondary', 'data-action': 'import-status', onclick: () => statusInput.click() }, 'Teamstand einlesen')),
    statusInput, statusResult);

  appendChildren(root, 
    backLink('#/', 'Challenge-Arena'),
    h('h1', {}, tc.name),
    h('p', { class: 'muted' }, tc.shortText),
    flash ? notice(flash.text, { type: flash.type }) : null,
    reached ? notice('Ziel erreicht! Super gemacht, Team! 🎉', { type: 'success' }) : null,
    !running ? notice(`Diese Challenge läuft vom ${formatDay(tc.period.from)} bis ${formatDay(tc.period.to)}.`, { type: 'info' }) : null,
    arena.collector ? await collectorCard(tc, rerender) : null,
    progressCard,
    ownCard,
    statusCard,
    card({ title: 'So funktioniert’s' },
      h('p', { class: 'card__text' }, tc.instructions),
      h('p', { class: 'small muted' }, `Zeitraum: ${formatDay(tc.period.from)} – ${formatDay(tc.period.to)}`)));
  return root;
}

/* ---------- Sammelstelle ---------- */

async function collectorCard(tc, rerender) {
  const collected = await collectedFor(tc);
  const agg = aggregate(tc, collected);
  const people = contributorsOverview(tc.id, collected);
  const report = h('div', { 'aria-live': 'polite' });
  const fileInput = h('input', { type: 'file', multiple: true, accept: '.json,application/json,text/plain', class: 'visually-hidden', 'data-testid': 'contributions-file' });

  fileInput.addEventListener('change', async () => {
    const files = await readFiles(fileInput);
    if (!files.length) return;
    const results = await importContributions(files, tc);
    const lines = results.map((r) => (r.ok
      ? notice(`${r.name}: ${r.nickname || 'ohne Spitznamen'} – ${r.neu} neu${r.aktualisiert ? `, ${r.aktualisiert} geändert` : ''}${r.neu + r.aktualisiert === 0 ? ' (schon eingelesen)' : ''}${r.skipped ? `, ${r.skipped} fehlerhaft übersprungen` : ''}`, { type: 'success' })
      : notice(`${r.name}: ${r.message}`, { type: 'error' })));
    const node = await collectorCard(tc, rerender);
    node.querySelector('.collector-report').replaceChildren(...lines);
    collectorRoot.replaceWith(node);
  });

  async function share(method) {
    try {
      const { outcome, flagged } = await shareTeamStatus(tc, { method });
      await rerender({
        type: 'success',
        text: `${outcome === 'geteilt' ? 'Teamstand geteilt' : 'Teamstand als Datei gespeichert'}: ${agg.total.toLocaleString('de-DE')} ${tc.contribution.label}.${flagged.length ? ` ${flagged.length} Einträge wurden nicht gezählt.` : ''}`,
      });
    } catch (err) {
      console.error(err);
      report.replaceChildren(notice('Der Teamstand konnte nicht erstellt werden.', { type: 'error' }));
    }
  }

  const collectorRoot = card({ title: 'Sammelstelle', className: 'collector' },
    h('p', { class: 'small muted' }, 'Nur auf diesem Gerät sichtbar. Hier liest du die Beiträge der Spieler ein und verschickst den Teamstand.'),
    h('div', { class: 'grid-2' }, stat(agg.total.toLocaleString('de-DE'), 'gezählt'), stat(agg.participants, 'Spieler dabei')),
    agg.flagged.length ? notice(`${agg.flagged.length} Einträge werden nicht gezählt (außerhalb des Zeitraums oder über ${tc.contribution.max} je Eintrag).`, { type: 'warning' }) : null,
    people.length ? h('ul', { class: 'list-plain', 'aria-label': 'Beiträge von' }, people.map((p) => h('li', { class: 'entry' },
      h('div', { class: 'entry__main' }, p.nickname || 'ohne Spitznamen'),
      h('span', { class: 'small muted' }, `${p.entries} ${p.entries === 1 ? 'Eintrag' : 'Einträge'}`)))) : h('p', { class: 'card__text' }, 'Noch keine Beiträge eingelesen.'),
    h('div', { class: 'collector-report', 'aria-live': 'polite' }),
    report,
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn btn--block btn--secondary', 'data-action': 'import-contributions', onclick: () => fileInput.click() }, 'Beiträge einlesen'),
      h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'share-status', onclick: () => share('auto') }, 'Teamstand teilen'),
      h('button', { type: 'button', class: 'btn btn--link', 'data-action': 'share-status-download', onclick: () => share('download') }, 'Teamstand als Datei herunterladen')),
    fileInput);
  return collectorRoot;
}
