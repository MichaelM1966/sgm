#!/usr/bin/env node
/**
 * Browser-Tests (Chromium, Smartphone-Ansicht), Abschnitte A–I (Phase 1–4, 7, Demo).
 * Benötigt das Entwicklungspaket playwright-core (npm install) und einen
 * installierten Chrome/Chromium (Pfad über CHROME_PATH, Standard /usr/bin/google-chrome).
 *
 * Geprüft wird u. a.: Start, Navigation, Offline nach erstem Laden, Offline
 * nach Browser-Neustart, Export/Import, Fehlerbehandlung, Update-Ablauf,
 * keine externen Anfragen. Die App wird wie auf GitHub Pages in einem
 * Unterordner bereitgestellt (/sgm/juniorteam-spielerportal/).
 *
 * Aufruf: node tests/browser/run.mjs   (Bildschirmfotos in test-results/)
 */
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, readFile, writeFile, cp, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const APP = fileURLToPath(new URL('../../', import.meta.url));
const OUT = join(APP, 'test-results');
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const PREFIX = '/sgm/juniorteam-spielerportal';
const MOBILE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'de-DE' };

const results = [];
async function step(name, fn) {
  const started = Date.now();
  try {
    await fn();
    results.push({ name, ok: true, ms: Date.now() - started });
    console.log(`  ✔ ${name}`);
  } catch (err) {
    results.push({ name, ok: false, error: err.message });
    console.log(`  ✘ ${name}\n      ${err.message.split('\n').join('\n      ')}`);
  }
}

function startServer(root, port) {
  return new Promise((resolve, reject) => {
    const proc = spawn(process.execPath, [join(APP, 'tools/serve.mjs'), '--root', root, '--port', String(port), '--prefix', PREFIX], { stdio: ['ignore', 'pipe', 'inherit'] });
    proc.stdout.once('data', () => resolve(proc));
    proc.once('error', reject);
  });
}
const stopServer = (proc) => new Promise((resolve) => { proc.once('exit', resolve); proc.kill(); });

async function launch(userDataDir) {
  const context = await chromium.launchPersistentContext(userDataDir, {
    executablePath: CHROME, headless: true, acceptDownloads: true, serviceWorkers: 'allow', ...MOBILE,
  });
  const watch = { errors: [], external: [] };
  const attach = (page) => {
    page.on('pageerror', (e) => watch.errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') watch.errors.push(m.text()); });
    page.on('request', (r) => { if (!r.url().startsWith('http://localhost') && !r.url().startsWith('blob:') && !r.url().startsWith('data:')) watch.external.push(r.url()); });
  };
  context.pages().forEach(attach);
  context.on('page', attach);
  return { context, watch, page: context.pages()[0] || await context.newPage() };
}

const pill = (page) => page.locator('.status-pill');
async function waitForPill(page, text, timeout = 20000) {
  await page.waitForFunction((t) => document.querySelector('.status-pill')?.textContent === t, text, { timeout });
}
// Bildschirmfoto + Prüfung, dass kein „null“/„undefined“ als Text erscheint
async function shot(page, name) {
  const text = await page.locator('body').innerText();
  assert.doesNotMatch(text, /\b(null|undefined|NaN)\b/, `„null/undefined/NaN“ im Text von ${name}`);
  await page.screenshot({ path: join(OUT, `${name}.png`) });
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const port = 8765;
  const base = `http://localhost:${port}${PREFIX}/`;
  const dirA = await mkdtemp(join(tmpdir(), 'jt-a-'));
  const dirB = await mkdtemp(join(tmpdir(), 'jt-b-'));
  let server = await startServer(APP, port);
  let backupFile = join(OUT, 'sicherung.json');

  console.log('A – Erststart, Navigation, Offline, Neustart');
  let { context, page, watch } = await launch(dirA);

  await step('Portal lädt und meldet „Offline bereit“', async () => {
    await page.goto(base);
    await page.getByRole('heading', { name: /Hallo Spieler!/ }).waitFor();
    await waitForPill(page, 'Offline bereit');
    assert.equal(await page.locator('.update-bar').isVisible(), false, 'Update-Leiste darf ohne Update nicht sichtbar sein');
    assert.equal(await page.getByText('null', { exact: true }).count(), 0);
    await shot(page, '01-portal');
  });

  await step('Modulkacheln führen zur Arena; Navigation Training und Start', async () => {
    await page.getByRole('link', { name: /Challenge-Arena/ }).click();
    await page.waitForURL(`${base}modules/challenges/`);
    await page.getByRole('heading', { name: 'Challenge-Arena' }).waitFor();
    assert.equal(await page.locator('[data-nav="challenges"]').getAttribute('aria-current'), 'page');
    await shot(page, '02-arena');
    await page.locator('[data-nav="training"]').click();
    await page.getByRole('heading', { name: 'Trainingscoach' }).waitFor();
    await page.locator('[data-nav="portal"]').click();
    await page.getByRole('heading', { name: /Hallo/ }).waitFor();
  });

  await step('Module sind einzeln direkt aufrufbar', async () => {
    await page.goto(`${base}modules/training/`);
    await page.getByRole('heading', { name: 'Trainingscoach' }).waitFor();
    await page.goto(`${base}modules/challenges/`);
    await page.getByRole('heading', { name: 'Challenge-Arena' }).waitFor();
  });

  await step('„Ich“: Profil speichern (Spitzname und Symbol)', async () => {
    await page.goto(`${base}modules/challenges/#/ich`);
    await page.getByLabel('Spitzname (freiwillig)').fill('Kicker7');
    await page.locator('[data-avatar="rakete"]').click();
    await page.locator('[data-action="save-profile"]').click();
    await page.getByText('Profil gespeichert.').waitFor();
    assert.equal(await page.locator('.me-view').evaluate((el) => /null/.test(el.textContent)), false, '„null“ im Text');
    assert.equal(await page.locator('[data-avatar="rakete"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('[data-nav="ich"]').getAttribute('aria-current'), 'page');
    await shot(page, '03-ich');
  });

  await step('Testdaten speichern (2 Ergebnisse, 1 Training) über die Speicherfunktionen', async () => {
    await page.evaluate(async (root) => {
      const repo = await import(`${root}shared/js/storage/repositories.js`);
      const profile = await repo.getActiveProfile();
      const t = new Date().toISOString();
      await repo.saveRecord('challengeResults', { profileId: profile.id, challengeId: 'jonglieren-bestleistung', value: 25, unit: 'anzahl', performedAt: t });
      await repo.saveRecord('challengeResults', { profileId: profile.id, challengeId: 'jonglieren-bestleistung', value: 31, unit: 'anzahl', performedAt: t });
      await repo.saveRecord('trainingSessions', { profileId: profile.id, planId: 'technik-ballkontrolle-10', area: 'technik', durationMinutes: 10, status: 'abgeschlossen', blocks: [{ exerciseId: 'aufwaermen-01', done: true, doneAt: t }], startedAt: t, finishedAt: t });
    }, base);
    await page.goto(base);
    await page.getByRole('heading', { name: 'Hallo Kicker7!' }).waitFor();
    assert.equal(await page.locator('.stat__value').first().textContent(), '1');
  });

  await step('Sicherungs-Erinnerung erscheint, solange keine Sicherung existiert', async () => {
    await page.goto(`${base}#/ich`);
    await page.getByText('Du hast noch keine Sicherung erstellt.').waitFor();
  });

  await step('Sicherung exportieren (Download) – Datei ist gültig', async () => {
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="export"]').click()]);
    assert.match(download.suggestedFilename(), /^juniorteam-sicherung-\d{4}-\d{2}-\d{2}\.json$/);
    await download.saveAs(backupFile);
    const json = JSON.parse(await readFile(backupFile, 'utf8'));
    assert.equal(json.format, 'juniorteam-sechta');
    assert.equal(json.kind, 'sicherung');
    assert.equal(json.data.challengeResults.length, 2);
    assert.equal(json.data.trainingSessions.length, 1);
    assert.equal(json.data.profiles[0].nickname, 'Kicker7');
    await page.getByText('Sicherung erstellt und heruntergeladen.').waitFor();
    assert.equal(await page.getByText('Du hast noch keine Sicherung erstellt.').count(), 0);
  });

  await step('Offline (Server aus, kein Netz): alle Seiten laden aus dem Cache', async () => {
    await stopServer(server);
    await context.setOffline(true);
    for (const path of ['', 'modules/challenges/', 'modules/training/', 'modules/training/index.html', 'index.html#/ich']) {
      await page.goto(base + path);
      await page.locator('.app-main h1').first().waitFor();
    }
    await page.goto(base);
    await waitForPill(page, 'Offline – alles verfügbar');
    await page.locator('[data-nav="challenges"]').click();
    await page.getByRole('heading', { name: 'Challenge-Arena' }).waitFor();
    await shot(page, '04-offline');
  });

  await step('Unbekannte Seite offline zeigt die Ersatzseite', async () => {
    await page.goto(`${base}gibt-es-nicht.html`);
    await page.getByRole('heading', { name: 'Gerade offline' }).waitFor();
  });

  await context.close();

  await step('Nach Browser-Neustart offline: App startet, Daten sind noch da', async () => {
    ({ context, page, watch: watch } = await launch(dirA));
    await context.setOffline(true);
    await page.goto(base);
    await page.getByRole('heading', { name: 'Hallo Kicker7!' }).waitFor();
    assert.equal(await page.locator('.stat__value').first().textContent(), '1');
    await waitForPill(page, 'Offline – alles verfügbar');
  });
  const errorsA = [...watch.errors];
  const externalA = [...watch.external];
  await context.close();

  console.log('B – Import auf einem „neuen Handy“');
  server = await startServer(APP, port);
  ({ context, page, watch } = await launch(dirB));
  const badFile = join(OUT, 'kaputt.txt');
  const tamperedFile = join(OUT, 'manipuliert.json');
  const foreignFile = join(OUT, 'fremd.json');
  await writeFile(badFile, 'das ist keine Sicherung');
  await writeFile(foreignFile, JSON.stringify({ name: 'Einkaufsliste', items: ['Milch'] }));
  const tampered = JSON.parse(await readFile(backupFile, 'utf8'));
  tampered.data.challengeResults[0].value = 999;
  await writeFile(tamperedFile, JSON.stringify(tampered));

  async function chooseFile(path) {
    await page.locator('[data-testid="import-file"]').setInputFiles(path);
  }

  await step('Ungültige Dateien werden mit verständlicher Meldung abgelehnt', async () => {
    await page.goto(`${base}#/ich`);
    await chooseFile(badFile);
    await page.getByText('Das ist keine Juniorteam-Datei.').waitFor();
    await chooseFile(foreignFile);
    await page.getByText('Das ist keine Juniorteam-Datei.').waitFor();
    await chooseFile(tamperedFile);
    await page.getByText('Die Datei ist beschädigt oder wurde verändert.').waitFor();
    await shot(page, '05-import-fehler');
  });

  await step('Gültige Sicherung: Vorschau, Zusammenführen, Profil übernommen', async () => {
    await chooseFile(backupFile);
    await page.locator('[data-testid="import-preview"]').waitFor();
    await page.getByText('Challenge-Ergebnisse').waitFor();
    await shot(page, '06-import-vorschau');
    await page.locator('[data-action="merge"]').click();
    await page.getByText('Sicherung übernommen und zusammengeführt.').waitFor();
    assert.equal(await page.getByLabel('Spitzname (freiwillig)').inputValue(), 'Kicker7');
    await page.goto(base);
    await page.getByRole('heading', { name: 'Hallo Kicker7!' }).waitFor();
    assert.equal(await page.locator('.stat__value').first().textContent(), '1');
  });

  await step('Gleiche Sicherung erneut einlesen verdoppelt nichts', async () => {
    await page.goto(`${base}#/ich`);
    await chooseFile(backupFile);
    await page.locator('[data-testid="import-preview"]').waitFor();
    assert.ok(await page.getByText('(schon vorhanden)').count() >= 2);
    await page.locator('[data-action="merge"]').click();
    await page.getByText('Sicherung übernommen und zusammengeführt.').waitFor();
    const count = await page.evaluate(async (root) => {
      const db = await import(`${root}shared/js/storage/db.js`);
      return (await db.getAll('challengeResults')).length;
    }, base);
    assert.equal(count, 2);
  });

  await step('„Alles ersetzen“ fragt nach; Abbrechen ändert nichts, Bestätigen ersetzt', async () => {
    await page.evaluate(async (root) => {
      const repo = await import(`${root}shared/js/storage/repositories.js`);
      const p = await repo.getActiveProfile();
      await repo.saveRecord('challengeResults', { profileId: p.id, challengeId: 'slalom', value: 12, unit: 'sekunden', performedAt: new Date().toISOString() });
    }, base);
    const countResults = () => page.evaluate(async (root) => (await (await import(`${root}shared/js/storage/db.js`)).getAll('challengeResults')).length, base);
    assert.equal(await countResults(), 3);
    await page.reload();
    await chooseFile(backupFile);
    await page.locator('[data-action="replace"]').click();
    await page.getByRole('heading', { name: 'Alles ersetzen?' }).waitFor();
    await shot(page, '07-ersetzen-dialog');
    await page.locator('dialog [data-action="cancel"]').click();
    assert.equal(await countResults(), 3);
    await page.locator('[data-action="replace"]').click();
    await page.locator('dialog [data-action="confirm"]').click();
    await page.getByText('Sicherung übernommen. Alle Daten wurden ersetzt.').waitFor();
    assert.equal(await countResults(), 2);
    await page.locator('[data-action="download-auto-backup"]').waitFor();
  });

  await step('Automatische Sicherung vor dem Ersetzen enthält den alten Stand', async () => {
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="download-auto-backup"]').click()]);
    const path = join(OUT, 'auto-sicherung.json');
    await download.saveAs(path);
    const json = JSON.parse(await readFile(path, 'utf8'));
    assert.equal(json.data.challengeResults.length, 3);
  });
  const errorsB = [...watch.errors];
  const externalB = [...watch.external];
  await context.close();
  await stopServer(server);

  console.log('C – Update auf eine neue Version');
  const copy = await mkdtemp(join(tmpdir(), 'jt-copy-'));
  await cp(APP, copy, { recursive: true, filter: (src) => !src.includes('node_modules') && !src.includes('test-results') });
  server = await startServer(copy, port);
  const dirC = await mkdtemp(join(tmpdir(), 'jt-c-'));
  ({ context, page, watch } = await launch(dirC));

  await step('Neue Version wird erkannt, wartet und wird erst auf Tippen aktiv', async () => {
    await page.goto(`${base}#/ich`);
    await waitForPill(page, 'Offline bereit');
    const versionFile = join(copy, 'shared/js/version.js');
    const currentVersion = (await readFile(versionFile, 'utf8')).match(/APP_VERSION = '([^']+)'/)[1];
    await writeFile(versionFile, (await readFile(versionFile, 'utf8')).replace(`'${currentVersion}'`, "'9.9.9-test'"));
    await new Promise((resolve, reject) => {
      const p = spawn(process.execPath, [join(copy, 'tools/build-precache.mjs'), copy], { stdio: 'ignore' });
      p.once('exit', (code) => (code === 0 ? resolve() : reject(new Error('build-precache fehlgeschlagen'))));
    });
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    assert.equal(await page.locator('.update-bar').isVisible(), false);
    await page.locator('.update-bar').waitFor({ state: 'visible', timeout: 20000 });
    await shot(page, '08-update-leiste');
    // Vor dem Tippen läuft noch die alte Version
    assert.ok(await page.getByText(currentVersion, { exact: true }).count() === 1);
    await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Aktualisieren' }).click()]);
    await page.getByText('9.9.9-test', { exact: true }).waitFor();
    const keys = await page.evaluate(() => caches.keys());
    assert.equal(keys.filter((k) => k.startsWith('juniorteam-')).length, 1, `Caches: ${keys.join(', ')}`);
  });
  const errorsC = [...watch.errors];
  await context.close();
  await stopServer(server);

  server = await startServer(APP, port);
  const { arenaTests } = await import('./arena.mjs');
  const errorsD = await arenaTests({ step, launch, base, OUT, shot, waitForPill });
  const { trainingTests } = await import('./training.mjs');
  const errorsF = await trainingTests({ step, launch, base, OUT, shot, waitForPill });
  const { portalTests } = await import('./portal.mjs');
  const errorsG = await portalTests({ step, launch, base, OUT, shot, waitForPill });
  const { seasonTests } = await import('./season.mjs');
  const errorsH = await seasonTests({ step, launch, base, OUT, shot, waitForPill });
  await stopServer(server);

  // Demo-Version: in einen temporären Ordner bauen und dort testen
  const demoRoot = await mkdtemp(join(tmpdir(), 'jt-demo-build-'));
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, [join(APP, 'tools/build-demo.mjs'), join(demoRoot, 'juniorteam-spielerportal-demo')], { stdio: 'ignore' });
  server = await new Promise((resolve, reject) => {
    const proc = spawn(process.execPath, [join(APP, 'tools/serve.mjs'), '--root', demoRoot, '--port', String(port), '--prefix', '/sgm'], { stdio: ['ignore', 'pipe', 'inherit'] });
    proc.stdout.once('data', () => resolve(proc));
    proc.once('error', reject);
  });
  const { demoTests } = await import('./demo.mjs');
  const errorsI = await demoTests({ step, launch, demoBase: `http://localhost:${port}/sgm/juniorteam-spielerportal-demo/`, OUT, shot, waitForPill });
  await stopServer(server);
  await rm(demoRoot, { recursive: true, force: true });

  await step('Keine Fehler in der Konsole und keine externen Anfragen', async () => {
    const errors = [...errorsA, ...errorsB, ...errorsC, ...errorsD, ...errorsF, ...errorsG, ...errorsH, ...errorsI].filter((e) => !/net::ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e));
    assert.deepEqual(errors, []);
    assert.deepEqual([...externalA, ...externalB], []);
  });

  await Promise.all([dirA, dirB, dirC, copy].map((d) => rm(d, { recursive: true, force: true })));

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length} von ${results.length} Browser-Tests bestanden.`);
  await writeFile(join(OUT, 'browser-results.json'), JSON.stringify({ date: new Date().toISOString(), chrome: CHROME, results }, null, 2));
  process.exit(failed.length ? 1 : 0);
}

main().catch((err) => { console.error(err); process.exit(1); });
