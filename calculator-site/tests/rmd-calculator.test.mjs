// Tests for engines/rmd-calculator.js. Run: node tests/rmd-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [P590B] IRS Publication 590-B https://www.irs.gov/publications/p590b worked examples: age 75, $100,000 balance, divisor 24.6 ->
//          2026 RMD $4,065; owner 75 and spouse 64 (Table II), divisor 25.3 -> $3,953; Justin, age 73, $34,800, divisor 26.5 -> $1,313.
//  [ULT]   Uniform Lifetime Table, Federal Register 2020-24723 / 26 CFR 1.401(a)(9)-9(c): 80 -> 20.2, 90 -> 12.2, 95 -> 8.9, 120+ -> 2.0.
//  [JLS]   Joint and Last Survivor Table, eCFR 26 CFR 1.401(a)(9)-9(d): (80, 60) -> 27.8 (also on the Morgan Stanley 2022 table).
//  [AGE]   Federal Register 2024-14542: applicable age 73 (born 1951-58), 75 (born 1960+); 2024-14543 (proposed): 73 for 1959.
//  [PY]    python3 for projections (commands in comments). Tolerance $0.01, or $0.5 against IRS examples rounded to whole dollars.
import assert from 'node:assert/strict';
import { calculate } from '../engines/rmd-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ balance: 100000, birthYear: 1953, year: 2027, spouse: 'other', spouseBirthYear: '', rate: 5, divisor: '', ...o });

t('P590B age 75, $100,000 -> $4,065 (divisor 24.6)', () => { const r = calc({ birthYear: 1951, year: 2026 }); near(r.headline.amount, 4065, 0.5, 'rmd'); assert.equal(line(r, 'divisor'), 24.6); });
t('P590B owner 75, spouse 64, Table II -> $3,953 (divisor 25.3)', () => { const r = calc({ birthYear: 1951, year: 2026, spouse: 'spouse', spouseBirthYear: 1962 }); near(r.headline.amount, 3953, 0.5, 'rmd'); assert.equal(line(r, 'divisor'), 25.3); });
t('P590B Justin age 73, $34,800 -> $1,313 (divisor 26.5), first-year note', () => { const r = calc({ balance: 34800, birthYear: 1953, year: 2026 }); near(r.headline.amount, 1313, 0.5, 'rmd'); assert.ok(r.notes.some((n) => /first RMD year/.test(n))); });
t('ULT age 80 $500,000 -> $24,752.48; age 90 $1bn -> $81,967,213.11', () => {
  near(calc({ balance: 500000, birthYear: 1947 }).headline.amount, 24752.475247524755, 0.01, '80');
  near(calc({ balance: 1e9, birthYear: 1937 }).headline.amount, 81967213.11475411, 0.01, '90');
});
t('ULT age 120+ (born 1905, age 122) divisor 2.0 -> $125,000 on $250,000', () => near(calc({ balance: 250000, birthYear: 1905 }).headline.amount, 125000, 1e-6, '120+'));
t('JLS owner 80, spouse 60 -> divisor 27.8, $300,000 -> $10,791.37', () => { const r = calc({ balance: 300000, birthYear: 1947, spouse: 'spouse', spouseBirthYear: 1967 }); assert.equal(line(r, 'divisor'), 27.8); near(r.headline.amount, 10791.36690647482, 0.01, 'rmd'); });
t('Spouse only 8 years younger -> Uniform table (age 74: 25.5) with a note', () => { const r = calc({ birthYear: 1953, spouse: 'spouse', spouseBirthYear: 1961 }); assert.equal(line(r, 'divisor'), 25.5); assert.ok(r.notes.some((n) => /not more than 10 years/.test(n))); });
t('Joint ages outside the held excerpt (owner 95, spouse 70) -> Uniform 8.9 with a note', () => { const r = calc({ birthYear: 1932, spouse: 'spouse', spouseBirthYear: 1957 }); assert.equal(line(r, 'divisor'), 8.9); assert.ok(r.notes.some((n) => /outside the part/.test(n))); });
// python3 -c "B=200000*1.05**8;print(B/24.6)" -> 12011.83
t('AGE born 1960: no RMD in 2027; first for 2035 at 75, estimate $12,011.83 at 5%', () => {
  const r = calc({ balance: 200000, birthYear: 1960 }); assert.equal(r.headline.display.text, 'None required'); assert.equal(line(r, 'startAge'), 75);
  near(line(r, 'firstRmd'), 12011.832876333847, 0.01, 'first'); assert.ok(r.notes.some((n) => /2035/.test(n)));
});
t('AGE born 1959: RMDs start at 73 (2032); born 1958: 73 (2031)', () => {
  assert.ok(calc({ birthYear: 1959 }).notes.some((n) => /first RMD is for 2032/.test(n)));
  assert.ok(calc({ birthYear: 1958 }).notes.some((n) => /first RMD is for 2031/.test(n)));
});
// python3 -c "r1=100000/25.5;b2=(100000-r1)*1.05;print(r1,b2/24.6)" -> 3921.57, 4100.91
t('PY projection: born 1953, 2027 RMD $3,921.57, 2028 $4,100.91 at 5%', () => {
  const r = calc({}); near(r.headline.amount, 3921.5686274509803, 0.01, 'y1'); assert.equal(r.table.rows[1][4], '$4,101'); assert.equal(r.table.rows[1][2], '24.6');
});
t('Own divisor 30.0 overrides the table: $90,000 -> $3,000', () => near(calc({ balance: 90000, divisor: 30 }).headline.amount, 3000, 1e-9, 'own'));
t('Blank / zero / bad inputs: friendly messages, no throw', () => {
  const r = calculate({ balance: '', birthYear: '', year: '', spouse: 'other', spouseBirthYear: '', rate: '', divisor: '' }); assert.equal(r.headline.display.text, '–');
  assert.match(calc({ birthYear: '' }).summary, /year of birth/); assert.match(calc({ spouse: 'spouse' }).summary, /spouse's year of birth/);
  assert.match(calc({ spouse: 'spouse', spouseBirthYear: 1950 }).summary, /not younger/);
});

console.log(`${pass} passed`);
