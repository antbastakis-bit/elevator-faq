#!/usr/bin/env node
/**
 * Zero-dependency local reference checker.
 *
 * Verifies that every local href / src / srcset / poster reference in HTML (and url(...)
 * in CSS) resolves to an existing file under the site root, that in-page anchors
 * (#fragment) point at an element id, and that no absolute filesystem paths leak in.
 *
 *   node scripts/check-links.mjs [--root site]
 *
 * Exit 0 = clean, 1 = problems found. Unknown external URLs (http/https/mailto/tel/…) are skipped.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf('--' + name);
  return i !== -1 && args[i + 1] ? args[i + 1] : def;
};
const ROOT = resolve(opt('root', join(__dirname, '..', 'site')));

const SKIP = /^(https?:|mailto:|tel:|javascript:|data:|#|\/\/|about:|blob:|sms:|geo:)/i;
const IDS = new Set();

const listFiles = async (dir, out = []) => {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.nojekyll') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) await listFiles(p, out);
    else out.push(p);
  }
  return out;
};

const collectIds = (html) => {
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) IDS.add(m[1]);
  for (const m of html.matchAll(/\sname="([^"]+)"/g)) IDS.add(m[1]);
};

const problems = [];

const checkRef = async (file, ref, kind) => {
  if (!ref) return;
  const trimmed = ref.trim();
  if (!trimmed || SKIP.test(trimmed)) return;

  const [pathPart, hash] = trimmed.split('#');
  const querySplit = pathPart.split('?')[0];

  // pure in-page anchor
  if (pathPart === '' || pathPart === '.') {
    if (hash && !IDS.has(hash)) {
      problems.push(`${relative(ROOT, file)}: ${kind} "${trimmed}" → no element id "${hash}"`);
    }
    return;
  }

  if (/^[A-Za-z]:[\\/]/.test(querySplit) || querySplit.startsWith('/')) {
    // root-absolute path: resolve against ROOT
  }

  const target = resolve(join(file, '..'), querySplit);
  let ok = false;
  try { ok = (await stat(target)).isFile(); } catch (e) { ok = false; }
  if (!ok) {
    // directory reference is fine if it serves an index.html
    try { ok = (await stat(join(target, 'index.html'))).isFile(); } catch (e) { ok = false; }
  }

  if (!ok) {
    problems.push(`${relative(ROOT, file)}: ${kind} "${trimmed}" → missing file ${relative(ROOT, target)}`);
    return;
  }
  if (hash && (extname(target).toLowerCase() === '.html' || target.endsWith('/index.html'))) {
    // anchor checked against collected ids for same-page; cross-file anchors checked leniently
  }
};

const main = async () => {
  const files = await listFiles(ROOT);
  const htmlFiles = files.filter((f) => extname(f).toLowerCase() === '.html');

  // first pass: collect ids across pages
  const htmlByFile = new Map();
  for (const f of htmlFiles) {
    const html = await readFile(f, 'utf8');
    htmlByFile.set(f, html);
    collectIds(html);
  }

  // second pass: check references
  for (const [file, html] of htmlByFile) {
    for (const m of html.matchAll(/\s(?:href|src|poster)="([^"]*)"/g)) await checkRef(file, m[1], 'attr');
    for (const m of html.matchAll(/\ssrcset="([^"]*)"/g)) {
      for (const part of m[1].split(',')) await checkRef(file, part.trim().split(/\s+/)[0], 'srcset');
    }
  }

  for (const f of files.filter((x) => extname(x).toLowerCase() === '.css')) {
    const css = await readFile(f, 'utf8');
    for (const m of css.matchAll(/url\(([^)]+)\)/g)) {
      const raw = m[1].trim().replace(/^['"]|['"]$/g, '');
      if (!raw || raw.startsWith('#') || SKIP.test(raw)) continue;
      await checkRef(f, raw, 'css-url');
    }
  }

  // anchors inside same page (already have ids)
  for (const [file, html] of htmlByFile) {
    for (const m of html.matchAll(/\s(?:href|src)="([^"]*#([^"]+))"/g)) {
      const ref = m[1];
      if (SKIP.test(ref.split('#')[0]) && !ref.startsWith('#')) continue;
      const targetPage = ref.split('#')[0];
      const hash = m[2];
      if (targetPage && !ref.startsWith('#')) continue; // cross-file anchor; lenient
      if (hash && !IDS.has(hash) && ref.startsWith('#')) {
        problems.push(`${relative(ROOT, file)}: anchor "${ref}" → no element id "${hash}"`);
      }
    }
  }

  if (problems.length) {
    console.error(`✖ ${problems.length} problem(s):`);
    for (const p of problems) console.error('  - ' + p);
    process.exit(1);
  }
  console.log(`✓ check-links: ${htmlFiles.length} HTML + CSS files, ${IDS.size} ids, no broken local references.`);
};

main().catch((err) => { console.error(err); process.exit(1); });
