// Demand log tests: /api/search and /api/request with a fake D1 database. No personal data may be stored.
import assert from 'node:assert/strict';
const { default: worker } = await import('../src/worker.js');
const rows = [];
let countN = 0;
const DEMAND = { prepare: sql => ({ bind: (...a) => ({ run: async () => { rows.push({ sql, a }); return { success: true }; }, first: async () => (countN ? { id: 1 } : null) }) }) };
const env = { ASSETS: { fetch: async () => new Response('x') }, DEMAND };
const origin = { origin: 'https://dwers.com' };
const post = (path, body, headers = origin, e = env, json = true) => worker.fetch(Object.assign(new Request('https://dwers.com' + path, { method: 'POST', headers: { 'content-type': json ? 'application/json' : 'application/x-www-form-urlencoded', ...headers }, body: json ? JSON.stringify(body) : new URLSearchParams(body).toString() }), { cf: { country: 'PK' } }), e);
let n = 0; const ok = (c, m) => { assert.ok(c, m); console.log('PASS', m); n++; };
const last = () => rows.at(-1);

let r = await post('/api/search', { q: '  Pakistan   INCOME Tax ', results: 0 });
ok(r.status === 204 && /INSERT INTO searches/.test(last().sql) && last().a[1] === 'pakistan income tax' && last().a[2] === 'PK' && last().a[3] === 0, 'search term normalised and stored with day, country, results');
ok(/^\d{4}-\d{2}-\d{2}$/.test(last().a[0]) && last().a.length === 4, 'only day, term, country, results are stored');
for (const [q, why] of [['me@example.com', 'email'], ['03001234567', 'phone number'], ['https://evil.example', 'link'], ['www.site.com', 'domain'], ['a', 'too short'], ['', 'blank']]) {
  const before = rows.length; r = await post('/api/search', { q, results: 3 });
  ok(r.status === 204 && rows.length === before, `search with ${why} is dropped`);
}
let before = rows.length;
r = await post('/api/search', { q: 'bmi' }, { origin: 'https://evil.example' });
ok(r.status === 204 && rows.length === before, 'cross-site search ignored');
r = await post('/api/search', { q: 'bmi' }, {});
ok(r.status === 204 && rows.length === before, 'search with no Origin or Referer ignored');
r = await post('/api/search', { q: 'bmi' }, { referer: 'https://dwers.com/' });
ok(rows.length === before + 1, 'same-site Referer accepted when Origin is missing');
r = await post('/api/search', { q: 'x'.repeat(200) });
ok(last().a[1].length === 60, 'term capped at 60 characters');
before = rows.length;
for (let i = 0; i < 5100; i++) await post('/api/search', { q: 'cap test ' + (i % 50) });
ok(rows.filter(x => /INSERT INTO searches/.test(x.sql)).length === 5000, 'daily search cap (5,000 per instance) stops inserts without reading the database');
r = await post('/api/search', { q: 'bmi' }, origin, { ASSETS: env.ASSETS });
ok(r.status === 204, 'no database binding: quiet 204');
r = await worker.fetch(new Request('https://dwers.com/api/search', { method: 'POST', headers: { ...origin, 'content-type': 'application/json' }, body: '{bad json' }), env);
ok(r.status === 204, 'bad JSON: quiet 204');

r = await post('/api/request', { calculator: 'Pakistan salary tax', details: 'Email me at ali@example.com or call +92 300 1234567, see https://x.example/a', market: 'PK', page: '/bmi-calculator' }, origin, env, false);
ok(r.status === 303 && r.headers.get('location') === 'https://dwers.com/thanks-request', 'form request redirects to thanks page');
ok(/INSERT INTO requests/.test(last().sql) && last().a[1] === 'PK' && last().a[2] === 'PK' && last().a[3] === 'Pakistan salary tax' && last().a[5] === '/bmi-calculator', 'request stored with country, market, name and page');
ok(!/example\.com|1234567|https/.test(last().a[4]) && (last().a[4].match(/\[removed\]/g) || []).length === 3, 'email, phone and link removed from details');
before = rows.length;
r = await post('/api/request', { calculator: '', details: 'x' }, origin, env, false);
ok(r.status === 303 && r.headers.get('location') === 'https://dwers.com/request-a-calculator' && rows.length === before, 'empty request sends visitor back to the form');
r = await post('/api/request', { calculator: 'Zakat', page: 'https://evil', market: 'XYZ' });
ok(r.status === 204 && last().a[2] === '' && last().a[5] === '', 'JSON request: bad page and market dropped');
before = rows.length;
r = await post('/api/request', { calculator: 'Zakat' }, { origin: 'https://evil.example' }, env, false);
ok(r.status === 303 && rows.length === before, 'cross-site request not stored');
countN = 500; before = rows.length;
r = await post('/api/request', { calculator: 'Cap' });
ok(rows.length === before, 'daily request cap stops inserts'); countN = 0;
r = await worker.fetch(new Request('https://dwers.com/api/request'), env);
ok(r.status === 405, 'GET /api/request is 405');
r = await post('/api/feedback', { page: 'bmi', message: 'wrong for me@x.com' }, origin, env, false);
ok(r.status === 303 && /INSERT INTO feedback/.test(last().sql) && !/me@x/.test(last().a[3]), 'feedback stored in database with email removed');
console.log(`${n} demand checks passed`);
