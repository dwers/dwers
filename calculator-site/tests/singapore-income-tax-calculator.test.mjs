// Tests for engines/singapore-income-tax-calculator.js. Run: node tests/singapore-income-tax-calculator.test.mjs
// Sources (opened 2026-12-31 / 2027-01-01):
//  [IRAS-R] Resident rates from YA 2024 https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/individual-income-tax-rates
//           cumulative 200 @30k, 550 @40k, 3,350 @80k, 7,950 @120k, 13,950 @160k, 21,150 @200k, 28,750 @240k,
//           36,550 @280k, 44,550 @320k, 84,150 @500k, 199,150 @1M.
//  [IRAS-S] Sample calculations (YA 2026) .../sample-income-tax-calculations : chargeable $34,750 -> $366.25;
//           $234,100 -> $27,629; non-resident salary $21,000 -> $3,150 (15%).
//  [CPF27]  CPF contribution rates from 1 Jan 2027 (jan2027cpfcontributionrates.pdf): employee max on OW $1,600 (55 & below),
//           $1,520 (above 55-60), $1,040 (above 60-65), $600 (above 65-70), $400 (above 70); SPR1 $400; SPR2 $1,200;
//           $500-$750: employee 0.6 (TW - 500); $50-$500: no employee share.
//  [PY]     Separate python3 computation of the IRAS table and CPF rules, script /tmp/sg.py (pasted in verify note).
// Tolerance: $0.01 (CPF already rounded to whole dollars; tax has no rounding).
import assert from 'node:assert/strict';
import { calculate, sgTableTax, sgCpfMonth, sgCpfBand, SG_CPF } from '../engines/singapore-income-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const calc = (o) => calculate({ salary: 72000, status: 'citizen', age: 30, bonus: 0, ...o });
const c = (name, o, e) => t(name, () => {
  const r = calc(o);
  near(line(r, 'income_tax'), e.tax, 0.01, 'tax'); near(line(r, 'cpf'), e.cpf, 0.01, 'cpf');
  if (e.ci !== undefined) near(line(r, 'chargeable'), e.ci, 0.01, 'chargeable');
  if (e.er !== undefined) near(line(r, 'employer_cpf'), e.er, 0.01, 'employer cpf');
  near(r.headline.amount, e.net, 0.01, 'take-home');
});

t('IRAS-R cumulative tax at each band top', () => {
  const pts = [[20000, 0], [30000, 200], [40000, 550], [80000, 3350], [120000, 7950], [160000, 13950], [200000, 21150], [240000, 28750], [280000, 36550], [320000, 44550], [500000, 84150], [1000000, 199150]];
  for (const [ci, tax] of pts) near(sgTableTax(ci).tax, tax, 1e-9, `@${ci}`);
});
t('IRAS-S worked examples: $34,750 -> $366.25; $234,100 -> $27,629', () => {
  near(sgTableTax(34750).tax, 366.25, 1e-9, 'Mr Heng'); near(sgTableTax(234100).tax, 27629, 1e-9, 'Mr Fong');
});
t('CPF27 maximum employee contribution on OW by band, and low-wage rules', () => {
  const maxes = [1600, 1520, 1040, 600, 400];
  SG_CPF.citizen.forEach(([tot, ee], i) => assert.equal(sgCpfMonth(9000, 8000, 0, tot, ee).ee, maxes[i]));
  assert.equal(sgCpfMonth(9000, 8000, 0, ...SG_CPF.spr1[0]).ee, 400); assert.equal(sgCpfMonth(9000, 8000, 0, ...SG_CPF.spr2[0]).ee, 1200);
  assert.equal(sgCpfMonth(700, 700, 0, 0.37, 0.20).ee, 120); // 0.6 x (700 - 500)
  assert.equal(sgCpfMonth(400, 400, 0, 0.37, 0.20).ee, 0);   // no employee share at $50-$500
  assert.equal(sgCpfMonth(400, 400, 0, 0.37, 0.20).total, 68); // 17% x 400
  assert.equal(sgCpfBand(54), 0); assert.equal(sgCpfBand(55), 1); assert.equal(sgCpfBand(64), 2); assert.equal(sgCpfBand(70), 4);
});
c('IRAS-S non-resident salary $21,000 -> 15% = $3,150', { salary: 21000, status: 'nonres' }, { tax: 3150, cpf: 0, net: 17850 });
c('PY citizen 35, $50,000', { salary: 50000, age: 35 }, { tax: 515.14, cpf: 9996, ci: 39004, er: 8508, net: 39488.86 });
c('PY citizen 30, $60,000', { salary: 60000 }, { tax: 1040, cpf: 12000, ci: 47000, er: 10200, net: 46960 });
c('PY citizen 30, $96,000 (at OW ceiling)', { salary: 96000 }, { tax: 3056, cpf: 19200, ci: 75800, er: 16320, net: 73744 });
c('PY citizen 30, $120,000 with $24,000 bonus (AW ceiling $6,000)', { salary: 120000, bonus: 24000 }, { tax: 5489, cpf: 20400, ci: 98600, er: 17340, net: 94111 });
c('PY age 57, $150,000 (2027 rate 19%, EIR $6,000)', { salary: 150000, age: 57 }, { tax: 8814, cpf: 18240, ci: 125760, er: 15840, net: 122946 });
c('PY age 64, $250,000 (13%, EIR $8,000)', { salary: 250000, age: 64 }, { tax: 26758.8, cpf: 12480, ci: 229520, er: 12480, net: 210761.2 });
c('PY age 72, $30,000 (5%)', { salary: 30000, age: 72 }, { tax: 10, cpf: 1500, ci: 20500, er: 2256, net: 28490 });
c('PY high $500,000', { salary: 500000 }, { tax: 79706, cpf: 19200, ci: 479800, net: 401094 });
c('PY very high $1,500,000', { salary: 1500000, age: 45 }, { tax: 314302, cpf: 19200, ci: 1479800, net: 1166498 });
c('PY foreigner resident $300,000 (no CPF)', { salary: 300000, status: 'foreigner' }, { tax: 40350, cpf: 0, ci: 299000, er: 0, net: 259650 });
c('PY non-resident $300,000: 15% beats resident rates', { salary: 300000, status: 'nonres' }, { tax: 45000, cpf: 0, net: 255000 });
// python3 -c "print(max(.15*1500000, 199150+.24*500000))" -> 319150.0
c('PY non-resident $1,500,000: resident rates beat 15%', { salary: 1500000, status: 'nonres' }, { tax: 319150, cpf: 0, net: 1180850 });
c('PY PR 1st year $84,000', { salary: 84000, status: 'spr1' }, { tax: 3266, cpf: 4200, ci: 78800, er: 3360, net: 76534 });
c('PY PR 2nd year $84,000', { salary: 84000, status: 'spr2' }, { tax: 2678, cpf: 12600, ci: 70400, er: 7560, net: 68722 });
c('PY very low $7,200 ($600 a month, graduated CPF)', { salary: 7200 }, { tax: 0, cpf: 720, ci: 5480, er: 1224, net: 6480 });
t('Blank / zero / bad salary and blank age: friendly output, no throw', () => {
  for (const s of ['', 0, null, undefined, 'x', -1]) { const r = calculate({ salary: s }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/); }
  const r = calculate({ salary: 60000, age: '', bonus: '', status: 'citizen' }); near(r.headline.amount, 46960, 0.01, 'age blank -> 30');
});

console.log(`${pass} passed`);
