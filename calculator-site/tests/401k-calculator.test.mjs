// Tests for engines/401k-calculator.js. Run: node tests/401k-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [N26-66] IRS Notice 2026-66 https://www.irs.gov/pub/irs-drop/n-26-66.pdf : 2027 (2026) 402(g) $25,500 ($24,500); catch-up 50+ $8,500 ($8,000);
//           ages 60-63 $11,750 ($11,250); 415(c) $75,000 ($72,000); 401(a)(17) $375,000 ($360,000); 414(v)(7) $155,000 ($150,000).
//  [IR26]   IRS IR-2026-136 https://irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500 (total $34,000 for 50+)
//  [IR25]   IRS IR-2025-111 https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500
//  [CNV]    Calculator.net Investment Calculator (independent): $10,000 start, $650/month at month end, 6% compounded annually,
//           30 years -> $690,868.34, year 1 $18,612.24. (A $60,000 salary at 10% plus a 50%-up-to-6% match = $7,800 a year = $650 a month.)
//  [CN401]  Calculator.net 401(k) page text quotes 2026 totals $24,500 / $32,500 (50+) / $35,750 (60-63) and $72,000 overall.
//  [HAND]   Worked by hand (verify/401k-calculator.md).
// Tolerance: $0.005 for money (cents printed by the independent page); IRS limits exact.
import assert from 'node:assert/strict';
import { calculate, deferralLimit, yearContributions } from '../engines/401k-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const c = (o) => calculate({ salary: 60000, pct: 10, match1: 50, upTo1: 6, balance: 10000, age: 35, retireAge: 65, returnRate: 6, raise: 0, startYear: '2027', match2: 0, upTo2: 0, catchUp: true, inflation: 0, ...o });
const line = (r, id) => r.lines.find((l) => l.id === id).amount;

t('[CNV] $60,000, 10% + 50% match up to 6%, $10,000 balance, 6%, 30 years, no raises -> $690,868.34; year 1 $18,612.24', () => {
  const r = c({});
  near(r.headline.amount, 690868.34, 0.005, 'balance'); near(line(r, 'you'), 180000, 1e-9, 'you'); near(line(r, 'employer'), 54000, 1e-9, 'employer');
  assert.equal(r.table.rows[0][5], '$18,612');
});
t('[N26-66 / IR26 / IR25 / CN401] deferral limits by age: 2027 $25,500 / $34,000 (50+) / $37,250 (60-63); 2026 $24,500 / $32,500 / $35,750', () => {
  assert.equal(deferralLimit(2027, 49).total, 25500); assert.equal(deferralLimit(2027, 50).total, 34000);
  assert.equal(deferralLimit(2027, 60).total, 37250); assert.equal(deferralLimit(2027, 63).total, 37250); assert.equal(deferralLimit(2027, 64).total, 34000);
  assert.equal(deferralLimit(2026, 45).total, 24500); assert.equal(deferralLimit(2026, 55).total, 32500); assert.equal(deferralLimit(2026, 62).total, 35750);
  assert.equal(deferralLimit(2027, 55, false).total, 25500);
});
t('[N26-66] contribution capped at the limit: $300,000 at 15%, age 61, 2027 -> $37,250 with a note', () => {
  const r = c({ salary: 300000, pct: 15, age: 61, retireAge: 62, balance: 0 });
  near(line(r, 'first_you'), 37250, 1e-9, 'deferral'); assert.ok(r.notes.some((n) => /capped/.test(n)));
  assert.ok(r.notes.some((n) => /\$155,000/.test(n)), 'Roth catch-up note uses the 2027 $155,000 threshold');
});
t('[N26-66] 415(c): $400,000, 10%, 200% match up to 10%, age 40, 2027 -> match cut from $51,000 to $49,500 (25,500 + 49,500 = 75,000)', () => {
  const y = yearContributions({ year: 2027, age: 40, salary: 400000, pct: 10, match1: 200, upTo1: 10 });
  near(y.deferral, 25500, 1e-9, 'deferral'); near(y.match, 49500, 1e-9, 'match'); assert.ok(y.matchCapped);
});
t('[N26-66] 415(c) excludes catch-up: same plan at age 55 -> deferral $34,000, match $49,500, total $83,500', () => {
  const y = yearContributions({ year: 2027, age: 55, salary: 400000, pct: 10, match1: 200, upTo1: 10 });
  near(y.deferral, 34000, 1e-9, 'deferral'); near(y.match, 49500, 1e-9, 'match'); near(y.deferral + y.match, 83500, 1e-9, 'total');
});
t('[N26-66] 401(a)(17): $500,000, 10%, 50% up to 6% -> match on $375,000 pay only: 0.5 x 22,500 = $11,250 (2026: 0.5 x 21,600 = $10,800)', () => {
  near(yearContributions({ year: 2027, age: 40, salary: 500000, pct: 10, match1: 50, upTo1: 6 }).match, 11250, 1e-9, '2027');
  near(yearContributions({ year: 2026, age: 40, salary: 500000, pct: 10, match1: 50, upTo1: 6 }).match, 10800, 1e-9, '2026');
});
t('[HAND] safe harbor match 100% of 3% + 50% of next 2%: $100,000 at 5% -> $3,000 + $1,000 = $4,000; at 2% -> $2,000', () => {
  near(yearContributions({ year: 2027, age: 30, salary: 100000, pct: 5, match1: 100, upTo1: 3, match2: 50, upTo2: 2 }).match, 4000, 1e-9, '5%');
  near(yearContributions({ year: 2027, age: 30, salary: 100000, pct: 2, match1: 100, upTo1: 3, match2: 50, upTo2: 2 }).match, 2000, 1e-9, '2%');
});
t('[HAND] raises: $50,000 +3%/yr, 6% + 100% up to 3%, 5% return, 3 years: 4,500 / 4,635 / 4,774.05 a year paid monthly -> $4,602.22, $9,572.61, $14,933.73 (factor ((1.05 - 1) / (1.05^(1/12) - 1)) / 12 = 1.0227148)', () => {
  const r = c({ salary: 50000, raise: 3, pct: 6, match1: 100, upTo1: 3, balance: 0, returnRate: 5, age: 40, retireAge: 43 });
  near(r.headline.amount, 14933.73, 0.005, 'balance'); assert.deepEqual(r.table.rows.map((x) => x[5]), ['$4,602', '$9,573', '$14,934']);
});
t('[HAND] zero return, 2026 start: $40,000 at 5%, no match, 2 years -> $4,000 + balance; inflation 2% gives today\'s money', () => {
  const r = c({ salary: 40000, pct: 5, match1: 0, balance: 1000, returnRate: 0, age: 30, retireAge: 32, startYear: '2026', inflation: 2 });
  near(r.headline.amount, 5000, 1e-9, 'balance'); near(line(r, 'real'), 5000 / 1.0404, 1e-6, 'real');
});
t('catch-up switched off at 55 -> $25,500; all options render cleanly', () => {
  near(line(c({ salary: 200000, pct: 20, age: 55, retireAge: 56, catchUp: false }), 'first_you'), 25500, 1e-9, 'no catch-up');
  for (const startYear of ['2026', '2027']) assert.ok(!/NaN|Infinity|undefined/.test(JSON.stringify(c({ startYear, age: 20, retireAge: 85 }))));
});
console.log(`${pass} tests passed`);
