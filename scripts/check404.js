import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = (process.argv[2] || 'http://localhost:3000').replace(/\/+$/, '');
let fail = 0;

async function checkRoute(p, expected) {
  const res = await fetch(`${base}${p}`, { redirect: 'manual' });
  const ok = res.status === expected;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${p} -> ${res.status} (expected ${expected})`);
  if (!ok) fail = 1;
}

const okRoutes = ['/', '/about', '/projects', '/contact', '/search', '/search?q=about'];
const notFoundRoutes = ['/random-gibberish', '/a/b/c', '/x?y=1', '/contcat', '/about/nope'];

for (const p of okRoutes) await checkRoute(p, 200);
for (const p of notFoundRoutes) await checkRoute(p, 404);

const html404 = fs.readFileSync(path.join(root, '404.html'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

const assetSet = new Set();
for (const m of html404.matchAll(/(?:href|src|from)\s*=?\s*['"](\/(?:styles|shared|vendor)\/[^'"]+)['"]/g)) {
  assetSet.add(m[1]);
}
for (const asset of [...assetSet]) {
  if (!asset.endsWith('.js')) continue;
  const full = path.join(root, asset.slice(1));
  if (!fs.existsSync(full)) continue;
  const src = fs.readFileSync(full, 'utf8');
  const dir = path.posix.dirname(asset);
  for (const m of src.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
    assetSet.add(path.posix.normalize(path.posix.join(dir, m[1])));
  }
}

console.log('\n--- 404.html Asset & SW Precache Audit ---');
let firstPartyBytes = fs.statSync(path.join(root, '404.html')).size;
let totalBytes = firstPartyBytes;
console.log(`404.html: ${firstPartyBytes} bytes`);

for (const asset of [...assetSet].sort()) {
  const res = await fetch(`${base}${asset}`);
  const inSw = swSrc.includes(`'${asset}'`);
  const filePath = path.join(root, asset.slice(1));
  const size = fs.existsSync(filePath) ? fs.statSync(filePath).size : 0;
  totalBytes += size;
  if (!asset.startsWith('/vendor/')) firstPartyBytes += size;
  const pass = res.status === 200 && inSw;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${asset} -> HTTP ${res.status}, sw=${inSw}, ${size} bytes`);
  if (!pass) fail = 1;
}

console.log(`\nFirst-party 404 code: ${firstPartyBytes} bytes (${(firstPartyBytes / 1024).toFixed(2)} KB)`);
console.log(`Total 404 code (incl. Matter.js): ${totalBytes} bytes (${(totalBytes / 1024).toFixed(2)} KB)`);
const underBudget = firstPartyBytes < 100000;
console.log(`Budget status: ${underBudget ? 'PASS' : 'FAIL'}`);
if (!underBudget) fail = 1;

process.exit(fail);
