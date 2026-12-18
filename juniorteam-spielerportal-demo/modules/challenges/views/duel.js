/** Challenge-Duelle: Übersicht, Gegner per Code, Duell eintragen, Punkteregel. */
import { h, appendChildren } from '../../../shared/js/dom.js';
import { card } from '../../../shared/components/card.js';
import { notice } from '../../../shared/components/notice.js';
import { progressBar } from '../../../shared/components/progress.js';
import { numberInput } from '../../../shared/components/number-input.js';
import { saveResult } from '../../../shared/js/progress/arena-data.js';
import { loadPlayerState, snapshot, describeChanges } from '../../../shared/js/progress/season-data.js';
import { weekKeyOf } from '../../../shared/js/progress/season.js';
import { formatValue } from '../../../shared/js/progress/stats.js';
import { avatarSymbol } from '../../../shared/js/profile/avatars.js';
import {
  DUEL_RULES, duelPoints, duelOutcome, duelChallenges, makeDuelCode, parseDuelCode, codeName,
  scoreDuels, knownOpponents, duelRecord,
} from '../../../shared/js/progress/duel.js';
import { backLink } from './common.js';

/** Demo-Mitspieler (nur in der Demo gesetzt, siehe demo/clock.js). */
const demoMates = (myOvr) => (Array.isArray(globalThis.JT_DEMO_TEAMMATES) ? globalThis.JT_DEMO_TEAMMATES : [])
  .map((m) => ({ nick: m.nick, avatar: m.avatar, ovr: Math.max(40, Math.min(99, myOvr + m.delta)) }));

function relation(myOvr, ovr) {
  if (ovr > myOvr) return 'stärker als du';
  if (ovr < myOvr) return 'schwächer als du';
  return 'gleich stark';
}

const codeFor = (o) => makeDuelCode({ nickname: o.nick, avatar: o.avatar, ovr: o.ovr });

async function duelState() {
  const player = await loadPlayerState();
  const myOvr = player.card.overall;
  const myName = codeName(player.profile.nickname);
  const scored = scoreDuels(player.arena.results, weekKeyOf);
  const week = weekKeyOf(new Date());
  const thisWeek = scored.filter((d) => d.week === week);
  const weekPoints = thisWeek.reduce((s, d) => s + d.points, 0);
  const countVs = (nick) => thisWeek.filter((d) => d.result.duel.opponent.nick === nick).length;
  const opponents = new Map();
  for (const o of [...demoMates(myOvr), ...knownOpponents(player.arena.results)]) if (o.nick !== myName) opponents.set(o.nick, o);
  return { player, myOvr, myName, scored, thisWeek, weekPoints, countVs, opponents: [...opponents.values()].sort((a, b) => b.ovr - a.ovr) };
}

function outcomeText(d) {
  return { sieg: 'Sieg', niederlage: 'Niederlage', unentschieden: 'Unentschieden' }[d.outcome];
}

export async function duelsView() {
  const s = await duelState();
  const { player, myOvr, myName } = s;
  let myCode = null;
  try { myCode = makeDuelCode({ nickname: player.profile.nickname, avatar: player.profile.avatar, ovr: myOvr }); } catch { myCode = null; }

  const opponentRows = s.opponents.map((o) => {
    const win = duelPoints(myOvr, o.ovr, 'sieg');
    const full = s.countVs(o.nick) >= DUEL_RULES.perOpponentPerWeek;
    const cls = o.ovr > myOvr ? 'hi' : o.ovr === myOvr ? 'mid' : 'lo';
    return h('a', { class: `duel-opp${full ? ' duel-opp--full' : ''}`, href: `#/duell/${codeFor(o)}`, 'data-opponent': o.nick },
      h('span', { class: 'duel-opp__av', 'aria-hidden': 'true' }, avatarSymbol(o.avatar)),
      h('span', { class: 'duel-opp__name' }, o.nick, h('small', {}, full ? 'zählt diese Woche nicht mehr' : relation(myOvr, o.ovr))),
      h('span', { class: 'duel-opp__ovr', title: 'Kartenwert' }, String(o.ovr)),
      h('span', { class: `duel-opp__pts duel-opp__pts--${cls}` }, full ? '–' : `+${win}`, h('small', {}, 'bei Sieg')));
  });

  const rec = duelRecord(player.arena.results);
  const last = [...s.scored].reverse().slice(0, 5).map((d) => {
    const c = player.arena.challenges.find((x) => x.id === d.result.challengeId);
    const r = d.result;
    return h('li', { class: 'duel-history__item' },
      h('span', {}, `${outcomeText(r.duel)} gegen ${r.duel.opponent.nick}`, h('small', {}, c ? `${c.name} · ${formatValue(c, r.value)} : ${formatValue(c, r.duel.opponentValue)}` : '')),
      h('strong', {}, `+${d.points}`));
  });

  return h('div', { class: 'duel-view' },
    backLink('#/', 'Challenges'),
    h('h1', {}, '⚔️ Duelle'),
    h('p', { class: 'muted' }, 'Fordere einen Mitspieler in einer Challenge heraus. Gegen Stärkere gibt es mehr Punkte für deinen Saison-Pass.'),
    myCode
      ? h('section', { class: 'card duel-code' },
        h('span', { class: 'duel-code__label' }, 'Dein Duell-Code'),
        h('strong', { class: 'duel-code__value', 'data-my-code': myCode }, myCode),
        h('span', { class: 'small muted' }, `Kartenwert ${myOvr}. Dein Gegner tippt diesen Code bei sich ein.`))
      : h('div', { class: 'duel-nocode' },
        notice('Gib deiner Karte zuerst einen Spitznamen, dann bekommst du deinen Duell-Code.', { type: 'info' }),
        h('a', { class: 'btn btn--block btn--secondary', href: '#/ich', 'data-action': 'to-card' }, 'Zur Karte')),
    progressBar({ value: s.weekPoints, max: DUEL_RULES.weeklyCap, label: 'Duellpunkte diese Woche', valueText: `${s.weekPoints} / ${DUEL_RULES.weeklyCap}` }),
    h('h2', { class: 'section-title' }, 'Wen forderst du heraus?'),
    opponentRows.length ? h('div', { class: 'duel-opps' }, opponentRows) : h('p', { class: 'muted' }, 'Noch keine Gegner. Lass dir den Duell-Code eines Mitspielers zeigen.'),
    h('a', { class: 'btn btn--block btn--secondary', href: '#/duelle/neu', 'data-action': 'new-opponent' }, '＋ Gegner per Code hinzufügen'),
    rec.total ? h('section', { class: 'card duel-record' },
      h('h2', { class: 'card__title' }, 'Deine Bilanz'),
      h('p', {}, `${rec.total} ${rec.total === 1 ? 'Duell' : 'Duelle'} · ${rec.wins} Siege · ${rec.draws} Unentschieden · ${rec.losses} Niederlagen`),
      h('p', { class: 'small muted' }, rec.giant >= DUEL_RULES.giantSlayerWins
        ? '🗡️ Titel „Riesentöter“ freigeschaltet – wähle ihn auf deiner Karte.'
        : `🗡️ Riesentöter: ${rec.giant} von ${DUEL_RULES.giantSlayerWins} Siegen gegen Stärkere`),
      h('ul', { class: 'duel-history' }, last)) : null,
    card({ title: 'So zählen die Punkte', text: 'Sieg, Unterschied im Kartenwert, Wochengrenzen', href: '#/duelle/regel', className: 'duel-rules-link' }));
}

export async function duelNewView() {
  const root = h('div', { class: 'duel-new' });
  const message = h('div', { 'aria-live': 'polite' });
  const input = h('input', { id: 'duel-code', class: 'input input--code', type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'z. B. KOBRA-81-K-CA', maxlength: 30 });
  function go() {
    try {
      const o = parseDuelCode(input.value);
      location.hash = `#/duell/${codeFor(o)}`;
    } catch (err) {
      message.replaceChildren(notice(err.message, { type: 'error' }));
    }
  }
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  const mates = demoMates((await loadPlayerState()).card.overall);
  return appendChildren(root,
    backLink('#/duelle', 'Duelle'),
    h('h1', {}, 'Gegner hinzufügen'),
    h('p', { class: 'muted' }, 'Dein Gegner öffnet bei sich „Duelle“ und zeigt dir seinen Duell-Code. Tipp ihn hier ab – ohne Internet.'),
    h('div', { class: 'field' }, h('label', { class: 'field__label', for: 'duel-code' }, 'Duell-Code'), input),
    message,
    h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'check-code', onclick: go }, 'Weiter'),
    mates.length ? h('section', { class: 'card demo-codes' },
      h('h2', { class: 'card__title' }, 'Nur in der Demo: Codes zum Ausprobieren'),
      h('ul', {}, mates.map((o) => h('li', {}, `${avatarSymbol(o.avatar)} ${o.nick}: `, h('code', {}, codeFor(o)))))) : null);
}

export async function duelView({ code }) {
  let opponent;
  try { opponent = parseDuelCode(code); } catch (err) {
    return h('div', {}, backLink('#/duelle', 'Duelle'), h('h1', {}, 'Duell'), notice(err.message, { type: 'error' }));
  }
  const s = await duelState();
  const { player, myOvr } = s;
  if (opponent.nick === s.myName) {
    return h('div', {}, backLink('#/duelle', 'Duelle'), h('h1', {}, 'Duell'), notice('Das ist dein eigener Code. Lass dir den Code deines Gegners zeigen.', { type: 'info' }));
  }
  const challenges = duelChallenges(player.arena.challenges);
  let chosen = challenges[0];
  const root = h('div', { class: 'duel-start' });
  const message = h('div', { 'aria-live': 'polite' });
  const winPts = duelPoints(myOvr, opponent.ovr, 'sieg');
  const losePts = duelPoints(myOvr, opponent.ovr, 'niederlage');
  const full = s.countVs(opponent.nick) >= DUEL_RULES.perOpponentPerWeek;
  const underdog = opponent.ovr > myOvr;
  const favorite = opponent.ovr < myOvr;

  const inputs = h('div', { class: 'duel-inputs' });
  let mineInput;
  let theirsInput;
  function renderInputs() {
    const m = chosen.metric;
    const start = m.better === 'niedriger' ? Math.round(m.max / 4) : 0;
    mineInput = numberInput({ id: 'duel-mine', label: `Dein Ergebnis (${m.label})`, value: start, min: m.min, max: m.max, step: m.step || 1 });
    theirsInput = numberInput({ id: 'duel-theirs', label: `Ergebnis von ${opponent.nick} (${m.label})`, value: start, min: m.min, max: m.max, step: m.step || 1 });
    inputs.replaceChildren(
      h('p', { class: 'small muted' }, `${chosen.shortText}${m.better === 'niedriger' ? ' Weniger ist besser.' : ''}`),
      mineInput, theirsInput);
  }
  const choiceButtons = challenges.map((c) => h('button', {
    type: 'button', class: 'toggle', 'aria-pressed': String(c === chosen), 'data-challenge': c.id,
    onclick: () => {
      chosen = c;
      for (const b of choiceButtons) b.setAttribute('aria-pressed', String(b.dataset.challenge === c.id));
      renderInputs();
    },
  }, c.name));
  renderInputs();

  const confirm = h('input', { type: 'checkbox', id: 'duel-confirm', class: 'checkbox' });

  async function save() {
    const mine = mineInput.getValue();
    const theirs = theirsInput.getValue();
    if (mine === null || theirs === null) { message.replaceChildren(notice('Bitte beide Ergebnisse eintragen.', { type: 'error' })); return; }
    if (!confirm.checked) { message.replaceChildren(notice(`Bitte bestätigen, dass ${opponent.nick} das Ergebnis gesehen hat.`, { type: 'error' })); return; }
    try {
      const outcome = duelOutcome(chosen, mine, theirs);
      const before = await snapshot().catch(() => null);
      const saved = await saveResult(chosen, {
        value: mine,
        note: `Duell gegen ${opponent.nick}`,
        duel: { opponent: { nick: opponent.nick, avatar: opponent.avatar, ovr: opponent.ovr }, myOvr, opponentValue: theirs, outcome },
      });
      const after = before ? await snapshot().catch(() => null) : null;
      root.replaceWith(await duelFeedback(saved.record, chosen, opponent, before && after ? describeChanges(before, after) : []));
      window.scrollTo(0, 0);
    } catch (err) {
      if (!(err instanceof RangeError)) console.error(err);
      message.replaceChildren(notice(err instanceof RangeError ? err.message : 'Das Duell konnte nicht gespeichert werden.', { type: 'error' }));
    }
  }

  const tier = (ovr) => (ovr >= 80 ? 'holo' : ovr >= 70 ? 'gold' : 'silver');
  const vsCard = (symbol, name, ovr, mine) => h('div', { class: `duel-vs__card duel-vs__card--${tier(ovr)}${mine ? ' duel-vs__card--me' : ''}` },
    h('div', { class: 'duel-vs__in' }, h('span', { class: 'duel-vs__face', 'aria-hidden': 'true' }, symbol), h('span', { class: 'duel-vs__name' }, name), h('span', { class: 'duel-vs__ovr' }, String(ovr))));

  return appendChildren(root,
    backLink('#/duelle', 'Duelle'),
    h('h1', {}, underdog ? 'Duell · Außenseiter' : favorite ? 'Duell · Favorit' : 'Duell'),
    h('div', { class: 'duel-vs' },
      vsCard(avatarSymbol(player.profile.avatar), s.myName || 'DU', myOvr, true),
      h('span', { class: 'duel-vs__vs' }, 'VS'),
      vsCard(avatarSymbol(opponent.avatar), opponent.nick, opponent.ovr, false)),
    h('div', { class: 'duel-stake' },
      h('div', {}, 'Du gewinnst', h('strong', { class: underdog ? 'hi' : favorite ? 'lo' : 'mid', 'data-stake': 'win' }, full ? '0' : `+${winPts}`), underdog ? 'Außenseiter-Sieg' : favorite ? 'Favoriten-Sieg' : 'Sieg'),
      h('div', {}, `${opponent.nick} gewinnt`, h('strong', { class: 'lo', 'data-stake': 'lose' }, full ? '0' : `+${losePts}`), losePts ? 'Mut-Punkte für dich' : 'du verlierst nichts')),
    full ? notice(`Gegen ${opponent.nick} hast du diese Woche schon ${DUEL_RULES.perOpponentPerWeek} Duelle gezählt. Dieses Duell bringt keine Punkte – fordere jemand anderen heraus!`, { type: 'info' }) : null,
    h('div', { class: 'field' },
      h('span', { class: 'field__label', id: 'duel-challenge-label' }, 'Welche Challenge? (Der Gegner darf einmal tauschen.)'),
      h('div', { class: 'toggle-row toggle-row--wrap', role: 'group', 'aria-labelledby': 'duel-challenge-label' }, choiceButtons)),
    inputs,
    h('label', { class: 'check-row', for: 'duel-confirm' }, confirm, h('span', {}, `${opponent.nick} hat das Ergebnis gesehen und trägt das Duell auch bei sich ein.`)),
    message,
    h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'save-duel', onclick: save }, 'Duell speichern'));
}

async function duelFeedback(record, challenge, opponent, progress) {
  const player = await loadPlayerState();
  const scored = scoreDuels(player.arena.results, weekKeyOf).find((d) => d.result.id === record.id);
  const d = record.duel;
  const diff = opponent.ovr - d.myOvr;
  const raw = scored ? scored.raw : duelPoints(d.myOvr, opponent.ovr, d.outcome);
  const points = scored ? scored.points : raw;
  const rows = [];
  if (d.outcome === 'sieg') {
    rows.push(['Sieg', String(DUEL_RULES.base)]);
    if (diff !== 0) rows.push([`${opponent.nick} ist ${Math.abs(diff)} ${diff > 0 ? 'stärker' : 'schwächer'} (${Math.abs(diff)} × ${DUEL_RULES.perPoint})`, `${diff > 0 ? '+' : '−'}${Math.abs(diff) * DUEL_RULES.perPoint}`]);
    const unclamped = DUEL_RULES.base + DUEL_RULES.perPoint * diff;
    if (unclamped !== raw) rows.push([raw === DUEL_RULES.max ? 'Höchstens' : 'Mindestens', String(raw)]);
  } else {
    rows.push([d.outcome === 'unentschieden' ? 'Unentschieden' : 'Niederlage', '0']);
    if (raw) rows.push(['Mut-Punkte, weil dein Gegner stärker war', `+${raw}`]);
  }
  if (scored && scored.limited === 'gegner') rows.push([`Schon ${DUEL_RULES.perOpponentPerWeek} Duelle gegen ${opponent.nick} diese Woche`, 'zählt nicht']);
  if (scored && scored.limited === 'woche') rows.push([`Wochengrenze ${DUEL_RULES.weeklyCap} Duellpunkte`, `zählt ${points}`]);
  rows.push(['Gesamt', `+${points}`]);

  const kicker = d.outcome === 'sieg' ? (diff > 0 ? `Außenseiter-Sieg gegen ${opponent.nick}!` : `Du schlägst ${opponent.nick}`)
    : d.outcome === 'unentschieden' ? `Unentschieden gegen ${opponent.nick}` : `Knapp verloren gegen ${opponent.nick}`;
  const rec = duelRecord(player.arena.results);
  const season = player.season && player.season.state === 'laeuft' ? player.season.progress : null;
  return h('div', { class: 'duel-result' },
    h('section', { class: `duel-burst duel-burst--${d.outcome}`, role: 'status' },
      h('span', { class: 'duel-burst__kicker' }, kicker),
      h('strong', { class: 'duel-burst__points', 'data-points': String(points) }, `+${points}`),
      h('span', { class: 'muted' }, d.outcome === 'sieg' ? 'Punkte für deinen Saison-Pass' : 'Kopf hoch – fordere eine Revanche!'),
      h('span', { class: 'small muted' }, `${challenge.name}: ${formatValue(challenge, record.value)} : ${formatValue(challenge, d.opponentValue)}`)),
    h('section', { class: 'card duel-calc' }, rows.map(([label, value]) => h('div', { class: 'duel-calc__row' }, h('span', {}, label), h('span', {}, value)))),
    season && season.level < season.maxLevel ? progressBar({ value: season.inLevel, max: season.perLevel, label: `Saison-Pass Stufe ${season.level}`, valueText: `noch ${season.perLevel - season.inLevel} Punkte bis Stufe ${season.level + 1}` }) : null,
    d.outcome === 'sieg' && diff > 0 ? notice(rec.giant >= DUEL_RULES.giantSlayerWins
      ? '🗡️ Titel „Riesentöter“ freigeschaltet! Du findest ihn unter Karte → Titel.'
      : `🗡️ Riesentöter: ${rec.giant} von ${DUEL_RULES.giantSlayerWins} Siegen gegen Stärkere`, { type: 'success' }) : null,
    progress.map((m) => notice(m.text, { type: m.type })),
    h('div', { class: 'btn-row' },
      h('a', { class: 'btn btn--block', href: '#/duelle', 'data-action': 'to-duels' }, 'Zu den Duellen'),
      h('button', {
        type: 'button', class: 'btn btn--block btn--secondary', 'data-action': 'rematch',
        onclick: async (e) => e.target.closest('.duel-result').replaceWith(await duelView({ code: codeFor(opponent) })),
      }, 'Revanche')));
}

export async function duelRulesView() {
  const diffs = [-10, -5, 0, 5, 10];
  const bars = diffs.map((d) => {
    const v = duelPoints(70, 70 + d, 'sieg');
    return h('div', { class: 'duel-bar' },
      h('span', { class: 'duel-bar__value' }, String(v)),
      h('span', { class: `duel-bar__fill duel-bar__fill--${d < 0 ? 'lo' : d === 0 ? 'mid' : 'hi'} duel-bar__fill--v${v}` }),
      h('span', { class: 'duel-bar__label' }, d === 0 ? 'gleich' : `${d > 0 ? '+' : ''}${d}`));
  });
  return h('div', { class: 'duel-rules' },
    backLink('#/duelle', 'Duelle'),
    h('h1', {}, 'So zählen die Punkte'),
    h('p', {}, 'Wer ein Duell gewinnt, bekommt Punkte für den Saison-Pass. Je stärker der Gegner (Kartenwert), desto mehr.'),
    h('div', { class: 'duel-bars', role: 'img', 'aria-label': 'Punkte für einen Sieg: 10 Punkte schwächerer Gegner 5, 5 schwächer 10, gleich stark 20, 5 stärker 30, 10 stärker 40' }, bars),
    h('p', { class: 'small muted duel-bars__caption' }, 'Unterschied im Kartenwert zum Gegner'),
    h('section', { class: 'card duel-calc' },
      [['Sieg gegen gleich Starken', `${DUEL_RULES.base}`],
        ['je Punkt Unterschied', `± ${DUEL_RULES.perPoint}`],
        ['mindestens / höchstens', `${DUEL_RULES.min} / ${DUEL_RULES.max}`],
        ['Niederlage oder Unentschieden', `0 (gegen Stärkere +${DUEL_RULES.underdogBonus})`],
        ['gleicher Gegner pro Woche', `höchstens ${DUEL_RULES.perOpponentPerWeek} Duelle zählen`],
        ['Duellpunkte pro Woche', `höchstens ${DUEL_RULES.weeklyCap}`]].map(([a, b]) => h('div', { class: 'duel-calc__row' }, h('span', {}, a), h('span', {}, b)))),
    h('ul', { class: 'small' },
      h('li', {}, 'Beide machen dieselbe Challenge, möglichst gleichzeitig. Ein Versuch pro Duell.'),
      h('li', {}, 'Beide tragen das Duell bei sich ein. Wer schummelt, macht das Spiel kaputt.'),
      h('li', {}, 'Dein eigenes Ergebnis zählt auch ganz normal für Rekorde und Stufen.'),
      h('li', {}, `Für ${DUEL_RULES.giantSlayerWins} Siege gegen Stärkere gibt es den Titel „Riesentöter“.`)));
}
