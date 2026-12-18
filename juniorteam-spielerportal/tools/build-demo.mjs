#!/usr/bin/env node
/**
 * Erzeugt die Demo-Version (zum Durchklicken mit simulierter Zeit) als
 * eigenen Ordner neben der App, z. B. ../juniorteam-spielerportal-demo/.
 * Die Demo hat eine eigene Datenbank, einen eigenen Offline-Speicher und
 * eine Steuerung (Ordner demo/). Die echte App wird nicht verändert.
 * Aufruf: node tools/build-demo.mjs [Zielordner]
 */
import { cp, rm, readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { join, resolve, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(process.argv[2] || join(ROOT, '..', 'juniorteam-spielerportal-demo'));
const SKIP = new Set(['tools', 'tests', 'docs', 'node_modules', 'test-results', 'demo', '.git', 'package.json', 'package-lock.json', '.gitignore', 'README.md']);
const CONTROL = 'demo-steuerung';

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
for (const entry of await readdir(ROOT)) {
  if (SKIP.has(entry)) continue;
  await cp(join(ROOT, entry), join(OUT, entry), { recursive: true, dereference: false, filter: (src) => !src.endsWith('.DS_Store') });
}
await cp(join(ROOT, 'demo'), join(OUT, CONTROL), { recursive: true });

async function edit(rel, from, to) {
  const file = join(OUT, rel);
  const text = await readFile(file, 'utf8');
  if (!text.includes(from)) throw new Error(`${rel}: „${from}“ nicht gefunden`);
  await writeFile(file, text.replace(from, to));
}
// Getrennte Speicher: eigene Datenbank, eigener Cache-Präfix (nicht „juniorteam-“), eigener Kanal
await edit('service-worker.js', "const CACHE_PREFIX = 'juniorteam-';", "const CACHE_PREFIX = 'jtdemo-';");
await edit('shared/js/storage/schema.js', "export const DB_NAME = 'juniorteam';", "export const DB_NAME = 'juniorteam-demo';");
await edit('shared/js/events.js', "new BroadcastChannel('juniorteam')", "new BroadcastChannel('juniorteam-demo')");
await edit('shared/js/app-shell.js', "h('span', { class: 'app-header__title' }, title),", "h('span', { class: 'app-header__title' }, `${title} · DEMO`),");
await edit('manifest.webmanifest', '"name": "Mein Fußball – Juniorteam Sechta"', '"name": "Mein Fußball DEMO"');
await edit('manifest.webmanifest', '"short_name": "Mein Fußball"', '"short_name": "Fußball DEMO"');

// Demo-Uhr vor den App-Modulen laden, Steuerung danach
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.name.endsWith('.html')) {
      const prefix = relative(dirname(full), OUT).split(sep).filter(Boolean).map(() => '..').join('/');
      const base = prefix ? `${prefix}/` : '';
      let html = await readFile(full, 'utf8');
      html = html.replace('<title>', `<script src="${base}${CONTROL}/clock.js"></script>\n  <link rel="stylesheet" href="${base}${CONTROL}/panel.css">\n  <script type="module" src="${base}${CONTROL}/panel.js"></script>\n  <title>`)
        .replace('content="Mein Fußball"', 'content="Fußball DEMO"');
      await writeFile(full, html);
    }
  }
}
await walk(OUT);
await writeFile(join(OUT, 'README.md'), '# Demo – Mein Fußball\n\nErzeugt mit `juniorteam-spielerportal/tools/build-demo.mjs`. Nicht von Hand ändern. Eigene Datenbank (`juniorteam-demo`) und eigener Offline-Speicher (`jtdemo-*`); die echte App wird nicht berührt.\n');
execFileSync(process.execPath, [join(ROOT, 'tools/build-precache.mjs'), OUT], { stdio: 'inherit' });
console.log(`Demo erzeugt: ${OUT}`);
