/**
 * Kurze Einführung beim ersten Start (5 Seiten) und Hinweise beim ersten
 * Besuch einzelner Bereiche. Gespeichert wird nur, dass sie gesehen wurden
 * (meta „intro“ und „hints“), auf diesem Gerät.
 */
import { h } from './dom.js';
import { getMeta, setMeta, updateProfile, getActiveProfile } from './storage/repositories.js';
import { AVATARS } from './profile/avatars.js';

const SLIDES = [
  {
    symbol: '⚽', title: 'Willkommen bei Mein Fußball!',
    text: ['Deine App fürs Fußballtraining – zu Hause, im Garten oder auf dem Bolzplatz.', 'Kein Konto, kein Passwort. Alles bleibt auf deinem Handy.'],
  },
  {
    symbol: '🏃', title: 'Trainieren',
    text: ['Such dir aus, ob du 5, 10 oder 20 Minuten Zeit hast.', 'Die App zeigt dir jede Übung, stoppt die Zeit und du hakst ab, was du geschafft hast.'],
  },
  {
    symbol: '🏆', title: 'Challenges',
    text: ['Teste dich, zum Beispiel beim Jonglieren. Trag dein Ergebnis ein und knack deinen eigenen Rekord.', 'Du vergleichst dich nur mit dir selbst – niemand sonst sieht deine Zahlen.'],
  },
  {
    symbol: '⭐', title: 'Saison-Pass und Spielerkarte',
    text: ['Jede Woche gibt es 3 Aufgaben. Dafür bekommst du Punkte, steigst Stufen auf und schaltest Rahmen, Titel und Symbole frei.', 'Deine Spielerkarte zeigt, worin du durch dein Training besser wirst.'],
  },
];

let open = false;

/** Zeigt die Einführung, wenn sie auf diesem Gerät noch nicht gesehen wurde. */
export async function maybeShowIntro(options = {}) {
  const seen = await getMeta('intro').catch(() => null);
  if (seen && seen.done) return;
  await showIntro(options);
}

/** Zeigt die Einführung (auch erneut, z. B. aus „Ich“). */
export async function showIntro({ onDone = () => {} } = {}) {
  if (open || typeof HTMLDialogElement === 'undefined') return;
  open = true;
  const profile = await getActiveProfile();
  let index = 0;
  let avatar = profile.avatar || 'ball';
  const total = SLIDES.length + 1;

  const nameInput = h('input', {
    id: 'intro-nickname', class: 'input', type: 'text', maxlength: 20, autocomplete: 'off',
    placeholder: 'z. B. Kicker7', value: profile.nickname || '',
  });
  const avatarButtons = AVATARS.map(([key, symbol]) => h('button', {
    type: 'button', class: 'choice', 'aria-pressed': String(key === avatar), 'aria-label': `Symbol ${key}`, 'data-avatar': key,
    onclick: () => {
      avatar = key;
      for (const b of avatarButtons) b.setAttribute('aria-pressed', String(b.dataset.avatar === key));
    },
  }, symbol));

  const pages = [
    ...SLIDES.map((s) => h('div', { class: 'intro__page' },
      h('div', { class: 'intro__symbol', 'aria-hidden': 'true' }, s.symbol),
      h('h2', { class: 'intro__title', id: 'intro-title' }, s.title),
      s.text.map((t) => h('p', { class: 'intro__text' }, t)))),
    h('div', { class: 'intro__page' },
      h('div', { class: 'intro__symbol', 'aria-hidden': 'true' }, '😎'),
      h('h2', { class: 'intro__title', id: 'intro-title' }, 'Wie sollen wir dich nennen?'),
      h('div', { class: 'field' },
        h('label', { class: 'field__label', for: 'intro-nickname' }, 'Dein Spitzname (freiwillig)'),
        nameInput,
        h('p', { class: 'field__hint' }, 'Kein echter Name nötig.')),
      h('div', { class: 'field' },
        h('span', { class: 'field__label', id: 'intro-avatar-label' }, 'Dein Symbol'),
        h('div', { class: 'choice-grid', role: 'group', 'aria-labelledby': 'intro-avatar-label' }, avatarButtons))),
  ];

  const dots = h('div', { class: 'intro__dots', 'aria-hidden': 'true' }, pages.map(() => h('span', { class: 'intro__dot' })));
  const stepText = h('p', { class: 'small muted intro__step' });
  const body = h('div', { class: 'intro__body' });
  const next = h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'intro-next' });
  const back = h('button', { type: 'button', class: 'btn btn--secondary', 'data-action': 'intro-back' }, 'Zurück');
  const skip = h('button', { type: 'button', class: 'btn btn--link intro__skip', 'data-action': 'intro-skip' }, 'Überspringen');

  const dialog = h('dialog', { class: 'dialog intro', 'aria-labelledby': 'intro-title' },
    skip, body, dots, stepText, h('div', { class: 'btn-row intro__buttons' }, back, next));

  function show() {
    body.replaceChildren(pages[index]);
    [...dots.children].forEach((d, i) => d.classList.toggle('intro__dot--on', i === index));
    stepText.textContent = `Seite ${index + 1} von ${total}`;
    back.hidden = index === 0;
    skip.hidden = index === total - 1;
    next.textContent = index === total - 1 ? 'Los geht’s!' : 'Weiter';
    next.focus();
  }

  async function finish(saveProfile) {
    if (!open) return;
    if (dialog.open) dialog.close();
    dialog.remove();
    open = false;
    let changed = false;
    if (saveProfile) {
      const nickname = nameInput.value.trim().slice(0, 20);
      if (nickname !== (profile.nickname || '') || avatar !== (profile.avatar || 'ball')) {
        await updateProfile({ nickname, avatar });
        changed = true;
      }
    }
    await setMeta('intro', { done: true, at: new Date().toISOString() });
    onDone(changed);
  }

  next.addEventListener('click', () => {
    if (index < total - 1) { index += 1; show(); } else { finish(true); }
  });
  back.addEventListener('click', () => { if (index > 0) { index -= 1; show(); } });
  skip.addEventListener('click', () => finish(false));
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); finish(false); });

  document.body.appendChild(dialog);
  dialog.showModal();
  show();
}

/**
 * Hinweis beim ersten Besuch eines Bereichs: erst als Karte mit
 * „Verstanden“, danach eingeklappt als „So funktioniert’s“.
 * @param {string} id  z. B. 'saison', 'karte', 'arena'
 */
export async function firstVisitHint(id, title, items) {
  const hints = (await getMeta('hints').catch(() => null)) || {};
  const list = () => h('ul', { class: 'hint-box__list' }, items.map((t) => h('li', {}, t)));
  const collapsed = () => h('details', { class: 'hint-details', 'data-hint': id },
    h('summary', {}, `ℹ️ ${title}`), list());
  if (hints[id]) return collapsed();

  const box = h('section', { class: 'card hint-box', 'data-hint': id, 'aria-label': title },
    h('p', { class: 'card__title' }, `💡 ${title}`),
    list(),
    h('button', {
      type: 'button', class: 'btn btn--block', 'data-action': 'hint-ok',
      onclick: async () => {
        const current = (await getMeta('hints').catch(() => null)) || {};
        await setMeta('hints', { ...current, [id]: true });
        box.replaceWith(collapsed());
      },
    }, 'Verstanden 👍'));
  return box;
}
