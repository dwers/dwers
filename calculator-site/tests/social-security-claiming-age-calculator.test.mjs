// Tests for engines/social-security-claiming-age-calculator.js. Run: node tests/social-security-claiming-age-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [DRC] SSA "Effect of Early or Delayed Retirement on Retirement Benefits" https://www.ssa.gov/oact/ProgData/ar_drc.html :
//        % of PIA at 62/63/64/65/66/67/70: 1943-54: 75, 80, 86 2/3, 93 1/3, 100, 108, 132; 1955: 74 1/6, 79 1/6, 85 5/9, 92 2/9,
//        98 8/9, 106 2/3, 130 2/3; 1957: 72 1/2, 77 1/2, 83 1/3, 90, 96 2/3, 104, 128; 1959: 70 5/6, ..., 125 1/3; 1960+: 70, 75, 80, 86 2/3, 93 1/3, 100, 124.
//  [AR]  SSA "Benefit reduction for early retirement" https://www.ssa.gov/benefits/retirement/planner/agereduction.html :
//        $1,000 benefit at 62: 1958 -> $716, 1960+ -> $700; January 1 births use the previous year.
//  [EX]  SSA "Benefit calculation examples for workers retiring in 2026" https://www.ssa.gov/OACT/ProgData/retirebenefit2.html :
//        PIA $2,720.20 claimed at 62 after 60 months of reduction -> $1,904.00 (rounded down to the dollar).
//  [PY]  python3 with fractions for cases not in a table (command in comment).
// Tolerance: share of PIA 0.0001 percentage points (the line is shown to 4 decimals); dollars exact (SSA rounds down to the whole dollar).
import assert from 'node:assert/strict';
import { calculate } from '../engines/social-security-claiming-age-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ pia: 1000, birthYear: 1960, claimAge: 67, claimExtraMonths: 0, jan1: false, toAge: 85, ...o });
const share = (o) => line(calc(o), 'factor');
const row = (by, pcts) => t(`DRC ${by}: % of PIA at 62-67 and 70`, () => {
  [62, 63, 64, 65, 66, 67, 70].forEach((a, k) => near(share({ birthYear: by, claimAge: a }), pcts[k], 1e-4, `age ${a}`));
});

row(1950, [75, 80, 86 + 2 / 3, 93 + 1 / 3, 100, 108, 132]);
row(1955, [74 + 1 / 6, 79 + 1 / 6, 85 + 5 / 9, 92 + 2 / 9, 98 + 8 / 9, 106 + 2 / 3, 130 + 2 / 3]);
row(1957, [72.5, 77.5, 83 + 1 / 3, 90, 96 + 2 / 3, 104, 128]);
row(1959, [70 + 5 / 6, 75 + 5 / 6, 81 + 1 / 9, 87 + 7 / 9, 94 + 4 / 9, 101 + 1 / 3, 125 + 1 / 3]);
row(1960, [70, 75, 80, 86 + 2 / 3, 93 + 1 / 3, 100, 124]);
row(1990, [70, 75, 80, 86 + 2 / 3, 93 + 1 / 3, 100, 124]);
t('AR $1,000 at 62: born 1958 -> $716, born 1960 -> $700', () => { assert.equal(calc({ birthYear: 1958, claimAge: 62 }).headline.amount, 716); assert.equal(calc({ claimAge: 62 }).headline.amount, 700); });
t('EX PIA $2,720.20 at 62 (born 1965) -> $1,904', () => assert.equal(calc({ pia: 2720.2, birthYear: 1965, claimAge: 62 }).headline.amount, 1904));
t('AR January 1 1955 birth uses 1954 rules (FRA 66, 75% at 62)', () => { const r = calc({ birthYear: 1955, jan1: true, claimAge: 62 }); near(line(r, 'factor'), 75, 1e-4, 'share'); assert.equal(r.lines[0].text, '66'); });
// python3 -c "from fractions import Fraction as F;import math;print(math.floor(F('3456.7')*(1-6*F(5,9)/100)))" -> 3341
t('PY PIA $3,456.70, born 1962, claim at 66 and 6 months -> $3,341', () => assert.equal(calc({ pia: 3456.7, birthYear: 1962, claimAge: 66, claimExtraMonths: 6 }).headline.amount, 3341));
t('FRA not a whole age appears in the table (1957: 66 and 6 months)', () => { const r = calc({ birthYear: 1957 }); assert.ok(r.table.rows.some((x) => x[0] === '66 and 6 months (full)')); assert.equal(r.table.rows.length, 10); });
t('Claim age above 70 capped at 70 with a note; below 62 raised to 62', () => {
  const r = calc({ claimAge: 75 }); assert.equal(r.headline.amount, 1240); assert.ok(r.notes.some((n) => /stop at 70/.test(n)));
  assert.equal(calc({ claimAge: 60 }).headline.amount, 700);
});
// 700 x 12 x (85 - 62) = 193,200 ; 1,240 x 12 x 15 = 223,200
t('Totals to 85: $193,200 at 62, $223,200 at 70 (PIA $1,000, born 1960)', () => { assert.equal(line(calc({ claimAge: 62 }), 'total'), 193200); assert.equal(line(calc({ claimAge: 70 }), 'total'), 223200); });
t('Very large PIA $1,000,000 at 70 (1960) -> $1,240,000', () => assert.equal(calc({ pia: 1e6, claimAge: 70 }).headline.amount, 1240000));
t('Blank / zero / bad inputs: friendly message, no throw', () => {
  const r = calculate({ pia: '', birthYear: '', claimAge: '', claimExtraMonths: '', jan1: false, toAge: '' }); assert.equal(r.headline.display.text, '–');
  assert.match(calc({ pia: 0 }).summary, /PIA/); assert.match(calc({ birthYear: 1930 }).summary, /1943/); assert.match(calc({ birthYear: '' }).summary, /year of birth/);
});

console.log(`${pass} passed`);
