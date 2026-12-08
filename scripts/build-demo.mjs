#!/usr/bin/env node
// Builds the public demo page (docs/index.html, served by GitHub Pages) from the template.
// It carries no one's history: with no data inlined, the player falls back to the sample year in DEMO.
// Usage: node scripts/build-demo.mjs [--repo https://github.com/owner/name]
// The repo link ("Make your own on GitHub") defaults to this checkout's origin remote.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const b64 = f => fs.readFileSync(path.join(ROOT, 'assets', f)).toString('base64');
const FONT_FILES = { BRICOLAGE: 'bricolage-grotesque', MONO: 'jetbrains-mono' };
const inlineFont = k => { const [fam, ...sub] = k.split('_'); return 'data:font/woff2;base64,' + b64(`fonts/${FONT_FILES[fam]}-${sub.join('-').toLowerCase()}.woff2`); };

const GITHUB = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/;
const argRepo = process.argv.indexOf('--repo');
let repo = argRepo > 0 ? process.argv[argRepo + 1] : '';
if (!repo) { try { repo = execSync('git remote get-url origin', { cwd: ROOT, encoding: 'utf8' }).trim().replace(/\.git$/, ''); } catch {} }
if (repo && !GITHUB.test(repo)) { console.log(`ignoring repo link ${repo}: not a github.com URL`); repo = ''; }

const html = fs.readFileSync(path.join(ROOT, 'assets', 'template.html'), 'utf8')
  .replace('"__CUSTOM_MUSIC__"', '""')
  .replaceAll('__AIS_LOGO_DARK__', 'data:image/png;base64,' + b64('ais-logo-on-dark.png'))
  .replaceAll('__AIS_LOGO_LIGHT__', 'data:image/png;base64,' + b64('ais-logo-on-light.png'))
  .replace(/__FONT_([A-Z_]+)__/g, (_, k) => inlineFont(k))
  // The demo, and only the demo, gets "make your own" links to the repo.
  .replace('<script id="wrapped-data"', () => (repo ? `<script>window.WRAPPED_REPO = ${JSON.stringify(repo)};</script>\n` : '') + '<script id="wrapped-data"');

if (!html.includes('/*__WRAPPED_DATA__*/null')) throw new Error('template data slot changed; the demo must not carry real data');
const out = path.join(ROOT, 'docs', 'index.html');
fs.writeFileSync(out, html);
fs.writeFileSync(path.join(ROOT, 'docs', '.nojekyll'), '');
console.log(`wrote ${path.relative(ROOT, out)} (${(html.length / 1024).toFixed(0)} KB)${repo ? `, linking ${repo}` : ''}`);
