#!/usr/bin/env node
/**
 * Erzeugt precache-manifest.js: Liste aller Dateien, die der Service Worker
 * für den Offline-Betrieb speichert, plus Version (App-Version + Inhalts-Hash).
 * Aufruf: node tools/build-precache.mjs [App-Ordner]
 * Nach JEDER Änderung an ausgelieferten Dateien ausführen.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, relative, sep, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..'));

// Nicht ausgeliefert bzw. nicht vorab gespeichert
const EXCLUDE_DIRS = new Set(['tools', 'tests', 'docs', 'demo', 'node_modules', 'test-results', '.git', '.github']);
const EXCLUDE_FILES = new Set(['service-worker.js', 'precache-manifest.js', 'package.json', 'package-lock.json', 'README.md', '.gitignore', '.DS_Store']);

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.well-known') continue;
    const full = join(dir, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (dir === ROOT && EXCLUDE_DIRS.has(entry.name)) continue;
      out.push(...await walk(full));
    } else if (!(dir === ROOT && EXCLUDE_FILES.has(entry.name)) && !entry.name.endsWith('.md')) {
      out.push(full);
    }
  }
  return out;
}

export async function buildPrecache(root = ROOT) {
  const files = (await walk(root))
    .map((f) => relative(root, f).split(sep).join('/'))
    .sort();
  const hash = createHash('sha256');
  for (const file of files) {
    hash.update(file);
    hash.update(await readFile(join(root, file)));
  }
  const versionSource = await readFile(join(root, 'shared/js/version.js'), 'utf8');
  const appVersion = (versionSource.match(/APP_VERSION\s*=\s*'([^']+)'/) || [])[1];
  if (!appVersion) throw new Error('APP_VERSION nicht gefunden (shared/js/version.js)');
  const version = `${appVersion}-${hash.digest('hex').slice(0, 10)}`;
  const content = `/* Automatisch erzeugt von tools/build-precache.mjs – nicht von Hand bearbeiten. */
self.__PRECACHE = ${JSON.stringify({ version, files }, null, 2)};
`;
  await writeFile(join(root, 'precache-manifest.js'), content);
  return { version, files };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { version, files } = await buildPrecache();
  console.log(`precache-manifest.js geschrieben: Version ${version}, ${files.length} Dateien`);
}
