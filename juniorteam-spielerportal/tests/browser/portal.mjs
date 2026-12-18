/**
 * Browser-Tests Phase 4: Startseite mit Fortschritt, Installationshinweis,
 * „Alle Daten löschen“, Grundprüfungen Barrierearmut auf allen Seiten.
 * Wird von run.mjs aufgerufen.
 */
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

export async function portalTests({ step, launch, base, OUT, shot, waitForPill }) {
  const dir = await mkdtemp(join(tmpdir(), 'jt-p-'));
  const { context, page, watch } = await launch(dir);
  const coach = `${base}modules/training/`;
  const statValue = (label) => page.locator('.portal-stats .stat', { hasText: label }).locator('.stat__value').innerText();

  console.log('G – Startseite, Installation, Daten löschen, Barrierearmut');

  await step('Startseite neu: Zahlen 0, kein laufendes Training, Installationshinweis', async () => {
    await page.goto(base);
    await waitForPill(page, 'Offline bereit');
    await page.getByRole('heading', { name: 'Hallo Spieler!' }).waitFor();
    assert.equal(await statValue('Trainings diese Woche'), '0');
    assert.equal(await statValue('Trainingsminuten'), '0');
    assert.equal(await statValue('Abzeichen'), '0/19');
    assert.equal(await page.locator('.running-training').count(), 0);
    assert.equal(await page.locator('.recent-badges').count(), 0);
    assert.equal(await page.locator('.team-mini .progress').count(), 3);
    // Chrome meldet die App als installierbar (Manifest, Symbole, Service Worker) → eigener Knopf
    await page.locator('.install-hint [data-action="install"]').waitFor();
    await shot(page, '30-start-neu');
  });

  await step('Startseite nach Training: laufendes Training fortsetzen, Zahlen, neueste Abzeichen, Team', async () => {
    await page.goto(`${coach}#/einheit/technik-ballgefuehl-5`);
    await page.locator('[data-action="start-training"]').click();
    await page.locator('[data-action="done"]').click();
    await page.waitForFunction(() => document.querySelector('.exercise-card')?.textContent.includes('Übung 2 von 5'));
    await page.goto(base);
    const resume = page.locator('.running-training');
    await resume.getByText('Ballgefühl kurz · 1 von 5 Übungen erledigt').waitFor();
    await resume.click();
    await page.locator('.exercise-card').waitFor();
    for (let i = 0; i < 4; i++) {
      await page.locator('[data-action="done"]').click();
      if (i < 3) await page.waitForFunction((n) => document.querySelector('.training-run .progress__label')?.textContent.includes(`${n} von 5`), i + 2);
    }
    await page.getByRole('heading', { name: 'Training geschafft!' }).waitFor();
    await page.goto(base);
    await page.getByText('Diese Woche schon 1× trainiert – stark!').waitFor();
    assert.equal(await statValue('Trainings diese Woche'), '1');
    assert.equal(await statValue('Trainingsminuten'), '5');
    assert.equal(await statValue('Abzeichen'), '1/19');
    assert.equal(await statValue('Woche in Folge'), '1');
    await page.locator('.recent-badges').getByText(/Trainingsstart/).waitFor();
    await page.locator('.team-mini').getByText('1 / 50').waitFor();
    assert.equal(await page.locator('.running-training').count(), 0);
    await shot(page, '31-start-fortschritt');
  });

  await step('Installationshinweis: Android-Knopf öffnet den Dialog, Ausblenden bleibt gespeichert', async () => {
    await page.evaluate(() => {
      const e = new Event('beforeinstallprompt', { cancelable: true });
      e.prompt = () => { window.__installPrompted = true; return Promise.resolve(); };
      e.userChoice = Promise.resolve({ outcome: 'dismissed' });
      window.dispatchEvent(e);
    });
    await page.locator('[data-action="install"]').click();
    await page.waitForFunction(() => window.__installPrompted === true);
    await page.locator('[data-action="install-dismiss"]').click();
    await page.locator('.install-hint').waitFor({ state: 'detached' });
    await page.reload();
    await page.getByRole('heading', { name: /Hallo/ }).waitFor();
    assert.equal(await page.locator('.install-hint').count(), 0);
    await page.goto(`${base}#/ich`);
    await page.locator('.install-hint').getByText(/Mit einem Tipp|Browser-Menü/).waitFor();
    await page.locator('.install-hint').getByText(/Auf dem iPhone/).waitFor();
  });

  await step('„Alle Daten löschen“: Abbrechen ändert nichts; Bestätigen lädt Sicherung herunter und löscht', async () => {
    await page.locator('[data-action="delete-all"]').click();
    await page.locator('dialog [data-action="cancel"]').click();
    await page.goto(base);
    assert.equal(await statValue('Trainingsminuten'), '5');
    await page.goto(`${base}#/ich`);
    await page.locator('[data-action="delete-all"]').click();
    await shot(page, '32-daten-loeschen');
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('dialog [data-action="confirm"]').click()]);
    assert.match(download.suggestedFilename(), /^juniorteam-sicherung-\d{4}-\d{2}-\d{2}\.json$/);
    const file = join(OUT, 'vor-dem-loeschen.json');
    await download.saveAs(file);
    const backup = JSON.parse(await readFile(file, 'utf8'));
    assert.equal(backup.data.trainingSessions.filter((s) => s.status === 'abgeschlossen').length, 1);
    await page.getByText('Alle Daten wurden gelöscht. Die Sicherungsdatei liegt in deinen Downloads.').waitFor();
    await page.goto(base);
    await page.getByRole('heading', { name: 'Hallo Spieler!' }).waitFor();
    assert.equal(await statValue('Trainingsminuten'), '0');
    assert.equal(await statValue('Abzeichen'), '0/19');
    await page.locator('.install-hint').waitFor();
  });

  await step('Gelöschte Daten lassen sich aus der Sicherung zurückholen', async () => {
    await page.goto(`${base}#/ich`);
    await page.getByTestId('import-file').setInputFiles(join(OUT, 'vor-dem-loeschen.json'));
    await page.getByTestId('import-preview').waitFor();
    await page.locator('[data-action="merge"]').click();
    await page.getByText('Sicherung übernommen und zusammengeführt.').waitFor();
    await page.goto(base);
    assert.equal(await statValue('Trainingsminuten'), '5');
    assert.equal(await statValue('Abzeichen'), '1/19');
  });

  await step('Barrierearmut: je Seite genau eine Hauptüberschrift, Bilder mit Alt-Text, Bedienelemente benannt', async () => {
    const pages = [
      base, `${base}#/ich`,
      `${base}modules/challenges/`, `${base}modules/challenges/#/challenge/jonglieren-bestleistung`,
      `${base}modules/challenges/#/challenge/jonglieren-bestleistung/eintragen`, `${base}modules/challenges/#/team/team-1000-ballkontakte`,
      `${base}modules/challenges/#/erfolge`, `${base}modules/challenges/#/saison`,
      coach, `${coach}#/bereich/fitness`, `${coach}#/einheit/fitness-mobil-5`, `${coach}#/verlauf`, `${coach}#/bibliothek`,
      `${coach}#/uebung/ballkontrolle-sohle`,
    ];
    const problems = [];
    for (const url of pages) {
      await page.goto(url.includes('#') ? url.replace(/#.*/, '#/') : url);
      await page.goto(url);
      await page.waitForFunction(() => { const m = document.getElementById('main'); return m && m.dataset.path && !m.hasAttribute('aria-busy'); });
      const found = await page.evaluate(() => {
        const out = [];
        const h1 = document.querySelectorAll('main h1').length;
        if (h1 !== 1) out.push(`${h1} h1`);
        for (const img of document.querySelectorAll('img')) if (!img.hasAttribute('alt')) out.push(`img ohne alt: ${img.src}`);
        for (const el of document.querySelectorAll('button, a[href]')) {
          const name = (el.getAttribute('aria-label') || el.textContent || '').trim();
          if (!name) out.push(`unbenannt: ${el.outerHTML.slice(0, 80)}`);
        }
        for (const input of document.querySelectorAll('input:not([type=hidden]):not(.visually-hidden), select, textarea')) {
          const labelled = input.labels?.length || input.getAttribute('aria-label') || input.getAttribute('aria-labelledby');
          if (!labelled) out.push(`Feld ohne Beschriftung: ${input.id || input.name}`);
        }
        const small = [...document.querySelectorAll('.btn, .toggle, .app-nav__item')].filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && r.height < 40;
        });
        if (small.length) out.push(`${small.length} Bedienelemente kleiner als 40 px: ${small.slice(0, 3).map((x) => x.textContent.trim()).join(', ')}`);
        return out;
      });
      if (found.length) problems.push(`${url.replace(base, '/')}: ${found.join('; ')}`);
    }
    assert.deepEqual(problems, []);
  });

  await step('Seitenwechsel setzt den Fokus an den Seitenanfang', async () => {
    await page.goto(coach);
    await page.getByRole('heading', { name: 'Trainingscoach', exact: true }).waitFor();
    await page.locator('.area-card--technik').click();
    await page.getByRole('heading', { name: 'Fußballtechnik' }).waitFor();
    assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.id), 'main');
  });

  const problems = [...watch.errors, ...watch.external.map((u) => `EXTERN: ${u}`)];
  await context.close();
  await rm(dir, { recursive: true, force: true });
  return problems;
}
