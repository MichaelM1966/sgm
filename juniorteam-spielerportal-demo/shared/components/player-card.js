import { h } from '../js/dom.js';
import { avatarSymbol } from '../js/profile/avatars.js';
import { POSITIONS } from '../js/progress/card.js';

const positionName = (id) => (POSITIONS.find((p) => p.id === id) || {}).name || null;

/**
 * Spielerkarte (eigene Gestaltung). Vorderseite: Werte; Rückseite: wie die
 * Werte entstehen und was als Nächstes hilft. Umdrehen per Knopf.
 * @param {{profile, card, look: {frame, background, title}, cosmeticsById}} p
 */
export function playerCardView({ profile, card, look, cosmeticsById }) {
  const titleName = look.title ? cosmeticsById.get(look.title)?.name : null;
  const name = profile.nickname || 'Spieler';
  const form = card.form === 'aktiv' ? { symbol: '↑', text: 'in Form' } : { symbol: '→', text: 'Pause' };

  const front = h('div', { class: 'player-card__face' },
    h('div', { class: 'player-card__top' },
      h('div', { class: 'player-card__overall', 'aria-label': `Gesamtwert ${card.overall}` },
        h('span', { class: 'player-card__overall-value' }, String(card.overall)),
        h('span', { class: 'player-card__overall-label' }, 'Gesamt')),
      h('span', { class: 'player-card__avatar', 'aria-hidden': 'true' }, avatarSymbol(profile.avatar)),
      h('span', { class: 'player-card__form', title: `Form: ${form.text}` },
        h('span', { 'aria-hidden': 'true' }, form.symbol), h('span', { class: 'small' }, form.text))),
    h('p', { class: 'player-card__name' }, name),
    h('p', { class: 'player-card__meta' }, [titleName, positionName(profile.position)].filter(Boolean).join(' · ') || 'Juniorteam Sechta'),
    h('ul', { class: 'player-card__stats' }, card.attributes.map((a) => h('li', { class: 'player-card__stat', 'data-attr': a.id },
      h('span', { class: 'player-card__stat-value' }, String(a.value)),
      h('span', { class: 'player-card__stat-name' }, a.name)))));

  const lowest = [...card.attributes].sort((a, b) => a.value - b.value)[0];
  const back = h('div', { class: 'player-card__face player-card__back', hidden: true },
    h('p', { class: 'player-card__name' }, 'So entstehen deine Werte'),
    h('ul', { class: 'player-card__explain' }, card.attributes.map((a) => h('li', {},
      h('strong', {}, `${a.name} ${a.value}: `),
      [
        a.minutes ? `${a.minutes} Min. Training (+${a.training})` : 'noch kein Training',
        ...a.levels.filter((l) => l.level).map((l) => `${l.levelName} bei ${l.name} (+${l.level * 3})`),
      ].join(', ')))),
    h('p', { class: 'small' }, `Tipp: Für ${lowest.name} hilft ein Training mit ${lowest.tip}.`),
    h('p', { class: 'small' }, 'Werte steigen durch abgehakte Übungen und Challenge-Stufen. Sie sinken nie.'));

  const flip = h('button', { type: 'button', class: 'btn btn--link player-card__flip', 'aria-pressed': 'false', 'data-action': 'flip-card' }, 'Karte umdrehen');
  flip.addEventListener('click', () => {
    const showBack = front.hidden === false;
    front.hidden = showBack;
    back.hidden = !showBack;
    flip.setAttribute('aria-pressed', String(showBack));
    flip.textContent = showBack ? 'Zur Vorderseite' : 'Karte umdrehen';
  });

  return h('div', { class: 'player-card-wrap' },
    h('section', { class: `player-card pc-${look.frame} pc-${look.background}`, 'aria-label': `Spielerkarte von ${name}` }, front, back),
    flip);
}

function miniText(card) {
  const best = [...card.attributes].sort((a, b) => b.value - a.value)[0];
  if (card.attributes.every((a) => a.value === best.value)) return `Alle Werte bei ${best.value} – trainiere, dann steigen sie!`;
  return `Deine Stärke: ${best.name} ${best.value}`;
}

/** Kleine Karte für die Startseite. */
export function playerCardMini({ profile, card, look, href }) {
  return h('a', { class: `card player-card-mini pc-${look.background}`, href, 'aria-label': `Meine Spielerkarte, Gesamtwert ${card.overall}` },
    h('span', { class: 'player-card-mini__avatar', 'aria-hidden': 'true' }, avatarSymbol(profile.avatar)),
    h('span', { class: 'player-card-mini__main' },
      h('span', { class: 'player-card-mini__title' }, 'Meine Spielerkarte'),
      h('span', { class: 'player-card-mini__stats' }, miniText(card))),
    h('span', { class: 'player-card-mini__overall' }, String(card.overall)));
}
