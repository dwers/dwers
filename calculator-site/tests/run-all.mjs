// node tests/run-all.mjs : builds the site and runs every test file; exits non-zero on any failure.
import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
const dir = new URL('.', import.meta.url).pathname;
const b = spawnSync(process.execPath, [new URL('../build.mjs', import.meta.url).pathname], { stdio: 'inherit' });
if (b.status) process.exit(b.status);
let failed = [];
for (const f of (await readdir(dir)).filter(f => f.endsWith('.test.mjs')).sort()) {
  const r = spawnSync(process.execPath, [dir + f], { encoding: 'utf8' });
  const last = (r.stdout.trim().split('\n').pop() || '').slice(0, 120);
  console.log(`${r.status ? 'FAIL' : 'ok  '} ${f}  ${last}`);
  if (r.status) { failed.push(f); console.log(r.stdout.slice(-1500), r.stderr.slice(-1500)); }
}
console.log(failed.length ? `\n${failed.length} test file(s) failed: ${failed.join(', ')}` : '\nAll test files passed');
process.exit(failed.length ? 1 : 0);
