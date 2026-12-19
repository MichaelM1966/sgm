/**
 * Reiter „Karte“ (#/ich) mit Spielerkarte und Gestalten sowie die
 * Einstellungen (#/einstellungen, Zahnrad): Datensicherung, Sammelstelle,
 * Installieren, Einführung, App-Infos und Löschen. In jedem Modul
 * erreichbar, damit jedes Modul allein vollständig nutzbar ist.
 */
import { h } from '../dom.js';
import { notice } from '../../components/notice.js';
import { confirmDialog } from '../../components/confirm.js';
import { getActiveProfile, updateProfile, getMeta, setMeta, hasAnyData, getDeviceId, clearAllData } from '../storage/repositories.js';
import { installMode, promptInstall, INSTALL_TEXT } from '../install.js';
import { emit } from '../events.js';
import { exportBackup, deliverFile } from '../exchange/export.js';
import { analyzeBackup, applyBackup, readFileText, ImportError } from '../exchange/import.js';
import { onOfflineStatus, describeStatus } from '../offline.js';
import { APP_VERSION } from '../version.js';

import { AVATARS, SEASON_AVATARS, avatarSymbol } from './avatars.js';
import { loadPlayerState, chosenLook } from '../progress/season-data.js';
import { POSITIONS } from '../progress/card.js';
import { playerCardView, tierLadder } from '../../components/player-card.js';
import { appUrl } from '../paths.js';
import { showIntro } from '../intro.js';
import { cropPhoto, savePhoto, removePhoto, PHOTO_NOTE } from './photo.js';

export { AVATARS, avatarSymbol };

const STORE_LABELS = {
  profiles: 'Profil',
  challengeResults: 'Challenge-Ergebnisse',
  trainingSessions: 'Trainings',
  earnedBadges: 'Abzeichen',
  teamContributions: 'Team-Beiträge',
  teamStatus: 'Teamstände',
  collectedContributions: 'gesammelte Beiträge',
  settings: 'Einstellungen',
};

const REMINDER_DAYS = 30;
const formatDate = (iso) => new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

/** Reiter „Karte“ (#/ich): nur die Spielerkarte und wie sie funktioniert. */
export async function meView() {
  const root = h('div', { class: 'me-view' });
  await renderCardPage(root);
  return root;
}

const CARD_HELP = [
  'Sechs Werte zeigen, worin du gut bist. Alle starten bei 40.',
  'Machst du z. B. Dribbling-Übungen, steigt Dribbling. Neue Stufen bei Challenges bringen auch Punkte. Werte sinken nie.',
  '„↑ in Form“ heißt: Du hast in den letzten 14 Tagen trainiert. Sonst steht dort „Pause“.',
  'Tippe auf die Karte oder auf „Karte gestalten“: Dort wählst du Name, Foto oder Symbol, Rahmen, Hintergrund, Titel und Position.',
  'Mit dem Saison-Pass wird deine Karte edler: Bronze, ab Stufe 5 Silber, ab 10 Gold, ab 15 Elite und mit Stufe 20 Legende.',
];

async function renderCardPage(root, flash = null) {
  const [profile, player] = await Promise.all([
    getActiveProfile(),
    loadPlayerState().catch((err) => { console.error(err); return null; }),
  ]);
  const rerender = (message) => renderCardPage(root, message);
  root.replaceChildren(...[
    h('h1', {}, 'Meine Karte'),
    flash ? notice(flash.text, { type: flash.type }) : null,
    player ? playerCardSection(profile, player, rerender) : notice('Die Spielerkarte konnte nicht geladen werden.', { type: 'error' }),
    player ? helpDetails('karte', 'Wie funktioniert die Karte?', CARD_HELP) : null,
  ].filter(Boolean));
}

/** Zugeklappte Erklärung: eine Zeile, die man bei Bedarf aufklappt. */
export function helpDetails(id, title, items) {
  return h('details', { class: 'hint-details', 'data-hint': id },
    h('summary', {}, `ℹ️ ${title}`),
    h('ul', { class: 'hint-box__list' }, items.map((t) => h('li', {}, t))));
}

/** Zahnrad oben rechts (#/einstellungen): alles Technische, zugeklappt in Zeilen. */
export async function settingsView() {
  const root = h('div', { class: 'settings-view' });
  await renderSettings(root);
  return root;
}

async function renderSettings(root, flash = null, open = null) {
  const [backupMeta, autoBackup, storageMeta, anyData, deviceId, collectorMeta] = await Promise.all([
    getMeta('backup'), getMeta('autoBackup'), getMeta('storage'), hasAnyData(), getDeviceId(), getMeta('collector'),
  ]);
  const rerender = (message, keepOpen = null) => renderSettings(root, message, keepOpen).then(() => emit('data-changed', { store: 'meta' }));
  const due = needsReminder(anyData, backupMeta);
  const rows = {
    sicherung: backupRow(backupMeta, autoBackup, due, rerender),
    sammelstelle: collectorRow(Boolean(collectorMeta && collectorMeta.enabled), rerender),
    installieren: installRow(rerender),
    info: infoRow(storageMeta, deviceId),
    loeschen: deleteRow(anyData, rerender),
  };
  if (open && rows[open]) rows[open].open = true;
  root.replaceChildren(...[
    h('div', { class: 'page-head' },
      h('button', { type: 'button', class: 'btn btn--link page-head__back', 'data-action': 'back', onclick: () => (history.length > 1 ? history.back() : (location.hash = '#/')) }, '‹ Zurück'),
      h('h1', {}, 'Einstellungen')),
    flash ? notice(flash.text, { type: flash.type }) : null,
    h('h2', { class: 'settings-group__title' }, 'Meine Daten'),
    h('div', { class: 'settings-group' }, rows.sicherung, rows.sammelstelle),
    h('h2', { class: 'settings-group__title' }, 'App'),
    h('div', { class: 'settings-group' },
      rows.installieren,
      h('button', { type: 'button', class: 'settings-row settings-row--button', 'data-action': 'show-intro', onclick: () => showIntro({ onDone: () => rerender() }) },
        h('span', { class: 'settings-row__label' }, '💡 Einführung ansehen'), h('span', { class: 'settings-row__chevron', 'aria-hidden': 'true' }, '›')),
      rows.info),
    h('div', { class: 'settings-group' }, rows.loeschen),
  ].filter(Boolean));
}

/** Eine aufklappbare Zeile der Einstellungen. */
function settingsRow(id, label, badge, ...content) {
  return h('details', { class: 'settings-row', 'data-row': id },
    h('summary', { class: 'settings-row__summary' },
      h('span', { class: 'settings-row__label' }, label),
      badge ? h('span', { class: 'settings-row__badge' }, badge) : null,
      h('span', { class: 'settings-row__chevron', 'aria-hidden': 'true' }, '›')),
    h('div', { class: 'settings-row__body' }, ...content));
}

export function needsReminder(anyData, backupMeta) {
  if (!anyData) return false;
  if (!backupMeta || !backupMeta.lastExportAt) return true;
  return Date.now() - Date.parse(backupMeta.lastExportAt) > REMINDER_DAYS * 24 * 60 * 60 * 1000;
}

/* ---------- Spielerkarte ---------- */

function choiceGroup(id, label, options, selected, onSelect, locked = []) {
  const buttons = options.map((o) => h('button', {
    type: 'button', class: `chip-choice${o.swatch ? ' tile-choice' : ''}`, 'aria-pressed': String(o.id === selected), 'data-value': o.id === null ? '' : o.id,
    onclick: () => {
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === buttons[options.indexOf(o)]));
      onSelect(o.id);
    },
  }, o.swatch || null, o.name));
  const lockedTiles = locked.map((o) => h('span', { class: `tile-locked${o.swatch ? ' tile-choice' : ''}`, title: o.hint || `Ab Saison-Stufe ${o.level}` },
    o.swatch || null, h('span', {}, o.name), h('span', { class: 'tile-locked__level' }, o.lockText || `🔒 Stufe ${o.level}`)));
  return h('div', { class: 'field', 'data-group': id },
    h('span', { class: 'field__label', id: `${id}-label` }, label),
    h('div', { class: 'chip-choice-row', role: 'group', 'aria-labelledby': `${id}-label` }, buttons, lockedTiles));
}

const swatchFor = (c) => (c.kind === 'rahmen' ? h('span', { class: `reward-preview reward-preview--frame pc-${c.id}`, 'aria-hidden': 'true' })
  : c.kind === 'hintergrund' ? h('span', { class: `reward-preview reward-preview--bg pc-${c.id}`, 'aria-hidden': 'true' })
    : c.kind === 'effekt' ? h('span', { class: 'reward-preview reward-preview--emoji reward-preview--effekt', 'aria-hidden': 'true' }, c.value) : null);

function playerCardSection(profile, player, rerender) {
  const look = chosenLook(profile, player);
  const seasonLevel = player.season ? player.season.progress.level : 0;
  const seasonName = player.season ? player.season.season.name : null;
  const rewardLevel = new Map(player.season ? player.season.season.rewards.map((r) => [r.reward, r.level]) : []);
  const choice = { nickname: profile.nickname || '', frame: look.frame, background: look.background, title: look.title, effect: look.effect, position: profile.position || null, avatar: profile.avatar || 'ball', photo: player.photo };
  const of = (kind) => player.cosmetics.filter((c) => c.kind === kind && player.unlocked.has(c.id)).map((c) => ({ id: c.id, name: c.name, swatch: swatchFor(c) }));
  const lockedOf = (kind) => player.cosmetics.filter((c) => c.kind === kind && !player.unlocked.has(c.id) && (rewardLevel.has(c.id) || c.unlock === 'duell'))
    .map((c) => (c.unlock === 'duell'
      ? { id: c.id, name: c.name, lockText: '🔒 3 Duell-Siege gegen Stärkere', hint: 'Gewinne 3 Duelle gegen Stärkere', swatch: swatchFor(c) }
      : { id: c.id, name: c.name, level: rewardLevel.get(c.id), swatch: swatchFor(c) }));

  const preview = h('div', { class: 'card-preview' });
  function renderPreview() {
    const view = playerCardView({
      profile: { ...profile, nickname: choice.nickname, avatar: choice.avatar, position: choice.position },
      card: player.card, look: { frame: choice.frame, background: choice.background, title: choice.title, effect: choice.effect },
      cosmeticsById: player.cosmeticsById, seasonLevel, seasonName, photo: choice.photo,
    });
    preview.replaceChildren(view);
    const cardEl = view.querySelector('.player-card');
    cardEl.setAttribute('role', 'button');
    cardEl.tabIndex = 0;
    cardEl.dataset.action = 'tap-card';
    const openIt = (e) => { if (editor.hidden) { e.preventDefault(); openEditor(); } };
    cardEl.addEventListener('click', openIt);
    cardEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') openIt(e); });
  }

  // Bild: Foto (nur auf diesem Gerät) oder Symbol
  const fileInput = h('input', { type: 'file', accept: 'image/*', class: 'visually-hidden', id: 'photo-file', 'data-testid': 'photo-file' });
  const photoButtons = h('div', { class: 'photo-actions' });
  function renderPhotoButtons() {
    photoButtons.replaceChildren(...[
      h('label', { class: 'btn btn--secondary', for: 'photo-file', 'data-action': 'choose-photo' }, choice.photo ? '📷 Anderes Foto' : '📷 Foto wählen'),
      choice.photo ? h('button', { type: 'button', class: 'btn btn--link', 'data-action': 'remove-photo', onclick: () => { choice.photo = null; renderPhotoButtons(); renderPreview(); } }, 'Foto entfernen') : null].filter(Boolean));
  }
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    try {
      const dataUrl = await cropPhoto(file);
      if (dataUrl) { choice.photo = dataUrl; renderPhotoButtons(); renderPreview(); }
    } catch (err) {
      photoButtons.append(notice(err.message, { type: 'error' }));
    }
  });
  const symbols = [...AVATARS, ...SEASON_AVATARS.filter(([key]) => player.unlocked.has(key) || key === choice.avatar)];
  const symbolButtons = symbols.map(([key, symbol]) => h('button', {
    type: 'button', class: 'choice', 'aria-pressed': String(key === choice.avatar), 'aria-label': `Symbol ${key}`, 'data-avatar': key,
    onclick: () => {
      choice.avatar = key;
      for (const b of symbolButtons) b.setAttribute('aria-pressed', String(b.dataset.avatar === key));
      renderPreview();
    },
  }, symbol));
  const lockedSymbols = SEASON_AVATARS.filter(([key]) => !player.unlocked.has(key) && key !== choice.avatar && rewardLevel.has(key))
    .map(([key, symbol]) => h('span', { class: 'choice choice--locked', title: `Ab Saison-Stufe ${rewardLevel.get(key)}` }, symbol, h('span', { class: 'choice__lock' }, '🔒')));
  renderPhotoButtons();

  const nameInput = h('input', {
    id: 'nickname', class: 'input', type: 'text', maxlength: 20, autocomplete: 'off', placeholder: 'Spieler', value: choice.nickname,
    oninput: () => { choice.nickname = nameInput.value.slice(0, 20); renderPreview(); },
  });
  const panels = {
    name: h('div', { class: 'card-editor__panel', hidden: true, 'data-group': 'nickname' },
      h('label', { class: 'field__label', for: 'nickname' }, 'Spitzname (freiwillig)'),
      nameInput,
      h('p', { class: 'field__hint' }, 'Kein echter Name nötig. Der Spitzname bleibt auf diesem Handy.')),
    bild: h('div', { class: 'card-editor__panel', 'data-group': 'avatar' },
      h('span', { class: 'field__label' }, 'Spielerfoto (freiwillig)'),
      fileInput, photoButtons,
      h('p', { class: 'small muted photo-note' }, `🔒 ${PHOTO_NOTE}`),
      h('span', { class: 'field__label', id: 'card-avatar-label' }, 'Oder ein Symbol (wird ohne Foto gezeigt)'),
      h('div', { class: 'choice-grid', role: 'group', 'aria-labelledby': 'card-avatar-label' }, symbolButtons, lockedSymbols)),
    rahmen: h('div', { class: 'card-editor__panel', hidden: true },
      choiceGroup('frame', 'Rahmen', of('rahmen'), choice.frame, (v) => { choice.frame = v; renderPreview(); }, lockedOf('rahmen'))),
    hintergrund: h('div', { class: 'card-editor__panel', hidden: true },
      choiceGroup('background', 'Hintergrund', of('hintergrund'), choice.background, (v) => { choice.background = v; renderPreview(); }, lockedOf('hintergrund'))),
    effekt: h('div', { class: 'card-editor__panel', hidden: true },
      choiceGroup('effect', 'Effekt', [{ id: null, name: 'kein Effekt' }, ...of('effekt')], choice.effect, (v) => { choice.effect = v; renderPreview(); }, lockedOf('effekt'))),
    titel: h('div', { class: 'card-editor__panel', hidden: true },
      choiceGroup('title', 'Titel', [{ id: null, name: 'kein Titel' }, ...of('titel')], choice.title, (v) => { choice.title = v; renderPreview(); }, lockedOf('titel'))),
    position: h('div', { class: 'card-editor__panel', hidden: true },
      choiceGroup('position', 'Lieblingsposition (freiwillig)', [{ id: null, name: 'keine Angabe' }, ...POSITIONS], choice.position, (v) => { choice.position = v; renderPreview(); })),
  };
  const TABS = [['bild', '🖼️ Bild'], ['name', '✍️ Name'], ['rahmen', 'Rahmen'], ['hintergrund', 'Hintergrund'], ['effekt', '✨ Effekt'], ['titel', 'Titel'], ['position', 'Position']];
  const tabButtons = TABS.map(([id, label]) => h('button', {
    type: 'button', role: 'tab', class: 'card-editor__tab', 'data-tab': id, 'aria-selected': String(id === 'bild'),
    onclick: () => {
      for (const b of tabButtons) b.setAttribute('aria-selected', String(b.dataset.tab === id));
      for (const [key, panel] of Object.entries(panels)) panel.hidden = key !== id;
    },
  }, label));

  const editor = h('div', { class: 'card-editor', hidden: true },
    h('p', { class: 'small muted' }, 'Tippe unten etwas an – die Karte oben ändert sich sofort.'),
    h('div', { class: 'card-editor__tabs', role: 'tablist', 'aria-label': 'Was möchtest du ändern?' }, tabButtons),
    Object.values(panels),
    h('p', { class: 'small muted' }, 'Mit 🔒 Gesperrtes schaltest du im ', h('a', { href: appUrl('modules/challenges/#/saison') }, 'Saison-Pass'), ' frei.'),
    h('div', { class: 'card-editor__actions' },
      h('button', {
        type: 'button', class: 'btn btn--block', 'data-action': 'save-card',
        onclick: async () => {
          await updateProfile({ nickname: choice.nickname.trim().slice(0, 20), frame: choice.frame, background: choice.background, title: choice.title, effect: choice.effect, position: choice.position, avatar: choice.avatar });
          if (choice.photo !== player.photo) { if (choice.photo) await savePhoto(choice.photo); else await removePhoto(); }
          await rerender({ type: 'success', text: 'Spielerkarte gespeichert.' });
        },
      }, 'Speichern'),
      h('button', { type: 'button', class: 'btn btn--secondary btn--block', 'data-action': 'cancel-card', onclick: () => rerender() }, 'Abbrechen')));

  const toggle = h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'edit-card', 'aria-expanded': 'false', onclick: () => openEditor() }, '✏️ Karte gestalten');
  const ladder = [h('p', { class: 'small muted tier-ladder__intro' }, 'Deine Karte wird mit dem Saison-Pass edler:'), tierLadder(seasonLevel)];
  const section = h('section', { class: 'card player-card-section' },
    h('h2', { class: 'visually-hidden' }, 'Meine Spielerkarte'),
    preview,
    toggle,
    editor,
    ladder);

  function openEditor() {
    if (!editor.hidden) return;
    editor.hidden = false;
    toggle.hidden = true;
    for (const el of ladder) el.hidden = true;
    section.classList.add('player-card-section--editing');
    section.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  renderPreview();
  return section;
}

/* ---------- Datensicherung ---------- */

function backupRow(backupMeta, autoBackup, due, rerender) {
  const result = h('div', { class: 'import-result', 'aria-live': 'polite' });
  const fileInput = h('input', {
    type: 'file', accept: '.json,application/json,text/plain', class: 'visually-hidden', id: 'import-file', 'data-testid': 'import-file',
  });

  async function doExport(method) {
    try {
      const outcome = await exportBackup({ method });
      if (outcome === 'abgebrochen') return;
      await rerender({ type: 'success', text: outcome === 'geteilt' ? 'Sicherung erstellt und geteilt.' : 'Sicherung erstellt und heruntergeladen.' }, 'sicherung');
    } catch (err) {
      console.error(err);
      result.replaceChildren(notice('Die Sicherung konnte nicht erstellt werden.', { type: 'error' }));
    }
  }

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    result.replaceChildren(notice('Datei wird geprüft …'));
    try {
      const analysis = await analyzeBackup(await readFileText(file));
      result.replaceChildren(previewBlock(analysis, result, rerender));
    } catch (err) {
      if (!(err instanceof ImportError)) console.error(err);
      const text = err instanceof ImportError ? err.message : 'Die Datei konnte nicht eingelesen werden.';
      result.replaceChildren(notice(text, { type: 'error' }));
    }
  });

  const last = backupMeta && backupMeta.lastExportAt ? formatDate(backupMeta.lastExportAt) : 'noch nie';

  const badge = due ? (backupMeta && backupMeta.lastExportAt ? 'fällig' : 'noch keine') : null;
  return settingsRow('sicherung', '💾 Datensicherung', badge,
    h('p', { class: 'card__text' }, `Letzte Sicherung: ${last}`),
    due ? notice(backupMeta && backupMeta.lastExportAt ? `Deine letzte Sicherung ist älter als ${REMINDER_DAYS} Tage.` : 'Du hast noch keine Sicherung erstellt.', { type: 'warning' }) : null,
    h('p', { class: 'small muted' }, 'Deine Daten liegen nur auf diesem Handy. Mit einer Sicherung kannst du sie auf ein neues Handy mitnehmen.'),
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'export', onclick: () => doExport('auto') }, 'Sicherung erstellen'),
      h('button', { type: 'button', class: 'btn btn--block btn--secondary', 'data-action': 'import', onclick: () => fileInput.click() }, 'Sicherung einlesen'),
      h('button', { type: 'button', class: 'btn btn--link', 'data-action': 'export-download', onclick: () => doExport('download') }, 'Sicherung als Datei herunterladen'),
      autoBackup ? h('button', {
        type: 'button', class: 'btn btn--link', 'data-action': 'download-auto-backup',
        onclick: () => deliverFile(autoBackup.envelope, `juniorteam-automatische-sicherung-${autoBackup.createdAt.slice(0, 10)}.json`, { method: 'download' }),
      }, `Automatische Sicherung vom ${formatDate(autoBackup.createdAt)} herunterladen`) : null),
    fileInput,
    result);
}

function previewBlock(analysis, result, rerender) {
  const lines = Object.entries(analysis.counts)
    .filter(([, c]) => c.gesamt > 0)
    .map(([store, c]) => h('div', { class: 'kv' },
      h('span', {}, STORE_LABELS[store] || store),
      h('span', { class: 'kv__value' }, c.neu + c.aktualisiert > 0 ? `${c.gesamt} (${c.neu} neu)` : `${c.gesamt} (schon vorhanden)`)));

  const date = formatDate(analysis.envelope.exportedAt);
  const profileName = analysis.importedProfile && analysis.importedProfile.nickname ? `„${analysis.importedProfile.nickname}“` : 'ohne Spitznamen';

  async function apply(mode) {
    if (mode === 'ersetzen') {
      const ok = await confirmDialog({
        title: 'Alles ersetzen?',
        text: 'Alle Daten auf diesem Handy werden durch die Sicherung ersetzt. Der jetzige Stand wird vorher automatisch gesichert.',
        confirmLabel: 'Ja, ersetzen',
        danger: true,
      });
      if (!ok) return;
    }
    try {
      result.replaceChildren(notice('Daten werden übernommen …'));
      await applyBackup(analysis, mode);
      await rerender({ type: 'success', text: mode === 'ersetzen' ? 'Sicherung übernommen. Alle Daten wurden ersetzt.' : 'Sicherung übernommen und zusammengeführt.' }, 'sicherung');
    } catch (err) {
      console.error(err);
      result.replaceChildren(notice('Die Sicherung konnte nicht übernommen werden. Es wurde nichts verändert.', { type: 'error' }));
    }
  }

  return h('section', { class: 'import-preview', 'data-testid': 'import-preview' },
    h('h3', { class: 'section-title' }, 'Sicherung prüfen'),
    h('p', { class: 'small' }, `Sicherung vom ${date}, Profil ${profileName}.`),
    lines.length ? lines : h('p', { class: 'small muted' }, 'Die Sicherung enthält noch keine Einträge.'),
    analysis.skipped ? notice(`${analysis.skipped} fehlerhafte Einträge werden übersprungen.`, { type: 'warning' }) : null,
    analysis.switchesProfile ? notice(`Danach verwendest du das Profil ${profileName}. Deine bisherigen Einträge bleiben erhalten.`, { type: 'info' }) : null,
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'merge', onclick: () => apply('zusammenfuehren') }, 'Zusammenführen'),
      h('button', { type: 'button', class: 'btn btn--block btn--danger', 'data-action': 'replace', onclick: () => apply('ersetzen') }, 'Alles ersetzen'),
      h('button', { type: 'button', class: 'btn btn--link', onclick: () => result.replaceChildren() }, 'Abbrechen')));
}

/* ---------- Sammelstelle ---------- */

function collectorRow(enabled, rerender) {
  const box = h('input', { type: 'checkbox', id: 'collector-switch', checked: enabled, 'data-testid': 'collector-switch' });
  box.addEventListener('change', async () => {
    await setMeta('collector', { enabled: box.checked });
    emit('data-changed', { store: 'meta' }, { broadcast: true });
    await rerender({ type: 'success', text: box.checked ? 'Sammelmodus ist an. Du findest ihn unter „Challenges“ bei jeder Mannschafts-Challenge.' : 'Sammelmodus ist aus.' }, 'sammelstelle');
  });
  return settingsRow('sammelstelle', '🧑‍🏫 Sammelstelle (nur Trainer)', enabled ? 'an' : null,
    h('div', { class: 'switch-row' },
      h('label', { for: 'collector-switch' }, 'Sammelmodus einschalten'),
      box),
    h('p', { class: 'small muted' }, 'Nur auf dem Gerät einschalten, das die Beiträge der Mannschaft einsammelt und den Teamstand verschickt.'));
}

/* ---------- Installieren ---------- */

function installRow(rerender) {
  const mode = installMode();
  if (mode === 'installiert') return settingsRow('installieren', '📲 Auf dem Startbildschirm', '✓', h('p', { class: 'card__text' }, 'Mein Fußball liegt auf deinem Startbildschirm. Starte die App am besten immer von dort.'));
  return settingsRow('installieren', '📲 Auf Startbildschirm legen', null,
    h('p', { class: 'card__text' }, INSTALL_TEXT[mode]),
    mode === 'knopf' ? h('button', { type: 'button', class: 'btn btn--block', 'data-action': 'install', onclick: async () => { await promptInstall(); rerender(); } }, 'App installieren') : null,
    mode !== 'ios' ? h('p', { class: 'small muted' }, 'Auf dem iPhone: in Safari öffnen, Teilen-Symbol, „Zum Home-Bildschirm“.') : null);
}

/* ---------- Alle Daten löschen ---------- */

function deleteRow(anyData, rerender) {
  const result = h('div', { 'aria-live': 'polite' });
  async function run() {
    const ok = await confirmDialog({
      title: 'Alle Daten löschen?',
      text: anyData
        ? 'Profil, Ergebnisse, Trainings, Abzeichen und Team-Daten werden von diesem Handy gelöscht. Vorher wird eine Sicherung als Datei heruntergeladen – nur damit kannst du die Daten zurückholen.'
        : 'Alle Einstellungen dieser App werden von diesem Handy gelöscht.',
      confirmLabel: anyData ? 'Sichern und löschen' : 'Löschen',
      danger: true,
    });
    if (!ok) return;
    try {
      if (anyData) await exportBackup({ method: 'download' });
    } catch (err) {
      console.error(err);
      result.replaceChildren(notice('Die Sicherung konnte nicht erstellt werden. Es wurde nichts gelöscht.', { type: 'error' }));
      return;
    }
    try {
      await clearAllData();
      await rerender({ type: 'success', text: anyData ? 'Alle Daten wurden gelöscht. Die Sicherungsdatei liegt in deinen Downloads.' : 'Alle Daten wurden gelöscht.' });
    } catch (err) {
      console.error(err);
      result.replaceChildren(notice('Die Daten konnten nicht gelöscht werden.', { type: 'error' }));
    }
  }
  const row = settingsRow('loeschen', '🗑️ Alle Daten löschen', null,
    h('p', { class: 'small muted' }, 'Zum Beispiel, wenn du das Handy weitergibst. Die App selbst bleibt installiert.'),
    h('button', { type: 'button', class: 'btn btn--danger btn--block', 'data-action': 'delete-all', onclick: run }, 'Alle Daten löschen …'),
    result);
  row.classList.add('settings-row--danger');
  return row;
}

/* ---------- Infos ---------- */

function infoRow(storageMeta, deviceId) {
  const persist = storageMeta && storageMeta.persist;
  const offlineValue = h('span', { class: 'kv__value', 'data-testid': 'offline-info' });
  const stop = onOfflineStatus((s) => {
    if (!offlineValue.isConnected && offlineValue.dataset.mounted) { stop(); return; }
    if (offlineValue.isConnected) offlineValue.dataset.mounted = '1';
    offlineValue.textContent = describeStatus(s).text;
  });
  const persistText = { dauerhaft: 'dauerhaft geschützt', 'nicht-dauerhaft': 'nicht dauerhaft geschützt', 'nicht-unterstuetzt': 'unbekannt' }[persist] || 'wird geprüft';
  return settingsRow('info', 'ℹ️ Über die App', null,
    h('div', { class: 'kv' }, h('span', {}, 'Version'), h('span', { class: 'kv__value' }, APP_VERSION)),
    h('div', { class: 'kv' }, h('span', {}, 'Offline'), offlineValue),
    h('div', { class: 'kv' }, h('span', {}, 'Speicher'), h('span', { class: 'kv__value' }, persistText)),
    h('div', { class: 'kv' }, h('span', {}, 'Gerät'), h('span', { class: 'kv__value' }, deviceId.slice(0, 8))),
    h('p', { class: 'small muted' }, 'Keine Anmeldung, keine Werbung, kein Tracking. Deine Daten verlassen das Handy nur, wenn du selbst eine Datei teilst.'));
}
