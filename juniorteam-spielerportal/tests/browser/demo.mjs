/**
 * Browser-Tests Demo-Version: simulierte Zeit und Aktivität, getrennter
 * Speicher, Zurücksetzen. Erwartet eine mit tools/build-demo.mjs erzeugte
 * Demo unter `demoBase`. Wird von run.mjs aufgerufen.
 */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

export async function demoTests({ step, launch, demoBase, shot, waitForPill }) {
  const dir = await mkdtemp(join(tmpdir(), 'jt-demo-'));
  const { context, page, watch } = await launch(dir);
  const status = () => page.locator('.demo-sheet__status').innerText();
  async function act(name) {
    await Promise.all([page.waitForEvent('load'), page.locator(`.demo-sheet [data-demo="${name}"]`).click()]);
    await page.locator('.demo-sheet:not([hidden])').waitFor();
    await page.waitForFunction(() => /Stufe|Saison/.test(document.querySelector('.demo-sheet__status')?.textContent || ''));
  }

  console.log('I – Demo-Version');

  await step('Demo startet am 05.01.2027 mit eigener Datenbank und Kennzeichnung', async () => {
    await page.goto(demoBase);
    await waitForPill(page, 'Offline bereit');
    await page.locator('.app-header__title').getByText('Mein Fußball · DEMO').waitFor();
    await page.locator('.demo-fab').getByText('05.01.2027').waitFor();
    const info = await page.evaluate(async () => ({ dbs: (await indexedDB.databases()).map((d) => d.name), caches: await caches.keys() }));
    assert.deepEqual(info.dbs, ['juniorteam-demo']);
    assert.ok(info.caches.length === 1 && info.caches[0].startsWith('jtdemo-'), info.caches.join());
    await page.locator('.demo-fab').click();
    await page.waitForFunction(() => /Stufe 0/.test(document.querySelector('.demo-sheet__status')?.textContent || ''));
    await shot(page, '50-demo-steuerung');
  });

  await step('Perfekte Woche: alle 3 Aufgaben, 500 SP, Stufe 2, nächster Montag', async () => {
    await act('perfect-next');
    assert.match(await status(), /Stufe 2 · 500 SP · Woche 0\/3/);
    await page.locator('.demo-sheet h2').getByText(/11\.01\.2027/).waitFor();
  });

  await step('4 perfekte Wochen und eine normale Woche: Stufe steigt, Wochen werden einzeln gewertet', async () => {
    await act('four-weeks');
    // Wochen 2–5 der Wintersaison: 450 + 500 + 500 + 500 SP (alle Aufgaben + Bonus)
    assert.match(await status(), /Stufe 9 · 2450 SP/);
    await act('normal-next');
    const s = await status();
    const sp = Number(s.match(/(\d+) SP/)[1]);
    assert.ok(sp > 2450 && sp < 2950, s);
  });

  await step('Saison-Pass, Spielerkarte und Abzeichen zeigen den simulierten Stand', async () => {
    await page.goto(`${demoBase}modules/challenges/#/`);
    await page.goto(`${demoBase}modules/challenges/#/saison`);
    await page.locator('.season-level').waitFor();
    assert.ok(await page.locator('.season-rewards .entry--unlocked').count() >= 9);
    assert.ok(await page.locator('.season-rewards').count() === 1);
    await shot(page, '51-demo-saison');
    await page.goto(`${demoBase}#/ich`);
    await page.locator('.player-card .player-card__stat-value').first().waitFor();
    const values = (await page.locator('.player-card .player-card__stat-value').allInnerTexts()).map(Number);
    assert.ok(values.some((v) => v > 55), `Werte ${values}`);
    await page.locator('[data-action="edit-card"]').click();
    assert.ok(await page.locator('[data-group="frame"] .chip-choice').count() >= 3);
    await page.locator('[data-group="frame"] [data-value="rahmen-flutlicht"]').click();
    await page.locator('[data-group="background"] [data-value="hg-nacht"]').click();
    await page.locator('[data-group="title"] [data-value="titel-dauerlaeufer"]').click();
    await page.locator('[data-action="save-card"]').click();
    await page.getByText('Spielerkarte gespeichert.').waitFor();
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.player-card-section').getBoundingClientRect().top + window.scrollY - 64));
    await shot(page, '52-demo-spielerkarte');
    await page.goto(`${demoBase}modules/challenges/#/erfolge`);
    await page.getByText(/Abzeichen \((\d+) von 19\)/).waitFor();
  });

  await step('Saisonende und Zurücksetzen: Uhr wieder 05.01.2027, Daten gelöscht', async () => {
    await page.goto(demoBase);
    await page.locator('.demo-fab').click();
    await act('season-end');
    await page.locator('.demo-sheet h2').getByText(/28\.03\.2027/).waitFor();
    page.once('dialog', (d) => d.accept());
    await act('reset');
    assert.match(await status(), /Stufe 0 · 0 SP/);
    await page.locator('.demo-sheet h2').getByText(/05\.01\.2027/).waitFor();
  });

  const problems = [...watch.errors, ...watch.external.map((u) => `EXTERN: ${u}`)];
  await context.close();
  await rm(dir, { recursive: true, force: true });
  return problems;
}
