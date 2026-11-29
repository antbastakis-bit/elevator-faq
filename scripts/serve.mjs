#!/usr/bin/env node
/**
 * Zero-dependency static server for local preview of site/.
 *
 *   node scripts/serve.mjs [--root site] [--port 4321] [--host 127.0.0.1]
 *
 * Serves files, correct MIME types, directory index, SPA-less 404.html, no directory listing.
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf('--' + name);
  return i !== -1 && args[i + 1] ? args[i + 1] : def;
};

const ROOT = resolve(opt('root', join(__dirname, '..', 'site')));
const PORT = Number(opt('port', process.env.PORT || 4321));
const HOST = opt('host', '127.0.0.1');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const safeJoin = (root, urlPath) => {
  const decoded = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const p = normalize(join(root, decoded));
  if (p !== root && !p.startsWith(root + sep)) return null; // block traversal
  return p;
};

const server = createServer(async (req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405).end('Method Not Allowed');
      return;
    }
    const urlPath = (req.url || '/').split('?')[0];
    let file = safeJoin(ROOT, urlPath);
    if (!file) { res.writeHead(403).end('Forbidden'); return; }

    let s = await stat(file).catch(() => null);
    if (s && s.isDirectory()) {
      const idx = join(file, 'index.html');
      if (await stat(idx).catch(() => null)) { file = idx; s = await stat(idx); }
    }

    if (!s || !s.isFile()) {
      // custom 404
      const nf = join(ROOT, '404.html');
      const body = await readFile(nf).catch(() => Buffer.from('Not found'));
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }).end(body);
      return;
    }

    const body = await readFile(file);
    const type = MIME[extname(file).toLowerCase()] || 'application/octet-stream';
    const headers = { 'Content-Type': type, 'Content-Length': body.length, 'Cache-Control': 'no-cache' };
    res.writeHead(200, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (err) {
    res.writeHead(500).end('Server error: ' + err.message);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Serving ${ROOT}`);
  console.log(`→ http://${HOST}:${PORT}`);
});
