/**
 * Browser-Tests Phase 2: Challenge-Arena und Mannschafts-Ablauf
 * (zwei Spielergeräte und eine Sammelstelle). Wird von run.mjs aufgerufen.
 */
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

export async function arenaTests({ step, launch, base, OUT, shot }) {
  const arena = `${base}modules/challenges/`;
  const dirs = [];
  const newDevice = async () => {
    const dir = await mkdtemp(join(tmpdir(), 'jt-d-'));
    dirs.push(dir);
    return launch(dir);
  };
  const problems = [];
  const collect = (watch) => problems.push(...watch.errors, ...watch.external.map((u) => `EXTERN: ${u}`));

  console.log('D – Challenge-Arena (ein Spieler)');
  let { context, page, watch } = await newDevice();

  // Gleiche Adresse mit gleichem Hash löst keine Navigation aus: erst zur Übersicht
  async function go(p, url) {
    await p.goto(`${arena}#/`);
    await p.goto(url);
    const path = new URL(url).hash.slice(1) || '/';
    await p.waitForFunction((x) => {
      const main = document.getElementById('main');
      return main && main.dataset.path === x && !main.hasAttribute('aria-busy');
    }, path);
  }
  async function enter(challengeId, value, { variant } = {}) {
    await go(page, `${arena}#/challenge/${challengeId}/eintragen`);
    await page.locator('#result-value').waitFor();
    if (variant) await page.locator(`[data-variant="${variant}"]`).click();
    await page.locator('#result-value').fill(String(value));
    await page.locator('#result-value').dispatchEvent('change');
    await page.locator('[data-action="save-result"]').click();
  }

  await step('Arena zeigt 7 Challenges, 3 Mannschafts-Challenges und Erfolge', async () => {
    await page.goto(arena);
    await page.getByRole('heading', { name: 'Challenge-Arena' }).waitFor();
    assert.equal(await page.locator('.challenge-card').count(), 7);
    assert.equal(await page.locator('.team-card').count(), 3);
    await page.getByText('0 von 18 Abzeichen').waitFor();
    await shot(page, '10-arena-uebersicht');
  });

  await step('Erstes Ergebnis: Rückmeldung, Stufe, Abzeichen „Erster Schritt“', async () => {
    await enter('jonglieren-bestleistung', 12);
    await page.getByRole('heading', { name: 'Erstes Ergebnis gespeichert!' }).waitFor();
    await page.getByText('Neue Stufe erreicht: Starter').waitFor();
    await page.getByText('Neues Abzeichen: Erster Schritt').waitFor();
  });

  await step('Neuer Rekord mit Stufenaufstieg und Abzeichen; schwächerer Wert ist kein Rekord', async () => {
    await page.locator('[data-action="again"]').click();
    await page.locator('#result-value').fill('35');
    await page.locator('#result-value').dispatchEvent('change');
    await page.locator('[data-action="save-result"]').click();
    await page.getByRole('heading', { name: 'Neuer Rekord!' }).waitFor();
    await page.getByText('Neue Stufe erreicht: Könner').waitFor();
    await page.getByText('Neues Abzeichen: Jonglier-Könner').waitFor();
    await shot(page, '11-neuer-rekord');
    await enter('jonglieren-bestleistung', 20);
    await page.getByRole('heading', { name: 'Gespeichert!' }).waitFor();
  });

  await step('Challenge-Detail: Rekord, Verlauf mit Diagramm, Ergebnis löschen', async () => {
    await page.goto(`${arena}#/challenge/jonglieren-bestleistung`);
    await page.locator('.stat__value').first().waitFor();
    assert.equal(await page.locator('.stat__value').first().textContent(), '35');
    assert.equal(await page.locator('.history-chart').count(), 1);
    assert.equal(await page.locator('.entry').count(), 3);
    await shot(page, '12-challenge-detail');
    await page.locator('.entry').first().getByRole('button', { name: /löschen/ }).click();
    await page.locator('dialog [data-action="confirm"]').click();
    await page.waitForFunction(() => document.querySelectorAll('.entry').length === 2);
    assert.equal(await page.locator('.stat__value').first().textContent(), '35');
  });

  await step('Zeit-Challenge: Stoppuhr vorhanden, Komma-Eingabe, niedrigere Zeit ist besser', async () => {
    await go(page, `${arena}#/challenge/slalom-sechs-huetchen/eintragen`);
    await page.locator('[data-action="stopwatch"]').waitFor();
    await shot(page, '18-eintragen-zeit');
    await page.locator('#result-value').fill('abc');
    await page.locator('[data-action="save-result"]').click();
    await page.getByText('Bitte eine Zahl eingeben.').waitFor();
    await enter('slalom-sechs-huetchen', '19,5');
    await page.getByText('19,5 s').first().waitFor();
    await enter('slalom-sechs-huetchen', '17,5');
    await page.getByRole('heading', { name: 'Neuer Rekord!' }).waitFor();
    await page.getByText('Neue Stufe erreicht: Könner').waitFor();
  });

  await step('Beidfuß-Challenge: Fuß muss gewählt werden, Stufe erst mit beiden Füßen', async () => {
    await go(page, `${arena}#/challenge/beidfuessig-passen/eintragen`);
    await page.locator('#result-value').fill('25');
    await page.locator('[data-action="save-result"]').click();
    await page.getByText('Bitte wähle aus, mit welchem Fuß').waitFor();
    await shot(page, '17-eintragen-beidfuss');
    await enter('beidfuessig-passen', 25, { variant: 'rechts' });
    await page.getByText('Mit diesem Fuß hast du schon Profi geschafft. Jetzt noch der andere!').waitFor();
    await enter('beidfuessig-passen', 17, { variant: 'links' });
    await page.getByText('Neue Stufe erreicht: Könner').waitFor();
    await page.getByText('Neues Abzeichen: Zwei starke Füße').waitFor();
  });

  await step('Erfolge: 3 Abzeichen erreicht, Rekorde ohne Vergleich mit anderen', async () => {
    await page.goto(`${arena}#/erfolge`);
    await page.getByText('Abzeichen (3 von 18)').waitFor();
    assert.equal(await page.locator('.badge:not(.badge--locked)').count(), 3);
    await page.getByText('Rechter Fuß: 25 · Linker Fuß: 17').waitFor();
    await shot(page, '13-erfolge');
  });

  await step('Portal zeigt „Challenge der Woche“ mit Link in die Arena', async () => {
    await page.goto(base);
    const link = page.locator('a.current-challenge');
    await link.waitFor();
    assert.match(await link.getAttribute('href'), /modules\/challenges\/#\/challenge\/[a-z-]+$/);
    await link.click();
    await page.getByRole('link', { name: 'Ergebnis eintragen' }).waitFor();
  });
  collect(watch);
  await context.close();

  console.log('E – Mannschafts-Challenge mit 2 Spielern und Sammelstelle');
  const team = 'team-1000-ballkontakte';
  const devices = {};
  for (const name of ['anna', 'ben', 'trainer']) devices[name] = await newDevice();
  const file = (name) => join(OUT, name);

  async function setNickname(p, nickname) {
    await p.goto(`${base}#/ich`);
    await p.getByLabel('Spitzname (freiwillig)').fill(nickname);
    await p.locator('[data-action="save-profile"]').click();
    await p.getByText('Profil gespeichert.').waitFor();
  }
  async function addContribution(p, amount) {
    await go(p, `${arena}#/team/${team}`);
    await p.locator('#team-amount').fill(String(amount));
    await p.locator('#team-amount').dispatchEvent('change');
    await p.locator('[data-action="add-contribution"]').click();
    await p.getByText('Beitrag gespeichert.').waitFor();
  }
  async function sendContribution(p, target) {
    const [download] = await Promise.all([p.waitForEvent('download'), p.locator('[data-action="send-contribution-download"]').click()]);
    await download.saveAs(file(target));
    await p.getByText('Beitrag als Datei gespeichert.').waitFor();
  }
  const teamValue = (p) => p.locator('.team-detail .progress__label span').nth(1).textContent();

  await step('Spieler tragen Beiträge ein und senden sie als Datei', async () => {
    const a = devices.anna.page;
    const b = devices.ben.page;
    await setNickname(a, 'Anna');
    await setNickname(b, 'Ben');
    await addContribution(a, 300);
    assert.equal(await teamValue(a), '300 / 1.000');
    await sendContribution(a, 'beitrag-anna-1.json');
    await addContribution(a, 50);
    assert.equal(await teamValue(a), '350 / 1.000');
    await sendContribution(a, 'beitrag-anna-2.json');
    await addContribution(b, 400);
    await sendContribution(b, 'beitrag-ben-1.json');
    const json = JSON.parse(await readFile(file('beitrag-anna-2.json'), 'utf8'));
    assert.equal(json.kind, 'team-beitrag');
    assert.equal(json.data.nickname, 'Anna');
    assert.equal(json.data.contributions.length, 2);
    await shot(a, '14-team-spieler');
  });

  await step('Sammelstelle: einschalten, Beiträge einlesen (auch doppelt), Übersicht ohne Rangliste', async () => {
    const t = devices.trainer.page;
    await t.goto(`${base}#/ich`);
    await t.locator('[data-testid="collector-switch"]').check();
    await t.getByText('Sammelmodus ist an.').waitFor();
    await t.goto(`${arena}#/team/${team}`);
    await t.locator('.collector').waitFor();
    await t.locator('[data-testid="contributions-file"]').setInputFiles([file('beitrag-anna-1.json'), file('beitrag-ben-1.json')]);
    await t.getByText('beitrag-ben-1.json: Ben – 1 neu').waitFor();
    await t.locator('[data-testid="contributions-file"]').setInputFiles([file('beitrag-anna-2.json'), file('beitrag-anna-1.json')]);
    await t.getByText('beitrag-anna-2.json: Anna – 1 neu').waitFor();
    await t.getByText('beitrag-anna-1.json: Anna – 0 neu (schon eingelesen)').waitFor();
    assert.equal(await t.locator('.collector .stat__value').first().textContent(), '750');
    assert.deepEqual(await t.locator('.collector .entry__main').allTextContents(), ['Anna', 'Ben']);
    await shot(t, '15-sammelstelle');
  });

  await step('Falsche Dateien bei der Sammelstelle werden erkannt', async () => {
    const t = devices.trainer.page;
    await t.locator('[data-testid="contributions-file"]').setInputFiles([file('sicherung.json')]);
    await t.getByText('sicherung.json: Das ist eine Sicherung.', { exact: false }).waitFor();
  });

  await step('Teamstand teilen: Datei enthält nur Summen, keine Namen oder Einzelwerte', async () => {
    const t = devices.trainer.page;
    const [download] = await Promise.all([t.waitForEvent('download'), t.locator('[data-action="share-status-download"]').click()]);
    await download.saveAs(file('teamstand-1.json'));
    const json = JSON.parse(await readFile(file('teamstand-1.json'), 'utf8'));
    assert.equal(json.kind, 'team-stand');
    assert.deepEqual(Object.keys(json.data).sort(), ['participants', 'reachedMilestones', 'statusAt', 'teamChallengeId', 'total']);
    assert.equal(json.data.total, 750);
    assert.equal(json.data.participants, 2);
    assert.deepEqual(json.data.reachedMilestones, [250, 500, 750]);
    assert.ok(!JSON.stringify(json).includes('Anna'));
  });

  await step('Spieler lesen den Teamstand ein; eigene Beiträge werden nicht doppelt gezählt', async () => {
    const a = devices.anna.page;
    await go(a, `${arena}#/team/${team}`);
    await a.locator('[data-testid="team-status-file"]').setInputFiles(file('teamstand-1.json'));
    // exakter Text: „Noch kein Teamstand eingelesen. …“ darf nicht passen
    await a.getByText('Teamstand eingelesen.', { exact: true }).waitFor();
    assert.equal(await teamValue(a), '750 / 1.000');
    await addContribution(a, 20);
    assert.equal(await teamValue(a), '770 / 1.000');
    await a.locator('[data-testid="team-status-file"]').setInputFiles(file('teamstand-1.json'));
    await a.getByText('Diesen oder einen neueren Teamstand hast du schon.').waitFor();
    await a.locator('[data-testid="team-status-file"]').setInputFiles(file('beitrag-ben-1.json'));
    await a.getByText('Das ist ein Team-Beitrag eines Spielers.', { exact: false }).waitFor();
    await go(a, `${arena}#/team/team-fairplay`);
    await a.locator('[data-testid="team-status-file"]').setInputFiles(file('teamstand-1.json'));
    await a.getByText('Dieser Teamstand gehört zur Challenge „1.000 Ballkontakte“. Bitte dort einlesen.').waitFor();
  });

  await step('Ziel erreicht: Team-Abzeichen für Sammelstelle und Spieler', async () => {
    const b = devices.ben.page;
    const t = devices.trainer.page;
    await addContribution(b, 300);
    await sendContribution(b, 'beitrag-ben-2.json');
    await go(t, `${arena}#/team/${team}`);
    await t.locator('[data-testid="contributions-file"]').setInputFiles([file('beitrag-ben-2.json')]);
    await t.getByText('beitrag-ben-2.json: Ben – 1 neu').waitFor();
    const [download] = await Promise.all([t.waitForEvent('download'), t.locator('[data-action="share-status-download"]').click()]);
    await download.saveAs(file('teamstand-2.json'));
    await t.getByText('Ziel erreicht!', { exact: false }).waitFor();
    await go(b, `${arena}#/team/${team}`);
    await b.locator('[data-testid="team-status-file"]').setInputFiles(file('teamstand-2.json'));
    await b.getByText('Neues Abzeichen: Team-Tausender').waitFor();
    await b.getByText('Ziel erreicht!', { exact: false }).waitFor();
    assert.equal(await teamValue(b), '1.050 / 1.000');
    await shot(b, '16-team-ziel');
  });

  for (const d of Object.values(devices)) { collect(d.watch); await d.context.close(); }
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })));
  return problems;
}
