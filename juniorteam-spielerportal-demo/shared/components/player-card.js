import { h } from '../js/dom.js';
import { avatarSymbol } from '../js/profile/avatars.js';
import { POSITIONS } from '../js/progress/card.js';
import { RANKS, seasonRank } from '../js/progress/season.js';

const positionName = (id) => (POSITIONS.find((p) => p.id === id) || {}).name || null;
const POSITION_SHORT = { tor: 'TW', abwehr: 'ABW', mittelfeld: 'MF', sturm: 'ST' };

/** Foto (nur auf diesem Gerät) oder Symbol als Rückfall. */
export function avatarView(profile, photo, cls) {
  return h('span', { class: `${cls}${photo ? ' has-photo' : ''}` }, photo ? h('img', { class: 'avatar-photo', src: photo, alt: '' }) : avatarSymbol(profile.avatar));
}

/** Kartenstufe nach Saison-Rang (Bronze bis Legende). */
export function cardTier(seasonLevel = 0) {
  return seasonRank(seasonLevel || 0);
}

/**
 * Spielerkarte (eigene Gestaltung). Vorderseite: Werte; Rückseite: wie die
 * Werte entstehen und was als Nächstes hilft. Umdrehen per Knopf.
 * @param {{profile, card, look: {frame, background, title, effect}, cosmeticsById}} p
 */
export function playerCardView({ profile, card, look, cosmeticsById, seasonLevel = 0, seasonName = null, photo = null }) {
  const tier = cardTier(seasonLevel);
  const titleName = look.title ? cosmeticsById.get(look.title)?.name : null;
  const name = profile.nickname || 'Spieler';
  const form = card.form === 'aktiv' ? { symbol: '↑', text: 'in Form' } : { symbol: '→', text: 'Pause' };

  const front = h('div', { class: 'player-card__face' },
    h('div', { class: 'player-card__top' },
      h('div', { class: 'player-card__overall', 'aria-label': `Gesamtwert ${card.overall}` },
        h('span', { class: 'player-card__overall-value' }, String(card.overall)),
        h('span', { class: 'player-card__overall-label' }, profile.position ? POSITION_SHORT[profile.position] : 'Gesamt')),
      h('span', { class: 'player-card__tier' }, tier.name),
      h('span', { class: 'player-card__form', title: `Form: ${form.text}` },
        h('span', { 'aria-hidden': 'true' }, form.symbol), h('span', { class: 'small' }, form.text))),
    h('div', { class: 'player-card__portrait', 'aria-hidden': 'true' }, avatarView(profile, photo, 'player-card__avatar')),
    h('p', { class: 'player-card__name' }, name),
    h('p', { class: 'player-card__meta' }, [titleName, positionName(profile.position)].filter(Boolean).join(' · ') || 'Juniorteam Sechta'),
    h('ul', { class: 'player-card__stats' }, card.attributes.map((a) => h('li', { class: 'player-card__stat', 'data-attr': a.id },
      h('span', { class: 'player-card__stat-value' }, String(a.value)),
      h('span', { class: 'player-card__stat-name' }, a.name)))),
    h('p', { class: 'player-card__foot' }, seasonName ? `${seasonName} · Stufe ${seasonLevel}` : 'Mein Fußball'));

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
    h('section', { class: `player-card tier-${tier.id} frame-${look.frame}`, 'data-tier': tier.id, 'data-frame': look.frame, 'aria-label': `Spielerkarte von ${name}, Stufe ${tier.name}` },
      h('span', { class: 'player-card__shine', 'aria-hidden': 'true' }),
      h('div', { class: `player-card__inner pc-${look.frame} pc-${look.background}` }, front, back),
      // Effekt (Saison-Belohnung) als Überlagerung: Funken, Schnee, Blitze …
      look.effect ? h('span', { class: `pc-effekt pc-${look.effect}`, 'aria-hidden': 'true', 'data-effect': look.effect }) : null),
    flip);
}

/** Ausbaustufen der Karte: welcher Look ab welcher Saison-Stufe. */
export function tierLadder(seasonLevel = 0) {
  const current = cardTier(seasonLevel);
  return h('ol', { class: 'tier-ladder', 'aria-label': 'Ausbaustufen deiner Karte' }, RANKS.map((r) => {
    const reached = seasonLevel >= r.from;
    return h('li', { class: `tier-ladder__step tier-${r.id}${r.id === current.id ? ' tier-ladder__step--current' : ''}${reached ? '' : ' tier-ladder__step--locked'}`, 'data-tier': r.id },
      h('span', { class: 'tier-ladder__chip', 'aria-hidden': 'true' }, reached ? '' : '🔒'),
      h('span', { class: 'tier-ladder__name' }, r.name),
      h('span', { class: 'tier-ladder__from' }, r.id === current.id ? 'jetzt' : reached ? '✓' : `ab Stufe ${r.from}`));
  }));
}

function miniText(card) {
  const best = [...card.attributes].sort((a, b) => b.value - a.value)[0];
  if (card.attributes.every((a) => a.value === best.value)) return `Alle Werte bei ${best.value} – trainiere, dann steigen sie!`;
  return `Deine Stärke: ${best.name} ${best.value}`;
}

/** Kleine Karte für die Startseite. */
export function playerCardMini({ profile, card, look, href, seasonLevel = 0, photo = null }) {
  const tier = cardTier(seasonLevel);
  return h('a', { class: `card player-card-mini tier-${tier.id}`, 'data-tier': tier.id, href, 'aria-label': `Meine Spielerkarte, Gesamtwert ${card.overall}, Stufe ${tier.name}` },
    h('span', { class: 'player-card-mini__avatar', 'aria-hidden': 'true' }, photo ? h('img', { class: 'avatar-photo', src: photo, alt: '' }) : avatarSymbol(profile.avatar)),
    h('span', { class: 'player-card-mini__main' },
      h('span', { class: 'player-card-mini__title' }, 'Meine Spielerkarte'),
      h('span', { class: 'player-card-mini__tier' }, tier.name),
      h('span', { class: 'player-card-mini__stats' }, miniText(card))),
    h('span', { class: 'player-card-mini__overall' }, String(card.overall)));
}
