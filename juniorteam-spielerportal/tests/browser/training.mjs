/**
 * Browser-Tests Phase 3: Trainingscoach (Bereich, Einheit, Ablauf mit
 * Countdown, Fortsetzen, Abschluss, Abbruch, Verlauf, Bibliothek, offline).
 * Wird von run.mjs aufgerufen.
 */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

export async function trainingTests({ step, launch, base, shot, waitForPill }) {
  const coach = `${base}modules/training/`;
  const dir = await mkdtemp(join(tmpdir(), 'jt-t-'));
  const { context, page, watch } = await launch(dir);

  async function go(url) {
    await page.goto(`${coach}#/`);
    await page.goto(url);
    const path = new URL(url).hash.slice(1) || '/';
    await settled(path);
  }
  async function settled(path) {
    await page.waitForFunction((x) => {
      const main = document.getElementById('main');
      return main && (x === null || main.dataset.path === x) && !main.hasAttribute('aria-busy');
    }, path);
  }
  const exerciseNo = async () => (await page.locator('.exercise-card .small.muted').first().innerText()).match(/Übung (\d+) von (\d+)/).slice(1).map(Number);
  const progressText = () => page.locator('.training-run .progress__label span').nth(1).innerText();

  console.log('F – Trainingscoach');

  await step('Trainingscoach: zwei Bereiche, eigene Zahlen, Sicherheitshinweis', async () => {
    await page.goto(base);
    await waitForPill(page, 'Offline bereit');
    await page.goto(coach);
    await page.getByRole('heading', { name: 'Trainingscoach', exact: true }).waitFor();
    assert.equal(await page.locator('.area-card').count(), 2);
    await page.getByText('Trainings diese Woche').waitFor();
    await page.getByText(/Bei Schmerzen oder Beschwerden/).first().waitFor();
    await shot(page, '20-training-start');
  });

  await step('Bereich Technik: Auswahl 5/10/20 Minuten zeigt passende Einheiten', async () => {
    await page.locator('.area-card--technik').click();
    await page.getByRole('heading', { name: 'Fußballtechnik' }).waitFor();
    for (const [d, n] of [[5, 2], [10, 4], [20, 4]]) {
      await page.locator(`[data-duration="${d}"]`).click();
      assert.equal(await page.locator(`[data-duration="${d}"]`).getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('.plan-card').count(), n, `${d} Minuten`);
      for (const chip of await page.locator('.plan-card .chip:first-child').allInnerTexts()) assert.equal(chip, `${d} Min.`);
    }
    await page.locator('[data-duration="5"]').click();
    await shot(page, '21-training-bereich');
  });

  await step('Einheit: Material und Ablauf, Start legt laufendes Training an', async () => {
    await go(`${coach}#/einheit/technik-ballgefuehl-5`);
    await page.getByRole('heading', { name: 'Ballgefühl kurz' }).waitFor();
    assert.equal(await page.locator('.plan-list li').count(), 5);
    await page.getByText('Du brauchst').waitFor();
    await shot(page, '22-training-einheit');
    await page.locator('[data-action="start-training"]').click();
    await page.locator('.exercise-card').waitFor();
    assert.deepEqual(await exerciseNo(), [1, 5]);
    assert.equal(await progressText(), '0 von 5');
    assert.equal(await page.locator('.exercise-card img.pictogram').evaluate((img) => img.complete && img.naturalWidth > 0), true);
    await shot(page, '23-training-ablauf');
  });

  await step('Countdown: Start, Pause, Weiter, „Zeit um!“ nach Ablauf', async () => {
    await page.clock.install();
    await page.locator('[data-action="timer"]').click();
    assert.equal(await page.locator('[data-action="timer"]').innerText(), 'Pause');
    await page.clock.runFor(10_000);
    assert.equal(await page.locator('.timer .stopwatch__time').innerText(), '0:50');
    await page.locator('[data-action="timer"]').click();
    assert.equal(await page.locator('[data-action="timer"]').innerText(), 'Weiter');
    await page.clock.runFor(30_000);
    assert.equal(await page.locator('.timer .stopwatch__time').innerText(), '0:50');
    await page.locator('[data-action="timer"]').click();
    await page.clock.runFor(51_000);
    await page.locator('.timer--done').waitFor();
    assert.equal(await page.locator('.timer .stopwatch__time').innerText(), 'Zeit um!');
    await page.clock.resume();
  });

  await step('Abhaken und Überspringen; Training läuft nach Neuladen an derselben Stelle weiter', async () => {
    await page.locator('[data-action="done"]').click();
    await page.waitForFunction(() => document.querySelector('.exercise-card')?.textContent.includes('Übung 2 von 5'));
    assert.equal(await progressText(), '1 von 5');
    await page.locator('[data-action="skip"]').click();
    await page.waitForFunction(() => document.querySelector('.exercise-card')?.textContent.includes('Übung 3 von 5'));
    await page.getByText('Abschließen kannst du, sobald mindestens 3 Übungen erledigt sind.').waitFor();
    const url = page.url();
    await page.goto(coach);
    const resume = page.locator('.running-card');
    await resume.waitFor();
    await resume.getByText('1 von 5').waitFor();
    await shot(page, '24-training-weitermachen');
    await resume.click();
    await page.locator('.exercise-card').waitFor();
    assert.equal(page.url(), url);
    assert.deepEqual(await exerciseNo(), [3, 5]);
    assert.equal(await page.locator('.plan-step.entry--done').count(), 1);
  });

  await step('Alle Übungen erledigt: Abschluss mit Glückwunsch, Abzeichen, Teamhinweis, Gefühl', async () => {
    for (const expected of [4, 5, 2]) {
      await page.locator('[data-action="done"]').click();
      await page.waitForFunction((n) => document.querySelector('.exercise-card')?.textContent.includes(`Übung ${n} von 5`), expected);
    }
    await page.locator('[data-action="done"]').click();
    await page.getByRole('heading', { name: 'Training geschafft!' }).waitFor();
    await page.getByText('Neues Abzeichen: Trainingsstart').waitFor();
    await page.getByText(/Zählt auch für die Mannschafts-Challenge „50 Trainings“/).waitFor();
    await page.locator('[data-feeling="3"]').click();
    await page.getByText('Gespeichert. Danke!').waitFor();
    assert.equal(await page.locator('[data-feeling="3"]').getAttribute('aria-pressed'), 'true');
    await shot(page, '25-training-geschafft');
  });

  await step('Abbruch wegen Beschwerden zeigt Gesundheitshinweis und zählt nicht', async () => {
    await go(`${coach}#/einheit/fitness-mobil-5`);
    await page.locator('[data-action="start-training"]').click();
    await page.locator('.exercise-card').waitFor();
    await page.locator('[data-action="abort"]').click();
    await page.locator('.abort-panel').waitFor();
    await shot(page, '26-training-beenden');
    await page.locator('[data-abort="beschwerden"]').click();
    await page.getByRole('heading', { name: 'Training beendet' }).waitFor();
    await page.getByText(/sag deinen Eltern oder deinem Trainer Bescheid/).waitFor();
  });

  await step('Früher abschließen erst ab der Hälfte der Übungen möglich', async () => {
    await go(`${coach}#/einheit/fitness-koordination-5`);
    await page.locator('[data-action="start-training"]').click();
    await page.locator('.exercise-card').waitFor();
    const total = (await exerciseNo())[1];
    const need = Math.ceil(total / 2);
    for (let i = 0; i < need; i++) {
      assert.equal(await page.locator('[data-action="finish"]').count(), 0);
      await page.locator('[data-action="done"]').click();
      await page.waitForFunction((n) => document.querySelector('.training-run .progress__label')?.textContent.includes(`${n} von`), i + 1);
    }
    await page.locator('[data-action="finish"]').click();
    await page.getByRole('heading', { name: 'Training geschafft!' }).waitFor();
  });

  await step('Verlauf: abgeschlossene und beendete Trainings, Gefühl, Minuten', async () => {
    await go(`${coach}#/verlauf`);
    assert.equal(await page.locator('.history-item').count(), 3);
    const texts = await page.locator('.history-item').allInnerTexts();
    assert.equal(texts.filter((t) => t.includes('abgeschlossen')).length, 2);
    assert.equal(texts.filter((t) => t.includes('beendet')).length, 1);
    assert.ok(texts.some((t) => t.includes('😃')));
    await page.locator('.stat__value').first().getByText('2', { exact: true }).waitFor();
    await page.locator('.stat__value').nth(1).getByText('10', { exact: true }).waitFor();
    await shot(page, '27-training-verlauf');
    await page.locator('.history-item a', { hasText: 'beendet' }).click();
    await page.getByText(/beendet, nicht abgeschlossen/).waitFor();
  });

  await step('Übungsbibliothek: Bereiche, Kategorien, Übungsdetail mit Bild', async () => {
    await go(`${coach}#/bibliothek`);
    assert.ok(await page.locator('.library-list .card').count() >= 6);
    await page.locator('[data-area="fitness"]').click();
    await page.getByText('Regeneration und Dehnen').waitFor();
    await shot(page, '28-training-bibliothek');
    await page.locator('.library-list a').first().click();
    await page.locator('.exercise-view').waitFor();
    await page.getByText('So geht’s').waitFor();
    assert.equal(await page.locator('.exercise-view img.pictogram').evaluate((img) => img.complete && img.naturalWidth > 0), true);
    await shot(page, '29-training-uebung');
    await page.locator('.exercise-view .back-link').click();
    await settled('/bibliothek');
  });

  await step('Training funktioniert offline (Einheit starten, abhaken, abschließen)', async () => {
    await context.setOffline(true);
    await page.reload();
    await go(`${coach}#/einheit/fitness-mobil-5`);
    await page.locator('[data-action="start-training"]').click();
    await page.locator('.exercise-card').waitFor();
    assert.equal(await page.locator('.exercise-card img.pictogram').evaluate((img) => img.complete && img.naturalWidth > 0), true);
    for (;;) {
      await page.locator('[data-action="done"]').click();
      const finished = await Promise.race([
        page.getByRole('heading', { name: 'Training geschafft!' }).waitFor().then(() => true),
        page.waitForTimeout(1500).then(() => false),
      ]);
      if (finished) break;
    }
    await context.setOffline(false);
  });

  const problems = [...watch.errors, ...watch.external.map((u) => `EXTERN: ${u}`)];
  await context.close();
  await rm(dir, { recursive: true, force: true });
  return problems;
}
