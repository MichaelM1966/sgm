/**
 * Browser-Tests Phase 7: Saison-Pass und Spielerkarte. Wird von run.mjs aufgerufen.
 * Teil 1 mit echtem Datum (Saison kommt noch), Teil 2 mit festgesetzter Uhr
 * mitten in der Wintersaison (Dienstag, 12.01.2027).
 */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

export async function seasonTests({ step, launch, base, shot, waitForPill }) {
  const arena = `${base}modules/challenges/`;
  const coach = `${base}modules/training/`;
  const dirs = [];
  const problems = [];
  const device = async () => { const d = await mkdtemp(join(tmpdir(), 'jt-s-')); dirs.push(d); return launch(d); };

  console.log('H – Saison-Pass und Spielerkarte');
  let { context, page, watch } = await device();
  const settled = (path) => page.waitForFunction((x) => {
    const m = document.getElementById('main');
    return m && m.dataset.path === x && !m.hasAttribute('aria-busy');
  }, path);
  async function go(url) {
    await page.goto(url.replace(/#.*/, '#/'));
    await page.goto(url);
    await settled(new URL(url).hash.slice(1) || '/');
  }
  const cardValues = () => page.locator('.player-card .player-card__stat-value').allInnerTexts();

  await step('Vor dem Saisonstart: Arena, Saison-Seite mit Vorschau und 20 Belohnungen', async () => {
    await page.goto(base);
    await waitForPill(page, 'Offline bereit');
    await go(`${arena}#/`);
    await page.locator('.season-card').getByText(/startet am 05\.01\.2027/).waitFor();
    await page.locator('.season-card').click();
    await page.getByRole('heading', { name: 'Saison-Pass' }).waitFor();
    await page.getByText(/startet am 05\.01\.2027/).first().waitFor();
    assert.equal(await page.locator('.season-week [data-task]').count(), 3);
    assert.equal(await page.locator('.season-rewards [data-level]').count(), 20);
    assert.equal(await page.locator('.season-rewards .entry--unlocked').count(), 0);
    await shot(page, '40-saison-vorschau');
  });

  await step('Spielerkarte neu: 6 Werte 40, Rückseite erklärt die Werte, Startseite zeigt Mini-Karte', async () => {
    await go(`${base}#/ich`);
    assert.deepEqual(await cardValues(), ['40', '40', '40', '40', '40', '40']);
    assert.equal(await page.locator('.player-card__overall-value').innerText(), '40');
    await page.locator('[data-action="flip-card"]').click();
    await page.getByText('So entstehen deine Werte').waitFor();
    await page.getByText(/Werte steigen durch abgehakte Übungen/).waitFor();
    await page.locator('[data-action="flip-card"]').click();
    await go(`${base}#/`);
    await page.locator('.player-card-mini').getByText('BAL 40', { exact: false }).waitFor();
    await page.locator('.season-mini').getByText(/startet am/).waitFor();
  });

  await step('Karte gestalten: nur Freigeschaltetes wählbar, Lieblingsposition wird gespeichert', async () => {
    await go(`${base}#/ich`);
    await page.locator('[data-action="edit-card"]').click();
    assert.deepEqual(await page.locator('[data-group="frame"] .chip-choice').allInnerTexts(), ['Klassisch']);
    assert.deepEqual(await page.locator('[data-group="title"] .chip-choice').allInnerTexts(), ['kein Titel']);
    await page.getByText(/weitere Rahmen, Hintergründe und Titel/).waitFor();
    await page.locator('[data-group="position"] [data-value="sturm"]').click();
    await page.locator('[data-action="save-card"]').click();
    await page.getByText('Spielerkarte gespeichert.').waitFor();
    await page.locator('.player-card__meta').getByText('Sturm').waitFor();
  });
  problems.push(...watch.errors, ...watch.external.map((u) => `EXTERN: ${u}`));
  await context.close();

  ({ context, page, watch } = await device());
  await page.clock.setFixedTime(new Date(2027, 0, 12, 10, 0, 0));

  async function doTraining(planId) {
    await go(`${coach}#/einheit/${planId}`);
    await page.locator('[data-action="start-training"]').click();
    await page.locator('.exercise-card').waitFor();
    for (;;) {
      await page.locator('[data-action="done"]').click();
      const finished = await Promise.race([
        page.getByRole('heading', { name: 'Training geschafft!' }).waitFor().then(() => true),
        page.waitForTimeout(1500).then(() => false),
      ]);
      if (finished) return;
    }
  }

  await step('In der Saison: Training erfüllt Wochenaufgabe, Rückmeldung mit SP und Kartenwerten', async () => {
    await page.goto(base);
    await waitForPill(page, 'Offline bereit');
    await doTraining('fitness-mobil-5');
    await page.getByText('✅ Wochenaufgabe geschafft: Mach 1 Fitness-Training (+100 SP)').waitFor();
    await page.getByText(/🃏 Spielerkarte: Beweglichkeit \+\d+/).waitFor();
    await shot(page, '41-saison-rueckmeldung-training');
  });

  await step('Zweites Training: Stufe 1 mit Titel „Neuling“; drittes Training bringt keine weiteren Aufgabenpunkte', async () => {
    await doTraining('technik-ballgefuehl-5');
    await page.getByText('✅ Wochenaufgabe geschafft: Schaffe 2 Trainings (+150 SP)').waitFor();
    await page.getByText('⭐ Saison-Pass Stufe 1! Neu: Neuling').waitFor();
    await doTraining('technik-dribbling-5');
    assert.equal(await page.getByText(/Wochenaufgabe geschafft/).count(), 0);
  });

  await step('Challenge-Ergebnis erfüllt die letzte Aufgabe, Wochenbonus +50 SP', async () => {
    await go(`${arena}#/challenge/jonglieren-bestleistung/eintragen`);
    await page.locator('#result-value').fill('12');
    await page.locator('#result-value').dispatchEvent('change');
    await page.locator('[data-action="save-result"]').click();
    await page.getByText(/Wochenaufgabe geschafft: Trag ein Ergebnis beim Jonglier-Rekord ein \(\+150 SP\)/).waitFor();
    await page.getByText('🔥 Alle Wochenaufgaben geschafft! Bonus +50 SP').waitFor();
    await page.getByText(/Spielerkarte: Ballgefühl \+\d+/).waitFor();
  });

  await step('Saison-Seite: Stufe 1, 450 SP, Aufgaben erledigt, Belohnung freigeschaltet', async () => {
    await go(`${arena}#/saison`);
    await page.locator('.season-level').getByText('200 / 250 SP').waitFor();
    await page.getByText('450 Saisonpunkte (SP) insgesamt').waitFor();
    assert.equal(await page.locator('.season-week .entry__check--ok').count(), 3);
    assert.equal(await page.locator('.season-rewards .entry--unlocked').count(), 1);
    await shot(page, '42-saison-pass');
  });

  await step('Spielerkarte: Werte gestiegen, Titel wählbar und auf der Karte sichtbar', async () => {
    await go(`${base}#/ich`);
    const values = (await cardValues()).map(Number);
    assert.ok(values[0] > 40 && values[1] > 40 && values[5] > 40, `Werte: ${values}`);
    assert.equal(values[3], 40, 'Schuss nicht trainiert');
    assert.equal(await page.locator('.player-card__form').innerText().then((t) => t.includes('in Form')), true);
    await page.locator('[data-action="edit-card"]').click();
    await page.locator('[data-group="title"] [data-value="titel-neuling"]').click();
    await page.locator('[data-action="save-card"]').click();
    await page.getByText('Spielerkarte gespeichert.').waitFor();
    await page.locator('.player-card__meta').getByText('Neuling').waitFor();
    await page.locator('.player-card-section').scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.player-card-section').getBoundingClientRect().top + window.scrollY - 64));
    await shot(page, '43-spielerkarte');
    await page.locator('[data-action="flip-card"]').click();
    await page.getByText(/Min\. Training/).first().waitFor();
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.player-card-section').getBoundingClientRect().top + window.scrollY - 64));
    await shot(page, '44-spielerkarte-rueckseite');
  });

  await step('Startseite: Saison-Pass mit Stufe und erledigten Aufgaben', async () => {
    await go(`${base}#/`);
    await page.locator('.season-mini').getByText('Saison-Pass · Stufe 1').waitFor();
    assert.equal(await page.locator('.season-mini li').count(), 3);
    await shot(page, '45-start-saison');
  });

  await step('Sicherung enthält die Kartengestaltung und lässt sich wieder einlesen', async () => {
    const backup = await page.evaluate(async (root) => {
      const { buildBackupEnvelope } = await import(`${root}shared/js/exchange/export.js`);
      return buildBackupEnvelope();
    }, base);
    const profile = backup.data.profiles[0];
    assert.equal(profile.title, 'titel-neuling');
    const ok = await page.evaluate(async ({ root, text }) => {
      const { analyzeBackup } = await import(`${root}shared/js/exchange/import.js`);
      const a = await analyzeBackup(text);
      return Boolean(a && a.envelope);
    }, { root: base, text: JSON.stringify(backup) });
    assert.equal(ok, true);
  });

  problems.push(...watch.errors, ...watch.external.map((u) => `EXTERN: ${u}`));
  await context.close();
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })));
  return problems;
}
