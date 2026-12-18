/** Challenge-Detail, Ergebnis eintragen, Rückmeldung nach dem Speichern. */
import { h, appendChildren } from '../../../shared/js/dom.js';
import { card, stat } from '../../../shared/components/card.js';
import { notice } from '../../../shared/components/notice.js';
import { progressBar } from '../../../shared/components/progress.js';
import { numberInput } from '../../../shared/components/number-input.js';
import { confirmDialog } from '../../../shared/components/confirm.js';
import { historyChart } from '../../../shared/components/history-chart.js';
import { loadArena, saveResult, deleteResult } from '../../../shared/js/progress/arena-data.js';
import { personalBest, challengeLevel, nextLevel, progressToNext, resultsFor, formatValue, levelFor } from '../../../shared/js/progress/stats.js';
import { backLink, formatDate, levelName, VARIANT_LABELS } from './common.js';
import { snapshot, describeChanges } from '../../../shared/js/progress/season-data.js';
import { weakestBest } from './overview.js';

function findChallenge(arena, id) {
  const c = arena.challenges.find((x) => x.id === id);
  if (!c) throw new Error('Diese Challenge gibt es nicht (mehr).');
  return c;
}

export async function challengeView({ id }) {
  const arena = await loadArena();
  const c = findChallenge(arena, id);
  const results = resultsFor(arena.results, c.id);
  const level = challengeLevel(c, arena.results);
  const next = nextLevel(c, level);
  const root = h('div', { class: 'challenge-detail' });

  const bestStats = c.variants
    ? c.variants.map((v) => stat(formatValue(c, personalBest(c, arena.results, v)), `Rekord ${VARIANT_LABELS[v] || v}`))
    : [stat(formatValue(c, personalBest(c, arena.results)), `Rekord (${c.metric.label})`), stat(level ? levelName(c, level) : '–', 'Stufe')];

  const progressBase = c.variants ? weakestBest(c, arena.results) : personalBest(c, arena.results);
  const levelsCard = card({ title: 'Stufen' },
    h('div', { class: 'chip-row' }, c.levels.map((l) => h('span', { class: `chip${level >= l.level ? ' chip--done' : ''}` },
      `${level >= l.level ? '✓ ' : ''}${l.name}: ${c.metric.better === 'niedriger' ? 'max. ' : ''}${formatValue(c, l.target)}`))),
    next ? progressBar({ value: progressToNext(c, progressBase, level), max: 100, label: `Bis ${next.name}`, valueText: `${progressToNext(c, progressBase, level)} %` })
      : h('p', { class: 'card__text' }, 'Alle Stufen geschafft – stark!'),
    c.variants ? h('p', { class: 'small muted' }, 'Die Stufe zählt, wenn du sie mit beiden Füßen schaffst.') : null);

  const howTo = card({ title: 'So geht’s' },
    h('ol', { class: 'steps' }, c.instructions.map((s) => h('li', {}, s))),
    c.materials && c.materials.length ? h('p', { class: 'small' }, `Du brauchst: ${c.materials.join(', ')}`) : null,
    (c.safety || []).map((s) => notice(s, { type: 'warning', role: 'note' })));

  const history = card({ title: 'Mein Verlauf' },
    results.length >= 2
      ? historyChart([...results].reverse().slice(-20), { label: `Verlauf ${c.name}`, format: (v) => formatValue(c, v), lowerIsBetter: c.metric.better === 'niedriger' })
      : null,
    results.length
      ? h('ul', { class: 'list-plain' }, results.slice(0, 15).map((r) => h('li', { class: 'entry' },
        h('div', { class: 'entry__main' },
          h('div', { class: 'entry__value' }, formatValue(c, r.value)),
          h('div', { class: 'small muted' }, [formatDate(r.performedAt), r.variant ? VARIANT_LABELS[r.variant] : null, r.note || null].filter(Boolean).join(' · '))),
        h('button', {
          type: 'button', class: 'btn btn--link', 'aria-label': `Ergebnis vom ${formatDate(r.performedAt)} löschen`,
          onclick: async () => {
            const ok = await confirmDialog({ title: 'Ergebnis löschen?', text: `${formatValue(c, r.value)} vom ${formatDate(r.performedAt)} wird gelöscht. Erreichte Abzeichen bleiben.`, confirmLabel: 'Löschen', danger: true });
            if (!ok) return;
            await deleteResult(r);
            root.replaceWith(await challengeView({ id }));
          },
        }, 'Löschen'))))
      : h('p', { class: 'card__text' }, 'Noch kein Ergebnis. Probier es aus!'));

  appendChildren(root, 
    backLink('#/', 'Alle Challenges'),
    h('h1', {}, c.name),
    h('p', { class: 'muted' }, c.shortText),
    h('div', { class: 'grid-2' }, bestStats),
    h('a', { class: 'btn btn--block', href: `#/challenge/${c.id}/eintragen`, 'data-action': 'enter-result' }, 'Ergebnis eintragen'),
    h('div', { class: 'section-gap' }),
    levelsCard, howTo, history);
  return root;
}

/* ---------- Ergebnis eintragen ---------- */

function stopwatch(onStop) {
  let start = null;
  let timer = null;
  const display = h('span', { class: 'stopwatch__time', 'aria-live': 'off' }, '0,0 s');
  const button = h('button', { type: 'button', class: 'btn btn--secondary', 'data-action': 'stopwatch' }, 'Start');
  const show = (ms) => { display.textContent = `${(ms / 1000).toFixed(1).replace('.', ',')} s`; };
  button.addEventListener('click', () => {
    if (start === null) {
      start = Date.now();
      timer = setInterval(() => show(Date.now() - start), 100);
      button.textContent = 'Stopp';
    } else {
      clearInterval(timer);
      const ms = Date.now() - start;
      show(ms);
      start = null;
      button.textContent = 'Neu starten';
      onStop(Math.round(ms / 100) / 10);
    }
  });
  const node = h('div', { class: 'stopwatch' }, display, button);
  node.stop = () => clearInterval(timer);
  return node;
}

export async function enterView({ id }) {
  const arena = await loadArena();
  const c = findChallenge(arena, id);
  const last = resultsFor(arena.results, c.id)[0];
  const root = h('div', { class: 'enter-result' });
  const message = h('div', { 'aria-live': 'polite' });
  let variant = c.variants ? null : undefined;

  const variantButtons = c.variants ? c.variants.map((v) => h('button', {
    type: 'button', class: 'toggle', 'aria-pressed': 'false', 'data-variant': v,
    onclick: () => {
      variant = v;
      for (const b of variantButtons) b.setAttribute('aria-pressed', String(b.dataset.variant === v));
    },
  }, VARIANT_LABELS[v] || v)) : [];

  const startValue = last ? last.value : (c.metric.better === 'niedriger' ? c.levels[0].target : 0);
  const input = numberInput({ id: 'result-value', label: c.metric.label, value: startValue, min: c.metric.min, max: c.metric.max, step: c.metric.step || 1 });
  const note = h('input', { id: 'result-note', class: 'input', type: 'text', maxlength: 200, autocomplete: 'off', placeholder: 'z. B. „mit links angefangen“' });
  const watch = c.metric.unit === 'sekunden' ? stopwatch((seconds) => input.setValue(seconds)) : null;

  async function save() {
    const value = input.getValue();
    if (value === null) { message.replaceChildren(notice('Bitte eine Zahl eingeben.', { type: 'error' })); return; }
    try {
      if (watch) watch.stop();
      const before = await snapshot().catch(() => null);
      const outcome = await saveResult(c, { value, variant, note: note.value.trim() });
      const after = before ? await snapshot().catch(() => null) : null;
      root.replaceWith(resultFeedback(c, outcome, variant, before && after ? describeChanges(before, after) : []));
    } catch (err) {
      if (!(err instanceof RangeError)) console.error(err);
      message.replaceChildren(notice(err instanceof RangeError ? err.message : 'Das Ergebnis konnte nicht gespeichert werden.', { type: 'error' }));
    }
  }

  appendChildren(root, 
    backLink(`#/challenge/${c.id}`, c.name),
    h('h1', {}, 'Ergebnis eintragen'),
    h('p', { class: 'muted' }, c.shortText),
    c.variants ? h('div', { class: 'field' },
      h('span', { class: 'field__label', id: 'variant-label' }, 'Mit welchem Fuß?'),
      h('div', { class: 'toggle-row', role: 'group', 'aria-labelledby': 'variant-label' }, variantButtons)) : null,
    watch ? h('div', { class: 'field' }, h('span', { class: 'field__label' }, 'Stoppuhr (freiwillig)'), watch) : null,
    input,
    h('div', { class: 'field' },
      h('label', { class: 'field__label', for: 'result-note' }, 'Notiz (freiwillig)'),
      note),
    message,
    h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'save-result', onclick: save }, 'Speichern'));
  return root;
}

function resultFeedback(c, outcome, variant, progress = []) {
  const { record, newRecord, firstResult, levelBefore, levelAfter, badges } = outcome;
  const levelUp = levelAfter > levelBefore;
  const headline = newRecord && !firstResult ? 'Neuer Rekord!' : firstResult ? 'Erstes Ergebnis gespeichert!' : 'Gespeichert!';
  const symbol = newRecord || levelUp ? '🎉' : '👍';
  const singleLevel = c.variants ? levelFor(c, record.value) : 0;
  return h('div', { class: 'result-feedback' },
    h('section', { class: 'card celebrate', role: 'status' },
      h('div', { class: 'celebrate__symbol', 'aria-hidden': 'true' }, symbol),
      h('h1', {}, headline),
      h('div', { class: 'celebrate__value' }, formatValue(c, record.value)),
      h('p', { class: 'muted' }, [c.metric.label, variant ? VARIANT_LABELS[variant] : null].filter(Boolean).join(' · ')),
      !newRecord ? h('p', {}, 'Dranbleiben lohnt sich – jeder Versuch zählt.') : null),
    levelUp ? notice(`Neue Stufe erreicht: ${levelName(c, levelAfter)}`, { type: 'success' }) : null,
    c.variants && !levelUp && singleLevel > levelAfter ? notice(`Mit diesem Fuß hast du schon ${levelName(c, singleLevel)} geschafft. Jetzt noch der andere!`, { type: 'info' }) : null,
    badges.map((b) => notice(`${b.symbol || '🏅'} Neues Abzeichen: ${b.name}`, { type: 'success' })),
    progress.map((m) => notice(m.text, { type: m.type })),
    h('div', { class: 'btn-row' },
      h('a', { class: 'btn btn--block', href: `#/challenge/${c.id}`, 'data-action': 'to-challenge' }, 'Zur Challenge'),
      h('button', {
        type: 'button', class: 'btn btn--block btn--secondary', 'data-action': 'again',
        onclick: async (e) => e.target.closest('.result-feedback').replaceWith(await enterView({ id: c.id })),
      }, 'Noch ein Versuch')));
}
