// Tests for engines/depreciation-calculator.js. Run: node tests/depreciation-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CSUN] California State University Northridge, Depreciation https://www.csun.edu/~hfact004/Depreciation.html :
//         cost $50,000, salvage $5,000, 10 years / 100,000 units. SL $4,500/yr; units $0.45/unit, 6,000/9,000/12,000 units ->
//         $2,700/$4,050/$5,400; SYD 45,000 x 10/55 = 8,182, x 7/55 = 5,727; DDB 10,000, 8,000, 6,400, 5,120, 4,096, 3,276.
//  [OSX]  OpenStax Principles of Accounting 11.3 https://openstax.org/books/principles-financial-accounting/pages/11-3-explain-and-apply-depreciation-methods-to-allocate-capitalized-costs :
//         Kenzie press cost $58,000, salvage $10,000, 5 years: SL $9,600; DDB 23,200 / 13,920 / 8,352 / 2,528 / 0;
//         units 960,000 pages, $0.05/page, 180,000 pages -> $9,000.
//  [CALT] Iowa State CALT https://www.calt.iastate.edu/taxplace-article/using-percentage-tables-calculate-depreciation :
//         $200,000 tractor, 5-year MACRS, year 3 = 19.20% = $38,400.
//  [P946] IRS Pub 946 (1996) https://stuff.mit.edu/afs/net/dev/reference/taxes/1996/federal/publications/p946.pdf :
//         $5,000 of 3-year property: $1,666.50 (33.33%) year 1 and $2,222.50 (44.45%) year 2.
//  [CEN]  Cengage Table 8.2 (IRS Table A-1 reproduced) https://cxp.cengage.com/contentservice/assets/T=1618167328102/whitf38h/images/ch08/tables_8-2_8-3_8-5.html
//  [PY]   python3 -c "def dbsl(c,s,n,f): ... d=max(min(b-s,b*f/n),(b-s)/(n-y))" -> 10000,0,5,150%: [3000, 2100, 1633.3333 x3]
// Tolerance: $0.01 unless stated (CSUN rounds to whole dollars, so $1 there).
import assert from 'node:assert/strict';
import { calculate, MACRS_HY } from '../engines/depreciation-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const money = (s) => Number(String(s).replace(/[^0-9.-]/g, ''));
const calc = (o) => calculate({ cost: 50000, salvage: 5000, life: 10, method: 'sl', dbRate: 200, macrsClass: '5', totalUnits: 100000, unitsByYear: '', currency: 'USD', ...o });
const depCol = (r) => { const i = r.table.columns.indexOf('Depreciation'); return r.table.rows.map((row) => money(row[i])); };

t('CSUN straight-line $50,000 - $5,000 over 10 years = $4,500 a year', () => {
  const r = calc({}); near(r.headline.amount, 4500, 0.01, 'year 1'); assert.equal(r.table.rows.length, 10); near(line(r, 'book'), 5000, 0.01, 'book');
});
t('CSUN units of production $0.45/unit: 6,000, 9,000, 12,000 units -> 2,700, 4,050, 5,400 (total 12,150)', () => {
  const r = calc({ method: 'units', unitsByYear: '6000, 9000, 12000' });
  near(line(r, 'perunit'), 0.45, 1e-9, 'per unit'); assert.deepEqual(depCol(r), [2700, 4050, 5400]); near(line(r, 'total'), 12150, 0.01, 'total');
});
t("CSUN sum-of-the-years' digits 45,000 x 10/55 = 8,182; x 7/55 = 5,727", () => {
  const d = depCol(calc({ method: 'syd' })); near(d[0], 8182, 1, 'y1'); near(d[1], 7364, 1, 'y2'); near(d[3], 5727, 1, 'y4'); near(d[4], 4909, 1, 'y5');
  near(d.reduce((a, b) => a + b, 0), 45000, 0.05, 'sum');
});
t('CSUN double-declining 2/10: 10,000, 8,000, 6,400, 5,120, 4,096, 3,276', () => {
  const d = depCol(calc({ method: 'db' })); [10000, 8000, 6400, 5120, 4096, 3276.8].forEach((x, i) => near(d[i], x, 0.01, 'y' + (i + 1)));
});
t('OSX straight-line $58,000, salvage $10,000, 5 years -> $9,600 a year, book $10,000', () => {
  const r = calc({ cost: 58000, salvage: 10000, life: 5 }); near(r.headline.amount, 9600, 0.01, 'y1'); near(line(r, 'book'), 10000, 0.01, 'book');
});
t('OSX double-declining 40%: 23,200, 13,920, 8,352, 2,528 (limited to salvage), 0', () => {
  for (const method of ['db', 'dbsl']) {
    const d = depCol(calc({ cost: 58000, salvage: 10000, life: 5, method }));
    [23200, 13920, 8352, 2528, 0].forEach((x, i) => near(d[i], x, 0.01, method + ' y' + (i + 1)));
  }
});
t('OSX units of production 960,000 pages, 180,000 pages -> $9,000', () => {
  const r = calc({ cost: 58000, salvage: 10000, method: 'units', totalUnits: 960000, unitsByYear: '180000 200000 210000 190000 180000' });
  assert.deepEqual(depCol(r), [9000, 10000, 10500, 9500, 9000]); near(line(r, 'book'), 10000, 0.01, 'book');
});
t('CALT MACRS 5-year $200,000, year 3 = 19.20% = $38,400', () => {
  const r = calc({ cost: 200000, method: 'macrs', macrsClass: '5' }); near(depCol(r)[2], 38400, 0.01, 'y3'); assert.equal(r.table.rows.length, 6);
  near(r.headline.amount, 40000, 0.01, 'y1 20%');
});
t('P946 MACRS 3-year $5,000 -> $1,666.50 then $2,222.50; salvage ignored', () => {
  const r = calc({ cost: 5000, salvage: 1000, method: 'macrs', macrsClass: '3' }); const d = depCol(r);
  near(d[0], 1666.5, 0.001, 'y1'); near(d[1], 2222.5, 0.001, 'y2'); near(line(r, 'book'), 0, 0.001, 'book');
});
t('CEN Table A-1 values: 7-year year 1 14.29%, 10-year year 11 3.28%, 15-year year 16 2.95%, 20-year year 21 2.231%; each column sums to 100%', () => {
  assert.equal(MACRS_HY[7][0], 14.29); assert.equal(MACRS_HY[10][10], 3.28); assert.equal(MACRS_HY[15][15], 2.95); assert.equal(MACRS_HY[20][20], 2.231);
  for (const k of [3, 5, 7, 10, 15, 20]) near(MACRS_HY[k].reduce((a, b) => a + b, 0), 100, 0.011, `${k}-year sum`);
  assert.equal(calc({ method: 'macrs', macrsClass: '20' }).table.rows.length, 21);
});
t('PY 150% declining balance with switch, $10,000, no salvage, 5 years -> 3,000, 2,100, 1,633.33 x 3', () => {
  const d = depCol(calc({ cost: 10000, salvage: 0, life: 5, method: 'dbsl', dbRate: 150 })); [3000, 2100, 1633.3333, 1633.3333, 1633.3333].forEach((x, i) => near(d[i], x, 0.01, 'y' + (i + 1)));
});
t('PY DDB with switch $50,000/$5,000/10 years: years 9-10 = 1,694.30 each, ends at salvage', () => {
  const r = calc({ method: 'dbsl' }); const d = depCol(r); near(d[7], 2097.15, 0.01, 'y8'); near(d[8], 1694.30, 0.01, 'y9'); near(d[9], 1694.30, 0.01, 'y10'); near(line(r, 'book'), 5000, 0.01, 'book');
});
t('Zero, blank and impossible inputs give a dash and a message, never throw', () => {
  for (const o of [{ cost: 0 }, { cost: '' }, { salvage: 60000 }, { method: 'units', unitsByYear: '' }, { method: 'units', totalUnits: 0, unitsByYear: '5' }, { life: '' }, { life: 0, method: 'syd' }]) {
    const r = calc(o);
    assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 10);
  }
});
t('Very large cost $1 trillion straight-line; life over 50 capped; currency switch to GBP and INR', () => {
  near(calc({ cost: 1e12, salvage: 0, life: 10 }).headline.amount, 1e11, 0.01, 'large');
  const r = calc({ life: 80 }); assert.equal(r.table.rows.length, 50); assert.ok(r.notes.some((n) => /capped/.test(n)));
  assert.equal(calc({ currency: 'GBP' }).table.rows[0][1], '£4,500.00');
  assert.equal(calc({ currency: 'INR', cost: 500000, salvage: 0 }).table.rows[0][1], '₹50,000.00');
});

console.log(`${pass} passed`);
