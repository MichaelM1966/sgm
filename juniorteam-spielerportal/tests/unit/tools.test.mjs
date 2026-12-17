import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));

test('precache-manifest ist aktuell und enthält alle Pflichtdateien', async () => {
  const before = readFileSync(`${root}precache-manifest.js`, 'utf8');
  execFileSync(process.execPath, [`${root}tools/build-precache.mjs`, root]);
  const after = readFileSync(`${root}precache-manifest.js`, 'utf8');
  assert.equal(after, before, 'precache-manifest.js war veraltet – bitte „npm run build“ ausführen und committen');
  const files = JSON.parse(after.slice(after.indexOf('{'), after.lastIndexOf('}') + 1)).files;
  for (const required of ['index.html', 'offline.html', 'manifest.webmanifest', 'modules/challenges/index.html', 'modules/training/index.html', 'content/modules.json']) {
    assert.ok(files.includes(required), `${required} fehlt im Precache`);
  }
  for (const file of files) {
    assert.ok(!file.startsWith('tools/') && !file.startsWith('tests/') && !file.startsWith('docs/'), `${file} darf nicht ausgeliefert werden`);
  }
});

test('Inhaltsprüfung besteht', () => {
  execFileSync(process.execPath, [`${root}tools/check-content.mjs`, root], { stdio: 'pipe' });
});
