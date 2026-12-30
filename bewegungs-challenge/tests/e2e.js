/* Wiederholbare Tests für den REAL-LIFE-Prototyp (Phasen 1–36).
   Start im Ordner bewegungs-challenge:  node tests/e2e.js
   Braucht Node 18+ und Playwright mit Chromium (npm i -D playwright && npx playwright install chromium).
   Ein kleiner Webserver wird im Test selbst gestartet, damit auch der Offline-Betrieb geprüft wird. */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/plain; charset=utf-8' };

/* Für Phase 15: so tun, als gäbe es auf dem Server eine neuere Version (anderer Cache-Name in sw.js) */
const FAKE = { swVersion: null };
function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); return res.end('nicht gefunden'); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      if (FAKE.swVersion && p.endsWith('/sw.js')) return res.end(fs.readFileSync(file, 'utf8').replace(/reallife-v[0-9.]+/, 'reallife-v' + FAKE.swVersion));
      fs.createReadStream(file).pipe(res);
    }).listen(0, '127.0.0.1', () => resolve(srv));
  });
}

const results = [];
function check(id, name, ok, detail) {
  results.push({ id, name, ok: !!ok, detail: detail == null ? '' : String(detail) });
}

(async () => {
  const srv = await serve();
  const BASE = `http://127.0.0.1:${srv.address().port}/index.html`;
  const browser = await chromium.launch();
  /* Ab Phase 13 kommt beim ersten Start das Tutorial. Für die älteren Prüfungen gilt es als gesehen;
     Phase 13 prüft es mit einem eigenen Browser-Profil (newContextRaw). */
  const newContextRaw = browser.newContext.bind(browser);
  browser.newContext = async (o) => {
    const c = await newContextRaw(o);
    await c.addInitScript(() => { try { if (!localStorage.getItem('reallife.tour')) localStorage.setItem('reallife.tour', 'test'); } catch (e) { /* egal */ } });
    return c;
  };
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', (e) => errors.push(e.message));
  pg.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const go = async (hash) => { await pg.goto(BASE + (hash || '')); await pg.waitForSelector('#view > *'); };
  const fresh = async () => { await go(); await pg.evaluate(() => { localStorage.clear(); }); await pg.reload(); await pg.waitForSelector('#view > *'); };
  /* Stufe = Aufwand der Challenge, damit „Große Nummer“ wie vor Phase 8 erreichbar bleibt */
  const finish = (id, val, stage) => pg.evaluate(([id, val, stage]) => { Run.start(id, stage || CHALLENGE_BY_ID[id].difficulty); return Run.complete(id, val); }, [id, val, stage]);

  /* Ab Phase 36 zeigt die Bibliothek je Kategorie erst drei Challenges: alle aufklappen */
  const openLib = async (p) => { while (await p.locator('[data-lib-more]').count()) await p.locator('[data-lib-more]').first().click(); };

  /* ---------- Phase 1: Rahmen ---------- */
  await fresh();
  for (const r of ['discover', 'challenges', 'groups', 'progress', 'profile', 'design']) {
    await go('#/' + r);
    check('1.1', `Bereich ${r} öffnet`, await pg.locator('#view h1').count() > 0);
  }
  check('1.2', 'Levelkurve: 130 XP = Level 3, 50 Level', await pg.evaluate(() => levelFromXp(130).level === 3 && levelFromXp(1e9).level === CONFIG.levels.max));

  /* ---------- Phase 2: Bibliothek ---------- */
  const lib = await pg.evaluate(() => {
    const ids = new Set(CHALLENGES.map((c) => c.id));
    const valid = CHALLENGES.every((c) => c.id && c.title && c.description && CONFIG.categories[c.category] && CONFIG.difficulties[c.difficulty]
      && c.durationMin > 0 && c.xp === CONFIG.xpByDifficulty[c.difficulty] && c.skills.length && c.skills.every((s) => CONFIG.skills[s])
      && COMPLETION_TYPES[c.completion] && c.steps.length && (c.completion === 'CONFIRM' || c.unit));
    return { n: CHALLENGES.length, unique: ids.size === CHALLENGES.length, valid,
      cats: new Set(CHALLENGES.map((c) => c.category)).size, diffs: new Set(CHALLENGES.map((c) => c.difficulty)).size };
  });
  check('2.1', '133 Challenges (ab Phase 34), Pflichtfelder gültig, IDs eindeutig', lib.n === 133 && lib.unique && lib.valid, JSON.stringify(lib));
  check('2.2', 'Alle 5 Kategorien (ab Phase 20) und 3 Stufen', lib.cats === 5 && lib.diffs === 3);
  check('2.3', 'Empfehlungen: 3 verschiedene Kategorien, ohne Zufall', await pg.evaluate(() => {
    const s = Store.get(); const a = recommendations(s, 3, new Date('2027-01-05')); const b = recommendations(s, 3, new Date('2027-01-05'));
    return a.length === 3 && new Set(a.map((c) => c.category)).size === 3 && a.every((c, i) => c === b[i]);
  }));
  await go('#/challenges');
  await pg.click('#libToggle'); await pg.click('.chip-filter[data-val="OUTDOOR"]');
  await pg.click('.chip-filter[data-val="HARD"]');
  check('2.4', 'Filter Outdoor + Schwer = 2 Treffer (ab Phase 21)', await pg.locator('.challenge-card').count() === 2);
  await go('#/challenge/gibtsnicht');
  check('2.5', 'Unbekannte Challenge zeigt Hinweis', await pg.locator('text=Challenge nicht gefunden').count() === 1);

  /* ---------- Phase 3: Ablauf über die Oberfläche ---------- */
  await fresh();
  const countId = await pg.evaluate(() => CHALLENGES.find((c) => c.completion === 'COUNT' && c.difficulty === 'MEDIUM').id);
  await go('#/challenge/' + countId);
  await pg.click('#startBtn');
  await pg.waitForSelector('#finishForm');
  check('3.1', 'Starten führt zu #/run', pg.url().endsWith('#/run'));
  await pg.reload(); await pg.waitForSelector('#finishForm');
  check('3.2', 'Laufende Challenge übersteht Neuladen, Schritte sind nur Anleitung (ab Phase 35)', await pg.locator('#runSteps li').count() >= 3 && await pg.locator('#runSteps button, #runSteps input').count() === 0);
  await pg.fill('#valueInput', 'abc'); await pg.click('#finishBtn');
  check('3.3', 'Eingabe „abc“ wird abgelehnt', (await pg.locator('#finishError').innerText()).length > 0 && pg.url().endsWith('#/run'));
  await pg.fill('#valueInput', '12');
  await pg.evaluate(() => { const f = document.querySelector('#finishForm'); f.requestSubmit(); f.requestSubmit(); });
  await pg.waitForSelector('.done-hero');
  const s3 = await pg.evaluate(() => ({ xp: Store.get().xp, h: Store.get().history.length }));
  check('3.4', 'Doppeltes Absenden zählt einmal (40 XP, 1 Eintrag)', s3.xp === 40 && s3.h === 1, JSON.stringify(s3));
  await finish(countId, 20);
  const s3b = await pg.evaluate(() => ({ xp: Store.get().xp, h: Store.get().history.length, rep: Store.get().history[0].repeat }));
  check('3.5', 'Wiederholung in gleicher Stufe: 10 XP (ab Phase 19), als Wiederholung markiert', s3b.xp === 50 && s3b.h === 2 && s3b.rep);
  await go('#/challenge/' + countId); await pg.click('#startBtn'); await pg.waitForSelector('#cancelBtn');
  await pg.click('#cancelBtn'); await pg.click('dialog button[value=yes]');
  check('3.6', 'Abbrechen ohne Nachteil', await pg.evaluate(() => Store.get().active === null && Store.get().xp === 50));

  /* ---------- Phase 4: XP, Level, Skills, Badges ---------- */
  await fresh();
  const all = await pg.evaluate(() => CHALLENGES.map((c) => [c.id, c.completion]));
  for (const [id, t] of all) await finish(id, t === 'CONFIRM' ? null : 10);
  await finish(all[0][0], null);
  const p4 = await pg.evaluate(() => { const p = computeProgress(Store.get()); return { xp: p.xp, stored: Store.get().xp, lv: p.level.level, badges: Object.keys(Store.get().badges).length }; });
  check('4.1', 'Alle 133 Challenges + 1 Wiederholung = 4800 XP, Level 37, 15 Badges', p4.xp === 4800 && p4.stored === 4800 && p4.lv === 37 && p4.badges === 15, JSON.stringify(p4));

  /* ---------- Phase 5: Fortschritt und Profil ---------- */
  await go('#/progress/badges');
  check('5.1', 'Galerie zeigt 15 freigeschaltete Badges', await pg.locator('.badge-tile.is-earned').count() === 15);
  await go('#/progress/verlauf');
  check('5.2', 'Historie zeigt 10 Einträge und „Mehr zeigen“', await pg.locator('#histList .hist-item').count() === 10 && await pg.locator('#moreHist').count() === 1);
  await go('#/profile/edit');
  await pg.fill('#nameInput', 'max@web.de'); await pg.click('#saveProfile');
  check('5.3', 'E-Mail als Name abgelehnt', await pg.evaluate(() => Store.get().profile.name === 'Testprofil'));
  await pg.fill('#nameInput', 'Kicker7'); await pg.click('#saveProfile');
  await go('#/profile/sport'); await pg.click('label.chip-filter:has-text("Fitness")'); await pg.click('#saveSports');
  check('5.4', 'Profil gespeichert', await pg.evaluate(() => Store.get().profile.name === 'Kicker7' && Store.get().profile.favoriteCategory === 'FITNESS'));
  await go('#/profile/settings'); await pg.click('#resetBtn'); await pg.click('dialog button[value=yes]');
  check('5.5', 'Zurücksetzen löscht alles', await pg.evaluate(() => { const s = Store.get(); return s.profile.name === 'Testprofil' && !s.history.length && !Object.keys(s.badges).length; }));

  /* ---------- Phase 6: Robustheit, Barrierefreiheit, Offline ---------- */
  await pg.evaluate((k) => localStorage.setItem(k, '{kaputt'), 'reallife.v1');
  await pg.reload(); await pg.waitForSelector('#view > *');
  check('6.1', 'Kaputter Speicher führt zu frischem Profil statt Absturz', await pg.evaluate(() => Store.get().xp === 0));
  await pg.evaluate(() => localStorage.setItem('reallife.v1', JSON.stringify({ schemaVersion: 1, completed: { alt: { at: '2026-01-01', xp: 999 } }, history: [{ id: 'alt', at: '2026-01-01', xp: 999 }], badges: {}, active: { id: 'alt', startedAt: '2026-01-01', stepsDone: [] } })));
  await pg.reload(); await go('#/progress'); await go('#/run'); await go('#/discover');
  check('6.2', 'Unbekannte Challenge-IDs im Speicher werden ignoriert', await pg.evaluate(() => computeProgress(Store.get()).xp === 0));

  await go('#/discover'); await go('#/progress');
  check('6.3', 'Seitentitel wechselt mit dem Bereich', (await pg.title()).startsWith('Fortschritt'));
  check('6.4', 'Fokus springt beim Bereichswechsel an den Inhalt', await pg.evaluate(() => document.activeElement && document.activeElement.id === 'view'));
  const a11y = await pg.evaluate(async () => {
    const out = { noName: [], small: [] };
    for (const r of ['discover', 'challenges', 'progress', 'progress/badges', 'progress/verlauf', 'groups', 'profile', 'profile/edit', 'profile/sport', 'profile/backup', 'profile/settings', 'challenge/' + CHALLENGES[0].id]) {
      location.hash = '#/' + r; await new Promise((res) => setTimeout(res, 50));
      document.querySelectorAll('button, a, input:not(.sr-only)').forEach((el) => {
        const name = (el.getAttribute('aria-label') || el.textContent || el.value || el.getAttribute('placeholder') || '').trim()
          || (el.id && document.querySelector(`label[for="${el.id}"]`));
        if (!name) out.noName.push(r + ':' + el.outerHTML.slice(0, 60));
        const b = el.getBoundingClientRect();
        if ((el.matches('.btn, .tab, .chip-filter, .text-input, .color-opt')) && b.height && b.height < 44) out.small.push(r + ':' + el.className + ':' + Math.round(b.height));
      });
    }
    return out;
  });
  check('6.5', 'Alle Buttons, Links und Felder haben einen Namen', a11y.noName.length === 0, a11y.noName.join(' | '));
  check('6.6', 'Bedienelemente mindestens 44 px hoch', a11y.small.length === 0, a11y.small.join(' | '));
  for (const [w, h] of [[320, 640], [390, 844], [1280, 800]]) {
    await pg.setViewportSize({ width: w, height: h });
    const over = await pg.evaluate(async () => {
      const bad = [];
      for (const r of ['discover', 'challenges', 'progress', 'progress/badges', 'progress/verlauf', 'groups', 'profile', 'profile/edit', 'profile/sport', 'profile/backup', 'profile/settings', 'design', 'challenge/' + CHALLENGES[0].id]) {
        location.hash = '#/' + r; await new Promise((res) => setTimeout(res, 50));
        if (document.documentElement.scrollWidth > innerWidth) bad.push(r);
      }
      return bad;
    });
    check('6.7', `Kein seitliches Scrollen bei ${w}×${h}`, over.length === 0, over.join(','));
  }
  await pg.setViewportSize({ width: 390, height: 844 });

  const t0 = Date.now(); await pg.goto(BASE + '#/discover'); await pg.waitForSelector('#view h1');
  const loadMs = Date.now() - t0;
  const bytes = fs.statSync(path.join(ROOT, 'index.html')).size;
  check('6.8', 'Ladezeit lokal unter 1 s, Datei unter 440 KB (ab Phase 33: Hilfe)', loadMs < 1000 && bytes < 440 * 1024, `${loadMs} ms, ${Math.round(bytes / 1024)} KB`);

  const man = await (await pg.request.get(BASE.replace('index.html', 'manifest.webmanifest'))).json();
  const iconsOk = await Promise.all(man.icons.map(async (i) => (await pg.request.get(BASE.replace('index.html', i.src))).ok()));
  check('6.9', 'Manifest gültig, alle Icons erreichbar', man.start_url && man.display === 'standalone' && iconsOk.every(Boolean) && man.icons.some((i) => i.purpose === 'maskable'));

  /* Offline: einmal online laden, Service Worker abwarten, dann ohne Netz neu laden */
  await pg.goto(BASE); await pg.evaluate(() => navigator.serviceWorker.ready);
  await pg.reload(); await pg.waitForSelector('#view > *');
  check('6.10', 'Service Worker steuert die Seite', await pg.evaluate(() => !!navigator.serviceWorker.controller));
  await finish(all[0][0], null);
  await ctx.setOffline(true);
  await pg.reload(); await pg.waitForSelector('#view h1');
  check('6.11', 'Offline: App lädt nach erstem Besuch', (await pg.locator('#view h1').count()) === 1);
  check('6.12', 'Offline: Anzeige „Offline“ sichtbar', await pg.locator('#offlineChip').isVisible());
  await go('#/challenge/' + all[1][0]); await pg.click('#startBtn'); await pg.waitForSelector('#finishForm');
  check('6.13', 'Offline: Challenge starten und Fortschritt behalten', await pg.evaluate(() => Store.get().active && Store.get().history.filter((h) => CHALLENGE_BY_ID[h.id]).length === 1));
  await ctx.setOffline(false);
  await pg.evaluate(() => window.dispatchEvent(new Event('online')));
  check('6.14', 'Online: Anzeige verschwindet', !(await pg.locator('#offlineChip').isVisible()));
  const keys = await pg.evaluate(() => caches.keys());
  check('6.15', 'Nur eigener Cache „reallife-…“ angelegt', keys.length >= 1 && keys.every((k) => k.startsWith('reallife-')), keys.join(','));

  check('6.16', 'Keine Fehler in der Konsole', errors.filter((e) => !/net::ERR_INTERNET_DISCONNECTED/.test(e)).length === 0, errors.join(' | '));

  /* ---------- Phase 7: Grundlage für Prototyp 1.5 ---------- */
  const v1 = { schemaVersion: 1, createdAt: '2026-12-01T10:00:00.000Z', profile: { name: 'Alt7', color: 2, favoriteCategory: null }, xp: 20,
    completed: { 'bw-draussen-30': { at: '2026-12-01T11:00:00.000Z', xp: 20, value: null } },
    history: [{ id: 'bw-draussen-30', at: '2026-12-01T11:00:00.000Z', value: null, xp: 20, repeat: false }], badges: { 'erster-schritt': '2026-12-01T11:00:00.000Z' }, active: null, lastResult: null };
  await go('#/discover');
  await pg.evaluate((d) => localStorage.setItem('reallife.v1', JSON.stringify(d)), v1);
  await pg.reload(); await pg.waitForSelector('#view > *');
  const m7 = await pg.evaluate(() => { const s = Store.get(); return { v: s.schemaVersion, xp: s.xp, h: s.history.length, name: s.profile.name, dev: s.device && s.device.installHintHidden === false, cur: CONFIG.schemaVersion }; });
  check('7.1', 'Spielstand Version 1 wird übernommen (XP, Historie, Name bleiben)', m7.v === m7.cur && m7.xp === 20 && m7.h === 1 && m7.name === 'Alt7' && m7.dev, JSON.stringify(m7));
  await pg.evaluate(() => Profile.save({ name: 'Alt7', color: 2, favoriteCategory: null }));
  check('7.2', 'Gespeichert wird als aktuelle Version', await pg.evaluate(() => JSON.parse(localStorage.getItem('reallife.v1')).schemaVersion === CONFIG.schemaVersion));
  const future = JSON.stringify({ schemaVersion: 99, xp: 5000, history: [] });
  await pg.evaluate((f) => localStorage.setItem('reallife.v1', f), future);
  await pg.reload(); await pg.waitForSelector('#view > *');
  await pg.evaluate(() => Profile.save({ name: 'Neu', color: 0, favoriteCategory: null }));
  check('7.3', 'Stand aus neuerer Version wird nicht überschrieben', await pg.evaluate((f) => localStorage.getItem('reallife.v1') === f, future));
  await fresh();
  check('7.4', 'Hinweis Startbildschirm auf Entdecken sichtbar', await pg.locator('#installCard').count() === 1);
  await pg.click('#hideInstall'); await pg.reload(); await pg.waitForSelector('#view > *');
  check('7.5', '„Später“ blendet den Hinweis dauerhaft aus', await pg.locator('#installCard').count() === 0);
  await go('#/profile/settings');
  check('7.6', 'Im Profil bleibt der Hinweis erreichbar', await pg.locator('#installCard').count() === 1);

  /* Eigene Kontexte: Startbildschirm-App, iPhone, Speicherschutz */
  const ctxApp = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctxApp.addInitScript(() => { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (/display-mode:\s*standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm(q)); });
  const pgApp = await ctxApp.newPage();
  await pgApp.goto(BASE + '#/discover'); await pgApp.waitForSelector('#view > *');
  const appDisc = await pgApp.locator('#installCard').count();
  await pgApp.goto(BASE + '#/profile/settings'); await pgApp.waitForSelector('#view > *');
  check('7.7', 'Als App gestartet: kein Hinweis, Profil sagt „als App“', appDisc === 0 && await pgApp.locator('#installCard').count() === 0 && await pgApp.locator('#standaloneNote').count() === 1);
  await ctxApp.close();

  const ctxIos = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  const pgIos = await ctxIos.newPage();
  await pgIos.goto(BASE + '#/discover'); await pgIos.waitForSelector('#view > *');
  check('7.8', 'iPhone: Anleitung „Zum Home-Bildschirm“', (await pgIos.locator('#installCard').innerText()).includes('Zum Home-Bildschirm'));
  await ctxIos.close();

  const ctxSt = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctxSt.addInitScript(() => {
    let granted = false; window.__persistCalls = 0;
    Object.defineProperty(navigator, 'storage', { configurable: true, value: { persisted: async () => granted, persist: async () => { window.__persistCalls++; granted = true; return true; }, estimate: async () => ({}) } });
  });
  const pgSt = await ctxSt.newPage();
  const stErr = [];
  pgSt.on('pageerror', (e) => stErr.push(e.message));
  await pgSt.goto(BASE + '#/discover'); await pgSt.waitForSelector('#view > *');
  const before7 = await pgSt.evaluate(() => window.__persistCalls);
  await pgSt.evaluate(() => { Run.start(CHALLENGES[0].id); Run.complete(CHALLENGES[0].id, null); });
  await pgSt.waitForFunction(() => Store.get().device.persisted === true);
  await pgSt.evaluate(() => { Run.start(CHALLENGES[1].id); Run.complete(CHALLENGES[1].id, null); });
  await pgSt.waitForTimeout(100);
  const st7 = await pgSt.evaluate(() => ({ calls: window.__persistCalls, asked: Store.get().device.persistAsked }));
  check('7.9', 'Dauerhafter Speicher erst nach der ersten Challenge, nur einmal erfragt', before7 === 0 && st7.calls === 1 && st7.asked, JSON.stringify(st7));
  await pgSt.goto(BASE + '#/profile/settings'); await pgSt.waitForSelector('#view > *');
  check('7.10', 'Profil zeigt „Speicher geschützt“', (await pgSt.locator('#storageStatus').innerText()).includes('geschützt') && stErr.length === 0, stErr.join(' | '));
  await ctxSt.close();
  check('7.11', 'Keine Fehler in der Konsole (Phase 7)', errors.filter((e) => !/net::ERR_INTERNET_DISCONNECTED/.test(e)).length === 0, errors.join(' | '));

  /* ---------- Phase 8: Challenge-Stufen ---------- */
  check('8.1', 'Jede Challenge hat Texte für leicht, mittel und schwer', await pg.evaluate(() => CHALLENGES.every((c) => ['EASY', 'MEDIUM', 'HARD'].every((k) => typeof c.stages[k] === 'string' && c.stages[k].length > 5) && new Set(Object.values(c.stages)).size === 3)));
  await pg.evaluate((d) => localStorage.setItem('reallife.v1', JSON.stringify(d)), v1);
  await pg.reload(); await pg.waitForSelector('#view > *');
  check('8.2', 'Version 1 über alle Schritte: Geschafftes zählt als Stufe Mittel', await pg.evaluate(() => { const s = Store.get(); return s.completed['bw-draussen-30'].stages.MEDIUM && s.history[0].stage === 'MEDIUM' && s.xp === 20; }));
  await fresh();
  const sid = await pg.evaluate(() => CHALLENGES.find((c) => c.completion === 'CONFIRM' && c.difficulty === 'EASY').id);
  await go('#/challenge/' + sid);
  const opts = await pg.locator('input[name="stage"]').count();
  const def = await pg.evaluate(() => document.querySelector('input[name="stage"]:checked').value);
  const midText = await pg.locator('#stageGoal').innerText();
  await pg.click('label.stage-opt:has-text("Leicht")');
  const easyText = await pg.locator('#stageGoal').innerText();
  const expEasy = await pg.evaluate((id) => CHALLENGE_BY_ID[id].stages.EASY, sid);
  check('8.3', 'Detailseite: 3 Stufen, Mittel vorgewählt, Ziel wechselt mit der Stufe', opts === 3 && def === 'MEDIUM' && midText !== easyText && easyText === expEasy, `${opts}/${def}`);
  await pg.click('#startBtn'); await pg.waitForSelector('#runGoal');
  check('8.4', 'Start mit Stufe Leicht: Lauf zeigt das leichte Ziel', await pg.evaluate(() => Store.get().active.stage === 'EASY') && (await pg.locator('#runGoal').innerText()) === expEasy);
  await pg.click('#finishBtn'); await pg.waitForSelector('.done-hero');
  const r8 = await pg.evaluate((id) => { const s = Store.get(); return { xp: s.xp, cxp: CHALLENGE_BY_ID[id].xp, st: s.history[0].stage }; }, sid);
  check('8.5', 'Leicht geschafft: volle XP, Stufe in der Historie', r8.xp === r8.cxp && r8.st === 'EASY', JSON.stringify(r8));
  check('8.6', 'Erfolgsseite nennt die Stufe', (await pg.locator('.done-hero').innerText()).includes('Stufe Leicht'));
  await finish(sid, null, 'HARD');
  const r8b = await pg.evaluate((id) => { const s = Store.get(); return { xp: s.xp, st: Object.keys(s.completed[id].stages).sort().join(','), big: !!s.badges['grosse-nummer'] }; }, sid);
  check('8.7', 'Nochmal in Schwer: halbe XP für die neue Stufe (ab Phase 19), beide Stufen gemerkt, Badge „Große Nummer“', r8b.xp === r8.cxp + Math.round(r8.cxp / 2) && r8b.st === 'EASY,HARD' && r8b.big, JSON.stringify(r8b));
  await go('#/challenge/' + sid);
  check('8.8', 'Geschaffte Stufen sind markiert', (await pg.locator('label.stage-opt:has-text("✓")').count()) === 2);
  check('8.9', 'Unbekannte Stufe wird zu Mittel', await pg.evaluate((id) => { Run.start(id, 'QUATSCH'); const ok = Store.get().active.stage === 'MEDIUM'; Run.cancel(); return ok; }, sid));
  await go('#/challenges');
  check('8.10', 'Bibliothek spricht von Aufwand statt Schwierigkeit', (await pg.locator('.filter-row[aria-label="Aufwand"]').count()) === 1);
  const v2 = { schemaVersion: 2, profile: { name: 'Alt8' }, xp: 20, completed: { 'bw-draussen-30': { at: '2026-12-01T11:00:00.000Z', xp: 20, value: null } }, history: [{ id: 'bw-draussen-30', at: '2026-12-01T11:00:00.000Z', value: null, xp: 20, repeat: false }], badges: {}, active: null, lastResult: null, device: { persistAsked: true, persisted: true, installHintHidden: true } };
  await pg.evaluate((d) => localStorage.setItem('reallife.v1', JSON.stringify(d)), v2);
  await pg.reload(); await pg.waitForSelector('#view > *');
  const m8 = await pg.evaluate(() => { const s = Store.get(); return { st: Object.keys(s.completed['bw-draussen-30'].stages).join(), h: s.history[0].stage, xp: s.xp, dev: s.device.installHintHidden }; });
  check('8.11', 'Version 2 wird übernommen: Stufe Mittel, XP und Gerätedaten bleiben', m8.st === 'MEDIUM' && m8.h === 'MEDIUM' && m8.xp === 20 && m8.dev === true, JSON.stringify(m8));
  check('8.12', 'Keine Fehler in der Konsole (Phase 8)', errors.filter((e) => !/net::ERR_INTERNET_DISCONNECTED/.test(e)).length === 0, errors.join(' | '));

  /* ---------- Phase 9: Sicherung ---------- */
  await fresh();
  const ids9 = await pg.evaluate(() => CHALLENGES.slice(0, 6).map((c) => c.id));
  for (const id of ids9) await finish(id, null);
  await pg.evaluate(() => Profile.save({ name: 'Mia', color: 2, favoriteCategory: 'OUTDOOR' }));
  const src9 = await pg.evaluate(() => { const s = Store.get(); return { xp: s.xp, n: Object.keys(s.completed).length, h: s.history.length, b: Object.keys(s.badges).length }; });
  const link9 = await pg.evaluate(() => Backup.link(Store.get()));
  const rt9 = await pg.evaluate(async (l) => { const r = await Backup.decode(l.split('#/restore/')[1]); return r.ok ? { xp: r.state.xp, n: Object.keys(r.state.completed).length, h: r.state.history.length, b: Object.keys(r.state.badges).length, name: r.state.profile.name } : r; }, link9);
  check('9.1', 'Sicherungs-Link (gepackt) enthält den ganzen Stand', link9.includes('#/restore/1z') && rt9.xp === src9.xp && rt9.n === src9.n && rt9.h === src9.h && rt9.b === src9.b && rt9.name === 'Mia', `${link9.length} Zeichen`);
  check('9.2', 'Daten stehen nur nach dem # (gehen an keinen Server)', link9.split('#')[0] === BASE && !link9.split('#')[0].includes('Mia'));
  const plain9 = await pg.evaluate(() => '1j' + btoa(unescape(encodeURIComponent(JSON.stringify(Backup.envelope(Store.get()))))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''));
  check('9.3', 'Ungepackter Link geht auch', await pg.evaluate(async (c) => (await Backup.decode(c)).ok, plain9));

  /* Neues Handy: Link öffnen und wiederherstellen */
  const ctx9 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pg9 = await ctx9.newPage();
  const err9 = [];
  pg9.on('pageerror', (e) => err9.push(e.message));
  await pg9.goto(link9); await pg9.waitForSelector('#restorePreview');
  const prev9 = await pg9.locator('#restorePreview').innerText();
  check('9.4', 'Neues Handy: Vorschau zeigt Name und Level, keine Ersetzen-Warnung', prev9.includes('Mia') && prev9.includes('Level') && (await pg9.locator('#restoreReplace').count()) === 0);
  await pg9.click('#restoreBtn'); await pg9.waitForSelector('#profileMenu');
  const got9 = await pg9.evaluate(() => { const s = Store.get(); return { xp: s.xp, n: Object.keys(s.completed).length, name: s.profile.name, hash: location.hash, saved: JSON.parse(localStorage.getItem('reallife.v1')).xp }; });
  check('9.5', 'Wiederhergestellt und gespeichert, Link verschwindet aus der Adresse', got9.xp === src9.xp && got9.n === src9.n && got9.name === 'Mia' && got9.hash === '#/profile' && got9.saved === src9.xp, JSON.stringify(got9));
  await pg9.goto(BASE + '#/profile/backup'); await pg9.waitForSelector('#backupStatus');
  check('9.6', 'Nach dem Wiederherstellen gilt der Stand als gesichert', (await pg9.locator('#backupStatus').innerText()).includes('Letzte Sicherung'));

  /* Handy mit eigenem Stand: Warnung, Abbrechen behält, Ersetzen übernimmt */
  await pg9.evaluate(() => { localStorage.clear(); Store.reset(); Profile.save({ name: 'Ben', color: 0, favoriteCategory: null }); Run.start(CHALLENGES[10].id); Run.complete(CHALLENGES[10].id, null); });
  await pg9.goto(link9); await pg9.waitForSelector('#restorePreview');
  const warn9 = (await pg9.locator('#restoreCompare').innerText()) + (await pg9.locator('#restoreReplace').innerText());
  await pg9.click('#restoreBtn'); await pg9.click('dialog button[value="no"]');
  const kept9 = await pg9.evaluate(() => Store.get().profile.name);
  await pg9.click('#restoreBtn'); await pg9.click('dialog button[value="yes"]'); await pg9.waitForSelector('#profileMenu');
  const repl9 = await pg9.evaluate(() => Store.get().profile.name);
  check('9.7', 'Vorhandener Stand: Warnung, Abbrechen behält, Ersetzen übernimmt', warn9.includes('Ben') && kept9 === 'Ben' && repl9 === 'Mia', `${kept9}/${repl9}`);

  /* Manipulierte und kaputte Links */
  const enc = (o) => '1j' + Buffer.from(JSON.stringify(o)).toString('base64url');
  const evil = { app: 'reallife', format: 1, at: '2026-12-01T10:00:00.000Z', data: { schemaVersion: 4, profile: { name: '<img src=x onerror="window.__xss=1">', color: 99, favoriteCategory: 'HACK' }, xp: 999999,
    completed: { 'gibt-es-nicht': { at: '2026-12-01T10:00:00.000Z' }, 'bw-draussen-30': { at: '2026-12-01T10:00:00.000Z', xp: 5000, value: 'x', stages: { GOTT: '2026-12-01T10:00:00.000Z' } } },
    history: [{ id: 'bw-draussen-30', at: '2026-12-01T10:00:00.000Z', xp: 5000, stage: '<b>', value: 1e12 }, { id: 'nope', at: 'x' }], badges: { fake: '2026-12-01T10:00:00.000Z' } } };
  await pg9.goto(BASE + '#/restore/' + enc(evil)); await pg9.waitForSelector('#restorePreview');
  const ev9 = await pg9.evaluate(async (c) => { const r = await Backup.decode(c); const s = r.state; return { name: s.profile.name, color: s.profile.color, fav: s.profile.favoriteCategory, xp: s.xp, ids: Object.keys(s.completed).join(), st: Object.keys(s.completed['bw-draussen-30'].stages).join(), h: s.history.length, hst: s.history[0].stage, hv: s.history[0].value, b: Object.keys(s.badges).length, img: document.querySelectorAll('#view img').length, xss: !!window.__xss }; }, enc(evil));
  check('9.8', 'Manipulierter Link: Name, Farbe, XP, Challenges, Stufen und Badges werden bereinigt', ev9.name === 'Testprofil' && ev9.color === 0 && ev9.fav === null && ev9.xp === 20 && ev9.ids === 'bw-draussen-30' && ev9.st === 'MEDIUM' && ev9.h === 1 && ev9.hst === 'MEDIUM' && ev9.hv === null && ev9.b === 0 && ev9.img === 0 && !ev9.xss, JSON.stringify(ev9));
  await pg9.goto(BASE + '#/restore/1zKAPUTT!!'); await pg9.waitForSelector('#restoreError');
  const broken9 = await pg9.locator('#restoreError').innerText();
  await pg9.goto(BASE + '#/restore/' + enc({ app: 'reallife', format: 1, data: { schemaVersion: 99 } })); await pg9.waitForSelector('#restoreError');
  const newer9 = await pg9.locator('#restoreError').innerText();
  check('9.9', 'Kaputter Link und Link aus neuerer Version: verständlicher Hinweis', broken9.includes('beschädigt') && newer9.includes('neueren Version'));
  await ctx9.close();

  /* Erinnerung nach Level-Up, Senden (ohne Teilen-Menü: Zwischenablage) */
  const ctxC = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctxC.grantPermissions(['clipboard-read', 'clipboard-write']);
  const pgC = await ctxC.newPage();
  await pgC.goto(BASE + '#/discover'); await pgC.waitForSelector('#view > *');
  const upId = await pgC.evaluate(() => { for (const c of CHALLENGES) { Run.start(c.id); const r = Run.complete(c.id, c.completion === 'CONFIRM' ? null : 1); if (r.levelAfter > r.levelBefore) return c.id; } return null; });
  await pgC.goto(BASE + '#/done/' + upId); await pgC.waitForSelector('.done-hero');
  const rem9 = await pgC.locator('#backupReminder').count();
  await pgC.evaluate(() => { delete navigator.share; });
  await pgC.click('#backupReminder #sendBackup');
  await pgC.waitForFunction(() => Store.get().backup.lastAt);
  const clip9 = await pgC.evaluate(() => navigator.clipboard.readText());
  const rem9b = await pgC.locator('#backupReminder').count();
  check('9.10', 'Level-Up: Erinnerung, Senden kopiert den Link, Erinnerung verschwindet', upId && rem9 === 1 && clip9.includes('#/restore/1') && rem9b === 0, `${rem9}/${rem9b}`);

  /* Sicherungsdatei */
  await pgC.goto(BASE + '#/profile/backup'); await pgC.waitForSelector('#backupCard');
  const dl = pgC.waitForEvent('download');
  await pgC.click('#fileBackup');
  const file9 = await dl;
  const fpath = await file9.path();
  const fjson = JSON.parse(fs.readFileSync(fpath, 'utf8'));
  check('9.11', 'Sicherungsdatei: JSON mit Spielstand, ohne Gerätedaten', /^reallife-sicherung-.*\.json$/.test(file9.suggestedFilename()) && fjson.app === 'reallife' && fjson.data.xp > 0 && !fjson.data.device);
  const xpC = await pgC.evaluate(() => Store.get().xp);
  await pgC.evaluate(() => { localStorage.clear(); Store.reset(); });
  await pgC.goto(BASE + '#/profile/backup'); await pgC.waitForSelector('#backupCard');
  await pgC.setInputFiles('#restoreFile', fpath);
  await pgC.waitForSelector('#restorePreview');
  await pgC.click('#restoreBtn'); await pgC.waitForSelector('#profileMenu');
  check('9.12', 'Aus Sicherungsdatei wiederherstellen', await pgC.evaluate(() => Store.get().xp) === xpC);
  await pgC.goto(BASE + '#/profile/backup'); await pgC.waitForSelector('#pasteMore');
  await pgC.click('#pasteMore summary');
  await pgC.fill('#pasteInput', 'Hier: ' + clip9 + ' danke');
  await pgC.click('#pasteForm button[type="submit"]');
  await pgC.waitForSelector('#restorePreview');
  const pasteOk = await pgC.locator('#restoreReplace').count() === 1;
  await pgC.goto(BASE + '#/profile/backup'); await pgC.waitForSelector('#pasteMore');
  await pgC.click('#pasteMore summary');
  await pgC.fill('#pasteInput', 'https://example.org/');
  await pgC.click('#pasteForm button[type="submit"]');
  check('9.16', 'Eingefügter Sicherungs-Link öffnet die Vorschau, anderer Text gibt Hinweis', pasteOk && (await pgC.locator('#pasteError').innerText()).includes('kein Sicherungs-Link'));
  await pgC.setInputFiles('#restoreFile', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hallo":1}') });
  await pgC.waitForSelector('#restoreError');
  check('9.13', 'Falsche Datei: Hinweis, nichts geändert', await pgC.evaluate(() => Store.get().xp) === xpC);
  await ctxC.close();

  const v3 = { schemaVersion: 3, profile: { name: 'Alt9' }, xp: 20, completed: { 'bw-draussen-30': { at: '2026-12-01T11:00:00.000Z', xp: 20, value: null, stages: { HARD: '2026-12-01T11:00:00.000Z' } } }, history: [{ id: 'bw-draussen-30', at: '2026-12-01T11:00:00.000Z', value: null, xp: 20, repeat: false, stage: 'HARD' }], badges: {}, active: null, lastResult: null };
  await pg.evaluate((d) => localStorage.setItem('reallife.v1', JSON.stringify(d)), v3);
  await pg.reload(); await pg.waitForSelector('#view > *');
  check('9.14', 'Version 3 wird übernommen, Sicherung noch offen', await pg.evaluate(() => { const s = Store.get(); return s.schemaVersion === CONFIG.schemaVersion && s.backup.lastAt === null && s.xp === 20 && s.completed['bw-draussen-30'].stages.HARD; }));
  check('9.15', 'Keine Fehler in der Konsole (Phase 9)', errors.concat(err9).filter((e) => !/net::ERR_INTERNET_DISCONNECTED/.test(e)).length === 0, errors.concat(err9).join(' | '));

  /* ---------- Phase 10: Herausfordern ---------- */
  const ctxA = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctxA.grantPermissions(['clipboard-read', 'clipboard-write']);
  const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctxB.grantPermissions(['clipboard-read', 'clipboard-write']);
  const pA = await ctxA.newPage(); const pB = await ctxB.newPage();
  const err10 = [];
  [pA, pB].forEach((p) => p.on('pageerror', (e) => err10.push(e.message)));
  const noShare = () => { try { delete Navigator.prototype.share; } catch (e) {} };
  await pA.addInitScript(noShare); await pB.addInitScript(noShare);
  const cid = 'bw-draussen-30';
  await pA.goto(BASE + '#/challenge/' + cid); await pA.waitForSelector('#inviteBtn');
  await pA.click('#inviteBtn');
  await pA.waitForSelector('#askNameInput');
  const noName = await pA.evaluate(() => Object.keys(Store.get().invites.sent).length);
  check('10.1', 'Ohne Spitzname wird keine Herausforderung verschickt, die App fragt danach (ab Phase 35)', noName === 0);
  await pA.click('#askNameNo');
  await pA.evaluate(() => Profile.save({ name: 'Mia', color: 1, favoriteCategory: null }));
  await pA.goto(BASE + '#/challenge/' + cid); await pA.waitForSelector('#inviteBtn');
  await pA.click('label.stage-opt:has-text("Schwer")');
  await pA.click('#inviteBtn');
  await pA.waitForFunction(() => Object.keys(Store.get().invites.sent).length === 1);
  const invText = await pA.evaluate(() => navigator.clipboard.readText());
  const invUrl = invText.slice(invText.indexOf('http'));
  const sentA = await pA.evaluate(() => Object.values(Store.get().invites.sent)[0]);
  check('10.2', 'Herausforderung: Link mit Challenge, Stufe Schwer und Spitzname, beim Absender gemerkt', invUrl.includes('#/h/') && invText.startsWith('Mia fordert dich heraus') && sentA.id === cid && sentA.stage === 'HARD' && invUrl.split('#')[0] === BASE.replace('index.html', ''), invText.slice(0, 60));

  await pB.goto(invUrl); await pB.waitForSelector('#invitePreview');
  const prevB = await pB.locator('#view').innerText();
  check('10.3', 'Empfangsseite zeigt Absender, Challenge und Stufe', /mia fordert dich heraus/i.test(prevB) && /stufe schwer/i.test(prevB));
  const hasNameField = await pB.locator('#inviteName').count();
  await pB.click('#acceptBtn'); await pB.waitForSelector('#runGoal');
  const actB = await pB.evaluate(() => ({ st: Store.get().active.stage, id: Store.get().active.id, rec: Object.values(Store.get().invites.received)[0] }));
  check('10.4', 'Annehmen startet die Challenge in der Stufe und merkt die Herausforderung (Spitzname-Feld ist freiwillig)', hasNameField === 1 && actB.id === cid && actB.st === 'HARD' && actB.rec.from === 'Mia' && !actB.rec.answeredAt, JSON.stringify(actB));
  await pB.click('#finishBtn'); await pB.waitForSelector('.invite-answer');
  await pB.click('.invite-answer [data-answer]');
  await pB.waitForSelector('#askNameInput');
  const noNameB = await pB.evaluate(() => Object.values(Store.get().invites.received)[0].answeredAt);
  await pB.click('#askNameNo');
  await pB.evaluate(() => Profile.save({ name: 'Ben', color: 0, favoriteCategory: null }));
  await pB.goto(BASE + '#/groups'); await pB.waitForSelector('#recList');
  await pB.click('#recList [data-answer]');
  await pB.waitForFunction(() => Object.values(Store.get().invites.received)[0].answeredAt);
  const repText = await pB.evaluate(() => navigator.clipboard.readText());
  const repUrl = repText.slice(repText.indexOf('http'));
  check('10.5', 'Erfolgsseite bietet Antwort an; ohne Spitzname nicht, mit Spitzname Antwort-Link', noNameB === null && repText.startsWith('Geschafft! Ben') && repUrl.includes('#/a/'));

  await pA.goto(repUrl); await pA.waitForSelector('#replyStatus');
  const st10 = await pA.locator('#replyStatus').getAttribute('data-status');
  const repA = await pA.evaluate(() => Object.values(Store.get().invites.sent)[0].replies);
  check('10.6', 'Antwort-Link zählt beim Absender', st10 === 'added' && repA.length === 1 && repA[0].name === 'Ben' && repA[0].stage === 'HARD', JSON.stringify(repA));
  await pA.goto(BASE + '#/discover'); await pA.goto(repUrl); await pA.waitForSelector('#replyStatus');
  await pA.reload(); await pA.waitForSelector('#replyStatus');
  check('10.7', 'Dieselbe Antwort zählt nur einmal', await pA.evaluate(() => Object.values(Store.get().invites.sent)[0].replies.length) === 1);
  await pA.goto(BASE + '#/groups'); await pA.waitForSelector('#sentList');
  check('10.8', 'Bereich Gruppen zeigt verschickte Herausforderungen mit „geschafft: Ben“, ohne Rangliste', (await pA.locator('#sentList').innerText()).includes('geschafft: Ben'));
  await pB.goto(repUrl); await pB.waitForSelector('#replyStatus');
  check('10.9', 'Antwort auf fremdem Handy wird nicht eingetragen', await pB.locator('#replyStatus').getAttribute('data-status') === 'foreign');

  await pB.evaluate(() => { localStorage.clear(); Store.reset(); });
  await pB.goto(invUrl); await pB.waitForSelector('#inviteName');
  await pB.fill('#inviteName', 'Lea'); await pB.click('#acceptBtn'); await pB.waitForSelector('#runGoal');
  check('10.14', 'Spitzname auf der Empfangsseite wird ins Profil übernommen', await pB.evaluate(() => Store.get().profile.name) === 'Lea');
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  await pB.goto(BASE + '#/invite/' + b64({ v: 1, i: 'abcd1234', c: cid, s: 'HARD', n: '<img src=x onerror="window.__x=1">' })); await pB.waitForSelector('#inviteError');
  const e1 = await pB.evaluate(() => ({ img: document.querySelectorAll('#view img').length, x: !!window.__x }));
  await pB.goto(BASE + '#/invite/' + b64({ v: 1, i: 'abcd1234', c: 'gibt-es-nicht', s: 'HARD', n: 'Eve' })); await pB.waitForSelector('#inviteError');
  await pB.goto(BASE + '#/invite/%%%kaputt'); await pB.waitForSelector('#inviteError');
  await pB.goto(BASE + '#/reply/' + b64({ v: 1, r: 1, i: 'x', c: cid, s: 'HARD', n: 'Eve' })); await pB.waitForSelector('#replyError');
  check('10.10', 'Manipulierte oder kaputte Links: Hinweis, kein HTML aus dem Link', e1.img === 0 && !e1.x);

  const link10 = await pA.evaluate(() => Backup.link(Store.get()));
  const bk10 = await pA.evaluate(async (l) => { const r = await Backup.decode(l.split('#/restore/')[1]); return r.ok && Object.values(r.state.invites.sent)[0].replies[0].name; }, link10);
  check('10.11', 'Herausforderungen sind in der Sicherung enthalten', bk10 === 'Ben');
  await ctxA.close(); await ctxB.close();

  const v4 = { schemaVersion: 4, profile: { name: 'Alt10' }, xp: 20, completed: { 'bw-draussen-30': { at: '2026-12-01T11:00:00.000Z', xp: 20, value: null, stages: { MEDIUM: '2026-12-01T11:00:00.000Z' } } }, history: [], badges: {}, active: null, lastResult: null, backup: { lastAt: '2026-12-02T11:00:00.000Z', lastLevel: 1 } };
  await pg.evaluate((d) => localStorage.setItem('reallife.v1', JSON.stringify(d)), v4);
  await pg.reload(); await pg.waitForSelector('#view > *');
  check('10.12', 'Version 4 wird übernommen, Sicherungsdatum bleibt', await pg.evaluate(() => { const s = Store.get(); return s.schemaVersion === CONFIG.schemaVersion && s.backup.lastLevel === 1 && Object.keys(s.invites.sent).length === 0; }));
  check('10.13', 'Keine Fehler in der Konsole (Phase 10)', err10.length === 0 && errors.filter((e) => !/net::ERR_INTERNET_DISCONNECTED/.test(e)).length === 0, err10.concat(errors).join(' | '));

  /* ---------- Phase 11: Gruppen ---------- */
  const g1 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const g2 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  for (const cx of [g1, g2]) { await cx.grantPermissions(['clipboard-read', 'clipboard-write']); await cx.addInitScript(() => { try { delete Navigator.prototype.share; } catch (e) {} }); }
  const q1 = await g1.newPage(); const q2 = await g2.newPage();
  const err11 = [];
  [q1, q2].forEach((p) => p.on('pageerror', (e) => err11.push(e.message)));
  await q1.goto(BASE + '#/discover'); await q1.waitForSelector('#groupsTeaser');
  await q1.evaluate(() => Profile.save({ name: 'Papa', color: 0, favoriteCategory: null }));
  await q1.goto(BASE + '#/groups'); await q1.waitForSelector('#createGroup');
  await q1.click('#createGroup button'); 
  const emptyErr = await q1.locator('#groupNameError').innerText();
  await q1.fill('#groupName', 'Familie Weber');
  await q1.click('#createGroup button'); await q1.waitForSelector('#weekCard');
  const code11 = await q1.locator('#groupCodeShow').innerText();
  check('11.1', 'Gruppe gründen: Name nötig, Code mit 6 Zeichen ohne 0/O/1/I', emptyErr.length > 0 && /^[A-HJ-NP-Z2-9]{6}$/.test(code11), code11);
  const wk = await q1.evaluate((c) => ({ a: Group.weekChallenge(c, '2026-12-16T12:00:00').id, b: Group.weekChallenge(c, '2026-12-20T20:00:00').id, n: Group.weekChallenge(c, '2026-12-23T12:00:00').id, k: Group.weekKey('2026-12-21T08:00:00'), y: Group.weekKey('2027-01-01T12:00:00') }), code11);
  const many = await q1.evaluate(() => { const ids = new Set(); for (let i = 0; i < 40; i++) ids.add(Group.weekChallenge('ABCDEF', new Date(2027, 0, 4 + 7 * i)).id); let rep = 0; for (let i = 1; i < 52; i++) if (Group.weekChallenge('ABCDEF', new Date(2027, 0, 4 + 7 * i)).id === Group.weekChallenge('ABCDEF', new Date(2027, 0, 4 + 7 * (i - 1))).id) rep++; return { n: ids.size, rep }; });
  check('11.2', 'Wochenchallenge: gleich innerhalb der Woche, wechselt, nie zweimal hintereinander, ISO-Wochen', wk.a === wk.b && wk.k === '2026-W52' && wk.y === '2026-W53' && many.n >= 10 && many.rep === 0, JSON.stringify({ wk, many }));
  await q1.click('#shareGroup');
  await q1.waitForTimeout(150);
  const gText = await q1.evaluate(() => navigator.clipboard.readText());
  const gUrl = gText.slice(gText.indexOf('http'));
  check('11.3', 'Einladungs-Link mit Code und Gruppennamen', gUrl.includes('#/g/') && gText.includes('Familie Weber') && gText.includes(code11));

  await q2.goto(gUrl); await q2.waitForSelector('#joinBtn');
  const jt = await q2.locator('#view').innerText();
  await q2.click('#joinBtn'); await q2.waitForSelector('#weekCard');
  const same = await q2.locator('#weekTitle').innerText() === await q1.locator('#weekTitle').innerText();
  check('11.4', 'Beitreten per Link: Name, Einladender, gleiche Wochenchallenge', jt.includes('Familie Weber') && jt.includes('Papa lädt dich ein') && same);
  await q2.goto(BASE + '#/groups'); await q2.waitForSelector('#groupList');
  await q2.click('[data-form="joinGroup"]'); await q2.fill('#groupCode', code11.toLowerCase()); await q2.click('#joinGroup button[type="submit"]'); await q2.waitForSelector('#weekCard');
  await q2.goto(BASE + '#/groups'); await q2.click('[data-form="joinGroup"]'); await q2.fill('#groupCode', 'XYZ'); await q2.click('#joinGroup button');
  check('11.5', 'Beitreten per Code (klein geschrieben geht), falscher Code gibt Hinweis, keine doppelte Gruppe', (await q2.locator('#groupCodeError').innerText()).includes('6 Zeichen') && await q2.evaluate(() => Object.keys(Store.get().groups).length) === 1);

  /* Kind schafft die Wochenchallenge und meldet sie */
  const wid = await q2.evaluate((c) => Group.weekChallenge(c).id, code11);
  await q2.evaluate((id) => { Run.start(id, 'EASY'); Run.complete(id, CHALLENGE_BY_ID[id].completion === 'CONFIRM' ? null : 3); }, wid);
  await q2.goto(BASE + '#/done/' + wid); await q2.waitForSelector('.group-report');
  await q2.click('.group-report [data-report]'); await q2.click('#askNameNo');
  const noName11 = await q2.evaluate(() => navigator.clipboard.readText()).catch(() => '');
  await q2.evaluate(() => Profile.save({ name: 'Lena', color: 1, favoriteCategory: null }));
  await q2.goto(BASE + '#/group/' + code11); await q2.waitForSelector('#wallList');
  const selfWall = await q2.locator('#wallList').innerText();
  await q2.click('#weekCard [data-report]'); await q2.waitForTimeout(150);
  const wText = await q2.evaluate(() => navigator.clipboard.readText());
  const wUrl = wText.slice(wText.indexOf('http'));
  check('11.6', 'Erfolgsseite und Gruppe bieten „Der Gruppe melden“; eigener Eintrag als „Du“; Meldung braucht Spitzname', !noName11.includes('#/w/') && /Du/.test(selfWall) && wUrl.includes('#/w/') && wText.includes('Lena'));

  await q1.goto(wUrl); await q1.waitForSelector('#wallStatus');
  const st11 = await q1.locator('#wallStatus').getAttribute('data-status');
  await q1.goto(BASE + '#/group/' + code11); await q1.waitForSelector('#wallList');
  const wall1 = await q1.locator('#wallList').innerText();
  check('11.7', 'Wand-Link trägt Lena auf der Gruppenwand ein', st11 === 'added' && wall1.includes('Lena') && wall1.includes('Leicht'), wall1);
  await q1.goto(wUrl); await q1.waitForSelector('#wallStatus'); await q1.reload(); await q1.waitForSelector('#wallStatus');
  check('11.8', 'Gleiche Meldung zählt nur einmal', await q1.evaluate((c) => Store.get().groups[c].wall[Group.weekKey()].length, code11) === 1);
  await q2.goto(wUrl); await q2.waitForSelector('#wallStatus');
  check('11.9', 'Eigene Meldung wird nicht doppelt gezählt', await q2.locator('#wallStatus').getAttribute('data-status') === 'self');
  await q1.goto(BASE + '#/discover'); await q1.waitForSelector('#discoverGroups');
  check('11.10', 'Entdecken zeigt die Gruppe mit Wochenchallenge und Anzahl', (await q1.locator('#discoverGroups').innerText()).includes('1 hat es geschafft'));

  /* Fremder ohne Gruppe öffnet Wand-Link: erst beitreten */
  const g3 = await browser.newContext(); const q3 = await g3.newPage();
  q3.on('pageerror', (e) => err11.push(e.message));
  await q3.goto(wUrl); await q3.waitForSelector('#wallJoin');
  await q3.click('#wallJoin'); await q3.waitForSelector('#wallStatus[data-status="added"]');
  check('11.11', 'Wand-Link ohne Gruppe: Beitreten, dann Eintrag', await q3.evaluate((c) => Store.get().groups[c].name === 'Familie Weber' && Store.get().groups[c].wall[Group.weekKey()][0].name === 'Lena', code11));
  await g3.close();

  const b64g = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const wrong = await q1.evaluate((c) => CHALLENGES.find((x) => x.id !== Group.weekChallenge(c).id).id, code11);
  const wkNow = await q1.evaluate(() => Group.weekKey());
  await q1.goto(BASE + '#/wall/' + b64g({ v: 1, r: 1, g: code11, m: 'X', w: wkNow, c: wrong, s: 'HARD', n: 'Fake' })); await q1.waitForSelector('#wallStatus');
  const sWrong = await q1.locator('#wallStatus').getAttribute('data-status');
  await q1.goto(BASE + '#/wall/' + b64g({ v: 1, r: 1, g: code11, m: 'X', w: '2020-W01', c: wid, s: 'HARD', n: 'Alt' })); await q1.waitForSelector('#wallStatus');
  const sOld = await q1.locator('#wallStatus').getAttribute('data-status');
  await q1.goto(BASE + '#/join/' + b64g({ v: 1, g: 'ABCDEF', m: '<img src=x onerror="window.__g=1">', n: '<b>x</b>' })); await q1.waitForSelector('#joinBtn');
  const xss = await q1.evaluate(() => ({ img: document.querySelectorAll('#view img, #view b:not(.x)').length, g: !!window.__g, name: document.querySelector('#joinName').textContent }));
  await q1.goto(BASE + '#/join/kaputt!'); await q1.waitForSelector('#joinError');
  check('11.12', 'Falsche Challenge, alte Woche, HTML im Namen und kaputte Links werden abgewiesen', sWrong === 'wrong' && sOld === 'stale' && xss.img === 0 && !xss.g && xss.name === 'Gruppe ABCDEF', JSON.stringify({ sWrong, sOld, xss }));

  const bk11 = await q1.evaluate(async (c) => { const r = await Backup.decode((await Backup.link(Store.get())).split('#/restore/')[1]); return r.ok && r.state.groups[c].wall[Group.weekKey()][0].name; }, code11);
  check('11.13', 'Gruppen und Wand sind in der Sicherung enthalten', bk11 === 'Lena');
  await q1.goto(BASE + '#/group/' + code11); await q1.waitForSelector('#leaveGroup');
  await q1.click('#leaveGroup'); await q1.click('dialog button[value="yes"]'); await q1.waitForSelector('#createGroup');
  check('11.14', 'Gruppe verlassen', await q1.evaluate(() => Object.keys(Store.get().groups).length) === 0);
  await g1.close(); await g2.close();

  const v5 = { schemaVersion: 5, profile: { name: 'Alt11' }, xp: 0, completed: {}, history: [], badges: {}, active: null, lastResult: null, invites: { sent: {}, received: {} } };
  await pg.evaluate((d) => localStorage.setItem('reallife.v1', JSON.stringify(d)), v5);
  await pg.reload(); await pg.waitForSelector('#view > *');
  check('11.15', 'Version 5 wird übernommen', await pg.evaluate(() => { const s = Store.get(); return s.schemaVersion === CONFIG.schemaVersion && s.profile.name === 'Alt11' && typeof s.groups === 'object'; }));
  check('11.16', 'Keine Fehler in der Konsole (Phase 11)', err11.length === 0 && errors.filter((e) => !/net::ERR_INTERNET_DISCONNECTED/.test(e)).length === 0, err11.concat(errors).join(' | '));

  /* ---------- Phase 12: Abschluss ---------- */
  const c12 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p12 = await c12.newPage();
  const err12 = [];
  p12.on('pageerror', (e) => err12.push(e.message));
  p12.on('console', (m) => { if (m.type() === 'error') err12.push(m.text()); });
  await p12.goto(BASE + '#/discover'); await p12.waitForSelector('#view > *');
  const routes12 = await p12.evaluate(async () => {
    Profile.save({ name: 'Testkind', color: 0, favoriteCategory: null });
    const g = Group.create('Familie Test').code;
    const wc = Group.weekChallenge(g);
    Run.start(wc.id, 'EASY'); Run.complete(wc.id, wc.completion === 'CONFIRM' ? null : 2);
    const inv = Invite.enc({ v: 1, i: 'abcd1234', c: CHALLENGES[0].id, s: 'HARD', n: 'Mia', t: new Date().toISOString() });
    const rep = Invite.enc({ v: 1, r: 1, i: 'abcd1234', c: CHALLENGES[0].id, s: 'HARD', n: 'Ben', t: new Date().toISOString() });
    const join = Invite.enc({ v: 1, g: 'ABCDEF', m: 'Bolzplatz-Crew', n: 'Tom' });
    const wall = Invite.enc({ v: 1, r: 1, g, m: 'Familie Test', w: Group.weekKey(), c: wc.id, s: 'MEDIUM', n: 'Oma', t: new Date().toISOString() });
    const rest = (await Backup.link(Store.get())).split('#/')[1];
    return ['privacy', 'groups', 'group/' + g, 'invite/' + inv, 'reply/' + rep, 'join/' + join, 'wall/' + wall, rest, 'done/' + wc.id];
  });
  const a11y12 = await p12.evaluate(async (routes) => {
    const out = { noName: [], small: [], h1: [] };
    for (const r of routes) {
      location.hash = '#/' + r; await new Promise((res) => setTimeout(res, 120));
      if (!document.querySelector('#view h1')) out.h1.push(r.slice(0, 12));
      document.querySelectorAll('#view button, #view a, #view input:not(.sr-only):not([hidden])').forEach((el) => {
        const name = (el.getAttribute('aria-label') || el.textContent || el.value || el.getAttribute('placeholder') || '').trim() || (el.id && document.querySelector(`label[for="${el.id}"]`));
        if (!name) out.noName.push(r.slice(0, 12) + ':' + el.outerHTML.slice(0, 60));
        const b = el.getBoundingClientRect();
        if (el.matches('.btn, .chip-filter, .text-input') && b.height && b.height < 44) out.small.push(r.slice(0, 12) + ':' + el.className + ':' + Math.round(b.height));
      });
    }
    return out;
  }, routes12);
  check('12.1', 'Neue Seiten: Überschrift, alle Bedienelemente mit Namen und mind. 44 px', a11y12.noName.length === 0 && a11y12.small.length === 0 && a11y12.h1.length === 0, JSON.stringify(a11y12));
  const over12 = [];
  for (const w of [320, 1280]) {
    await p12.setViewportSize({ width: w, height: 800 });
    over12.push(...await p12.evaluate(async (routes) => { const bad = []; for (const r of routes) { location.hash = '#/' + r; await new Promise((res) => setTimeout(res, 80)); if (document.documentElement.scrollWidth > innerWidth) bad.push(r.slice(0, 12)); } return bad; }, routes12));
  }
  await p12.setViewportSize({ width: 390, height: 844 });
  check('12.2', 'Neue Seiten: kein seitliches Scrollen bei 320 und 1280 px', over12.length === 0, over12.join(','));
  await p12.goto(BASE + '#/profile/settings'); await p12.waitForSelector('#privacyLink');
  await p12.click('#privacyLink'); await p12.waitForSelector('#privShared');
  const priv = await p12.locator('#view').innerText();
  check('12.3', 'Datenschutzseite aus dem Profil: gespeichert, geteilt, GitHub, Eltern, Löschen', ['Spitzname', 'WhatsApp', 'GitHub', 'Eltern', 'zurücksetzen', 'Cookies'].every((w) => priv.includes(w)) && (await p12.title()).startsWith('Datenschutz'));
  check('12.4', 'Ohne eingetragenen Ansprechpartner kein leerer Hinweis', !priv.includes('Fragen an den Verein'));
  /* Offline: Links aus WhatsApp gehen auch ohne Netz, sobald die App einmal geladen war */
  await p12.goto(BASE); await p12.evaluate(() => navigator.serviceWorker.ready);
  await p12.reload(); await p12.waitForSelector('#view > *');
  await c12.setOffline(true);
  const okOff = [];
  for (const r of [routes12[3], routes12[6], routes12[7], 'groups', 'privacy']) {
    await p12.goto(BASE + '#/' + r); await p12.waitForSelector('#view h1');
    okOff.push(await p12.locator('#view h1').count());
  }
  const offInvite = await p12.evaluate(() => { location.hash = '#/discover'; return true; });
  await c12.setOffline(false);
  check('12.5', 'Offline: Herausforderung, Gruppenmeldung, Sicherungs-Link, Gruppen und Datenschutz öffnen', okOff.every((n) => n === 1) && offInvite, okOff.join(','));
  check('12.6', 'Version und Cache passen zusammen', await p12.evaluate(async () => (await caches.keys()).includes('reallife-v' + CONFIG.appVersion)));
  check('12.7', 'Keine Fehler in der Konsole (Phase 12)', err12.filter((e) => !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e)).length === 0, err12.join(' | '));
  await c12.close();

  /* ---------- Phase 13: Klick-Tutorial, Avatare, Spielerkarte ---------- */
  const c13 = await newContextRaw({ viewport: { width: 390, height: 844 } });
  const p13 = await c13.newPage();
  const err13 = [];
  p13.on('pageerror', (e) => err13.push(e.message));
  p13.on('console', (m) => { if (m.type() === 'error') err13.push(m.text()); });
  await p13.goto(BASE); await p13.waitForSelector('#tour');
  const start13 = await p13.evaluate(() => ({ hash: location.hash, top: getComputedStyle(document.querySelector('.topbar')).display, tabs: getComputedStyle(document.querySelector('.tabbar')).display }));
  check('13.1', 'Erster Start ohne Link: Tutorial kommt, ohne Kopf- und Tab-Leiste', start13.hash === '#/start/1' && start13.top === 'none' && start13.tabs === 'none', JSON.stringify(start13));
  await p13.goto(BASE + '#/tutorial/1'); await p13.waitForSelector('#tour[data-step="1"]');
  const n13 = await p13.evaluate(() => TOUR.length);
  const seen13 = [];
  for (let k = 1; k < n13; k++) { seen13.push(await p13.locator('#tour').getAttribute('data-step')); await p13.click('#tourNext'); await p13.waitForSelector(`#tour[data-step="${k + 1}"]`); }
  seen13.push(await p13.locator('#tour').getAttribute('data-step'));
  const dots13 = await p13.locator('.tour-dots').getAttribute('aria-label');
  await p13.click('#tourBack'); await p13.waitForSelector(`#tour[data-step="${n13 - 1}"]`);
  await p13.keyboard.press('ArrowRight'); await p13.waitForSelector(`#tour[data-step="${n13}"]`);
  check('13.2', `Durchklicken: ${n13} Schritte mit Weiter, Zurück und Pfeiltaste`, n13 >= 6 && seen13.join() === Array.from({ length: n13 }, (_, k) => k + 1).join() && dots13 === `Schritt ${n13} von ${n13}`, seen13.join() + ' ' + dots13);
  const h13 = await p13.evaluate(() => [...document.querySelectorAll('#tour')].length === 1 && TOUR.every((t) => t.title && t.text.length > 40));
  await p13.click('#tourDone'); await p13.waitForSelector('#profileForm');
  check('13.3', 'Ende ohne Spitzname führt ins Profil, Tutorial gilt als gesehen', h13 && (await p13.evaluate(() => location.hash)) === '#/profile/edit' && await p13.evaluate(() => !!localStorage.getItem(CONFIG.tourKey)));
  await p13.goto(BASE); await p13.waitForSelector('#view > *');
  check('13.4', 'Nach dem Ansehen kommt es beim Start nicht wieder', !/#\/(tutorial|start)/.test(await p13.evaluate(() => location.hash)) && await p13.locator('#tour').count() === 0);
  await p13.goto(BASE + '#/profile/settings'); await p13.click('#tourLink'); await p13.waitForSelector('#tour[data-step="1"]');
  await p13.click('#tourSkip'); await p13.waitForSelector('#view h1');
  check('13.5', 'Im Profil wieder aufrufbar, Überspringen führt zu Entdecken', (await p13.evaluate(() => location.hash)) === '#/discover');
  await p13.evaluate(() => localStorage.removeItem(CONFIG.tourKey));
  await p13.goto(BASE + '#/privacy'); await p13.waitForSelector('#view h1');
  check('13.6', 'Wer über einen Link kommt, landet nicht im Tutorial', (await p13.evaluate(() => location.hash)) === '#/privacy' && await p13.locator('#tour').count() === 0);
  await p13.evaluate(() => localStorage.setItem(CONFIG.tourKey, 'x'));

  /* Avatare */
  await p13.goto(BASE + '#/profile/edit'); await p13.waitForSelector('#avatarGrid');
  const av13 = await p13.evaluate(() => {
    const opts = [...document.querySelectorAll('#avatarGrid input:not([value="foto"])')];
    return { n: opts.length, locked: opts.filter((i) => i.disabled).map((i) => i.value), named: opts.every((i) => i.getAttribute('aria-label')) };
  });
  const lockedIds = await p13.evaluate(() => CONFIG.avatars.filter((a) => (a.level || 1) > 1).map((a) => a.id));
  check('13.7', 'Avatar-Auswahl: Buchstabe plus alle Figuren, höhere nur mit Level gesperrt', av13.n === lockedIds.length + 1 + (await p13.evaluate(() => CONFIG.avatars.length)) - lockedIds.length && av13.locked.slice().sort().join() === lockedIds.slice().sort().join() && av13.named, JSON.stringify(av13));
  await p13.fill('#nameInput', 'Kicker7');
  await p13.locator('#avatarGrid label[title="Fuchs"]').click();
  const live13 = await p13.locator('#avatarPreview .avatar').innerText();
  await p13.click('#saveProfile'); await p13.waitForSelector('#playerCard'); await p13.goto(BASE + '#/profile/edit'); await p13.waitForSelector('#avatarPreview');
  const saved13 = await p13.evaluate(() => Store.get().profile.avatar);
  check('13.8', 'Avatar wählen: Karte zeigt ihn sofort, Speichern behält ihn', live13.includes('🦊') && saved13 === 'fuchs' && (await p13.locator('#avatarPreview .avatar').innerText()).includes('🦊'), `${live13} ${saved13}`);
  const lockTry = await p13.evaluate(() => { Profile.save({ name: 'Kicker7', color: 0, favoriteCategory: null, avatar: 'krone' }); const a = Store.get().profile.avatar; Profile.save({ name: 'Kicker7', color: 0, favoriteCategory: null, avatar: 'gibtsnicht' }); return [a, Store.get().profile.avatar]; });
  check('13.9', 'Gesperrte oder unbekannte Avatare werden nicht gespeichert', lockTry.join() === 'fuchs,fuchs', lockTry.join());
  const bk13 = await p13.evaluate(async () => {
    const ok = await Backup.decode((await Backup.link(Store.get())).split('#/restore/')[1]);
    const env = Backup.envelope(Store.get()); env.data.profile.avatar = '<img src=x>';
    const bad = Backup.sanitize(env);
    return [ok.ok && ok.state.profile.avatar, bad.ok && bad.state.profile.avatar];
  });
  check('13.10', 'Avatar steckt in der Sicherung, fremde Werte werden verworfen', bk13[0] === 'fuchs' && bk13[1] === null, JSON.stringify(bk13));

  /* Spielerkarte */
  const tiers13 = await p13.evaluate(() => [1, 2, 3, 4, 6, 8, 10, 50].map((l) => cardTier(l).id).join());
  check('13.11', 'Kartenstufen (ab Phase 19): Starter 1, Bronze 3, Silber 8, Gold 15, Holo 25, Legende 40', tiers13 === 'starter,starter,bronze,bronze,bronze,silber,silber,legende' && await p13.evaluate(() => [14, 15, 25, 39, 40].map((l) => cardTier(l).id).join()) === 'silber,gold,holo,holo,legende', tiers13);
  check('13.12', 'Neues Profil hat die Starter-Karte', (await p13.evaluate(() => playerCard(Store.get()))).includes('data-tier="starter"'));
  /* bis zum ersten Level-Up spielen und die Erfolgsseite ansehen */
  const up13 = await p13.evaluate(() => {
    for (const c of CHALLENGES) { if (Store.get().completed[c.id]) continue; Run.start(c.id, 'MEDIUM'); Run.complete(c.id, c.completion === 'CONFIRM' ? null : 5); const r = Store.get().lastResult; if (r.tierUp) return c.id; }
    return null;
  });
  await p13.goto(BASE + '#/done/' + up13); await p13.waitForSelector('#view h1');
  const tierUp = await p13.locator('#tierUp').innerText().catch(() => '');
  await p13.goto(BASE + '#/profile'); await p13.waitForSelector('#playerCard');
  check('13.13', 'Level-Up auf eine neue Stufe: Erfolgsseite meldet es, Profil zeigt Bronze', tierUp.includes('Bronze') && (await p13.locator('#playerCard .pcard').getAttribute('data-tier')) === 'bronze' && (await p13.locator('#cardsLink').innerText()).includes('Bronze'), tierUp);
  await p13.click('#cardsLink'); await p13.waitForSelector('#cardsPreview');
  const prev13 = await p13.evaluate(() => [...document.querySelectorAll('#cardsPreview .pcard')].map((e) => e.dataset.tier).join());
  check('13.14', 'Seite „Alle Karten“ zeigt alle 6 Stufen mit den eigenen Werten', prev13 === (await p13.evaluate(() => CONFIG.cardTiers.map((t) => t.id).join())) && (await p13.locator('#cardsPreview').innerText()).includes('Kicker7'), prev13);
  /* Barrierefreiheit und Breite der neuen Seiten */
  const routes13 = ['tutorial/1', 'tutorial/4', 'tutorial/' + n13, 'cards', 'profile'];
  const a13 = await p13.evaluate(async (routes) => {
    const out = { noName: [], small: [], h1: [] };
    for (const r of routes) {
      location.hash = '#/' + r; await new Promise((res) => setTimeout(res, 120));
      if (document.querySelectorAll('#view h1').length !== 1) out.h1.push(r);
      document.querySelectorAll('#view button, #view a, #view input:not(.sr-only):not([hidden])').forEach((el) => {
        const name = (el.getAttribute('aria-label') || el.textContent || el.value || '').trim() || (el.id && document.querySelector(`label[for="${el.id}"]`));
        if (!name) out.noName.push(r + ':' + el.outerHTML.slice(0, 60));
        const b = el.getBoundingClientRect();
        if (el.matches('.btn') && b.height && b.height < 44) out.small.push(r + ':' + el.id);
      });
    }
    return out;
  }, routes13);
  await p13.setViewportSize({ width: 320, height: 700 });
  const over13 = await p13.evaluate(async (routes) => { const bad = []; for (const r of routes) { location.hash = '#/' + r; await new Promise((res) => setTimeout(res, 100)); if (document.documentElement.scrollWidth > innerWidth) bad.push(r); } return bad; }, routes13);
  check('13.15', 'Neue Seiten: eine Überschrift, Bedienelemente mit Namen und mind. 44 px, kein seitliches Scrollen bei 320 px', !a13.noName.length && !a13.small.length && !a13.h1.length && !over13.length, JSON.stringify(a13) + over13.join());
  check('13.16', 'Version und Cache passen zusammen', fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p13.evaluate(() => CONFIG.appVersion)}'`));
  check('13.17', 'Keine Fehler in der Konsole (Phase 13)', err13.length === 0, err13.join(' | '));
  await c13.close();

  /* ---------- Phase 14: Sportarten und Altersgruppe ---------- */
  const c14 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p14 = await c14.newPage();
  const err14 = [];
  p14.on('pageerror', (e) => err14.push(e.message));
  p14.on('console', (m) => { if (m.type() === 'error') err14.push(m.text()); });
  const go14 = async (hash) => { await p14.goto(BASE + (hash || '')); await p14.waitForSelector('#view > *'); };
  await go14(); await p14.evaluate(() => localStorage.clear()); await p14.reload(); await p14.waitForSelector('#view > *');
  const lib14 = await p14.evaluate(() => {
    const per = {}; CHALLENGES.filter((c) => c.sport).forEach((c) => { per[c.sport] = (per[c.sport] || []).concat(c.difficulty); });
    const mix = Object.values(per).every((d) => d.length >= 10 && d.includes('EASY') && d.includes('MEDIUM') && d.includes('HARD'));
    return { core: CORE.length, sports: Object.keys(per).length, all8: Object.keys(per).every((k) => CONFIG.sports[k]), mix, schn: CHALLENGES.filter((c) => c.schnupper).length,
      schnCourage: CHALLENGES.filter((c) => c.schnupper).every((c) => c.skills[0] === 'COURAGE' && !c.sport && !c.ages),
      adult: CHALLENGES.filter((c) => c.ages).map((c) => c.id + ':' + c.ages.join()).sort().join() };
  });
  check('14.1', 'Bibliothek: 39 Kern (ab Phase 34), 8 Sportarten mit mindestens 10 (alle Aufwände), 10 Schnupper, 4 nur für Erwachsene, Längerer Lauf ab Jugend',
    lib14.core === 39 && lib14.sports === 8 && lib14.all8 && lib14.mix && lib14.schn === 10 && lib14.schnCourage && lib14.adult === 'la-laenger:JUGEND,ERWACHSEN,la-langstrecke:ERWACHSEN,ra-lange-tour:ERWACHSEN,ra-statt-auto:ERWACHSEN,ra-tour:ERWACHSEN', JSON.stringify(lib14));
  await go14('#/challenges');
  await openLib(p14);
  const n14a = await p14.locator('.challenge-card').count();
  check('14.2', 'Neues Profil: 49 Challenges (Kern und Schnupper), keine Sportart-Extras', n14a === 49 && await p14.evaluate(() => visibleChallenges(Store.get()).every((c) => !c.sport)), n14a);
  await go14('#/discover');
  check('14.3', 'Entdecken lädt zum Wählen der Sportarten ein', await p14.locator('#sportTeaser').count() === 1);
  await p14.click('#sportTeaser');
  await p14.waitForSelector('#sportGrid');
  const inView = await p14.evaluate(() => { const r = document.querySelector('#sportLbl').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; });
  check('14.4', '#/profile/sport öffnet die Sportarten', inView && p14.url().endsWith('#/profile/sport'));
  await p14.click('#sportGrid label:has(input[value="TENNIS"])');
  await p14.click('#sportGrid label:has(input[value="LAUFEN"])');
  await p14.click('#saveSports');
  await go14('#/profile/edit');
  await p14.fill('#nameInput', 'Sportler');
  await p14.click('#ageGrid label:has(input[value="JUGEND"])');
  await p14.click('#saveProfile');
  const prof14 = await p14.evaluate(() => Store.get().profile);
  check('14.5', 'Profil speichert mehrere Sportarten und die Altersgruppe', prof14.sports.join() === 'TENNIS,LAUFEN' && prof14.ageGroup === 'JUGEND', JSON.stringify(prof14));
  await go14('#/challenges');
  await openLib(p14);
  const n14b = await p14.locator('.challenge-card').count();
  const hasLang = await p14.locator('.challenge-card[data-id="la-langstrecke"]').count();
  await p14.click('.chip-filter[data-group="sport"][data-val="TENNIS"]');
  const nTen = await p14.locator('.challenge-card').count();
  const chipTen = await p14.locator('.challenge-card .chip-sport', { hasText: 'Tennis' }).count();
  check('14.6', 'Jugend mit Tennis und Laufen: 69 Challenges, ohne Langstrecke; Filter Tennis = 10 mit Sportart-Chip', n14b === 69 && hasLang === 0 && nTen === 10 && chipTen === 10, `${n14b},${hasLang},${nTen},${chipTen}`);
  await p14.click('.chip-filter[data-group="sport"][data-val="ALL"]');
  await p14.evaluate(() => Profile.save({ name: 'Sportler', color: 0, favoriteCategory: null, ageGroup: 'ERWACHSEN' }));
  check('14.7', 'Erwachsen sieht die Langstrecke', await p14.evaluate(() => visibleChallenges(Store.get()).some((c) => c.id === 'la-langstrecke') && visibleChallenges(Store.get()).length === 70));
  const kid = await p14.evaluate(() => visibleChallenges({ completed: {}, profile: { sports: ['RADFAHREN'], ageGroup: 'KIND' } }).filter((c) => c.sport === 'RADFAHREN').map((c) => c.id).join());
  const none = await p14.evaluate(() => visibleChallenges({ completed: {}, profile: { sports: Object.keys(CONFIG.sports), ageGroup: null } }).some((c) => c.ages));
  check('14.8', 'Kind mit Radfahren: nur Rad-Challenges ohne Straße; ohne Altersgruppe nichts nur für Erwachsene', kid === 'ra-check,ra-parcours,ra-runden,ra-bremsen,ra-handzeichen,ra-flicken,ra-schalten,ra-ausflug' && !none, kid);
  await p14.evaluate(() => { Run.start('te-ball-tippen', 'EASY'); Run.complete('te-ball-tippen', 12); Profile.save({ name: 'Sportler', color: 0, favoriteCategory: null, sports: ['LAUFEN'] }); });
  const keep = await p14.evaluate(() => ({ vis: visibleChallenges(Store.get()).some((c) => c.id === 'te-ball-tippen'), other: visibleChallenges(Store.get()).some((c) => c.id === 'te-wandschlaege'), xp: Store.get().xp }));
  check('14.9', 'Sportart abgewählt: Geschafftes bleibt sichtbar und zählt, der Rest verschwindet', keep.vis && !keep.other && keep.xp === 20, JSON.stringify(keep));
  const badge14 = await p14.evaluate(() => { const s = Store.get(); const p = computeProgress(s); const b = BADGES.find((x) => x.id === 'komplett'); return { total: p.total, target: badgeProgress(b, p).target, out: p.outdoorTotal }; });
  check('14.10', 'Badge Komplett und Draußen zuhause zählen nur, was zum Profil passt', badge14.total === badge14.target && badge14.total === 60 && badge14.out === 13, JSON.stringify(badge14));
  const rec14 = await p14.evaluate(() => { const s = Store.get(); return recommendations(s, 3, new Date('2027-01-05')).every((c) => visibleChallenges(s).includes(c)); });
  check('14.11', 'Empfehlungen nur aus passenden Challenges', rec14);
  const wk14 = await p14.evaluate(() => { let ok = true; for (let i = 0; i < 300; i++) { const c = Group.weekChallenge('G' + i + 'XYZ', new Date(2027, 0, 1 + i)); if (!isCore(c) && !c.schnupper) ok = false; } return ok; });
  check('14.12', 'Gruppen-Wochenchallenge kommt immer aus Kern oder Schnupper (für alle sichtbar, ab Phase 19)', wk14);
  const v6a = { schemaVersion: 6, profile: { name: 'Alt14' }, xp: 40, completed: { 'sk-jonglier-rekord': { at: '2026-12-01T11:00:00.000Z', xp: 40, value: 5, stages: { MEDIUM: '2026-12-01T11:00:00.000Z' } } }, history: [], badges: {}, active: null, lastResult: null, groups: {} };
  await p14.evaluate((d) => localStorage.setItem('reallife.v1', JSON.stringify(d)), v6a);
  await p14.reload(); await p14.waitForSelector('#view > *');
  const m14a = await p14.evaluate(() => { const s = Store.get(); return { v: s.schemaVersion === CONFIG.schemaVersion, sp: s.profile.sports.join(), age: s.profile.ageGroup, xp: s.xp }; });
  const v6b = Object.assign({}, v6a, { completed: {}, xp: 0 });
  await p14.evaluate((d) => localStorage.setItem('reallife.v1', JSON.stringify(d)), v6b);
  await p14.reload(); await p14.waitForSelector('#view > *');
  const m14b = await p14.evaluate(() => Store.get().profile.sports.length);
  check('14.13', 'Version 6 wird übernommen: mit Fußball-Fortschritt ist Fußball vorgewählt, sonst nichts', m14a.v && m14a.sp === 'FUSSBALL' && m14a.age === null && m14a.xp === 40 && m14b === 0, JSON.stringify(m14a) + m14b);
  const san14 = await p14.evaluate(() => {
    const ok = Backup.sanitize({ app: 'reallife', format: 1, data: { schemaVersion: 7, profile: { name: 'Neu', sports: ['TENNIS', 'HACK', '<b>'], ageGroup: 'ERWACHSEN' }, completed: {}, history: [], badges: {} } });
    const bad = Backup.sanitize({ app: 'reallife', format: 1, data: { schemaVersion: 7, profile: { name: 'Neu', sports: 'TENNIS', ageGroup: 'ALT' }, completed: {}, history: [], badges: {} } });
    return { a: ok.state.profile.sports.join(), b: ok.state.profile.ageGroup, c: bad.state.profile.sports.length, d: bad.state.profile.ageGroup };
  });
  check('14.14', 'Sicherung: Sportarten und Altersgruppe bleiben, falsche Werte werden verworfen', san14.a === 'TENNIS' && san14.b === 'ERWACHSEN' && san14.c === 0 && san14.d === null, JSON.stringify(san14));
  await p14.setViewportSize({ width: 320, height: 700 });
  const over14 = await p14.evaluate(async () => { const bad = []; for (const r of ['challenges', 'profile/sport', 'discover']) { location.hash = '#/' + r; await new Promise((res) => setTimeout(res, 100)); if (document.documentElement.scrollWidth > innerWidth) bad.push(r); } return bad; });
  const small14 = await p14.evaluate(async () => { let n = 0; for (const [r, q] of [['profile/sport', '#sportGrid label'], ['profile/edit', '#ageGrid label'], ['challenges', '.filter-row button']]) { location.hash = '#/' + r; await new Promise((res) => setTimeout(res, 100)); if (r === 'challenges') { LibFilter.open = true; render(); } const els = [...document.querySelectorAll(q)]; n += els.length ? els.filter((e) => e.getBoundingClientRect().height < 44).length : 99; } LibFilter.open = false; return n; });
  check('14.15', 'Kein seitliches Scrollen bei 320 px, Sportart- und Alterswahl mind. 44 px', !over14.length && small14 === 0, over14.join() + ' klein:' + small14);
  const ver14 = await p14.evaluate(() => CONFIG.appVersion);
  check('14.16', 'Version (ab 0.14) und Cache passen zusammen, Spielstand-Version ab 7', /^0\.(1[4-9]|[2-9]\d)\./.test(ver14) && await p14.evaluate(() => CONFIG.schemaVersion >= 7) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${ver14}'`), ver14);
  check('14.17', 'Keine Fehler in der Konsole (Phase 14)', err14.length === 0, err14.join(' | '));
  await c14.close();

  /* ---------- 0.14.1: Hinweis zur Sicherung passt zu jeder Altersgruppe ---------- */
  const cAge = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pAge = await cAge.newPage();
  await pAge.goto(BASE + '#/tutorial/' + n13); await pAge.waitForSelector('#tour');
  const tourAge = await pAge.locator('#tour').innerText();
  const cardFor = async (age) => { await pAge.evaluate((a) => Store.update((st) => { st.profile.ageGroup = a; }), age); await pAge.goto(BASE + '#/profile/backup'); await pAge.waitForSelector('#backupCard'); return pAge.locator('#backupCard').innerText(); };
  const kidB = await cardFor('KIND'); const adultB = await cardFor('ERWACHSEN'); const noneB = await cardFor(null);
  check('14.18', 'Tutorial und Sicherung nennen Eltern nur bei Kind und Jugend', !tourAge.includes('Eltern') && tourAge.includes('Familie') && kidB.includes('Eltern') && !adultB.includes('Eltern') && !noneB.includes('Eltern') && adultB.includes('Familie'));
  await cAge.close();
  const pBall = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await pBall.goto(BASE + '#/tutorial/1'); await pBall.waitForSelector('#tour');
  const t1 = await pBall.locator('#tour').innerText();
  await pBall.goto(BASE + '#/discover'); await pBall.waitForSelector('#view h1');
  const d1 = await pBall.locator('#view .muted').first().innerText();
  check('13.18', 'Tutorial-Einstieg und Entdecken sind sportartneutral (kein „Ball“)', !/Ball/.test(t1) && /Sport/.test(t1) && !/Ball/.test(d1), d1);
  await pBall.context().close();

  /* ---------- Phase 15: Update-Hinweis und „Was ist neu“ ---------- */
  const c15 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p15 = await c15.newPage();
  const err15 = [];
  p15.on('pageerror', (e) => err15.push(e.message));
  await p15.goto(BASE + '#/discover'); await p15.waitForSelector('#view h1');
  check('15.1', 'Erster Start: kein „Was ist neu“, Version wird gemerkt', await p15.locator('#whatsNew').count() === 0 && await p15.evaluate(() => localStorage.getItem(CONFIG.versionKey) === CONFIG.appVersion));
  await p15.evaluate(() => navigator.serviceWorker.ready);
  await p15.reload(); await p15.waitForSelector('#view h1');
  await p15.waitForFunction(() => !!navigator.serviceWorker.controller);
  await p15.waitForTimeout(300);
  check('15.2', 'Normaler Start mit gleicher Version: kein Update-Hinweis', await p15.locator('#updateBar').isHidden());
  FAKE.swVersion = '9.9.9';
  await p15.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  const shown15 = await p15.waitForSelector('#updateBar:not([hidden]) #updateReload', { timeout: 10000 }).then(() => true).catch(() => false);
  const bar15 = shown15 ? await p15.locator('#updateBar').innerText() : '';
  check('15.3', 'Neue Version auf dem Server: Hinweis „Neue Version da“ mit „Neu laden“', shown15 && bar15.includes('Neue Version') && bar15.includes('Fortschritt'), bar15);
  if (shown15) { await Promise.all([p15.waitForEvent('load'), p15.click('#updateReload')]); await p15.waitForSelector('#view h1'); }
  check('15.4', '„Neu laden“ lädt die App neu, danach ist der Hinweis weg', shown15 && await p15.locator('#updateBar').isHidden());
  FAKE.swVersion = null;
  await p15.evaluate(() => localStorage.setItem(CONFIG.versionKey, '0.14.1'));
  await p15.goto(BASE + '#/discover'); await p15.reload(); await p15.waitForSelector('#view h1');
  const wn15 = await p15.locator('#whatsNew').innerText().catch(() => '');
  const ver15 = await p15.evaluate(() => CONFIG.appVersion);
  await p15.click('#whatsNewOk').catch(() => {});
  await p15.reload(); await p15.waitForSelector('#view h1');
  check('15.5', 'Nach einem Update: „Neu in Version …“ einmal auf Entdecken, „Alles klar“ blendet es dauerhaft aus', wn15.includes('Neu in Version ' + ver15) && await p15.locator('#whatsNew').count() === 0 && await p15.evaluate(() => localStorage.getItem(CONFIG.versionKey) === CONFIG.appVersion), wn15);
  check('15.6', 'Keine Fehler in der Konsole (Phase 15)', err15.length === 0, err15.join(' | '));
  await c15.close();

  /* ---------- Phase 16: Kilometerzähler ---------- */
  const c16 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p16 = await c16.newPage();
  const err16 = [];
  p16.on('pageerror', (e) => err16.push(e.message));
  p16.on('console', (m) => { if (m.type() === 'error') err16.push(m.text()); });
  const go16 = async (hash) => { await p16.goto(BASE + (hash || '')); await p16.waitForSelector('#view > *'); };
  await go16(); await p16.evaluate(() => localStorage.clear()); await go16('#/progress');
  await p16.click('#kmLinkProgress'); await p16.waitForSelector('#kmForm');
  check('16.1', 'Kilometerzähler öffnet aus dem Fortschritt, Tab Fortschritt aktiv, leer', p16.url().endsWith('#/km') && await p16.locator('#view h1').innerText() === 'Kilometerzähler' && await p16.locator('.tab[aria-current="page"]').innerText() === 'Fortschritt' && await p16.locator('#kmEmpty').count() === 1);
  check('16.1b', 'Entdecken zeigt die Karte zum Kilometerzähler', await (async () => { await go16('#/discover'); return await p16.locator('#kmLinkDiscover[href="#/km"]').count() === 1; })());
  await go16('#/km');
  await p16.fill('#kmInput', '5,5');
  await p16.click('#kmSave');
  await p16.waitForSelector('#kmList');
  const s16a = await p16.evaluate(() => { const s = Store.get(); return { n: s.km.length, km: s.km[0].km, a: s.km[0].a, d: s.km[0].d === isoDay(), xp: s.xp, b: !!s.badges['km-start'] }; });
  check('16.2', 'Laufen 5,5 km eintragen: Summe, Liste, Badge „Erster Kilometer“, Meilenstein 5 km = 5 XP (ab 0.34.0)', s16a.n === 1 && s16a.km === 5.5 && s16a.a === 'LAUFEN' && s16a.d && s16a.xp === 5 && s16a.b && (await p16.locator('#kmTotal').innerText()) === '5,5 km', JSON.stringify(s16a));
  const v16 = await p16.evaluate(() => {
    const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); };
    return [Km.validate('LAUFEN', 'abc', day(0)).ok, Km.validate('LAUFEN', '0', day(0)).ok, Km.validate('LAUFEN', '101', day(0)).ok, Km.validate('LAUFEN', '5', day(1)).ok,
      Km.validate('LAUFEN', '5', day(-400)).ok, Km.validate('SCHWIMMEN', '5', day(0)).ok, Km.validate('RAD', '300', day(0)).ok, Km.validate('GEHEN', '12.25', day(-3)).km];
  });
  check('16.3', 'Prüfung: Text, 0, über Grenze, Zukunft, älter als 1 Jahr, fremde Aktivität abgelehnt; Rad 300 und 12,25 → 12,3 ok', v16.slice(0, 6).every((x) => x === false) && v16[6] === true && v16[7] === 12.3, JSON.stringify(v16));
  await go16('#/km');
  await p16.click('#kmActs label:has(input[value="RAD"])');
  await p16.fill('#kmInput', '4,5');
  await p16.click('#kmSave');
  await p16.waitForSelector('.toast');
  const s16b = await p16.evaluate(() => ({ xp: Store.get().xp, all: kmTotals(Store.get()).all, rad: kmTotals(Store.get()).RAD, toast: document.querySelector('.toast') && document.querySelector('.toast').textContent }));
  check('16.4', 'Meilenstein 10 km: +10 XP und Hinweis, Rad zählt in der eigenen Summe', s16b.xp === 15 && s16b.all === 10 && s16b.rad === 4.5 && /Meilenstein 10 km/.test(s16b.toast), JSON.stringify(s16b));
  const s16c = await p16.evaluate(() => { Km.add('RAD', '90', isoDay()); const s = Store.get(); const p = computeProgress(s); return { xp: s.xp, pxp: p.xp, lv: p.level.level, b: !!s.badges.kilometerfresser, ms: document.querySelectorAll('#kmMilestones .is-done').length }; });
  await go16('#/km');
  const done16 = await p16.locator('#kmAll .is-done').count(); const next16 = await p16.locator('#kmMilestones > .list .list-item').count();
  check('16.5', '100 km: Meilensteine 5/10/25/50/75/100 = 105 XP (nicht pro km), Badge Kilometerfresser, 6 abgehakt, die nächsten 3 stehen oben', s16c.xp === 105 && s16c.pxp === 105 && s16c.b && done16 === 6 && next16 === 3, JSON.stringify(s16c) + done16);
  await p16.click('#kmList .km-del >> nth=0');
  await p16.click('dialog button[value=yes]');
  await p16.waitForFunction(() => Store.get().km.length === 2);
  const s16d = await p16.evaluate(() => ({ all: kmTotals(Store.get()).all, xp: Store.get().xp, b: !!Store.get().badges.kilometerfresser }));
  check('16.6', 'Eintrag löschen (mit Rückfrage): Summe und XP sinken, Badge Kilometerfresser geht ohne die 100 km wieder weg (ab Phase 18)', s16d.all === 10 && s16d.xp === 15 && !s16d.b, JSON.stringify(s16d));
  const san16 = await p16.evaluate(() => {
    const good = { id: 'k1', a: 'RAD', km: 12.34, d: '2026-12-01', at: '2026-12-01T10:00:00.000Z' };
    const r = Backup.sanitize({ app: 'reallife', format: 1, data: { schemaVersion: 8, profile: { name: 'Km' }, completed: {}, history: [], badges: {}, km: [good, good, { id: 'k2', a: 'FLUG', km: 5, d: '2026-12-01', at: '2026-12-01T10:00:00.000Z' }, { id: 'k3', a: 'RAD', km: 9999, d: '2026-12-01', at: '2026-12-01T10:00:00.000Z' }, { id: '<b>', a: 'LAUFEN', km: 5, d: 'gestern', at: 'x' }, 'Quatsch'] } });
    return { n: r.state.km.length, km: r.state.km[0] && r.state.km[0].km, xp: r.state.xp };
  });
  check('16.7', 'Sicherung: Kilometer bleiben, Doppelte, falsche Aktivität, zu viel, kaputtes Datum werden verworfen; XP neu berechnet', san16.n === 1 && san16.km === 12.3 && san16.xp === 15, JSON.stringify(san16));
  const v7 = { schemaVersion: 7, profile: { name: 'Alt16', sports: [], ageGroup: null }, xp: 0, completed: {}, history: [], badges: {}, active: null, lastResult: null, groups: {} };
  await p16.evaluate((d) => localStorage.setItem('reallife.v1', JSON.stringify(d)), v7);
  await p16.reload(); await p16.waitForSelector('#view > *');
  check('16.8', 'Version 7 wird übernommen: leerer Kilometerzähler, aktuelle Spielstand-Version', await p16.evaluate(() => { const s = Store.get(); return s.schemaVersion === CONFIG.schemaVersion && Array.isArray(s.km) && s.km.length === 0 && s.profile.name === 'Alt16'; }));
  await p16.evaluate(() => Profile.save({ name: 'Alt16', color: 0, favoriteCategory: null, ageGroup: 'KIND' }));
  await go16('#/km');
  const kid16 = await p16.locator('#kmYoung').count();
  await p16.evaluate(() => Profile.save({ name: 'Alt16', color: 0, favoriteCategory: null, ageGroup: 'ERWACHSEN' }));
  await go16('#/km');
  check('16.9', 'Hinweis „ohne Autoverkehr“ für Kind, nicht für Erwachsene', kid16 === 1 && await p16.locator('#kmYoung').count() === 0);
  await go16('#/privacy');
  check('16.10', 'Datenschutzseite nennt die Kilometer', /Kilometer/.test(await p16.locator('#privStored').innerText()));
  await p16.evaluate(() => { Km.add('GEHEN', '3', isoDay()); });
  await p16.setViewportSize({ width: 320, height: 700 });
  const a16 = await p16.evaluate(async () => {
    const out = { noName: [], small: [], over: [] };
    for (const r of ['km', 'progress', 'discover']) {
      location.hash = '#/' + r; await new Promise((res) => setTimeout(res, 150));
      if (document.documentElement.scrollWidth > innerWidth) out.over.push(r);
      if (r !== 'km') continue;
      document.querySelectorAll('#view button, #view a, #view input:not(.sr-only)').forEach((el) => {
        const name = (el.getAttribute('aria-label') || el.textContent || el.value || '').trim() || (el.id && document.querySelector(`label[for="${el.id}"]`));
        if (!name) out.noName.push(el.outerHTML.slice(0, 60));
        const b = el.getBoundingClientRect();
        if ((el.matches('.btn') || el.matches('.text-input')) && b.height < 44) out.small.push(el.id || el.className);
      });
      document.querySelectorAll('#kmActs label').forEach((l) => { if (l.getBoundingClientRect().height < 44) out.small.push('act'); });
    }
    return out;
  });
  check('16.11', 'Kilometerseite: Bedienelemente mit Namen und mind. 44 px; kein seitliches Scrollen bei 320 px', !a16.noName.length && !a16.small.length && !a16.over.length, JSON.stringify(a16));
  const ver16 = await p16.evaluate(() => ({ v: CONFIG.appVersion, n: CONFIG.whatsNew.length }));
  check('16.12', 'Version, Cache und „Was ist neu“ passen zusammen (ab 0.17.0 ohne feste Versionsnummer)', ver16.n > 0 && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${ver16.v}'`), JSON.stringify(ver16));
  check('16.13', 'Keine Fehler in der Konsole (Phase 16)', err16.length === 0, err16.join(' | '));
  await c16.close();

  /* ---------- Phase 17: mindestens 10 Challenges je Bereich ---------- */
  const c17 = await browser.newContext({ viewport: { width: 320, height: 700 } });
  const p17 = await c17.newPage();
  const err17 = [];
  p17.on('pageerror', (e) => err17.push(e.message));
  p17.on('console', (m) => { if (m.type() === 'error') err17.push(m.text()); });
  await p17.goto(BASE); await p17.waitForSelector('#view > *');
  await p17.evaluate(() => localStorage.clear()); await p17.reload(); await p17.waitForSelector('#view > *');
  const lib17 = await p17.evaluate(() => {
    const groups = { KERN: [], SCHNUPPER: [] }; Object.keys(CONFIG.sports).forEach((k) => { groups[k] = []; });
    CHALLENGES.forEach((c) => groups[c.sport || (c.schnupper ? 'SCHNUPPER' : 'KERN')].push(c));
    const cats = {}; Object.keys(CONFIG.categories).forEach((k) => { cats[k] = CHALLENGES.filter((c) => c.category === k).length; });
    return { sizes: Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.length])), cats,
      units: CHALLENGES.every((c) => c.completion === 'CONFIRM' || (typeof c.unit === 'string' && c.unit.length > 1)),
      skills: CHALLENGES.every((c) => c.skills.length >= 1 && c.skills.every((k) => CONFIG.skills[k]) && new Set(c.skills).size === c.skills.length),
      text: CHALLENGES.filter((c) => /streak|tage in folge|jeden tag|mutprobe/i.test([c.title, c.description, ...c.steps, ...Object.values(c.stages)].join(' '))).map((c) => c.id) };
  });
  check('17.1', 'Jeder Bereich hat mindestens 10 Challenges (Kern, jede Sportart, Schnupper), jede Kategorie auch', Object.values(lib17.sizes).every((n) => n >= 10) && Object.values(lib17.cats).every((n) => n >= 10), JSON.stringify(lib17.sizes) + JSON.stringify(lib17.cats));
  check('17.2', 'Neue Challenges: Einheit bei Anzahl/Minuten, gültige Skills, keine Serien- oder Mutproben-Texte', lib17.units && lib17.skills && lib17.text.length === 0, lib17.text.join());
  const kid17 = await p17.evaluate(() => Object.keys(CONFIG.sports).map((k) => visibleChallenges({ completed: {}, profile: { sports: [k], ageGroup: 'KIND' } }).filter((c) => c.sport === k).length));
  check('17.3', 'Auch Kinder sehen je Sportart mindestens 7 Extra-Challenges (Straße bleibt Erwachsenen vorbehalten)', kid17.every((n) => n >= 7), kid17.join());
  const over17 = await p17.evaluate(async () => {
    const bad = [];
    for (const c of CHALLENGES) {
      location.hash = '#/challenge/' + c.id; await new Promise((res) => setTimeout(res, 30));
      if (document.documentElement.scrollWidth > innerWidth) bad.push(c.id);
    }
    return bad;
  });
  check('17.4', 'Alle Challenge-Seiten ohne seitliches Scrollen bei 320 px (lange Wörter werden getrennt)', over17.length === 0, over17.join());
  const done17 = await p17.evaluate(async () => {
    Profile.save({ name: 'Testkind', color: 0, favoriteCategory: null });
    Run.start('ge-koordination', 'EASY'); Run.complete('ge-koordination', null);
    location.hash = '#/done/ge-koordination'; await new Promise((res) => setTimeout(res, 150));
    return document.documentElement.scrollWidth <= innerWidth;
  });
  check('17.5', 'Erfolgsseite mit langem Titel (Koordinationsparcours) passt auf 320 px', done17);
  check('17.6', 'Alle Challenges aus Phase 17 sind weiter da', await p17.evaluate(() => CHALLENGES.length >= 105));
  check('17.7', 'Keine Fehler in der Konsole (Phase 17)', err17.length === 0, err17.join(' | '));
  await c17.close();

  /* ---------- Phase 18: Fehler und Datensicherheit ---------- */
  const c18 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p18 = await c18.newPage();
  const err18 = [];
  p18.on('pageerror', (e) => err18.push(e.message));
  p18.on('console', (m) => { if (m.type() === 'error') err18.push(m.text()); });
  const go18 = async (h) => { await p18.goto(BASE + h); await p18.waitForSelector('#view > *'); };
  await go18('#/discover');
  await p18.evaluate(() => { localStorage.clear(); localStorage.setItem('reallife.tour', '1'); }); await p18.reload(); await p18.waitForSelector('#view > *');

  /* Nr. 1: leere Kategorie */
  await p18.evaluate(() => Store.update((s) => { s.profile.sports = ['TURNEN']; s.profile.name = 'Max'; }));
  await go18('#/progress');
  const cat18 = await p18.evaluate(() => ({ rows: [...document.querySelectorAll('[data-cat-progress]')].map((e) => e.dataset.catProgress), nan: document.querySelector('#view').innerHTML.includes('NaN'), all: badgeProgress(BADGES.find((b) => b.id === 'allrounder'), computeProgress(Store.get())) }));
  check('18.1', 'Ohne Ballsportart: keine leere Kategorie „Skills“, kein NaN, Allrounder zählt nur eigene Kategorien', !cat18.rows.includes('SKILLS') && !cat18.nan && cat18.all.target === cat18.rows.length && cat18.all.target === 5, JSON.stringify(cat18));
  await go18('#/discover');
  check('18.2', 'Entdecken zeigt keine Kategorie mit 0 Challenges', await p18.evaluate(() => [...document.querySelectorAll('.cat-tile')].every((t) => !/\b0 Challenges/.test(t.textContent))));
  const allr18 = await p18.evaluate(() => { const cats = computeProgress(Store.get()).cats; cats.forEach((k) => { const c = visibleChallenges(Store.get()).find((x) => x.category === k); Run.start(c.id); Run.complete(c.id, 5); }); return !!Store.get().badges.allrounder; });
  check('18.3', 'Allrounder ist mit Turnen allein erreichbar', allr18);

  /* Nr. 2: Kennung */
  const uid18 = await p18.evaluate(() => {
    const s = Store.get(); const g = Group.create('Familie').code; const c = Group.weekChallenge(g);
    const base = { g, w: Group.weekKey(), c: c.id, s: 'MEDIUM', t: new Date().toISOString() };
    const other = Group.addWall(Object.assign({ n: 'max', u: 'zzzzzzzz' }, base));
    const again = Group.addWall(Object.assign({ n: 'Max', u: 'zzzzzzzz' }, base));
    const third = Group.addWall(Object.assign({ n: 'Max', u: 'yyyyyyyy' }, base));
    const self = Group.addWall(Object.assign({ n: 'Max', u: s.uid }, base));
    const legacy = Group.addWall(Object.assign({ n: 'Max' }, base));
    return { ok: UID_RE.test(s.uid), other, again, third, self, legacy, wall: Store.get().groups[g].wall[Group.weekKey()].length };
  });
  check('18.4', 'Gruppenwand: zwei andere „Max“ erscheinen beide, eigene Kennung zählt als „self“, doppelt wird erkannt', uid18.ok && uid18.other === 'added' && uid18.again === 'known' && uid18.third === 'added' && uid18.self === 'self' && uid18.legacy === 'self' && uid18.wall === 2, JSON.stringify(uid18));
  const rep18 = await p18.evaluate(() => {
    Store.update((x) => { x.invites.sent.abcdefgh = { id: 'bw-draussen-30', stage: 'MEDIUM', at: new Date().toISOString(), replies: [] }; });
    const r = (u) => Invite.receiveReply({ i: 'abcdefgh', c: 'bw-draussen-30', s: 'EASY', n: 'Lea', u, t: new Date().toISOString() });
    const out = [r('aaaaaaaa'), r('bbbbbbbb'), r('aaaaaaaa')];
    const back = Backup.sanitize(Backup.envelope(Store.get()));
    return { out, n: Store.get().invites.sent.abcdefgh.replies.length, keepU: back.state.invites.sent.abcdefgh.replies.every((x) => UID_RE.test(x.u)), keepUid: back.state.uid === Store.get().uid };
  });
  check('18.5', 'Herausforderung: zwei „Lea“ zählen beide; Kennung bleibt in der Sicherung erhalten', rep18.out.join() === 'added,added,known' && rep18.n === 2 && rep18.keepU && rep18.keepUid, JSON.stringify(rep18));
  const link18 = await p18.evaluate(() => { const o = (code) => JSON.parse(atob(code.replace(/-/g, '+').replace(/_/g, '/'))); const g = Object.keys(Store.get().groups)[0]; return { inv: Invite.readInvite(Invite.enc({ v: 1, i: 'abcdefgh', c: 'bw-draussen-30', s: 'EASY', n: 'Ole', u: 'cccccccc' })).inv.u, old: Invite.readInvite(Invite.enc({ v: 1, i: 'abcdefgh', c: 'bw-draussen-30', s: 'EASY', n: 'Ole' })).inv.u, bad: Invite.readInvite(Invite.enc({ v: 1, i: 'abcdefgh', c: 'bw-draussen-30', s: 'EASY', n: 'Ole', u: '<script>' })).inv.u }; });
  check('18.6', 'Links mit Kennung werden gelesen, alte Links ohne Kennung gehen weiter, kaputte Kennung wird verworfen', link18.inv === 'cccccccc' && link18.old === null && link18.bad === null, JSON.stringify(link18));

  /* Nr. 3: iPhone und Sicherungs-Erinnerung */
  const cIos18 = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  const pIos18 = await cIos18.newPage();
  await pIos18.goto(BASE + '#/discover'); await pIos18.waitForSelector('#view > *');
  await pIos18.evaluate(() => { localStorage.setItem('reallife.tour', '1'); Store.update((s) => { s.device.installHintHidden = true; }); }); await pIos18.reload(); await pIos18.waitForSelector('#installCard');
  check('18.7', 'iPhone im Browser: Hinweis bleibt auf Entdecken, warnt vor 7 Tagen, kein „Später“', await pIos18.locator('#iosWarn').count() === 1 && await pIos18.locator('#hideInstall').count() === 0);
  await cIos18.close();
  const due18 = await p18.evaluate(() => {
    const d = (days) => new Date(Date.now() - days * 864e5).toISOString();
    const st = (h, km, last, lv) => ({ createdAt: d(60), history: h, km, backup: { lastAt: last, lastLevel: lv }, completed: {}, profile: { sports: [] } });
    const e = (n, days) => Array.from({ length: n }, () => ({ id: 'bw-draussen-30', at: d(days) }));
    return [Backup.due(st([], [], d(30), 1)), Backup.due(st([], e(10, 1), d(2), 1)), Backup.due(st([], e(3, 1), d(2), 1)), Backup.due(st(e(2, 1), [], d(20), 1)), Backup.due(st(e(9, 1), [], d(2), 1))];
  });
  check('18.8', 'Sicherungs-Erinnerung: nichts Neues nein; 10 neue Einträge ja; 3 neue nein; 14 Tage mit Neuem ja', due18.join() === 'false,true,false,true,false', due18.join());
  await p18.evaluate(() => Store.update((s) => { s.backup.lastAt = null; s.backup.lastLevel = 99; for (let i = 0; i < 10; i++) s.history.unshift({ id: 'bw-draussen-30', at: new Date().toISOString(), repeat: true, xp: 0, stage: 'MEDIUM', value: null }); }));
  await go18('#/discover');
  check('18.9', 'Entdecken zeigt die Sicherungs-Erinnerung, wenn sie fällig ist', await p18.locator('#backupReminder #sendBackup').count() === 1);

  /* Nr. 8: Kilometer */
  const km18 = await p18.evaluate(() => {
    Store.update((s) => { s.km = []; s.badges = {}; });
    const a = Km.add('RAD', '300', isoDay()).ok, b = Km.add('RAD', '1', isoDay()), c = Km.add('LAUFEN', '20', isoDay()).ok;
    const y = new Date(); y.setDate(y.getDate() - 1); const d2 = Km.add('RAD', '200', isoDay(y)).ok;
    return { a, b: b.ok, err: b.error, c, d2 };
  });
  check('18.10', 'Kilometer: höchstens 300 km Rad pro Tag als Summe, andere Aktivität und anderer Tag gehen', km18.a && !km18.b && /schon 300 km/.test(km18.err) && km18.c && km18.d2, JSON.stringify(km18));
  const kmBadge18 = await p18.evaluate(() => {
    Store.update((s) => { s.km = []; s.badges = {}; s.completed = {}; s.history = []; });
    const days = [0, 1, 2, 3].map((n) => { const d = new Date(); d.setDate(d.getDate() - n); return isoDay(d); });
    days.forEach((d) => Km.add('RAD', '300', d));
    const before = { b: !!Store.get().badges['km-1000'], l5: !!Store.get().badges['level-5'] };
    Store.get().km.slice().forEach((e) => Km.remove(e.id));
    return { before, after: { b: !!Store.get().badges['km-1000'], l5: !!Store.get().badges['level-5'], start: !!Store.get().badges['km-start'] } };
  });
  check('18.11', 'Kilometer löschen: Tausender- und Level-Badge gehen weg, wenn sie ohne die Einträge nicht erreicht sind', kmBadge18.before.b && kmBadge18.before.l5 && !kmBadge18.after.b && !kmBadge18.after.l5 && !kmBadge18.after.start, JSON.stringify(kmBadge18));

  /* Nr. 9: Abschließen */
  await go18('#/challenge/fi-kniebeugen'); await p18.click('#startBtn'); await p18.waitForSelector('#finishForm');
  const run18a = await p18.evaluate(() => ({ dis: document.querySelector('#finishBtn').disabled, steps: document.querySelectorAll('.step-toggle, #confirmBox').length }));
  check('18.12', 'Abschließen ohne Abhaken möglich (ab Phase 35, ersetzt die Pflicht aus Phase 18)', !run18a.dis && run18a.steps === 0);
  await p18.fill('#valueInput', '30'); await p18.click('#finishBtn'); await p18.waitForSelector('.done-hero');
  check('18.13', 'Auch unter 2 Minuten ohne Nachfrage geschafft (ab Phase 35)', await p18.evaluate(() => Store.get().history[0].value === 30));

  /* Nr. 10: Wiederherstellen */
  const old18 = await p18.evaluate(async () => { const st = JSON.parse(JSON.stringify(Store.get())); st.completed = {}; st.history = []; st.km = []; return Backup.link(Object.assign(st, { profile: Object.assign({}, st.profile, { name: 'Alt' }) })); });
  await p18.goto(old18); await p18.waitForSelector('#restoreCompare');
  const cmp18 = await p18.evaluate(() => ({ older: document.querySelector('#restoreReplace').dataset.older, txt: document.querySelector('#restoreReplace').textContent }));
  check('18.14', 'Ältere Sicherung: Vergleich beider Stände und deutliche Warnung', cmp18.older === 'true' && /Achtung/.test(cmp18.txt), JSON.stringify(cmp18));
  await p18.click('#restoreCancel'); await p18.waitForSelector('#view > *');

  /* Nr. 11: Speicherfehler */
  const fail18 = await p18.evaluate(async () => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function () { throw new Error('QuotaExceededError'); };
    Store.update((s) => { s.profile.color = 1; });
    await new Promise((r) => setTimeout(r, 50));
    Storage.prototype.setItem = orig;
    return { toast: !!document.querySelector('#toastError'), avail: Store.isAvailable() };
  });
  check('18.15', 'Speicherfehler wird sofort gemeldet', fail18.toast && !fail18.avail, JSON.stringify(fail18));

  /* Nr. 19: kurzer Link */
  const link19 = await p18.evaluate(async () => {
    const st = JSON.parse(JSON.stringify(Store.get()));
    st.history = Array.from({ length: 900 }, (_, i) => ({ id: 'bw-draussen-30', at: new Date(Date.now() - i * 36e5).toISOString(), repeat: i > 0, xp: i ? 0 : 20, stage: 'MEDIUM', value: null }));
    const res = await Backup.decode((await Backup.link(st)).split('#/restore/')[1]);
    return { n: res.state.history.length, newest: res.state.history[0].at === st.history[0].at, file: Backup.envelope(st).data.history.length };
  });
  check('18.16', 'Sicherungs-Link: neueste 500 Einträge der Historie, Datei vollständig', link19.n === 500 && link19.newest && link19.file === 900, JSON.stringify(link19));

  /* Nr. 20: Hinweise und Version */
  await go18('#/profile/backup');
  const two18 = await p18.locator('#twoPhones').count();
  await go18('#/privacy');
  check('18.17', 'Hinweis „jedes Handy eigener Stand“ im Profil, Datenschutz nennt die Kennung', two18 === 1 && /zufällige Kennung/.test(await p18.locator('#view').innerText()));
  check('18.18', 'Version mit Cache und „Was ist neu“ (ohne feste Nummer)', await p18.evaluate(() => CONFIG.whatsNew.length > 0) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p18.evaluate(() => CONFIG.appVersion)}'`));
  check('18.19', 'Keine Fehler in der Konsole (Phase 18)', err18.length === 0, err18.join(' | '));
  await c18.close();

  /* ---------- Phase 19: Progression ---------- */
  const c19 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p19 = await c19.newPage();
  const err19 = [];
  p19.on('pageerror', (e) => err19.push(e.message));
  p19.on('console', (m) => { if (m.type() === 'error') err19.push(m.text()); });
  const go19 = async (h) => { await p19.goto(BASE + h); await p19.waitForSelector('#view > *'); };
  await go19('#/discover');
  await p19.evaluate(() => { localStorage.clear(); localStorage.setItem('reallife.tour', '1'); }); await p19.reload(); await p19.waitForSelector('#view > *');

  /* Nr. 4: Wiederholungen und Stufen */
  const rep19 = await p19.evaluate(() => {
    const c = CHALLENGES.find((x) => isCore(x) && x.completion === 'CONFIRM');
    const run = (st) => { Run.start(c.id, st); Run.complete(c.id, null); return Store.get().lastResult; };
    const first = run('MEDIUM').xp;
    const reps = [1, 2, 3, 4, 5, 6].map(() => run('MEDIUM'));
    const stage = run('HARD');
    const stage2 = run('HARD');
    const s = Store.get();
    return { id: c.id, cxp: c.xp, first, reps: reps.map((r) => r.xp), no: reps.map((r) => r.repeatNo), stage: stage.xp, kind: stage.kind, stage2: stage2.xp, xp: s.xp, calc: computeProgress(s).xp, r: s.weekly[Group.weekKey()].r };
  });
  check('19.1', 'Wiederholen: 10 XP bis 5 pro Woche, danach 0', rep19.first === rep19.cxp && rep19.reps.join() === '10,10,10,10,10,0' && rep19.r === 7, JSON.stringify(rep19));
  check('19.2', 'Neue Stufe: halbe XP, gleiche Stufe nochmal zählt als Wiederholung', rep19.stage === Math.round(rep19.cxp / 2) && rep19.kind === 'stage' && rep19.stage2 === 0, JSON.stringify(rep19));
  check('19.3', 'Gespeicherte XP = berechnete XP', rep19.xp === rep19.calc && rep19.xp === rep19.cxp * 1.5 + 50, JSON.stringify(rep19));
  await go19('#/done/' + rep19.id);
  check('19.4', 'Erfolgsseite: Wochenlimit erreicht wird erklärt', /schon voll/.test(await p19.locator('#doneKind').innerText()));
  await p19.evaluate((id) => { Run.start(id, 'EASY'); Run.complete(id, null); }, rep19.id);
  await go19('#/done/' + rep19.id);
  const done19 = await p19.locator('.done-hero').innerText();
  check('19.5', 'Erfolgsseite: neue Stufe mit XP und drei Sternen', /\+\d+ XP/.test(done19) && await p19.locator('#doneKind .stars i.is-on').count() === 3, done19.slice(0, 200));
  await go19('#/challenges'); await openLib(p19);
  check('19.6', 'Karte in der Bibliothek zeigt Stufen-Sterne', await p19.locator(`[href="#/challenge/${rep19.id}"] .stars i.is-on`).count() === 3);

  /* Nr. 5 und 6: Kurve und Belohnungen */
  const curve19 = await p19.evaluate(() => {
    const old = (n) => { let t = 0; for (let i = 1; i < n; i++) t += Math.round(60 * Math.pow(1.08, i - 1)); return t; };
    let lower = true; for (let n = 2; n <= 50; n++) if (xpForLevel(n) > old(n)) lower = false;
    return { l50: xpForLevel(50), lower, av: CONFIG.avatars.filter((a) => a.level > 10).length, lvb: ['level-20', 'level-30', 'level-40', 'level-50'].every((id) => BADGES.some((b) => b.id === id)) };
  });
  check('19.7', 'Level 50 bei rund 8.700 XP, kein Level braucht mehr als früher', curve19.l50 < 9000 && curve19.l50 > 8000 && curve19.lower, JSON.stringify(curve19));
  check('19.8', 'Neue Avatare über Level 10 und Level-Badges bis 50', curve19.av >= 6 && curve19.lvb, JSON.stringify(curve19));
  const best19 = await p19.evaluate(() => { Store.update((s) => { s.cardBest = 'gold'; }); return [cardTier(1, 'gold').id, cardTier(30, 'gold').id, Store.get().cardBest]; });
  await go19('#/profile');
  check('19.9', 'Einmal erreichte Kartenstufe bleibt', best19.join() === 'gold,holo,gold' && (await p19.locator('#playerCard .pcard').getAttribute('data-tier')) === 'gold', best19.join());

  /* Nr. 16: Gruppen-Bonus */
  const grp19 = await p19.evaluate(() => {
    const code = Group.create('Bonus').code; const c = Group.weekChallenge(code);
    const before = Store.get().xp;
    Run.start(c.id, 'MEDIUM'); Run.complete(c.id, c.completion === 'CONFIRM' ? null : 5); const b1 = Store.get().lastResult.bonus || 0;
    Run.start(c.id, 'MEDIUM'); Run.complete(c.id, c.completion === 'CONFIRM' ? null : 5); const b2 = Store.get().lastResult.bonus || 0;
    const s = Store.get();
    return { b1, b2, g: s.weekly[Group.weekKey()].g, ok: s.xp === computeProgress(s).xp, inPool: WEEK_POOL.length, schn: WEEK_POOL.some((x) => x.schnupper), grow: s.xp - before };
  });
  check('19.10', 'Wochenchallenge der Gruppe: 20 Bonus-XP einmal pro Woche', grp19.b1 === 20 && grp19.b2 === 0 && grp19.g && grp19.ok, JSON.stringify(grp19));
  check('19.11', 'Schnupper-Challenges sind im Pool der Wochenchallenge', grp19.schn && grp19.inPool === 48, JSON.stringify(grp19));

  /* Nr. 17 und 13: neue Badges */
  check('19.12', 'Neue Badges: Drei Sterne, 5 Sterne-Challenges, Schnupper, Sportart komplett, Gruppe, Herausforderer', await p19.evaluate(() => ['alle-stufen', 'sterne-5', 'schnupper-5', 'sportart-komplett', 'gruppen-woche', 'herausforderer'].every((id) => BADGES.some((b) => b.id === id)) && !!Store.get().badges['alle-stufen'] && !!Store.get().badges['gruppen-woche']));

  /* G7: Entdecken nie leer */
  const rec19 = await p19.evaluate(() => { Store.update((s) => { visibleChallenges(s).forEach((c) => { s.completed[c.id] = s.completed[c.id] || { at: new Date().toISOString(), xp: c.xp, stages: { MEDIUM: true } }; }); }); return recommendations(Store.get(), 3).length; });
  await go19('#/discover');
  check('19.15', 'Alles erledigt: Empfehlungen mit offenen Stufen und Tipp zum Weitermachen', rec19 === 3 && await p19.locator('#allDoneTip').count() === 1, String(rec19));
  /* Migration und Sicherung */
  const san19 = await p19.evaluate(async () => { const r = await Backup.decode((await Backup.link(Store.get())).split('#/restore/')[1]); return { ok: r.ok, xp: r.state.xp, mine: computeProgress(Store.get()).xp, w: JSON.stringify(r.state.weekly) === JSON.stringify(Store.get().weekly), cb: r.state.cardBest }; });
  check('19.14', 'Sicherung behält Wiederholungs-XP und Kartenstufe', san19.ok && san19.xp === san19.mine && san19.w && san19.cb === 'gold', JSON.stringify(san19));
  const id19 = await p19.evaluate(() => CHALLENGES.find((x) => isCore(x)).id);
  const now19 = Date.now();
  const h19 = [0, 1, 2].map((i) => ({ id: id19, at: new Date(now19 - i * 6e4).toISOString(), repeat: i < 2, xp: i === 2 ? 40 : 0, stage: 'MEDIUM', value: null }));
  await p19.evaluate((d) => localStorage.setItem('reallife.v1', JSON.stringify(d)), { schemaVersion: 8, profile: { name: 'Alt19', sports: [], ageGroup: null }, xp: 300, completed: { [id19]: { at: h19[2].at, stages: { MEDIUM: true } } }, history: h19, badges: {}, active: null, lastResult: null, groups: {}, km: [] });
  await p19.reload(); await p19.waitForSelector('#view > *');
  const mig19 = await p19.evaluate(() => { const s = Store.get(); return { v: s.schemaVersion, r: Object.values(s.weekly).reduce((a, w) => a + w.r, 0), cb: s.cardBest, xp: s.xp, calc: computeProgress(s).xp }; });
  check('19.13', 'Spielstand Version 8 wird übernommen: Wiederholungen nachgezählt, Kartenstufe aus alter Kurve bleibt', mig19.v >= 9 && mig19.r === 2 && mig19.cb === 'silber' && mig19.xp === mig19.calc && mig19.xp >= 20, JSON.stringify(mig19));
  check('19.16', 'Keine Fehler in der Konsole (Phase 19)', err19.length === 0, err19.join(' | '));
  await c19.close();

  /* ---------- Phase 20: Bibliothek ---------- */
  const c20 = await browser.newContext({ viewport: { width: 320, height: 700 } });
  const p20 = await c20.newPage();
  const err20 = [];
  p20.on('pageerror', (e) => err20.push(e.message));
  p20.on('console', (m) => { if (m.type() === 'error') err20.push(m.text()); });
  const go20 = async (h) => { await p20.goto(BASE + h); await p20.waitForSelector('#view > *'); };
  await go20('#/discover');
  await p20.evaluate(() => { localStorage.clear(); localStorage.setItem('reallife.tour', '1'); }); await p20.reload(); await p20.waitForSelector('#view > *');

  /* Nr. 18: Technik & Geschick */
  const cat20 = await p20.evaluate(() => ({ keys: Object.keys(CONFIG.categories).join(), label: CONFIG.categories.GESCHICK, ok: CHALLENGES.every((c) => c.category in CONFIG.categories), n: CHALLENGES.filter((c) => c.category === 'GESCHICK').length }));
  check('20.1', 'Skills und Geschicklichkeit zusammen: 5 Kategorien, „Technik & Geschick“', !cat20.keys.includes('SKILLS') && cat20.label === 'Technik & Geschick' && cat20.ok && cat20.keys.split(',').length === 5, JSON.stringify(cat20));
  const fav20 = await p20.evaluate(() => Backup.sanitize({ app: 'reallife', format: 1, data: { schemaVersion: 9, profile: { name: 'Alt', favoriteCategory: 'SKILLS', sports: [], ageGroup: null }, completed: {}, history: [], badges: {} } }));
  check('20.2', 'Sicherung mit Lieblingskategorie „Skills“ wird zu „Technik & Geschick“', fav20.ok && fav20.state.profile.favoriteCategory === 'GESCHICK', JSON.stringify(fav20.state && fav20.state.profile));

  /* Nr. 12: Filter und Winter */
  const tag20 = await p20.evaluate(() => ({ bad: CHALLENGES.filter((c) => !['IN', 'OUT', 'ANY'].includes(c.where) || !['SOLO', 'GROUP', 'ANY'].includes(c.with) || typeof c.gear !== 'boolean').map((c) => c.id), untagged: CHALLENGES.filter((c) => !CHALLENGE_TAGS[c.id]).map((c) => c.id) }));
  check('20.3', 'Jede Challenge hat Ort, Mit wem und Material', !tag20.bad.length && !tag20.untagged.length, JSON.stringify(tag20));
  await go20('#/challenges');
  await p20.click('#libToggle'); await p20.click('#whereFilter [data-val="IN"]');
  const in20 = await p20.evaluate(() => [...document.querySelectorAll('.challenge-card')].map((a) => CHALLENGE_BY_ID[a.dataset.id].where));
  check('20.4', 'Filter Drinnen zeigt keine Draußen-Challenges', in20.length > 0 && !in20.includes('OUT'), in20.length + '');
  await p20.click('#withFilter [data-val="SOLO"]'); await p20.click('#withFilter [data-val="NONE"]');
  const solo20 = await p20.evaluate(() => [...document.querySelectorAll('.challenge-card')].map((a) => CHALLENGE_BY_ID[a.dataset.id]).map((c) => [c.where, c.with, c.gear]));
  check('20.5', 'Drinnen + Allein + Ohne Material kombiniert', solo20.length > 0 && solo20.every(([w, m, g]) => w !== 'OUT' && m !== 'GROUP' && !g), solo20.length + '');
  check('20.6', 'Bibliothek mit neuen Filtern passt auf 320 px', await p20.evaluate(() => document.documentElement.scrollWidth <= 320));
  await p20.click('#whereFilter [data-val="ALL"]'); await p20.click('#withFilter [data-val="ALL"]'); await p20.click('#withFilter [data-val="ALL"][data-group="gear"]');
  await go20('#/challenge/fi-kniebeugen');
  check('20.7', 'Detailseite zeigt Ort, Mit wem, Material', /Drinnen oder draußen/.test(await p20.locator('#tagChips').innerText()) && /Ohne Material/.test(await p20.locator('#tagChips').innerText()));
  const win20 = await p20.evaluate(() => {
    const s = Store.get();
    const w = recommendations(s, 3, new Date(2027, 0, 5));
    return { winter: w.every(indoorOk), n: w.length, isW: [isWinter(new Date(2027, 0, 5)), isWinter(new Date(2027, 6, 5)), isWinter(new Date(2027, 10, 1))].join() };
  });
  check('20.8', 'Im Winter nur Empfehlungen, die drinnen gehen (Nov. bis Feb.)', win20.winter && win20.n === 3 && win20.isW === 'true,false,true', JSON.stringify(win20));
  await go20('#/discover');
  check('20.9', 'Winter-Hinweis auf Entdecken passt zur Jahreszeit', (await p20.locator('#winterTip').count() === 1) === await p20.evaluate(() => isWinter()));

  /* Nr. 14: mehr Anzahl-Challenges */
  const cnt20 = await p20.evaluate(() => {
    const n = CHALLENGES.filter((c) => c.completion === 'COUNT').length;
    const c = CHALLENGE_BY_ID['sn-frisbee'];
    Run.start(c.id, 'MEDIUM'); Run.complete(c.id, 7);
    return { n, unit: c.unit, val: Store.get().completed[c.id].value };
  });
  await go20('#/progress/verlauf');
  check('20.10', '34 Challenges mit Anzahl (ab Phase 21), Wert landet in „Deine Werte“', cnt20.n === 34 && cnt20.val === 7 && /7 Fänge/.test(await p20.locator('#view').innerText()), JSON.stringify(cnt20));
  check('20.11', 'Version mit Cache und „Was ist neu“', await p20.evaluate(() => CONFIG.whatsNew.length === 3 && CONFIG.phase >= 20 && CONFIG.schemaVersion >= 10));
  check('20.12', 'Keine Fehler in der Konsole (Phase 20)', err20.length === 0, err20.join(' | '));
  await c20.close();

  /* ---------- Phase 21: Inhalte ---------- */
  const c21 = await browser.newContext({ viewport: { width: 320, height: 700 } });
  const p21 = await c21.newPage();
  const err21 = [];
  p21.on('pageerror', (e) => err21.push(e.message));
  p21.on('console', (m) => { if (m.type() === 'error') err21.push(m.text()); });
  const go21 = async (h) => { await p21.goto(BASE + h); await p21.waitForSelector('#view > *'); };
  await go21('#/discover');
  await p21.evaluate(() => { localStorage.clear(); localStorage.setItem('reallife.tour', '1'); }); await p21.reload(); await p21.waitForSelector('#view > *');

  const core21 = await p21.evaluate(() => {
    const core = CHALLENGES.filter(isCore);
    const gen = CHALLENGES.filter((c) => c.gen);
    return { core: core.length, gen: gen.length, genCore: gen.every(isCore), neutral: core.every((c) => !c.ages), indoor: core.filter(indoorOk).length, cats: [...new Set(core.map((c) => c.category))].length };
  });
  check('21.1', 'Kern: 34 Challenges plus 5 für Jung und Alt, für alle Altersgruppen, alle 5 Kategorien', core21.core === 39 && core21.gen === 5 && core21.genCore && core21.neutral && core21.cats === 5, JSON.stringify(core21));
  check('21.2', 'Im Kern gehen mindestens 18 Challenges auch drinnen (Winter)', core21.indoor >= 18, String(core21.indoor));
  await go21('#/challenges');
  await p21.click('.chip-filter[data-group="sport"][data-val="GEN"]');
  check('21.3', 'Filter „Jung & Alt“ zeigt die 5 Generationen-Challenges', await p21.locator('.challenge-card').count() === 5);
  await go21('#/challenge/gen-spiele-frueher');
  check('21.4', 'Detailseite zeigt „Für Jung und Alt“', /Für Jung und Alt/.test(await p21.locator('#tagChips').innerText()));
  /* Erwachsenen-Texte */
  await go21('#/challenge/ou-neuer-bolzplatz');
  const kid21 = await p21.evaluate(() => ({ h: document.querySelector('#view h1').textContent, g: document.querySelector('#stageGoal').textContent }));
  await p21.evaluate(() => Profile.save({ name: 'Erwachsen21', color: 0, favoriteCategory: null, ageGroup: 'ERWACHSEN' }));
  await go21('#/challenge/ou-neuer-bolzplatz');
  await p21.click('.stage-opt:has(input[value="EASY"])');
  const ad21 = await p21.evaluate(() => ({ h: document.querySelector('#view h1').textContent, g: document.querySelector('#stageGoal').textContent }));
  check('21.5', 'Erwachsen: eigener Titel und Stufentext, sonst die bisherigen', kid21.h === 'Neuer Spielort' && ad21.h === 'Neuer Bewegungsort' && /noch nie Sport gemacht/.test(ad21.g), JSON.stringify([kid21, ad21]));
  await go21('#/challenge/bw-draussen-30');
  check('21.6', 'Erwachsen: Beschreibung ohne Roller', !/Roller/.test(await p21.locator('#chDesc').innerText()) && /Garten/.test(await p21.locator('#chDesc').innerText()));
  check('21.7', 'Alle Erwachsenen-Texte zeigen auf vorhandene Stufen', await p21.evaluate(() => CHALLENGES.filter((c) => c.adult).length === 12 && CHALLENGES.filter((c) => c.adult).every((c) => Object.keys(c.adult.stages || {}).every((k) => k in CONFIG.stages))));
  /* Neue Anzahl-Challenge */
  const cnt21 = await p21.evaluate(() => { Run.start('ge-zielwurf', 'MEDIUM'); Run.complete('ge-zielwurf', 12); return Store.get().completed['ge-zielwurf'].value; });
  check('21.8', 'Zielwurf fragt Treffer ab', cnt21 === 12);
  check('21.9', 'Phase 21 oder neuer, Cache passt zur Version', await p21.evaluate(() => CONFIG.phase >= 21) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p21.evaluate(() => CONFIG.appVersion)}'`));
  check('21.10', 'Keine Fehler in der Konsole (Phase 21)', err21.length === 0, err21.join(' | '));
  await c21.close();

  /* ---------- Phase 22: Helden-Avatare ---------- */
  const c22 = await browser.newContext({ viewport: { width: 320, height: 700 } });
  const p22 = await c22.newPage();
  const err22 = [];
  p22.on('pageerror', (e) => err22.push(e.message));
  p22.on('console', (m) => { if (m.type() === 'error') err22.push(m.text()); });
  await p22.goto(BASE + '#/discover'); await p22.waitForSelector('#view > *');
  await p22.evaluate(() => { localStorage.clear(); localStorage.setItem('reallife.tour', '1'); });
  await p22.goto(BASE + '#/profile/edit'); await p22.reload(); await p22.waitForSelector('#avatarGrid');
  const h22 = await p22.evaluate(() => {
    const h = CONFIG.avatars.filter((a) => a.hero);
    return { n: h.length, free: h.filter((a) => !a.level).length, lv: h.filter((a) => a.level).map((a) => a.level).join(),
      ids: new Set(CONFIG.avatars.map((a) => a.id)).size === CONFIG.avatars.length,
      drawn: h.every((a) => { const s = document.querySelector(`#avatarGrid input[value="${a.id}"]`).parentNode.querySelector('svg.hero-svg'); return s && s.querySelectorAll('path').length > 15 && !/undefined|NaN/.test(s.outerHTML); }) };
  });
  check('22.1', '18 Heldenfiguren, 12 sofort frei, 6 ab Level 2 bis 45, Kennungen eindeutig', h22.n === 18 && h22.free === 12 && h22.lv === '2,7,12,18,35,45' && h22.ids, JSON.stringify(h22));
  check('22.2', 'Jede Heldenfigur ist in der Auswahl gezeichnet', h22.drawn);
  await p22.click('#avatarMore summary');
  check('22.3', 'Auswahl passt auf 320 px, Felder mind. 44 px', await p22.evaluate(() => document.documentElement.scrollWidth <= 320 && [...document.querySelectorAll('.avatar-opt:not([hidden])')].every((e) => { const r = e.getBoundingClientRect(); return r.width >= 44 && r.height >= 44; })));
  await p22.fill('#nameInput', 'Held22');
  await p22.locator('#avatarGrid label[title="Ninja"]').click();
  const live22 = await p22.locator('#avatarPreview .avatar.is-hero svg').count();
  await p22.click('#saveProfile'); await p22.waitForSelector('#playerCard'); await p22.goto(BASE + '#/profile/edit'); await p22.reload(); await p22.waitForSelector('#avatarGrid');
  check('22.4', 'Heldenfigur wählen: Karte zeigt sie sofort und nach dem Neuladen', live22 === 1 && await p22.locator('#avatarPreview .avatar.is-hero svg').count() === 1 && await p22.evaluate(() => Store.get().profile.avatar) === 'ninja');
  const s22 = await p22.evaluate(async () => {
    Profile.save({ name: 'Held22', color: 0, favoriteCategory: null, avatar: 'galaxieheldin' });
    const r = await Backup.decode((await Backup.link(Store.get())).split('#/restore/')[1]);
    return [Store.get().profile.avatar, r.ok && r.state.profile.avatar];
  });
  check('22.5', 'Gesperrte Heldenfigur wird nicht gespeichert, gewählte steckt in der Sicherung', s22.join() === 'ninja,ninja', s22.join());
  check('22.6', 'Phase 22 oder neuer, Cache passt zur Version', await p22.evaluate(() => CONFIG.phase >= 22) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p22.evaluate(() => CONFIG.appVersion)}'`));
  check('22.7', 'Keine Fehler in der Konsole (Phase 22)', err22.length === 0, err22.join(' | '));
  await c22.close();

  /* ---------- Phase 23: Eigenes Profilbild ---------- */
  const c23 = await browser.newContext({ viewport: { width: 320, height: 700 }, acceptDownloads: true });
  const p23 = await c23.newPage();
  const err23 = [];
  p23.on('pageerror', (e) => err23.push(e.message));
  p23.on('console', (m) => { if (m.type() === 'error') err23.push(m.text()); });
  const req23 = [];
  await p23.goto(BASE + '#/discover'); await p23.waitForSelector('#view > *');
  await p23.evaluate(() => { localStorage.clear(); localStorage.setItem('reallife.tour', '1'); });
  await p23.goto(BASE + '#/profile/edit'); await p23.reload(); await p23.waitForSelector('#avatarGrid');
  p23.on('request', (r) => { if (/^http/.test(r.url())) req23.push(r.method() + ' ' + r.url()); });
  /* Testbild: links rot, rechts blau, doppelt so breit wie hoch */
  const png23 = Buffer.from((await p23.evaluate(() => { const c = document.createElement('canvas'); c.width = 800; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#e00000'; g.fillRect(0, 0, 400, 400); g.fillStyle = '#0000e0'; g.fillRect(400, 0, 400, 400); return c.toDataURL('image/png'); })).split(',')[1], 'base64');
  const pick23 = () => p23.setInputFiles('#photoFile', { name: 'bild.png', mimeType: 'image/png', buffer: png23 });
  await p23.fill('#nameInput', 'Bild23');
  await p23.locator('#avatarGrid label[title="Ninja"]').click();
  await p23.click('#saveProfile'); await p23.waitForSelector('#playerCard'); await p23.goto(BASE + '#/profile/edit'); await p23.waitForSelector('#avatarGrid');
  await p23.setInputFiles('#photoFile', { name: 'kaputt.png', mimeType: 'image/png', buffer: Buffer.from('kein bild') });
  await p23.waitForFunction(() => document.querySelector('#photoError').textContent.length > 0);
  check('23.1', 'Datei, die kein Bild ist: verständliche Meldung, kein Zuschnitt', await p23.locator('#photoEdit').isHidden());
  await pick23(); await p23.waitForSelector('#photoEdit:not([hidden])');
  const px23 = () => p23.evaluate(() => { const c = document.querySelector('#photoCanvas'); const g = c.getContext('2d'); return [10, 310].map((x) => { const d = g.getImageData(x, 160, 1, 1).data; return d[0] > 128 ? 'rot' : 'blau'; }).join(); });
  const mid23 = await px23();
  const box23 = await p23.locator('#photoCanvas').boundingBox();
  await p23.mouse.move(box23.x + 40, box23.y + 100); await p23.mouse.down(); await p23.mouse.move(box23.x + 200, box23.y + 100, { steps: 4 }); await p23.mouse.up();
  const left23 = await px23();
  check('23.2', 'Zuschneiden: startet in der Mitte, Schieben ändert den Ausschnitt', mid23 === 'rot,blau' && left23 === 'rot,rot', mid23 + ' | ' + left23);
  check('23.3', 'Zuschnitt passt auf 320 px, Bedienelemente mind. 44 px', await p23.evaluate(() => document.documentElement.scrollWidth <= 320 && [...document.querySelectorAll('#photoEdit button, #photoEdit input, #pickPhoto')].every((e) => e.getBoundingClientRect().height >= 44)));
  const before23 = await p23.evaluate(() => localStorage.getItem(CONFIG.photoKey));
  await p23.click('#photoOk');
  const live23 = await p23.locator('#avatarPreview .avatar.is-photo img').count();
  await p23.reload(); await p23.waitForSelector('#avatarGrid');
  const saved23 = await p23.evaluate(() => ({ jpg: Photo.get().startsWith('data:image/jpeg;base64,'), len: Photo.get().length, av: Store.get().profile.avatar }));
  check('23.4', 'Vor „Bild speichern“ wird nichts abgelegt, danach zeigt die Karte das Bild, auch nach dem Neuladen', before23 === null && live23 === 1 && saved23.jpg && saved23.len < 100000 && await p23.locator('#avatarPreview .avatar.is-photo img').count() === 1 && await p23.locator('#photoOpt input').isChecked(), JSON.stringify(saved23));
  const leak23 = await p23.evaluate(async () => {
    const link = await Backup.link(Store.get());
    const dec = await Backup.decode(link.split('#/restore/')[1]);
    return { state: localStorage.getItem(CONFIG.storageKey).includes('data:image'), file: JSON.stringify(Backup.envelope(Store.get())).includes('data:image'), dec: JSON.stringify(dec).includes('data:image'), av: dec.state.profile.avatar, other: avatar(dec.state).includes('<img') };
  });
  check('23.5', 'Bild steckt nicht in Spielstand, Sicherungs-Link oder Datei; dort bleibt die Figur', !leak23.state && !leak23.file && !leak23.dec && !leak23.other && leak23.av === 'ninja', JSON.stringify(leak23));
  check('23.6', 'Beim Wählen und Speichern geht nichts ins Netz außer den App-Dateien', req23.every((r) => r.startsWith('GET ' + BASE.split('#')[0].replace(/[^/]*$/, ''))), req23.join(' '));
  check('23.7', 'Nur ein gültiges JPEG wird angezeigt', await p23.evaluate(() => { const k = CONFIG.photoKey, old = localStorage.getItem(k); localStorage.setItem(k, 'data:image/svg+xml,"><script>'); const r = Photo.get() === ''; localStorage.setItem(k, old); return r; }));
  await p23.fill('#nameInput', 'Bild23b'); await p23.click('#saveProfile'); await p23.waitForSelector('#playerCard'); await p23.goto(BASE + '#/profile/edit'); await p23.waitForSelector('#avatarGrid');
  const keep23 = await p23.evaluate(() => !!Photo.get());
  await p23.locator('#avatarGrid label[title="Ritter"]').click(); await p23.click('#saveProfile'); await p23.waitForSelector('#playerCard'); await p23.goto(BASE + '#/profile/edit'); await p23.waitForSelector('#avatarGrid');
  check('23.8', 'Anderes ändern behält das Bild, eine Figur speichern löscht es', keep23 && await p23.evaluate(() => localStorage.getItem(CONFIG.photoKey) === null && Store.get().profile.avatar === 'ritter'));
  const wipe23 = await p23.evaluate(() => {
    const put = () => Photo.set('data:image/jpeg;base64,AAAA'); const s = Store.get(); const r = [];
    put(); Store.replace(JSON.parse(JSON.stringify(s))); r.push(!!Photo.get());
    Store.replace(Object.assign(JSON.parse(JSON.stringify(s)), { uid: 'zzzz9999' })); r.push(!!Photo.get());
    put(); Store.reset(); r.push(!!Photo.get());
    return r.join();
  });
  check('23.9', 'Eigene Sicherung behält das Bild, fremder Stand und Zurücksetzen löschen es', wipe23 === 'true,false,false', wipe23);
  await p23.goto(BASE + '#/privacy'); await p23.waitForSelector('#privStored');
  const priv23 = await p23.locator('#view').innerText();
  check('23.10', 'Datenschutzseite erklärt das eigene Bild, keine alte Aussage „keine Fotos“', /Eigenes Profilbild/.test(priv23) && /keinem Link und in keiner Sicherung/.test(priv23) && !/keine Fotos/i.test(priv23 + fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')));
  check('23.11', 'Phase 23 oder neuer, Cache passt zur Version', await p23.evaluate(() => CONFIG.phase >= 23) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p23.evaluate(() => CONFIG.appVersion)}'`));
  check('23.12', 'Keine Fehler in der Konsole (Phase 23)', err23.length === 0, err23.join(' | '));
  await c23.close();

  /* ---------- Phase 24: Spielerkarte teilen ---------- */
  const c24 = await browser.newContext({ viewport: { width: 320, height: 700 }, acceptDownloads: true });
  const p24 = await c24.newPage();
  const err24 = [];
  p24.on('pageerror', (e) => err24.push(e.message));
  p24.on('console', (m) => { if (m.type() === 'error') err24.push(m.text()); });
  await p24.goto(BASE + '#/discover'); await p24.waitForSelector('#view > *');
  await p24.evaluate(() => { localStorage.clear(); localStorage.setItem('reallife.tour', '1'); });
  await p24.goto(BASE + '#/share'); await p24.reload(); await p24.waitForSelector('#view > *');
  check('24.1', 'Ohne Spitznamen: Hinweis statt Bild', await p24.locator('#shareNoName').count() === 1 && await p24.locator('#shareCardBtn').count() === 0);
  await p24.evaluate(() => Profile.save({ name: 'Karte24', color: 1, favoriteCategory: null, avatar: 'ninja' }));
  const req24 = [];
  p24.on('request', (r) => { if (/^http/.test(r.url())) req24.push(r.method() + ' ' + r.url()); });
  await p24.evaluate(() => { location.hash = '#/profile'; });
  await p24.click('#shareCardLink'); await p24.waitForSelector('#shareImg');
  await p24.waitForFunction(() => document.querySelector('#shareImg').naturalWidth > 0);
  const img24 = await p24.evaluate(() => { const i = document.querySelector('#shareImg'); return { w: i.naturalWidth, h: i.naturalHeight, alt: i.alt }; });
  check('24.2', 'Profil → „Karte teilen“ zeigt das fertige Bild, 1080 × 1350', img24.w === 1080 && img24.h === 1350 && /Karte24, Level 1/.test(img24.alt), JSON.stringify(img24));
  check('24.3', 'Seite passt auf 320 px, Knöpfe mind. 44 px', await p24.evaluate(() => document.documentElement.scrollWidth <= 320 && ['#shareCardBtn', '#saveCardBtn'].every((q) => document.querySelector(q).getBoundingClientRect().height >= 44)));
  await p24.evaluate(() => {
    window.__sent = [];
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { if (window.__abort) throw new DOMException('x', 'AbortError'); window.__sent.push([Object.keys(d).join(), d.files.length, d.files[0].type, d.files[0].name, d.files[0].size > 10000].join('|')); } });
  });
  await p24.click('#shareCardBtn'); await p24.waitForFunction(() => window.__sent.length > 0);
  const sent24 = await p24.evaluate(() => window.__sent.join(';'));
  check('24.4', 'Teilen-Menü bekommt genau ein PNG, sonst nichts', sent24 === 'files|1|image/png|reallife-spielerkarte.png|true', sent24);
  const res24 = await p24.evaluate(async () => { window.__abort = true; const b = await ShareCard.draw(Store.get()); return ShareCard.share(b); });
  await p24.evaluate(() => Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false }));
  const [dl24] = await Promise.all([p24.waitForEvent('download'), p24.click('#shareCardBtn')]);
  check('24.5', 'Ohne Teilen-Menü wird das Bild gespeichert, Abbrechen speichert nichts', res24 === 'aborted' && dl24.suggestedFilename() === 'reallife-spielerkarte.png', res24);
  const same24 = await p24.evaluate(async () => {
    const bytes = async () => [...new Uint8Array(await (await ShareCard.draw(Store.get())).arrayBuffer())].join();
    const a = await bytes();
    const c = document.createElement('canvas'); c.width = c.height = 320; const g = c.getContext('2d'); g.fillStyle = '#e00000'; g.fillRect(0, 0, 320, 320);
    const put = Photo.set(c.toDataURL('image/jpeg')) && !!Photo.get();
    const b = await bytes(); Photo.clear();
    Profile.save({ name: 'Karte24', color: 1, favoriteCategory: null, avatar: 'ritter' });
    return { put, same: a === b, differs: a !== await bytes() };
  });
  check('24.6', 'Eigenes Profilbild kommt nicht auf das Bild, die gewählte Figur schon', same24.put && same24.same && same24.differs, JSON.stringify(same24));
  const all24 = await p24.evaluate(async () => {
    const out = [];
    for (const [i, t] of CONFIG.cardTiers.entries()) for (const av of [null, 'fuchs', 'ritter']) {
      const s = JSON.parse(JSON.stringify(Store.get())); s.cardBest = t.id; s.profile.avatar = av; s.profile.name = 'W'.repeat(20);
      CHALLENGES.slice(0, i * 20).forEach((c) => { s.completed[c.id] = { at: '2026-12-01T10:00:00.000Z', xp: c.xp, stages: { EASY: 1 } }; });
      out.push((await ShareCard.draw(s)).size > 10000);
    }
    return out;
  });
  check('24.7', 'Alle 6 Kartenstufen mit Buchstabe, Emoji und Heldenfigur lassen sich zeichnen', all24.length === 18 && all24.every(Boolean));
  await p24.evaluate(() => { location.hash = '#/privacy'; }); await p24.waitForSelector('#privShared');
  check('24.8', 'Datenschutzseite nennt das Bild; Phase 24 oder neuer, Cache passt', /Spielerkarte als Bild/.test(await p24.locator('#privShared').innerText()) && await p24.evaluate(() => CONFIG.phase >= 24) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p24.evaluate(() => CONFIG.appVersion)}'`));
  check('24.9', 'Nichts geht ins Netz, keine Fehler in der Konsole (Phase 24)', req24.length === 0 && err24.length === 0, req24.concat(err24).join(' | '));
  await c24.close();

  /* ---------- Phase 25: eigenes Bild auf der geteilten Karte ---------- */
  const c25 = await browser.newContext({ viewport: { width: 320, height: 700 } });
  const p25 = await c25.newPage();
  const err25 = [];
  p25.on('pageerror', (e) => err25.push(e.message));
  p25.on('console', (m) => { if (m.type() === 'error') err25.push(m.text()); });
  await p25.goto(BASE + '#/discover'); await p25.waitForSelector('#view > *');
  const open25 = async () => { await p25.evaluate(() => { location.hash = '#/profile'; }); await p25.waitForSelector('#shareCardLink'); await p25.click('#shareCardLink'); await p25.waitForSelector('#shareCardBtn:not([disabled])'); };
  await p25.evaluate(() => Profile.save({ name: 'Bild25', color: 1, favoriteCategory: null, avatar: 'ninja', ageGroup: 'ERWACHSEN' }));
  await open25();
  check('25.1', 'Ohne eigenes Bild gibt es keinen Schalter', await p25.locator('#sharePhoto').count() === 0);
  await p25.evaluate(() => {
    const c = document.createElement('canvas'); c.width = c.height = 320; const g = c.getContext('2d'); g.fillStyle = '#00d000'; g.fillRect(0, 0, 320, 320); Photo.set(c.toDataURL('image/jpeg'));
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { window.__file = d.files[0]; } });
  });
  /* Was wirklich verschickt wird: Bildpunkt in der Mitte des Avatars (540, 400) der geteilten Datei */
  const sent25 = async () => {
    await p25.waitForSelector('#shareCardBtn:not([disabled])'); await p25.evaluate(() => { window.__file = null; }); await p25.click('#shareCardBtn'); await p25.waitForFunction(() => window.__file);
    return p25.evaluate(async () => { const b = await createImageBitmap(window.__file); const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d'); g.drawImage(b, 0, 0); const d = g.getImageData(540, 400, 1, 1).data; return d[1] > 180 && d[0] < 60 && d[2] < 60 ? 'bild' : 'figur'; });
  };
  await open25();
  const off25 = await p25.isChecked('#sharePhoto');
  const s25a = await sent25();
  check('25.2', 'Mit eigenem Bild: Schalter ist aus, verschickt wird die Figur', !off25 && s25a === 'figur', s25a);
  await p25.check('#sharePhoto');
  const s25b = await sent25(); const alt25 = await p25.getAttribute('#shareImg', 'alt');
  await p25.uncheck('#sharePhoto');
  const s25c = await sent25();
  await p25.check('#sharePhoto'); await p25.uncheck('#sharePhoto'); await p25.check('#sharePhoto');
  const s25d = await sent25();
  check('25.3', 'Einschalten nimmt das eigene Bild mit, Ausschalten wieder heraus, auch bei schnellem Umschalten', s25b === 'bild' && /mit eigenem Bild/.test(alt25) && s25c === 'figur' && s25d === 'bild', [s25b, s25c, s25d].join());
  const adult25 = await p25.locator('#sharePhotoHint').innerText();
  await p25.evaluate(() => Store.update((s) => { s.profile.ageGroup = 'KIND'; }));
  await open25();
  check('25.4', 'Beim nächsten Öffnen wieder aus; Eltern-Hinweis nur bei Kind und Jugend', !await p25.isChecked('#sharePhoto') && !/Eltern/.test(adult25) && /Eltern/.test(await p25.locator('#sharePhotoHint').innerText()));
  const fit25 = await p25.evaluate(() => document.documentElement.scrollWidth <= 320 && document.querySelector('label[for="sharePhoto"]').getBoundingClientRect().height >= 44);
  await p25.evaluate(() => { location.hash = '#/privacy'; }); await p25.waitForSelector('#privShared');
  const priv25 = await p25.locator('#view').innerText();
  check('25.5', 'Passt auf 320 px; Datenschutzseite erklärt das Einschalten und sagt nicht mehr „nie dabei“', fit25 && /bei „Karte teilen“ selbst einschaltest/.test(priv25) && !/nie dabei/i.test(priv25));
  check('25.6', 'Keine Fehler in der Konsole (Phase 25)', err25.length === 0, err25.join(' | '));
  await c25.close();

  /* ---------- Phase 26: Sicherungsbereich im Profil ---------- */
  const c26 = await browser.newContext({ viewport: { width: 320, height: 740 } });
  await c26.grantPermissions(['clipboard-read', 'clipboard-write']);
  const p26 = await c26.newPage();
  const err26 = [];
  p26.on('pageerror', (e) => err26.push(e.message));
  p26.on('console', (m) => { if (m.type() === 'error') err26.push(m.text()); });
  await p26.goto(BASE + '#/profile/backup'); await p26.waitForSelector('#backupCard');
  const state26 = () => p26.getAttribute('#backupStatus', 'data-state');
  const st26 = [await state26()];
  await p26.evaluate(() => { Run.start('bw-draussen-30', 'MEDIUM'); Run.complete('bw-draussen-30', null); });
  st26.push(await state26());
  await p26.click('#copyBackup'); await p26.waitForFunction(() => Store.get().backup.lastAt);
  await p26.waitForSelector('#backupStatus[data-state="ok"]'); st26.push(await state26());
  await p26.evaluate(() => Store.update((s) => { for (let i = 0; i < 10; i++) s.history.unshift({ id: 'bw-draussen-30', at: new Date(Date.now() + 1000).toISOString(), repeat: true, xp: 0, stage: 'MEDIUM' }); }));
  st26.push(await state26());
  check('26.1', 'Status: nichts zu sichern, noch nicht gesichert, gesichert (sofort nach dem Kopieren), wieder fällig', st26.join() === 'empty,never,ok,due' && /10 neue Einträge/.test(await p26.locator('#backupStatus').innerText()), st26.join());
  const parts26 = await p26.evaluate(() => ['#backupSave #sendBackup', '#backupSave #fileBackup', '#backupSave #copyBackup', '#backupLoad #pickRestore', '#backupLoad #pasteForm'].every((q) => document.querySelector(q)) && document.querySelectorAll('#backupCard .btn-primary').length === 1);
  check('26.2', 'Sichern und Laden sind getrennt, nur ein Hauptknopf', parts26);
  const closed26 = !await p26.isVisible('#pasteInput') && !await p26.isVisible('#twoPhones');
  await p26.focus('#pasteMore summary'); await p26.keyboard.press('Enter');
  await p26.click('#backupMore summary');
  check('26.3', 'Link einfügen und „Gut zu wissen“ sind zugeklappt und öffnen per Tastatur und Tippen', closed26 && await p26.isVisible('#pasteInput') && await p26.isVisible('#twoPhones'));
  check('26.4', 'Passt auf 320 px, Knöpfe und Aufklapper mind. 44 px', await p26.evaluate(() => document.documentElement.scrollWidth <= 320 && [...document.querySelectorAll('#backupCard .btn, #backupCard summary')].every((e) => e.getBoundingClientRect().height >= 44)));
  await p26.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('nein')) } }));
  await p26.click('#copyBackup'); await p26.waitForSelector('#toastHost .toast:has-text("Kopieren ging nicht")');
  check('26.5', 'Kopieren fehlgeschlagen: Hinweis ohne Erfolgshäkchen', await p26.locator('#toastHost .toast.is-success').count() === 0);
  check('26.6', 'Phase 26 oder neuer, Cache passt, keine Fehler in der Konsole (Phase 26)', await p26.evaluate(() => CONFIG.phase >= 26) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p26.evaluate(() => CONFIG.appVersion)}'`) && err26.length === 0, err26.join(' | '));
  await c26.close();

  /* ---------- Phase 27: Vereinswappen ---------- */
  const c27 = await browser.newContext({ viewport: { width: 320, height: 740 } });
  const p27 = await c27.newPage();
  const err27 = [];
  p27.on('pageerror', (e) => err27.push(e.message));
  p27.on('console', (m) => { if (m.type() === 'error') err27.push(m.text()); });
  const crest27 = (q) => p27.evaluate(async (sel) => {
    const i = document.querySelector(sel);
    if (!i) return 'fehlt';
    await i.decode();
    const r = i.getBoundingClientRect();
    return i.naturalWidth > 0 && r.width > 20 && r.height > 20 && getComputedStyle(i).objectFit === 'contain' ? 'ok' : 'falsch';
  }, q);
  await p27.goto(BASE + '#/tutorial/1'); await p27.waitForSelector('#tour');
  check('27.1', 'Wappen in der Begrüßung', await crest27('.tour-art img.crest') === 'ok');
  await p27.evaluate(() => { localStorage.setItem('reallife.tour', '1'); Profile.save({ name: 'Wappen27', color: 1, favoriteCategory: null, avatar: 'ritter' }); location.hash = '#/profile'; });
  await p27.waitForSelector('#clubFoot');
  const spots27 = [await crest27('#topCrest img.crest'), await crest27('#playerCard img.crest'), await crest27('#clubFoot img.crest')];
  check('27.2', 'Wappen in Kopfzeile, Spielerkarte und Profil', spots27.every((v) => v === 'ok'), spots27.join());
  const lay27 = await p27.evaluate(() => {
    const box = (q) => document.querySelector(q).getBoundingClientRect();
    const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const c = box('#playerCard .pcard-crest');
    return { wide: document.documentElement.scrollWidth <= 320, av: !hit(c, box('#playerCard .avatar')), tier: !hit(c, box('#playerCard .pcard-tier')), pill: !hit(box('.brand'), box('#xpPill')) };
  });
  check('27.3', 'Passt auf 320 px, Wappen verdeckt weder Avatar noch Kartenstufe', Object.values(lay27).every(Boolean), JSON.stringify(lay27));
  const alt27 = await p27.evaluate(() => [document.querySelector('#topCrest img').alt, document.querySelector('#clubFoot img').alt, document.querySelector('#playerCard .pcard-crest').alt].join('|'));
  check('27.4', 'Vorlesetext nennt den Verein, auf der Karte ist das Wappen nur Schmuck', alt27 === 'Vereinswappen FSV 1966 Zöbingen|Vereinswappen FSV 1966 Zöbingen|', alt27);
  const share27 = await p27.evaluate(async () => {
    const b = await createImageBitmap(await ShareCard.draw(Store.get()));
    const c = document.createElement('canvas'); c.width = b.width; c.height = b.height;
    const g = c.getContext('2d'); g.drawImage(b, 0, 0);
    const d = g.getImageData(850, 212, 114, 130).data;
    let white = 0, black = 0;
    for (let i = 0; i < d.length; i += 4) { const m = d[i] + d[i + 1] + d[i + 2]; if (m > 720) white++; if (m < 24) black++; }
    return { white, black };
  });
  check('27.5', 'Geteiltes Bild enthält das Wappen (Schwarz und Weiß unter der Kartenstufe)', share27.white > 2000 && share27.black > 1000, JSON.stringify(share27));
  check('27.6', 'Phase 27 oder neuer, Cache passt, keine Fehler in der Konsole (Phase 27)', await p27.evaluate(() => CONFIG.phase >= 27) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p27.evaluate(() => CONFIG.appVersion)}'`) && err27.length === 0, err27.join(' | '));
  await c27.close();

  /* ---------- Phase 28: Suche in der Bibliothek ---------- */
  const c28 = await browser.newContext({ viewport: { width: 320, height: 740 } });
  const p28 = await c28.newPage();
  const err28 = [];
  p28.on('pageerror', (e) => err28.push(e.message));
  p28.on('console', (m) => { if (m.type() === 'error') err28.push(m.text()); });
  const ids28 = () => p28.$$eval('#libResults .challenge-card', (l) => l.map((e) => e.dataset.id));
  const q28 = async (q) => { await p28.fill('#libQ', q); return ids28(); };
  await p28.goto(BASE + '#/challenges'); await p28.waitForSelector('#libQ');
  const all28 = (await ids28()).length;
  await p28.click('#libQ'); await p28.keyboard.type('wandsitzen');
  check('28.1', 'Tippen filtert sofort, das Feld behält den Fokus', (await ids28()).join() === 'fi-wandsitzen' && all28 > 1 && await p28.evaluate(() => document.activeElement.id === 'libQ') && /1 Treffer für „wandsitzen“/.test(await p28.locator('#libCount').innerText()));
  const uml28 = [await q28('LIEGESTÜTZ'), await q28('liegestutz'), await q28('liegestuetz')].map((l) => l.join());
  const word28 = await q28('hand andere');
  check('28.2', 'Groß/klein, Umlaute und Reihenfolge der Wörter sind egal', uml28[0].includes('fi-liegestuetz') && new Set(uml28).size === 1 && word28[0] === 'ge-andere-hand', JSON.stringify([uml28, word28]));
  const rank28 = await p28.evaluate(() => {
    const t = Search.terms('rad'), sc = CHALLENGES.map((c) => Search.score(c, t));
    const found = Search.find(CHALLENGES, 'rad').map((c) => Search.score(c, t));
    const only = Object.assign({}, CHALLENGES[0], { title: 'X', description: 'Bleib gerade stehen.', steps: ['Gerade.'], stages: null, adult: null });
    return { sorted: found.every((n, i) => !i || found[i - 1] >= n), n: found.length === sc.filter(Boolean).length && found.length > 0, gerade: Search.score(only, t) };
  });
  check('28.3', 'Treffer im Titel zuerst, „rad“ findet nicht „gerade“', rank28.sorted && rank28.n && rank28.gerade === 0, JSON.stringify(rank28));
  await q28('wandsitzen'); 
  const fold28 = [await p28.isVisible('#libFilters'), (await p28.locator('#libResults .challenge-card').first().boundingBox()).y < 420];
  await p28.click('#libToggle'); await p28.click('.chip-filter[data-val="OUTDOOR"]');
  fold28.push(await p28.isVisible('#libFilters'), /\(1\)/.test(await p28.locator('#libToggle').innerText()));
  const hid28 = [(await ids28()).length, await p28.inputValue('#libQ'), await p28.locator('#libReset').count()];
  await p28.click('#libReset');
  check('28.4', 'Suche und Filter wirken zusammen; „Ohne Filter suchen“ zeigt ausgeblendete Treffer', hid28.join() === '0,wandsitzen,1' && (await ids28()).join() === 'fi-wandsitzen' && await p28.locator('#libReset').count() === 0, hid28.join());
  await q28('tennis');
  const oth28 = await p28.locator('#libOther').innerText();
  await p28.evaluate(() => Store.update((s) => { s.profile.sports = ['TENNIS']; }));
  await p28.waitForFunction(() => document.querySelectorAll('#libResults [data-id^="te-"]').length > 0);
  check('28.5', 'Hinweis auf nicht gewählte Sportart, verschwindet nach der Wahl', /Tennis \(10\)/.test(oth28) && await p28.locator('#libOther').count() === 0 && (await ids28()).filter((i) => i.startsWith('te-')).length === 10, oth28);
  const none28 = await q28('<b>xyz'); const txt28 = await p28.locator('#libResults').innerText();
  const odd28 = (await q28('???')).length;
  await p28.click('#libClear');
  check('28.6', 'Kein Treffer: Hinweis, Eingabe bleibt reiner Text; × leert die Suche', none28.length === 0 && odd28 === 0 && /<b>xyz/.test(txt28) && /Nichts gefunden/.test(txt28) && Number((await p28.innerText('#libCount')).split(' ')[0]) > all28 && !await p28.isVisible('#libClear') && await p28.evaluate(() => document.activeElement.id === 'libQ'));
  await q28('wandsitzen'); await p28.click('#libResults .challenge-card'); await p28.waitForSelector('#stageGoal'); await p28.goBack(); await p28.waitForSelector('#libQ');
  const back28 = await p28.inputValue('#libQ');
  await p28.evaluate(() => { location.hash = '#/discover'; }); await p28.click('.cat-tile[data-cat="FITNESS"]'); await p28.waitForSelector('#libQ');
  check('28.7', 'Suche bleibt nach „Zurück“ stehen, eine Kategorie-Kachel startet ohne Suche', back28 === 'wandsitzen' && await p28.inputValue('#libQ') === '' && (await ids28()).length > 1, back28);
  const syn28 = {};
  for (const w of ['Balance', 'joggen', 'Fahrrad', 'wandern', 'Oma', 'Seil']) syn28[w] = await p28.evaluate((w) => Search.find(CHALLENGES, w).length, w);
  check('28.10', 'Beim Suchen sind die Filter eingeklappt (Treffer oberhalb der Tastatur), aufklappbar mit Zahl der aktiven', fold28.join() === 'false,true,true,true', fold28.join());
  check('28.11', 'Andere Wörter für dasselbe finden Treffer', Object.values(syn28).every((n) => n > 0), JSON.stringify(syn28));
  await q28('ball');
  check('28.8', 'Passt auf 320 px, Feld und × mind. 44 px, Schrift 16 px', await p28.evaluate(() => { const h = (q) => document.querySelector(q).getBoundingClientRect().height >= 44; return document.documentElement.scrollWidth <= 320 && h('#libQ') && h('#libClear') && h('#libToggle') && parseFloat(getComputedStyle(document.querySelector('#libQ')).fontSize) >= 16; }));
  check('28.9', 'Phase 28 oder neuer, Cache passt, keine Fehler in der Konsole (Phase 28)', await p28.evaluate(() => CONFIG.phase >= 28) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p28.evaluate(() => CONFIG.appVersion)}'`) && err28.length === 0, err28.join(' | '));
  await p28.setViewportSize({ width: 390, height: 844 });
  if (process.env.SHOT) await p28.screenshot({ path: process.env.SHOT });
  await c28.close();

  /* ---------- Phase 29: Kurzer Gruppenwand-Link ---------- */
  const c29 = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Berlin' });
  await c29.grantPermissions(['clipboard-read', 'clipboard-write']);
  await c29.addInitScript(() => { try { delete Navigator.prototype.share; } catch (e) {} });
  const p29 = await c29.newPage();
  const err29 = [];
  p29.on('pageerror', (e) => err29.push(e.message));
  p29.on('console', (m) => { if (m.type() === 'error') err29.push(m.text()); });
  await p29.goto(BASE + '#/groups'); await p29.waitForSelector('#createGroup');
  const s29 = await p29.evaluate(async () => {
    Profile.save({ name: 'Jörg', color: 0, favoriteCategory: null });
    const g = Group.create('Müller & Söhne').code;
    const wc = Group.weekChallenge(g);
    Run.start(wc.id, 'HARD'); Run.complete(wc.id, wc.completion === 'CONFIRM' ? null : 2);
    await Group.shareDone(g);
    const h = Group.selfDone(Store.get(), g);
    const old = Invite.enc({ v: 1, r: 1, g, m: 'Müller & Söhne', w: Group.weekKey(), c: wc.id, s: 'HARD', n: 'Jörg', u: Store.get().uid, t: h.at });
    return { g, id: wc.id, title: wc.title, uid: Store.get().uid, wk: Group.weekKey(), day: new Date(h.at).toDateString(), text: await navigator.clipboard.readText(), old };
  });
  const url29 = s29.text.slice(s29.text.indexOf('http'));
  const code29 = url29.split('#/w/')[1];
  const oldUrl29 = BASE + '#/wall/' + s29.old;
  check('29.1', 'Kurzer Link ohne index.html, höchstens halb so lang wie bisher (ab #)', !!code29 && !url29.includes('index.html') && url29.slice(url29.indexOf('#')).length * 2 <= oldUrl29.slice(oldUrl29.indexOf('#')).length, `${oldUrl29.length} → ${url29.length} Zeichen`);
  check('29.2', 'Kurzer Text mit Spitzname, Challenge und Gruppe', s29.text === `Geschafft! 💪 Jörg hat „${s29.title}“ gemeistert. Für die Gruppenwand von „Müller & Söhne“ hier tippen: ${url29}`, s29.text);
  const r29 = await p29.evaluate(([c, o]) => { const a = Group.readWall(c), b = Group.readWall(o); return { a, b, day: new Date(a.t).toDateString() }; }, [code29, s29.old]);
  check('29.3', 'Kurzer und alter Link ergeben dasselbe (Umlaute, Woche, Stufe, Kennung, Tag)', ['ok', 'g', 'name', 'w', 'c', 's', 'n', 'u'].every((k) => r29.a[k] === r29.b[k]) && r29.a.n === 'Jörg' && r29.a.name === 'Müller & Söhne' && r29.a.u === s29.uid && r29.a.w === s29.wk && r29.a.c === s29.id && r29.day === s29.day, JSON.stringify(r29));
  const d29 = await p29.evaluate((c) => {
    const bad = []; for (let i = 0; i < c.length; i++) { if (Group.readWall(c.slice(0, i)).ok) bad.push('kurz' + i); const x = c.slice(0, i) + (c[i] === 'a' ? 'b' : 'a') + c.slice(i + 1); if (Group.readWall(x).ok) bad.push('falsch' + i); }
    return bad;
  }, code29);
  check('29.4', 'Abgeschnittene und veränderte Links werden erkannt (2 Prüfzeichen, Zufallstreffer 1 zu 1296)', d29.length <= 3, d29.join());
  const keys29 = await p29.evaluate(() => { const h = (s) => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); } return (x >>> 0) % 46656; }; return [new Set(CHALLENGES.map((c) => h(c.id))).size, CHALLENGES.length]; });
  check('29.5', 'Jede Challenge hat ein eigenes Kürzel im Link', keys29[0] === keys29[1], keys29.join('/'));
  const f29 = await browser.newContext(); const o29 = await f29.newPage();
  o29.on('pageerror', (e) => err29.push(e.message));
  await o29.goto(url29); await o29.waitForSelector('#wallJoin'); await o29.click('#wallJoin'); await o29.waitForSelector('#wallStatus[data-status="added"]');
  await o29.goto(oldUrl29); await o29.waitForSelector('#wallStatus[data-status="known"]').catch(() => {});
  const w29 = await o29.evaluate((g) => ({ st: document.querySelector('#wallStatus').dataset.status, n: Store.get().groups[g].wall[Group.weekKey()].length, name: Store.get().groups[g].name }), s29.g);
  check('29.6', 'Kurzer Link füllt die Gruppenwand, der alte Link derselben Person zählt nicht doppelt', w29.st === 'known' && w29.n === 1 && w29.name === 'Müller & Söhne', JSON.stringify(w29));
  await f29.close();
  check('29.7', 'Phase 29 oder neuer, Cache passt, keine Fehler in der Konsole (Phase 29)', await p29.evaluate(() => CONFIG.phase >= 29) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p29.evaluate(() => CONFIG.appVersion)}'`) && err29.length === 0, err29.join(' | '));
  await c29.close();

  /* ---------- Phase 30: Jubel und Konfetti ---------- */
  const c30 = await browser.newContext({ viewport: { width: 320, height: 740 } });
  const p30 = await c30.newPage();
  const err30 = [];
  p30.on('pageerror', (e) => err30.push(e.message));
  p30.on('console', (m) => { if (m.type() === 'error') err30.push(m.text()); });
  await p30.goto(BASE + '#/discover'); await p30.waitForSelector('#view > *');
  const id30 = await p30.evaluate(() => CHALLENGES.find((c) => c.completion === 'CONFIRM').id);
  const do30 = async (p) => {
    await p.evaluate((id) => { Run.start(id, 'EASY'); location.hash = '#/run'; }, id30);
    await p.waitForSelector('#finishForm');
    await p.click('#finishBtn'); await p.waitForSelector('.done-hero');
  };
  const on30 = () => p30.evaluate(() => !!Party.out);
  const conf30 = () => p30.locator('#confetti').count();
  await do30(p30);
  await p30.waitForFunction(() => !!Party.out, null, { timeout: 3000 }).catch(() => {});
  const first30 = [await conf30(), await on30()];
  const drawn30 = await p30.waitForFunction(() => { const c = document.querySelector('#confetti'); return c && c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v) => v > 0); }, null, { timeout: 3000 }).then(() => true, () => false);
  const top30 = await p30.evaluate(() => { const c = document.querySelector('#confetti'); return getComputedStyle(c).pointerEvents === 'none' && c.getAttribute('aria-hidden') === 'true' && document.documentElement.scrollWidth <= 320; });
  check('30.1', 'Abschließen startet Konfetti und Jubel-Ton', first30.join() === '1,true' && drawn30, first30.join() + ',' + drawn30);
  check('30.2', 'Konfetti blockiert kein Tippen, ist für Vorlesen unsichtbar, passt auf 320 px', top30);
  if (process.env.SHOT30) await p30.screenshot({ path: process.env.SHOT30 });
  await p30.waitForFunction(() => !document.querySelector('#confetti'), null, { timeout: 6000 }).catch(() => {});
  const gone30 = await conf30();
  await p30.reload(); await p30.waitForSelector('.done-hero');
  const again30 = [await conf30(), await on30()];
  await p30.evaluate(() => { location.hash = '#/discover'; }); await p30.waitForSelector('.cat-tile'); await p30.goBack(); await p30.waitForSelector('.done-hero');
  again30.push(await conf30(), await on30());
  check('30.3', 'Konfetti verschwindet von selbst; kein neuer Jubel beim Neuladen oder Zurückgehen', gone30 === 0 && again30.join() === '0,false,0,false', gone30 + ' / ' + again30.join());
  await do30(p30);
  const rep30 = await conf30();
  await p30.evaluate(() => { location.hash = '#/discover'; }); await p30.waitForSelector('.cat-tile');
  check('30.4', 'Auch bei Wiederholung; beim Verlassen der Seite hören Konfetti und Ton auf', rep30 === 1 && await conf30() === 0 && !await on30());
  await do30(p30); await p30.waitForFunction(() => !!Party.out, null, { timeout: 3000 }).catch(() => {});
  const tall30 = (await p30.locator('#soundBtn').boundingBox()).height;
  await p30.click('#soundBtn');
  const off30 = [await on30(), await p30.locator('#soundBtn').innerText()];
  await p30.reload(); await p30.waitForSelector('.done-hero');
  await do30(p30); off30.push(await conf30(), await p30.evaluate(() => Party.ctx === null));
  check('30.5', 'Ton direkt ausschaltbar, bleibt nach Neuladen aus, Konfetti bleibt', off30.join() === 'false,Jubel-Ton einschalten,1,true' && tall30 >= 44, off30.join() + ` (${tall30} px)`);
  await p30.goto(BASE + '#/profile/settings'); await p30.waitForSelector('#soundOpt');
  const prof30 = [await p30.isChecked('#soundOpt')];
  await p30.click('#soundOpt'); prof30.push(await p30.evaluate(() => Party.soundOn()));
  await p30.click('#soundOpt'); prof30.push(await p30.evaluate(() => Party.soundOn()));
  const inSave30 = await p30.evaluate(() => /sound/i.test(localStorage.getItem(CONFIG.storageKey)));
  await p30.evaluate(() => Store.reset()); prof30.push(await p30.evaluate(() => Party.soundOn()));
  check('30.6', 'Schalter im Profil, nicht im Spielstand, Zurücksetzen löscht die Einstellung', prof30.join() === 'false,true,false,true' && !inSave30, prof30.join());
  const cR = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const pR = await cR.newPage();
  await pR.goto(BASE + '#/discover'); await pR.waitForSelector('#view > *'); await do30(pR);
  await pR.waitForFunction(() => !!Party.out, null, { timeout: 3000 }).catch(() => {});
  check('30.7', '„Bewegung reduzieren“: kein Konfetti, Ton bleibt', await pR.locator('#confetti').count() === 0 && await pR.evaluate(() => !!Party.out));
  await cR.close();
  const wave30 = await p30.evaluate(async () => {
    const out = [];
    for (const big of [false, true]) {
      const c = new OfflineAudioContext(1, 44100 * 4, 44100);
      const len = Party.compose(c, c.destination, big);
      const d = (await c.startRendering()).getChannelData(0);
      let peak = 0, sum = 0, tail = 0;
      const n = Math.floor(len * 44100);
      for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; if (i < n) sum += v * v; if (i > n + 13230 && v > tail) tail = v; }
      out.push({ len, peak: +peak.toFixed(2), rms: +Math.sqrt(sum / n).toFixed(3), tail: +tail.toFixed(4) });
    }
    return out;
  });
  check('30.8', 'Jubel ist hörbar, übersteuert nicht und endet nach höchstens 3 Sekunden', wave30.every((w) => w.len <= 3 && w.peak > 0.15 && w.peak < 1 && w.rms > 0.03 && w.tail < 0.01), JSON.stringify(wave30));
  const mute30 = await p30.evaluate((id) => {
    const a = window.AudioContext; window.AudioContext = window.webkitAudioContext = undefined;
    try { Party.ctx = null; Party.arm(id); Party.start(id); return !!document.querySelector('#confetti'); } catch (e) { return String(e); } finally { Party.stop(); window.AudioContext = a; }
  }, id30);
  check('30.9', 'Browser ohne Web Audio: Konfetti kommt trotzdem, kein Fehler', mute30 === true, mute30);
  check('30.10', 'Phase 30 oder neuer, Cache passt, keine Fehler in der Konsole (Phase 30)', await p30.evaluate(() => CONFIG.phase >= 30) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p30.evaluate(() => CONFIG.appVersion)}'`) && err30.length === 0, err30.join(' | '));
  await c30.close();

  /* ---------- Phase 31: Alle Links kurz ---------- */
  const c31 = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Berlin' });
  await c31.grantPermissions(['clipboard-read', 'clipboard-write']);
  await c31.addInitScript(() => { try { delete Navigator.prototype.share; } catch (e) {} });
  const p31 = await c31.newPage();
  const err31 = [];
  p31.on('pageerror', (e) => err31.push(e.message));
  p31.on('console', (m) => { if (m.type() === 'error') err31.push(m.text()); });
  await p31.goto(BASE + '#/groups'); await p31.waitForSelector('#createGroup');
  const s31 = await p31.evaluate(async () => {
    const clip = async () => { const t = await navigator.clipboard.readText(); return t.slice(t.indexOf('http')); };
    const g = Group.create('Müller & Söhne').code;
    await Group.shareInvite(g); const anon = await clip();
    Profile.save({ name: 'Jörg', color: 0, favoriteCategory: null });
    const uid = Store.get().uid, id = CHALLENGES[0].id, t = new Date().toISOString();
    await Group.shareInvite(g); const join = await clip();
    await Invite.send(id, 'HARD'); const inv = await clip();
    const i = Object.keys(Store.get().invites.sent)[0];
    Store.update((x) => { x.invites.received.abcd1234 = { id, stage: 'EASY', from: 'Ben', at: t, answeredAt: null }; });
    await Invite.answer('abcd1234'); const rep = await clip();
    const code = (u) => u.split('#/')[1].slice(2);
    const old = { inv: Invite.enc({ v: 1, i, c: id, s: 'HARD', n: 'Jörg', u: uid, t }), rep: Invite.enc({ v: 1, r: 1, i: 'abcd1234', c: id, s: 'EASY', n: 'Jörg', u: uid, t }), join: Invite.enc({ v: 1, g, m: 'Müller & Söhne', n: 'Jörg' }) };
    const cut = (o) => { const x = o.inv || o.rep || o; const y = Object.assign({}, x); if (y.t) y.t = new Date(y.t).toDateString(); return JSON.stringify(y); };
    const bad = [];
    [['inv', Invite.readInvite, inv], ['rep', Invite.readReply, rep], ['join', Group.readJoin, join]].forEach(([k, f, u]) => {
      const c = code(u);
      for (let n = 0; n < c.length; n++) { if (f(c.slice(0, n)).ok) bad.push(k + ' kurz ' + n); if (f(c.slice(0, n) + (c[n] === 'a' ? 'b' : 'a') + c.slice(n + 1)).ok) bad.push(k + ' falsch ' + n); }
    });
    return { g, id, i, anon, join, inv, rep, old, bad,
      same: [cut(Invite.readInvite(code(inv))) === cut(Invite.readInvite(old.inv)), cut(Invite.readReply(code(rep))) === cut(Invite.readReply(old.rep)), cut(Group.readJoin(code(join))) === cut(Group.readJoin(old.join))],
      ok: [Invite.readInvite(code(inv)).ok, Invite.readReply(code(rep)).ok, Group.readJoin(code(join)).name === 'Müller & Söhne', Group.readJoin(code(anon)).ok && Group.readJoin(code(anon)).by === null],
      mixed: Invite.readReply(code(inv)).ok || Invite.readInvite(code(rep)).ok,
      wall29: Group.readWall('g22c9oMXVNCF77lx499fd3vTWljaGEKVGhlIE1hcmNoaWVz') };
  });
  const len31 = [['h', s31.inv, 'invite/' + s31.old.inv], ['a', s31.rep, 'reply/' + s31.old.rep], ['g', s31.join, 'join/' + s31.old.join]].map(([k, u, o]) => ({ k, n: u.split('#/')[1].length, o: o.length, ok: u.includes('/#/' + k + '/') && !u.includes('index.html') && u.split('#/')[1].length < o.length }));
  check('31.1', 'Herausfordern, Antwort und Gruppeneinladung: kurze Links ohne index.html', len31.every((l) => l.ok) && len31.slice(0, 2).every((l) => l.n * 2 <= l.o), JSON.stringify(len31.map((l) => `${l.k}: ${l.o} → ${l.n}`)));
  check('31.2', 'Kurze und alte Links ergeben dasselbe, Einladung ohne Spitzname geht', s31.same.every(Boolean) && s31.ok.every(Boolean), JSON.stringify([s31.same, s31.ok]));
  check('31.3', 'Abgeschnittene, veränderte und vertauschte Links werden erkannt (2 Prüfzeichen, Zufallstreffer 1 zu 1296)', s31.bad.length + (s31.mixed ? 1 : 0) <= 3, s31.bad.join());
  check('31.4', 'Gruppenwand-Link aus Version 0.29.0 gilt weiter', s31.wall29.ok && s31.wall29.n === 'Micha' && s31.wall29.name === 'The Marchies' && s31.wall29.c === 'fi-wandsitzen' && s31.wall29.s === 'MEDIUM' && s31.wall29.w === '2026-W52', JSON.stringify(s31.wall29));
  /* Alte Links von Anfang bis Ende auf einem anderen Handy */
  const f31 = await browser.newContext(); const o31 = await f31.newPage();
  o31.on('pageerror', (e) => err31.push(e.message));
  await o31.goto(BASE + '#/join/' + s31.old.join); await o31.waitForSelector('#joinBtn'); await o31.click('#joinBtn'); await o31.waitForSelector('#weekCard');
  await o31.goto(BASE + '#/invite/' + s31.old.inv); await o31.waitForSelector('#acceptBtn');
  const oldRep31 = await p31.evaluate(([i, c]) => Invite.enc({ v: 1, r: 1, i, c, s: 'HARD', n: 'Ben', t: new Date().toISOString() }), [s31.i, s31.id]);
  await p31.goto(BASE + '#/reply/' + oldRep31); await p31.waitForSelector('#replyStatus');
  check('31.5', 'Alte Einladungs-, Herausforderungs- und Antwort-Links funktionieren weiter', await o31.evaluate((g) => Store.get().groups[g].name, s31.g) === 'Müller & Söhne' && await p31.locator('#replyStatus').getAttribute('data-status') === 'added');
  await f31.close();
  check('31.6', 'Phase 31 oder neuer, Cache passt, keine Fehler in der Konsole (Phase 31)', await p31.evaluate(() => CONFIG.phase >= 31) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p31.evaluate(() => CONFIG.appVersion)}'`) && err31.length === 0, err31.join(' | '));
  await c31.close();

  /* ---------- Phase 32: fünf Bereiche ---------- */
  const c32 = await browser.newContext({ viewport: { width: 320, height: 700 } });
  const p32 = await c32.newPage();
  const err32 = [];
  p32.on('pageerror', (e) => err32.push(e.message));
  p32.on('console', (m) => { if (m.type() === 'error') err32.push(m.text()); });
  const go32 = async (h) => { await p32.goto(BASE + h); await p32.waitForSelector('#view > *'); };
  await go32('#/discover');
  const tabs32 = await p32.evaluate(() => { const t = [...document.querySelectorAll('.tab')]; return { l: t.map((a) => a.innerText.trim()).join(), fit: t.every((a) => a.querySelector('span').getBoundingClientRect().width < a.getBoundingClientRect().width - 2) }; });
  check('32.1', 'Fünf Bereiche unten, Beschriftung passt auf 320 px', tabs32.l === 'Entdecken,Challenges,Gruppen,Fortschritt,Profil' && tabs32.fit, JSON.stringify(tabs32));
  const active32 = await p32.evaluate(async () => {
    const g = Group.create('Familie Muster').code; const out = {};
    for (const r of ['groups', 'group/' + g, 'km', 'progress/badges', 'profile/edit', 'privacy', 'challenge/' + CHALLENGES[0].id]) { location.hash = '#/' + r; await new Promise((res) => setTimeout(res, 80)); out[r.split('/').slice(0, r.startsWith('p') ? 2 : 1).join('/')] = (document.querySelector('.tab[aria-current]') || {}).innerText; }
    return out;
  });
  check('32.2', 'Unterseiten markieren den richtigen Bereich', active32.groups === 'Gruppen' && active32.group === 'Gruppen' && active32.km === 'Fortschritt' && active32['progress/badges'] === 'Fortschritt' && active32['profile/edit'] === 'Profil' && active32.privacy === 'Profil' && active32.challenge === 'Challenges', JSON.stringify(active32));
  await go32('#/profile');
  const menu32 = await p32.evaluate(() => [...document.querySelectorAll('#profileMenu a')].map((a) => a.getAttribute('href')).join());
  check('32.3', 'Profil: Karte, Menü mit 6 Punkten, nennt die eigene Gruppe', menu32 === '#/profile/edit,#/profile/sport,#/groups,#/profile/backup,#/cards,#/profile/settings' && (await p32.locator('#groupsLink').innerText()).includes('Familie Muster') && await p32.locator('#playerCard .pcard').count() === 1, menu32);
  /* Getrennt speichern: Sportarten ändern lässt Name, Avatar, Farbe und Alter stehen und umgekehrt */
  await p32.evaluate(() => Profile.save({ name: 'Alex', color: 2, favoriteCategory: 'FITNESS', avatar: 'ninja', sports: ['TENNIS'], ageGroup: 'JUGEND' }));
  await go32('#/profile/sport'); await p32.click('#sportGrid label:has(input[value="LAUFEN"])'); await p32.click('#saveSports');
  const sv32a = await p32.evaluate(() => { const p = Store.get().profile; return [p.name, p.color, p.favoriteCategory, p.avatar, p.sports.join('+'), p.ageGroup].join(); });
  await go32('#/profile/edit'); await p32.fill('#nameInput', 'Alexa'); await p32.click('#saveProfile');
  const sv32b = await p32.evaluate(() => { const p = Store.get().profile; return [p.name, p.color, p.favoriteCategory, p.avatar, p.sports.join('+'), p.ageGroup].join(); });
  check('32.4', 'Profil und Sportarten getrennt gespeichert, nichts geht verloren', sv32a === 'Alex,2,FITNESS,ninja,TENNIS+LAUFEN,JUGEND' && sv32b === 'Alexa,2,FITNESS,ninja,TENNIS+LAUFEN,JUGEND', `${sv32a} | ${sv32b}`);
  /* Höchstens ein Hinweis auf Entdecken, unter den Vorschlägen */
  await p32.evaluate(() => { Store.update((s) => { s.backup.lastAt = null; for (let i = 0; i < 12; i++) s.history.unshift({ id: 'bw-draussen-30', at: new Date().toISOString(), repeat: true, xp: 0, stage: 'MEDIUM', value: null }); }); localStorage.setItem(CONFIG.versionKey, '0.31.0'); });
  await go32('#/discover'); await p32.reload(); await p32.waitForSelector('#whatsNew');
  const hint32 = () => p32.evaluate(() => ({ ids: ['whatsNew', 'backupReminder', 'installCard'].filter((i) => document.getElementById(i)).join(), below: (() => { const h = document.querySelector('#whatsNew, #backupReminder, #installCard'); const c = document.querySelector('.challenge-card'); return !!h && h.getBoundingClientRect().top > c.getBoundingClientRect().top; })() }));
  const h32 = [await hint32()];
  await p32.click('#whatsNewOk'); h32.push(await hint32());
  await p32.evaluate(() => Store.update((s) => { s.backup.lastAt = new Date().toISOString(); s.backup.lastLevel = 50; })); h32.push(await hint32());
  check('32.5', 'Entdecken zeigt immer nur einen Hinweis und erst nach den Vorschlägen', h32.map((h) => h.ids).join() === 'whatsNew,backupReminder,installCard' && h32.every((h) => h.below), JSON.stringify(h32));
  check('32.6', 'Entdecken behält Slogan und Level', /Raus aus dem Feed/.test(await p32.locator('#view h1').innerText()) && /Hi Alexa! Worauf hast du heute Lust/.test(await p32.locator('#view').innerText()) && await p32.locator('.card-hero .level-ring').count() === 1);
  /* Filterknopf: zu, Kategorie-Kachel zeigt den aktiven Filter, einzeln entfernbar */
  await p32.click('.cat-tile[data-cat="FITNESS"]'); await p32.waitForSelector('#libActive');
  const f32 = [await p32.isVisible('#libFilters'), await p32.locator('#libActive').innerText(), await p32.locator('.challenge-card').count()];
  await p32.click('#libActive [data-off="category"]');
  check('32.7', 'Filter eingeklappt, aktiver Filter sichtbar und mit einem Tipp weg', f32[0] === false && f32[1].includes('Fitness') && await p32.locator('#libActive').count() === 0 && await p32.locator('.challenge-card').count() > f32[2], JSON.stringify(f32));
  await go32('#/groups');
  const g32 = [await p32.isVisible('#createGroup'), await p32.isVisible('#joinGroup')];
  await p32.click('[data-form="createGroup"]'); g32.push(await p32.isVisible('#createGroup')); await p32.click('[data-form="joinGroup"]'); g32.push(await p32.isVisible('#createGroup'), await p32.isVisible('#joinGroup'));
  check('32.8', 'Gruppen: Formulare öffnen sich erst auf Knopfdruck, immer nur eins', g32.join() === 'false,false,true,false,true', g32.join());
  await go32('#/progress'); await p32.click('.seg a:has-text("Verlauf")'); await p32.waitForSelector('#histList');
  check('32.9', 'Fortschritt mit Reitern, Zurück führt zur Übersicht', (await p32.title()).startsWith('Verlauf') && await (async () => { await p32.goBack(); return await p32.waitForSelector('[data-cat-progress]').then(() => true).catch(() => false); })());
  await go32('#/profile/gibtsnicht');
  check('32.10', 'Unbekannte Unterseite zeigt das Profil', await p32.locator('#profileMenu').count() === 1);
  check('32.11', 'Version mit Cache, keine Fehler in der Konsole (Phase 32)', err32.length === 0 && await p32.evaluate(() => CONFIG.phase >= 32), err32.join(' | '));
  await c32.close();

  /* ---------- Phase 33: Hilfe ---------- */
  const c33 = await browser.newContext({ viewport: { width: 320, height: 700 } });
  const p33 = await c33.newPage();
  const err33 = [];
  p33.on('pageerror', (e) => err33.push(e.message));
  p33.on('console', (m) => { if (m.type() === 'error') err33.push(m.text()); });
  const go33 = async (h) => { await p33.goto(BASE + h); await p33.waitForSelector('#view > *'); };
  await go33('#/discover');
  const map33 = await p33.evaluate(async () => {
    const g = Group.create('Familie Muster').code, c = CHALLENGES[0].id, out = {};
    for (const r of ['discover', 'challenges', 'challenge/' + c, 'run', 'groups', 'group/' + g, 'progress', 'progress/badges', 'km', 'profile', 'profile/sport', 'profile/backup', 'profile/settings', 'privacy', 'cards', 'share', 'restore']) {
      location.hash = '#/' + r; await new Promise((res) => setTimeout(res, 60)); out[r.replace(g, 'x').replace(c, 'x')] = document.getElementById('helpBtn').getAttribute('href').replace('#/help/', '');
    }
    return { out, known: Object.values(HELP_FOR).every((t) => HELP.some((h) => h.id === t)), unique: new Set(HELP.map((h) => h.id)).size === HELP.length };
  });
  const m33 = map33.out;
  check('33.1', '„?“ auf jeder Seite, führt zum passenden Thema', map33.known && map33.unique && m33.discover === 'start' && m33['challenge/x'] === 'stufe' && m33.run === 'fertig' && m33['group/x'] === 'gruppen' && m33['progress/badges'] === 'badges' && m33.km === 'km' && m33['profile/backup'] === 'handy' && Object.values(m33).every((v) => !v.startsWith('#')), JSON.stringify(m33));
  await go33('#/groups'); await p33.click('#helpBtn'); await p33.waitForSelector('#helpOwn');
  const own33 = await p33.evaluate(() => ({ open: [...document.querySelectorAll('details[data-help]')].filter((d) => d.open).map((d) => d.dataset.help).join(), own: document.querySelector('#helpOwn details').dataset.help, twice: document.querySelectorAll('[data-help="gruppen"]').length, tab: document.querySelector('.tab[aria-current]').innerText.trim(), title: document.title }));
  check('33.2', 'Hilfe aus Gruppen: Gruppenfrage steht zuerst und ist als einzige aufgeklappt', own33.open === 'gruppen' && own33.own === 'gruppen' && own33.twice === 1 && own33.tab === 'Gruppen' && own33.title.startsWith('Hilfe'), JSON.stringify(own33));
  await p33.click('[data-help="xp"] summary'); await p33.waitForTimeout(80); await p33.evaluate(() => Bus.emit('change'));
  check('33.3', 'Aufgeklapptes bleibt offen, wenn die Seite neu gezeichnet wird', await p33.evaluate(() => document.querySelector('[data-help="xp"]').open && document.querySelector('[data-help="gruppen"]').open));
  await p33.click('#view .back'); await p33.waitForSelector('#createGroup', { state: 'attached' });
  check('33.4', '„Zurück“ führt zur Seite, von der man kam', p33.url().endsWith('#/groups'));
  /* Eingefügte Links: bekannte Arten öffnen, Fremdes ablehnen */
  const inv33 = await p33.evaluate(() => { Profile.save({ name: 'Alex', color: 0, favoriteCategory: null, avatar: null, sports: [], ageGroup: null }); return Invite.enc({ v: 1, i: 'abcdefgh', c: CHALLENGES[0].id, s: 'EASY', n: 'Mia' }); });
  await go33('#/help/link'); await p33.fill('#helpLinkInput', 'https://example.org/#/design'); await p33.click('#helpLinkForm button');
  const bad33 = [p33.url().endsWith('#/help/link'), (await p33.locator('#helpLinkError').innerText()).length > 0];
  await p33.fill('#helpLinkInput', `Mia fordert dich heraus: https://michaelm1966.github.io/sgm/bewegungs-challenge/#/invite/${inv33} Viel Spaß`); await p33.click('#helpLinkForm button'); await p33.waitForSelector('#acceptBtn');
  const back33 = await p33.evaluate(async () => (await Backup.link(Store.get())));
  await go33('#/help/link'); await p33.fill('#helpLinkInput', back33); await p33.click('#helpLinkForm button'); await p33.waitForSelector('#restoreBtn');
  check('33.5', 'Kopierter Link (auch mit Text drumherum) öffnet sich, fremder Link wird abgelehnt', bad33.every(Boolean), bad33.join());
  await go33('#/help/gibtsnicht');
  check('33.6', 'Unbekanntes Thema zeigt die Hilfe ohne eigene Frage', await p33.locator('#helpOwn').count() === 0 && await p33.locator('#helpFaq details').count() + await p33.locator('#helpFix details').count() === await p33.evaluate(() => HELP.length));
  const links33 = await p33.evaluate(() => [...document.querySelectorAll('#view a[href^="#/"]')].map((a) => a.getAttribute('href').slice(2).split('/')).filter(([r, x]) => !Views[r] || (r === 'profile' && x && !ProfilePages[x])).length);
  check('33.7', 'Alle Links in der Hilfe führen zu echten Seiten', links33 === 0, links33);
  const fit33 = await p33.evaluate(async () => {
    document.querySelectorAll('details[data-help]').forEach((d) => { d.open = true; });
    const out = [];
    for (const off of [false, true]) { document.body.classList.toggle('is-offline', off); document.getElementById('xpPillXp').textContent = '8747 XP'; const b = document.getElementById('helpBtn').getBoundingClientRect(); out.push(document.documentElement.scrollWidth <= 320 && b.right <= 320 && b.width >= 44 && b.height >= 44); }
    document.body.classList.remove('is-offline');
    out.push([...document.querySelectorAll('#view .btn, #view summary, #view .text-input')].every((e) => e.getBoundingClientRect().height >= 44));
    return out;
  });
  check('33.8', '320 px: Kopfzeile passt auch offline mit viel XP, nichts scrollt seitlich, Tippflächen mind. 44 px', fit33.every(Boolean), fit33.join());
  /* 0.33.1: „hidden“ muss wirklich unsichtbar sein, auch bei Klassen mit eigenem display */
  await p33.evaluate(() => { const c = CHALLENGES.find((x) => x.completion === 'CONFIRM'); Run.start(c.id, 'EASY'); });
  await go33('#/run');
  check('33.10', 'Ausgeblendetes ist unsichtbar', await p33.evaluate(() => [...document.querySelectorAll('[hidden]')].filter((e) => getComputedStyle(e).display !== 'none').length) === 0);
  /* 0.33.2: 13 korrigierte Challenges */
  const dur33 = [];
  for (const [id, txt] of [['bw-treppen', '1 Tag'], ['bw-pause', '1 Tag'], ['bw-zu-fuss', 'Bis 1 Woche']]) {
    await go33('#/challenge/' + id); dur33.push((await p33.innerText('#view .chips')).includes(txt));
    await p33.evaluate((x) => Run.start(x, 'EASY'), id); await go33('#/run'); dur33.push((await p33.innerText('#view')).includes('Richtwert ' + txt));
  }
  await go33('#/challenges'); await openLib(p33); dur33.push(await p33.evaluate(() => { const a = document.querySelector('a[href="#/challenge/bw-treppen"]'); return !!a && a.innerText.includes('1 Tag'); }));
  await go33('#/discover'); dur33.push(await p33.locator('.mini').count() > 0 && await p33.locator('.mini[href="#/challenge/bw-treppen"], .mini[href="#/challenge/bw-pause"]').count() === 0);
  check('33.11', 'Dauer „1 Tag“ und „Bis 1 Woche“ überall gezeigt, nicht unter „Schnell gemacht“', dur33.every(Boolean), dur33.join());
  const txt33 = await p33.evaluate(() => {
    const by = (id) => CHALLENGE_BY_ID[id];
    const all = JSON.stringify(CHALLENGES);
    const age = Store.get().profile.ageGroup;
    Store.update((s) => { s.profile.ageGroup = 'ERWACHSEN'; });
    const bad = CHALLENGES.filter((c) => Object.keys(CONFIG.stages).some((k) => /mit einem Erwachsenen/i.test(stageText(c, k)))).map((c) => c.id);
    Store.update((s) => { s.profile.ageGroup = age; });
    return { bad: bad.join(), old: /Plastiktüte|vorgemachte|Spiegel oder Fenster/.test(all), title: by('la-5km').title, u1: by('ba-ballhandling').unit, u2: by('sn-tischtennis').unit, throwEasy: /Würfe/.test(by('ba-korbleger').stages.EASY) };
  });
  check('33.12', 'Korrigierte Texte und Einheiten, Stufen für Erwachsene ohne „mit einem Erwachsenen“', !txt33.bad && !txt33.old && txt33.title === 'Strecke am Stück' && txt33.u1 === 'Runden und Achter' && txt33.u2 === 'Ballkontakte' && txt33.throwEasy, JSON.stringify(txt33));
  const units33 = await p33.evaluate(() => CHALLENGES.filter((c) => c.unit).map((c) => ({ id: c.id, unit: c.unit })).filter((x, i, a) => a.findIndex((y) => y.unit === x.unit) === i));
  const out33 = [];
  for (const { id, unit } of units33) {
    await p33.evaluate((x) => { Run.start(x, 'EASY'); location.hash = '#/run'; render(); }, id); await p33.waitForSelector('.input-row');
    if (!await p33.evaluate((u) => { const r = document.querySelector('.input-row'); const s = r.querySelector('span'); return s.textContent === u && s.getBoundingClientRect().right <= r.getBoundingClientRect().right + 0.5 && r.querySelector('input').getBoundingClientRect().width >= 80; }, unit)) out33.push(unit);
  }
  check('33.13', 'Ergebnisfeld: jede Einheit bleibt bei 320 px in der Karte', units33.length > 10 && !out33.length, out33.join());
  /* 0.33.3: Dauer, Erwachsene, Balance, Hinweise */
  const bal33 = await p33.evaluate(() => {
    const by = (id) => CHALLENGE_BY_ID[id];
    /* Wände: 10 Min. zählen plus Vorbereitung; Fahrtspiel: Einlaufen kommt dazu; Barfuß: Wiese absuchen kommt dazu; Laufen/Gehen und Pausen nennen Abschnitte */
    const skip = ['sk-wand-schwach', 'la-fahrtspiel', 'la-lauf-geh', 'la-barfuss', 'bw-pause'];
    const dur = CHALLENGES.filter((c) => { const m = c.stages.MEDIUM.match(/(\d+) Minuten/); return m && !skip.includes(c.id) && +m[1] !== c.durationMin; }).map((c) => c.id);
    const text = (c) => [desc(c)].concat(stepsOf(c), safetyOf(c) || '', Object.keys(CONFIG.stages).map((k) => stageText(c, k))).join(' ');
    const hits = () => CHALLENGES.filter((c) => /zu Hause Bescheid|Erlaubnis/.test(text(c))).length;
    const age = Store.get().profile.ageGroup;
    Store.update((s) => { s.profile.ageGroup = 'KIND'; }); const kid = hits();
    Store.update((s) => { s.profile.ageGroup = 'ERWACHSEN'; }); const adult = hits();
    const len = CHALLENGES.every((c) => stepsOf(c).length === c.steps.length);
    Store.update((s) => { s.profile.ageGroup = age; });
    const sports = Object.keys(CONFIG.sports).every((sp) => { const l = CHALLENGES.filter((c) => c.sport === sp); const n = (d) => l.filter((c) => c.difficulty === d).length; const xp = l.reduce((a, c) => a + c.xp, 0); return n('EASY') >= 4 && n('MEDIUM') >= 4 && n('HARD') >= 2 && xp >= 380 && xp <= 450; });
    return { dur, kid, adult, len, sports, xp: ['la-zusammen', 'gen-spaziergang', 'la-kraeftigung'].map((i) => by(i).xp).join(),
      safe: ['la-lauf-abc', 'te-volley', 'ra-check', 'ge-zielpaesse'].every((i) => by(i).safety) && /nur mit Hilfe/.test(by('tu-rolle').safety),
      tags: by('tu-rolle').gear && by('te-schattenschlaege').gear && ['tu-rolle', 'tu-bruecke', 'tu-handstand-wand'].every((i) => by(i).with === 'ANY') };
  });
  check('33.14', 'Dauer passt zur Stufe Mittel', !bal33.dur.length, bal33.dur.join());
  check('33.15', 'Erwachsene lesen nichts von „zu Hause Bescheid“ oder „Erlaubnis“, Kinder schon', bal33.adult === 0 && bal33.kid >= 7 && bal33.len, JSON.stringify([bal33.kid, bal33.adult, bal33.len]));
  check('33.16', 'Je Sportart mindestens 4 klein, 4 mittel, 2 groß mit 380 bis 450 XP; neue XP stimmen', bal33.sports && bal33.xp === '40,40,20', bal33.xp);
  check('33.17', 'Neue Sicherheitshinweise und Markierungen', bal33.safe && bal33.tags);
  check('33.9', 'Version mit Cache, keine Fehler in der Konsole (Phase 33)', err33.length === 0 && await p33.evaluate(() => CONFIG.phase >= 33) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p33.evaluate(() => CONFIG.appVersion)}'`), err33.join(' | '));
  await c33.close();

  /* ---------- Phase 34: kleinere Schritte, klare Anleitungen, 11 neue Challenges ---------- */
  const c34 = await browser.newContext({ viewport: { width: 320, height: 700 } });
  const p34 = await c34.newPage();
  const err34 = [];
  p34.on('pageerror', (e) => err34.push(e.message));
  p34.on('console', (m) => { if (m.type() === 'error') err34.push(m.text()); });
  await p34.goto(BASE + '#/km'); await p34.waitForSelector('#kmMilestones');
  const r34 = await p34.evaluate(() => {
    const old = [[10, 10], [25, 20], [50, 30], [100, 40], [250, 50], [500, 60], [1000, 80], [2500, 100]];
    const ms = CONFIG.km.milestones;
    const oldXp = (t) => old.filter(([m]) => t >= m).reduce((a, [, x]) => a + x, 0);
    const less = []; for (let t = 0; t <= 2600; t++) if (kmXp(t) < oldXp(t)) less.push(t);
    const steps = CHALLENGES.flatMap((c) => [c].concat(c.adult && c.adult.steps ? [{ id: c.id, steps: c.adult.steps }] : []).flatMap((x) => x.steps.filter((t) => /deiner? Stufe|ist erlaubt|sind erlaubt/.test(t)).map(() => c.id)));
    const neu = ['bw-geh-km', 'ge-luftballon', 'fi-sitzen', 'tm-schnitzeljagd', 'tm-fangspiele', 'ou-saubere-runde', 'ou-schnee', 'fb-lauf-ball', 'ba-dribbel-lauf', 'la-laenger', 'ra-lange-tour'];
    /* Wochenchallenge: vor 2026-W53 wie bisher (42 im Topf), danach mit den neuen, Schnee nie */
    const w52 = weekPool('2026-W52'), w53 = weekPool('2026-W53');
    const july = new Date('2027-07-07'); const rec = recommendations({ completed: {}, profile: { sports: [], ageGroup: null } }, 48, july).map((c) => c.id);
    const twice = []; for (let i = 0; i < 60; i++) { const a = new Date(2026, 11, 14 + i * 7), b = new Date(2026, 11, 21 + i * 7); if (Group.weekChallenge('ABC234', a) === Group.weekChallenge('ABC234', b)) twice.push(i); }
    const kid = visibleChallenges({ completed: {}, profile: { sports: ['LAUFEN', 'RADFAHREN'], ageGroup: 'KIND' } }).map((c) => c.id);
    return { n: ms.length, first: ms[0][0], asc: ms.every(([m], i) => !i || m > ms[i - 1][0]), less, steps, neu: neu.every((id) => CHALLENGE_BY_ID[id] && CHALLENGE_BY_ID[id].safety && CHALLENGE_TAGS[id]),
      pool: [w52.length, w53.length, w53.some((c) => c.season)].join(), rec: rec.length === 48 && !rec.includes('ou-schnee') && computeProgress({ completed: {}, profile: { sports: [], ageGroup: null } }).total === 48, twice, kid: kid.includes('la-laenger') || kid.includes('ra-lange-tour'),
      bike: CHALLENGE_BY_ID['fb-lauf-ball'].category + CHALLENGE_BY_ID['ba-dribbel-lauf'].category };
  });
  check('34.1', '16 Meilensteine ab 5 km, aufsteigend, nirgends weniger XP als vorher', r34.n === 16 && r34.first === 5 && r34.asc && !r34.less.length, r34.less.slice(0, 5).join());
  check('34.2', 'Kein Schritt sagt nur „wie in deiner Stufe“ oder „ist erlaubt“', !r34.steps.length, r34.steps.join());
  check('34.3', '11 neue Challenges mit Hinweis und Markierung; Fußball und Basketball haben Bewegung; lange Strecken nicht für Kinder', r34.neu && r34.bike === 'BEWEGUNGBEWEGUNG' && !r34.kid);
  check('34.4', 'Wochenchallenge wechselt nicht mitten in der Woche (neue erst ab 2026-W53), nie zweimal dieselbe; Schnee nie als Vorgabe', r34.pool === '42,48,false' && !r34.twice.length && r34.rec, JSON.stringify(r34));
  await p34.click('#kmMsMore summary');
  check('34.5', 'Meilensteine: 3 nächste sichtbar, alle 16 zum Aufklappen, passt auf 320 px', await p34.locator('#kmAll .list-item:visible').count() === 16 && await p34.locator('#kmMilestones > .list .list-item').count() === 3 && await p34.evaluate(() => document.documentElement.scrollWidth <= 320));
  check('34.6', 'Version mit Cache, keine Fehler in der Konsole (Phase 34)', err34.length === 0 && await p34.evaluate(() => CONFIG.phase >= 34) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p34.evaluate(() => CONFIG.appVersion)}'`), err34.join(' | '));
  await c34.close();

  /* ---------- Phase 35: weniger Handgriffe ---------- */
  const c35 = await newContextRaw({ viewport: { width: 390, height: 664 } });
  await c35.addInitScript(() => { window.__sent = []; Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { window.__sent.push(d.url); } }); });
  const p35 = await c35.newPage();
  const err35 = [];
  p35.on('pageerror', (e) => err35.push(e.message));
  p35.on('console', (m) => { if (m.type() === 'error') err35.push(m.text()); });
  let taps35 = 0;
  const tap = async (sel) => { taps35++; await p35.locator(sel).first().click(); };
  const st35 = () => p35.evaluate(() => JSON.parse(JSON.stringify(Store.get())));
  const go35 = async (h) => { await p35.goto(BASE + h); await p35.waitForSelector('#view > *'); await p35.waitForFunction((x) => location.hash === x && !document.querySelector('#tour'), h); };
  await p35.goto(BASE); await p35.waitForSelector('#tour');
  await tap('#tourNext'); await p35.waitForSelector('#tour[data-step="2"]'); await tap('#tourNext'); await p35.waitForSelector('#startForm');
  await p35.fill('#startName', 'a@b'); await p35.click('#tourDone');
  const bad35 = (await p35.innerText('#startNameError')).length > 0 && p35.url().endsWith('#/start/3');
  await p35.click('#startForm label:has(input[value="ERWACHSEN"])'); await p35.click('#startForm label:has(input[value="LAUFEN"])');
  await tap('#startName'); await p35.fill('#startName', 'Alex');
  await p35.click('#tourBack'); await p35.waitForSelector('#tour[data-step="2"]'); await p35.click('#tourNext'); await p35.waitForSelector('#startForm');
  const kept35 = await p35.inputValue('#startName');
  await tap('#tourDone'); await p35.waitForSelector('.challenge-card');
  const pf35 = (await st35()).profile;
  check('35.1', 'Einstieg: 3 Seiten, Eingaben bleiben beim Zurückgehen, Name, Alter und Sportarten gespeichert', bad35 && kept35 === 'Alex' && pf35.name === 'Alex' && pf35.ageGroup === 'ERWACHSEN' && pf35.sports.join() === 'LAUFEN', JSON.stringify(pf35));
  await tap('.challenge-card'); await p35.waitForSelector('#startBtn');
  const vis35 = await p35.evaluate(() => { const b = document.querySelector('.stage-opt').getBoundingClientRect().bottom; return b <= document.querySelector('.sticky-cta').getBoundingClientRect().top; });
  await tap('#startBtn'); await p35.waitForSelector('#finishForm');
  check('35.2', 'Erster Start bis zur laufenden Challenge: 6 Tipps', taps35 === 6, taps35);
  check('35.3', 'Stufen stehen auf 390 × 664 über dem Startknopf, „Geschafft“ ist ohne Scrollen sichtbar', vis35 && await p35.evaluate(() => { const r = document.querySelector('#finishBtn').getBoundingClientRect(); return r.bottom <= document.querySelector('.tabbar').getBoundingClientRect().top && r.top > 0; }));
  await p35.click('#finishBtn'); await p35.waitForSelector('.done-hero');
  const one35 = await st35();
  await p35.click('#undoBtn'); await p35.waitForSelector('#finishForm');
  const un35 = await st35();
  check('35.4', 'Ein Tipp schließt ab, „Rückgängig“ nimmt XP, Badge und Eintrag zurück, die Challenge läuft weiter', one35.history.length === 1 && one35.xp > 0 && !one35.active && !un35.history.length && un35.xp === 0 && !Object.keys(un35.badges).length && !Object.keys(un35.completed).length && !!un35.active, JSON.stringify([one35.xp, un35.xp, un35.badges]));
  /* „Schon gemacht“ während eine andere läuft, danach Ergebnis nachtragen */
  await go35('#/challenge/fi-kniebeugen'); await p35.click('label.stage-opt:has-text("Leicht")');
  await p35.evaluate(() => { const b = document.querySelector('#alreadyBtn'); b.click(); b.click(); }); await p35.waitForSelector('#valueForm');
  const al35 = await st35();
  await p35.click('#valueForm button[type=submit]'); const empty35 = (await p35.innerText('#finishError')).length > 0;
  await p35.fill('#valueInput', '25'); await p35.click('#valueForm button[type=submit]'); await p35.waitForFunction(() => !document.querySelector('#valueForm'));
  const val35 = await st35();
  check('35.5', '„Schon gemacht“ zählt einmal in der gewählten Stufe, die laufende Challenge läuft weiter', al35.history.length === 1 && al35.history[0].stage === 'EASY' && !!al35.active && al35.active.id === un35.active.id, JSON.stringify(al35.history));
  check('35.6', 'Ergebnis ist freiwillig und lässt sich auf der Erfolgsseite nachtragen', al35.history[0].value === null && empty35 && val35.history[0].value === 25 && val35.completed['fi-kniebeugen'].value === 25 && val35.xp === al35.xp);
  /* Rückgängig lässt stehen, was danach dazukam */
  await p35.evaluate(() => { Run.cancel(); Km.add('LAUFEN', '6', isoDay()); });
  await p35.click('#undoBtn'); await p35.waitForSelector('#startBtn');
  const mix35 = await st35();
  check('35.7', 'Rückgängig behält Kilometer und deren XP, danach gibt es kein zweites Rückgängig', mix35.km.length === 1 && mix35.xp === await p35.evaluate(() => kmXp(6)) && !mix35.history.length && await p35.evaluate(() => !Run.undo()), mix35.xp);
  /* Zuletzt gemacht: 2 Tipps zum Wiederholen */
  await p35.evaluate(() => { Run.start('fi-kniebeugen', 'HARD'); Run.complete('fi-kniebeugen', 10); Store.update((s) => { const t = new Date(Date.now() - 864e5).toISOString(); s.history[0].at = t; s.lastResult.at = t; }); });
  await go35('#/discover'); taps35 = 0;
  await tap('#recentList a'); await p35.waitForSelector('#alreadyBtn');
  const pre35 = await p35.evaluate(() => document.querySelector('input[name=stage]:checked').value);
  await tap('#alreadyBtn'); await p35.waitForSelector('.done-hero');
  const rep35 = (await st35()).history[0];
  check('35.8', '„Zuletzt gemacht“: 2 Tipps wiederholen in der Stufe von damals', taps35 === 2 && pre35 === 'HARD' && rep35.kind === 'repeat' && rep35.stage === 'HARD', JSON.stringify(rep35));
  /* Kilometer auf Entdecken */
  await go35('#/discover'); taps35 = 0;
  const first35 = await p35.evaluate(() => document.querySelector('#kmQuickCard').getBoundingClientRect().top < document.querySelector('.challenge-card').getBoundingClientRect().top);
  await tap('#kmQuickInput'); await p35.fill('#kmQuickInput', '5,5'); await tap('#kmQuickSave');
  await p35.waitForFunction(() => Store.get().km.length === 2);
  const kmTaps35 = [taps35]; taps35 = 0;
  await tap('#kmQuickInput'); await p35.fill('#kmQuickInput', '12'); await tap('#kmQuickMore label:has(input[value="RAD"])'); await tap('#kmQuickMore label:has(input[name="day"][value="1"])'); await tap('#kmQuickSave');
  await p35.waitForFunction(() => Store.get().km.length === 3); kmTaps35.push(taps35);
  const km35 = await p35.evaluate(() => { const y = new Date(); y.setDate(y.getDate() - 1); const k = Store.get().km; return { ok: k[0].a === 'RAD' && k[0].d === isoDay(y) && k[0].km === 12 && k[1].a === 'LAUFEN' && k[1].d === isoDay() && k[1].km === 5.5, info: document.querySelector('#kmQuickInfo').textContent }; });
  await p35.fill('#kmQuickInput', '999'); await p35.click('#kmQuickSave');
  const kmErr35 = await p35.isVisible('#kmQuickError') && (await st35()).km.length === 3;
  check('35.9', 'Kilometer auf Entdecken: heute 2 Tipps, Rad gestern 4, letzte Aktivität vorgewählt, falsche Werte abgelehnt', first35 && kmTaps35.join() === '2,4' && km35.ok && km35.info === 'Rad, heute' && kmErr35, JSON.stringify([kmTaps35, km35, kmErr35]));
  /* Spitzname an Ort und Stelle */
  await p35.evaluate(() => Profile.save({ name: 'Testprofil' }));
  await go35('#/challenge/bw-draussen-30'); taps35 = 1;
  await tap('#inviteBtn'); await p35.waitForSelector('#askNameInput'); await tap('#askNameInput'); await p35.fill('#askNameInput', 'x@y'); await p35.click('dialog button[type=submit]');
  const nb35 = (await p35.innerText('#askNameError')).length > 0;
  await p35.fill('#askNameInput', 'Alex'); await tap('dialog button[type=submit]'); await p35.waitForFunction(() => window.__sent.length === 1);
  check('35.10', 'Herausfordern ohne Spitznamen: fragt direkt und verschickt, 4 Tipps', nb35 && taps35 === 4 && (await st35()).profile.name === 'Alex' && Object.keys((await st35()).invites.sent).length === 1, taps35);
  /* Speichern, Liste, Karte teilen */
  await go35('#/profile/edit');
  const sticky35 = await p35.evaluate(() => { const r = document.querySelector('#saveProfile').getBoundingClientRect(); return r.bottom <= innerHeight && r.top > 0; });
  await p35.click('#saveProfile'); await p35.waitForSelector('#playerCard');
  await go35('#/profile/sport'); await p35.click('#saveSports'); await p35.waitForSelector('#playerCard');
  check('35.11', 'Speichern ist ohne Scrollen sichtbar und führt zurück zum Profil', sticky35 && p35.url().endsWith('#/profile'));
  await go35('#/challenges'); await openLib(p35); await p35.evaluate(() => scrollTo(0, 3000)); const y35 = await p35.evaluate(() => scrollY);
  const open35 = async () => { await p35.evaluate(() => [...document.querySelectorAll('.challenge-card')].find((e) => e.getBoundingClientRect().top > 100).click()); await p35.waitForSelector('#stageGoal'); };
  await open35(); const top35 = await p35.evaluate(() => scrollY); await p35.click('.back'); await p35.waitForSelector('#libQ'); const b35 = await p35.evaluate(() => scrollY);
  await open35(); await p35.goBack(); await p35.waitForSelector('#libQ'); const c235 = await p35.evaluate(() => scrollY);
  await p35.evaluate(() => { location.hash = '#/profile'; }); await p35.waitForSelector('#playerCard'); await p35.evaluate(() => { location.hash = '#/challenges'; }); await p35.waitForSelector('#libQ');
  check('35.12', 'Zurück aus einer Challenge führt an dieselbe Stelle der Liste, sonst beginnt sie oben', y35 > 2000 && top35 === 0 && b35 === y35 && c235 === y35 && await p35.evaluate(() => scrollY) === 0, [y35, top35, b35, c235].join());
  await go35('#/share');
  check('35.13', 'Karte teilen: „Zurück“ führt zum Profil, kein überflüssiges Zeichen', await p35.locator('.back[href="#/profile"]').count() === 1 && await p35.evaluate(() => ![...document.querySelector('#view').childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())));
  const fit35 = [];
  await p35.setViewportSize({ width: 320, height: 640 });
  await p35.evaluate(() => { Run.start('fi-kniebeugen', 'EASY'); KmQuick.open = true; });
  for (const h of ['#/discover', '#/run', '#/challenge/ba-ballhandling', '#/start/1', '#/start/2', '#/start/3', '#/profile/edit']) {
    await p35.evaluate((x) => { location.hash = x; }, h); await p35.waitForTimeout(80);
    if (await p35.evaluate(() => document.documentElement.scrollWidth > 320 || [...document.querySelectorAll('.half-row .btn, #kmQuick .btn, #kmQuick .chip-filter, #kmQuick input:not(.sr-only), #startForm .chip-filter')].some((e) => { const r = e.getBoundingClientRect(); return r.height && (r.height < 44 || e.scrollWidth > e.clientWidth + 1); }))) fit35.push(h);
  }
  check('35.14', 'Neue Seiten und Felder passen auf 320 px, Tippflächen mind. 44 px', !fit35.length, fit35.join());
  check('35.15', 'Version mit Cache, keine Fehler in der Konsole (Phase 35)', err35.length === 0 && await p35.evaluate(() => CONFIG.phase >= 35) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p35.evaluate(() => CONFIG.appVersion)}'`), err35.join(' | '));
  await c35.close();

  /* ---------- Phase 36: Kürzere Seiten, Wochenziel, Rückmeldung ---------- */
  const c36 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p36 = await c36.newPage(); const err36 = [];
  p36.on('pageerror', (e) => err36.push(e.message)); p36.on('console', (m) => { if (m.type() === 'error') err36.push(m.text()); });
  const go36 = async (h) => { await p36.goto(BASE); await p36.evaluate((x) => { location.hash = x; }, h); await p36.waitForFunction((x) => location.hash === x, h); await p36.waitForSelector('#view h1'); };
  await go36('#/challenges');
  const lib36 = await p36.evaluate(() => ({ per: [...document.querySelectorAll('[data-lib-cat]')].map((e) => e.querySelectorAll('.challenge-card').length).join(), n: document.querySelector('#libCount').innerText, h: document.documentElement.scrollHeight }));
  await p36.click('[data-lib-more="FITNESS"]');
  const fit36n = await p36.evaluate(() => ({ n: document.querySelectorAll('[data-lib-cat="FITNESS"] .challenge-card').length, want: visibleChallenges(Store.get()).filter((c) => c.category === 'FITNESS').length, foc: !!document.activeElement.closest('[data-lib-cat="FITNESS"]') }));
  check('36.1', 'Bibliothek: je Kategorie 3 Challenges, „Alle anzeigen“ öffnet die ganze Kategorie', lib36.per === '3,3,3,3,3' && lib36.n.startsWith('49') && fit36n.n === fit36n.want && fit36n.foc, JSON.stringify([lib36, fit36n]));
  await p36.click('#libToggle'); await p36.click('.chip-filter[data-val="OUTDOOR"]');
  const flt36 = await p36.evaluate(() => [document.querySelectorAll('.challenge-card').length, visibleChallenges(Store.get()).filter((c) => c.category === 'OUTDOOR').length, document.querySelectorAll('[data-lib-cat]').length]);
  await p36.click('[data-off="category"]'); await p36.fill('#libQ', 'ball');
  check('36.2', 'Mit Filter oder Suche stehen alle Treffer ungekürzt da', flt36[0] === flt36[1] && flt36[2] === 0 && await p36.locator('[data-lib-cat]').count() === 0 && await p36.locator('.challenge-card').count() === Number((await p36.innerText('#libCount')).split(' ')[0]), flt36.join());
  await go36('#/challenges');
  const firstId36 = await p36.locator('[data-lib-cat="BEWEGUNG"] .challenge-card').first().getAttribute('data-id');
  await p36.evaluate((id) => { Run.start(id, 'EASY'); Run.complete(id, null); }, firstId36);
  check('36.3', 'Geschaffte Challenges rutschen in der Kategorie nach hinten', await p36.locator(`[data-lib-cat="BEWEGUNG"] [data-id="${firstId36}"]`).count() === 0);
  await go36('#/progress/badges');
  const bad36 = await p36.evaluate(() => { const all = document.querySelectorAll('[data-badge]'); return { all: all.length, uniq: new Set([...all].map((e) => e.dataset.badge)).size, total: BADGES.length, next: document.querySelectorAll('#badgeNext .badge-tile').length, open: document.querySelector('#badgeMore').open, earned: document.querySelectorAll('.badge-tile.is-earned').length, stored: Object.keys(Store.get().badges).length }; });
  check('36.4', 'Badges: geschaffte und die nächsten 3 offen, alle anderen zum Aufklappen', bad36.all === bad36.total && bad36.uniq === bad36.total && bad36.next === 3 && !bad36.open && bad36.earned === bad36.stored && bad36.earned > 0, JSON.stringify(bad36));
  await go36('#/progress'); const noSk36 = !/\bSkills\b\n/.test(await p36.innerText('#view')) && await p36.locator('[data-cat-progress]').count() === 5;
  await go36('#/profile'); const cardSk36 = await p36.locator('.pcard-stats > div').count();
  await go36('#/help/karte');
  check('36.5', 'Skills nur noch auf der Karte, die Hilfe erklärt die Kürzel', noSk36 && cardSk36 === 5 && (await p36.innerText('#view')).includes('TEC = Technik'));
  await go36('#/profile/edit');
  const av36 = await p36.evaluate(() => { const g = document.querySelector('#avatarGrid'); const more = document.querySelector('#avatarMore'); return { vis: [...g.querySelectorAll('.is-locked')].filter((e) => !more.contains(e)).length, all: g.querySelectorAll('input:not([value="foto"])').length, want: CONFIG.avatars.length + 1, open: more.open }; });
  await p36.evaluate(() => Store.update((s) => { s.profile.avatar = 'planet'; })); 
  const own36 = await p36.evaluate(() => { const i = document.querySelector('#avatarGrid input[value="planet"]'); return i.checked && !i.closest('#avatarMore'); });
  await p36.evaluate(() => Store.update((s) => { s.profile.avatar = null; }));
  check('36.6', 'Avatare: freie und die nächsten 2, der Rest zum Aufklappen, die eigene Figur bleibt sichtbar', av36.vis === 2 && av36.all === av36.want && !av36.open && own36, JSON.stringify(av36));
  /* Wochenziel */
  await go36('#/discover');
  const unset36 = await p36.innerText('#weekGoal summary');
  await p36.click('#weekGoal summary'); await p36.click('[data-goal="2"]');
  const set36 = await p36.innerText('#weekGoal summary');
  const xp36 = await p36.evaluate(() => { Run.start('fi-wandsitzen', 'EASY'); const b = Store.get().xp; Run.complete('fi-wandsitzen', null); return Store.get().xp - b; });
  await p36.evaluate(() => { location.hash = '#/done/fi-wandsitzen'; }); await p36.waitForSelector('#doneGoal');
  const done36 = await p36.innerText('#doneGoal');
  await go36('#/discover');
  check('36.7', 'Wochenziel: setzen, zählt mit, geschafft wird gemeldet, keine Extra-XP', unset36.trim() === 'Wochenziel setzen' && set36.trim() === 'Wochenziel: 1 von 2 Challenges' && /geschafft: 2 Challenges/.test(done36) && xp36 === await p36.evaluate(() => CHALLENGE_BY_ID['fi-wandsitzen'].xp) && /geschafft/.test(await p36.innerText('#weekGoal summary')), [unset36, set36, done36, xp36].join(' | '));
  const week36 = await p36.evaluate(() => {
    const old = JSON.stringify(Store.get().history);
    Store.update((s) => { s.history.forEach((h) => { h.at = new Date(Date.parse(h.at) - 7 * 864e5).toISOString(); }); });
    const t = document.querySelector('#weekGoal summary').innerText.trim();
    Store.update((s) => { s.history = JSON.parse(old); });
    return t;
  });
  const bk36 = await p36.evaluate(async () => {
    const mk = (g) => { const s = JSON.parse(JSON.stringify(Store.get())); s.profile.weekGoal = g; return s; };
    const a = await Backup.decode(await Backup.encode(mk(2))); const b = await Backup.decode(await Backup.encode(mk('<b>')));
    return [a.state.profile.weekGoal, b.state.profile.weekGoal].join();
  });
  await p36.click('#weekGoal summary'); await p36.click('[data-goal="0"]');
  check('36.8', 'Neue Woche beginnt bei 0 ohne Verlust, Sicherung behält das Ziel, falsche Werte fallen weg, abschaltbar', week36 === 'Wochenziel: 0 von 2 Challenges' && bk36 === '2,0' && (await p36.innerText('#weekGoal summary')).trim() === 'Wochenziel setzen', week36 + ' ' + bk36);
  /* Rückmeldung */
  const fbId = 'ge-einbein-ball';
  await p36.evaluate((id) => { CONFIG.feedbackMail = ''; Run.start(id, 'HARD'); Run.complete(id, null); location.hash = `#/done/${id}`; }, fbId); await p36.waitForSelector('.done-hero');
  const off36 = await p36.locator('#feedback').count();
  await p36.evaluate(() => { CONFIG.feedbackMail = 'app@verein.example'; Profile.save({ name: 'Geheim', ageGroup: 'KIND' }); });
  const fb36 = await p36.evaluate(() => ({ n: document.querySelectorAll('#feedback a').length, href: decodeURIComponent(document.querySelectorAll('#feedback a')[2].getAttribute('href')), txt: document.querySelector('#feedback').innerText }));
  check('36.9', 'Rückmeldung: ohne Adresse unsichtbar, sonst fertige E-Mail mit Challenge und Stufe, ohne Namen', off36 === 0 && fb36.n === 4 && fb36.href.startsWith('mailto:app@verein.example?') && /Einbeinstand/.test(fb36.href) && /Stufe: Schwer/.test(fb36.href) && /Rückmeldung: Zu schwer/.test(fb36.href) && !/Geheim/.test(fb36.href) && /Eltern/.test(fb36.txt), JSON.stringify(fb36));
  await p36.evaluate(() => { location.hash = '#/privacy'; }); await p36.waitForSelector('#privShared');
  const pv36 = /Rückmeldung an den Verein/.test(await p36.innerText('#privShared')) && /Wochenziel/.test(await p36.innerText('#privStored'));
  await p36.evaluate(() => { location.hash = '#/profile/settings'; }); await p36.waitForSelector('#feedbackLink');
  check('36.10', 'Datenschutzseite nennt Rückmeldung und Wochenziel, Einstellungen bieten „Idee oder Fehler melden“', pv36);
  /* Gedruckte QR-Schilder zeigen auf diese Kennungen: nie umbenennen oder löschen */
  const SIGNS = ['bw-lauf-20', 'ge-koordination', 'tm-fangspiele', 'fi-fuenf-uebungen', 'tm-fuenfzig-paesse', 'tm-zu-dritt', 'fi-wandsitzen', 'ge-einbein-ball', 'fi-sitzen', 'gen-gleichgewicht'];
  const c36q = await newContextRaw({ viewport: { width: 390, height: 844 } }); const p36q = await c36q.newPage(); const qr36 = [];
  for (const id of SIGNS) { await p36q.goto(`${BASE}#/challenge/${id}`); await p36q.waitForSelector('#view > *'); if (!await p36q.locator('#startBtn').count()) qr36.push(id); }
  await c36q.close();
  check('36.11', 'QR-Schilder: alle 10 Challenges öffnen sich auch auf einem neuen Handy direkt', !qr36.length, qr36.join());
  await p36.setViewportSize({ width: 320, height: 640 }); const nar36 = [];
  for (const h of ['#/discover', '#/challenges', '#/progress', '#/progress/badges', '#/profile/edit', `#/done/${fbId}`]) {
    await p36.evaluate((x) => { location.hash = x; }, h); await p36.waitForTimeout(80);
    if (await p36.evaluate(() => { document.querySelectorAll('#view details').forEach((d) => { d.open = true; }); return document.documentElement.scrollWidth > 320 || [...document.querySelectorAll('.more summary, [data-goal], [data-lib-more], #feedback a')].some((e) => { const r = e.getBoundingClientRect(); return r.height < 44; }); })) nar36.push(h);
  }
  check('36.12', 'Gekürzte Seiten passen auf 320 px, Tippflächen mind. 44 px', !nar36.length, nar36.join());
  check('36.13', 'Version mit Cache, keine Fehler in der Konsole (Phase 36)', err36.length === 0 && await p36.evaluate(() => CONFIG.phase >= 36) && fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes(`'reallife-v${await p36.evaluate(() => CONFIG.appVersion)}'`), err36.join(' | '));
  await c36.close();

  await browser.close(); srv.close();
  const failed = results.filter((r) => !r.ok);
  results.forEach((r) => console.log(`${r.ok ? 'OK  ' : 'FEHL'} ${r.id.padEnd(5)} ${r.name}${r.detail && !r.ok ? '  → ' + r.detail : r.detail ? '  (' + r.detail + ')' : ''}`));
  console.log(`\n${results.length - failed.length} von ${results.length} Prüfungen bestanden.`);
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
