#!/usr/bin/env node
/**
 * Lokaler Testserver ohne Fremdpakete.
 * Aufruf: node tools/serve.mjs [--port 8080] [--root .] [--prefix /sgm/juniorteam-spielerportal]
 * Mit --prefix wird die Bereitstellung in einem Unterordner (wie auf GitHub Pages) nachgestellt.
 * Service Worker laufen über http nur auf localhost.
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve, extname, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };
const PORT = Number(opt('port', 8080));
const ROOT = resolve(opt('root', join(dirname(fileURLToPath(import.meta.url)), '..')));
const PREFIX = (opt('prefix', '') || '').replace(/\/$/, '');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
};

createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (PREFIX) {
      if (!path.startsWith(`${PREFIX}/`)) { res.writeHead(path === PREFIX ? 301 : 404, path === PREFIX ? { Location: `${PREFIX}/` } : {}); res.end(); return; }
      path = path.slice(PREFIX.length);
    }
    let file = resolve(join(ROOT, path));
    if (file !== ROOT && !file.startsWith(ROOT + sep)) { res.writeHead(403); res.end(); return; }
    let info = await stat(file).catch(() => null);
    if (info && info.isDirectory()) {
      if (!path.endsWith('/')) { res.writeHead(301, { Location: `${PREFIX}${path}/` }); res.end(); return; }
      file = join(file, 'index.html');
      info = await stat(file).catch(() => null);
    }
    if (!info) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Nicht gefunden'); return; }
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file)] || 'application/octet-stream',
      'Cache-Control': file.endsWith('service-worker.js') || file.endsWith('precache-manifest.js') ? 'no-cache' : 'max-age=600',
    });
    res.end(body);
  } catch (err) {
    res.writeHead(500); res.end(String(err));
  }
}).listen(PORT, () => console.log(`Mein Fußball läuft auf http://localhost:${PORT}${PREFIX}/`));
