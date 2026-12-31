// Static checks on every built page: head tags, one h1, internal links resolve, JSON-LD parses, weight budget.
import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
const PUB = new URL('../public/', import.meta.url).pathname;
async function walk(d) { const out = []; for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) out.push(...await walk(p)); else out.push(p); } return out; }
const files = await walk(PUB);
const has = async p => { try { return (await stat(p)).isFile(); } catch { return false; } };
const resolve = async href => {
  const path = href.split(/[?#]/)[0];
  if (path === '/api/feedback') return true;
  if (path === '/') return has(join(PUB, 'index.html'));
  return (await has(join(PUB, path))) || (await has(join(PUB, path, 'index.html')));
};
let n = 0, total = 0;
for (const f of files.filter(f => f.endsWith('.html'))) {
  const rel = f.slice(PUB.length);
  if (['privacy.html', 'delete-account.html'].includes(rel)) continue; // Dwers app pages, kept as they are
  const h = await readFile(f, 'utf8');
  const size = Buffer.byteLength(h);
  assert.ok(/<html lang="(en|de)">/.test(h), `${rel}: lang`);
  assert.ok(/<title>[^<]{10,}<\/title>/.test(h), `${rel}: title`);
  assert.ok(/<meta name="description" content="[^"]{10,}">/.test(h), `${rel}: description`);
  assert.ok(/<link rel="canonical" href="https:\/\/dwers\.com\/[^"]*">/.test(h), `${rel}: canonical`);
  assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, `${rel}: exactly one h1`);
  assert.ok(!/\bNaN\b|>undefined<|"undefined"/.test(h), `${rel}: no NaN/undefined`);
  for (const [, j] of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) JSON.parse(j);
  for (const [, href] of h.matchAll(/(?:href|src|action)="(\/[^"]*)"/g)) if (!href.startsWith('/api/')) assert.ok(await resolve(href), `${rel}: broken link ${href}`);
  const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${rel}: duplicate id`);
  for (const [, forId] of h.matchAll(/<label for="([^"]+)"/g)) assert.ok(ids.includes(forId), `${rel}: label for missing #${forId}`);
  // page + its CSS + JS (+engine) under 150 KB before fonts
  let weight = size;
  for (const [, src] of h.matchAll(/(?:href|src|data-engine)="(\/(?:assets|engines)\/[^"?]+)/g)) weight += (await stat(join(PUB, src))).size;
  if (h.includes('/assets/calc.js')) weight += (await stat(join(PUB, 'assets/render.js'))).size;
  assert.ok(weight < 150 * 1024, `${rel}: weight ${weight} bytes`);
  total++; n++;
  console.log(`PASS ${rel} (${(weight / 1024).toFixed(1)} KB with CSS/JS)`);
}
for (const f of ['robots.txt', 'sitemap.xml', 'sw.js', 'manifest.webmanifest', '.well-known/assetlinks.json', '404.html']) assert.ok(await has(join(PUB, f)), `missing ${f}`);
const sm = await readFile(join(PUB, 'sitemap.xml'), 'utf8');
for (const [, loc] of sm.matchAll(/<loc>https:\/\/dwers\.com([^<]*)<\/loc>/g)) assert.ok(await resolve(loc || '/'), `sitemap: ${loc}`);
JSON.parse(await readFile(join(PUB, 'manifest.webmanifest'), 'utf8'));
JSON.parse(await readFile(join(PUB, '.well-known/assetlinks.json'), 'utf8'));
console.log(`${n} pages passed`);
