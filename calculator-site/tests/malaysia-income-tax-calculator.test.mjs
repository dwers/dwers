// Tests for engines/malaysia-income-tax-calculator.js. Run: node tests/malaysia-income-tax-calculator.test.mjs
// Sources (opened 2026-12-31 / 2027-01-01):
//  [PCB27] LHDN MTD computerised calculation specification 2027
//          https://www.hasil.gov.my/wp-content/uploads/Spesifikasi-Kaedah-Pengiraan-Berkomputer-PCB-2027.pdf
//          YA 2027 table (B = 9,100 at 100,000; 21,100 at 150,000; 83,600 at 400,000; 135,600 at 600,000; 247,600 at 1M);
//          worked example: RM5,500 a month, EPF RM605, spouse working, 3 children -> P = 44,000.07, MTD RM95.00 a month
//          (= RM1,140 a year: 600 + 6% x 9,000).
//  [LHDN]  YA 2023-2025 table https://www.hasil.gov.my/en/individu/kadar-cukai/ (cumulative 9,400 / 84,400 / 136,400 / 528,400).
//  [KPMG]  Budget 2027 alert: cumulative tax on first RM2,000,000 rises from 528,400 to 547,600.
//  [STASH] StashAway YA 2027 article https://www.stashaway.my/r/malaysia-income-tax-rates-brackets-ya2027 :
//          RM120,000 chargeable income -> RM13,900 (proposed) vs RM14,400 (current).
//  [KWSP]  Third Schedule rows: 1,980.01-2,000 -> employee 220; 3,000.01-3,020 -> 333; 4,980.01-5,000 -> 550;
//          5,000.01-5,100 -> 561; 9,900.01-10,000 -> 1,100; 19,900.01-20,000 -> 2,200.
//  [HRS]   HRStacks https://www.hrstacks.com/malaysia/epf-socso-eis/ : RM8,000 salary -> SOCSO employee 29.75,
//          employer 104.15; EIS 11.90 each; LINDUNG 24 Jam employee 44.65.
//  [PY]    Separate python3 computation of the official tables and reliefs, script /tmp/my.py (pasted in verify note).
// Tolerance: RM0.01 (tables already rounded; annual amounts have no further rounding).
import assert from 'node:assert/strict';
import { calculate, myTableTax, myEpfMonthly, myPerkesoWage } from '../engines/malaysia-income-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const base = { salary: 72000, ya: '2027', status: 'citizen', age: 'under60', spouse: false, kids: 0, kidsHigher: 0, epfRate: '', life: 0, perkeso: true, lindung: true };
const calc = (o) => calculate({ ...base, ...o });
const c = (name, o, e) => t(name, () => {
  const r = calc(o);
  near(line(r, 'income_tax'), e.tax, 0.01, 'tax'); near(line(r, 'epf'), e.epf, 0.01, 'epf');
  near(line(r, 'socso'), e.socso, 0.01, 'socso'); near(line(r, 'eis'), e.eis, 0.01, 'eis'); near(line(r, 'lindung'), e.lind, 0.01, 'lindung');
  if (e.ci !== undefined) near(line(r, 'chargeable'), e.ci, 0.01, 'chargeable');
  near(r.headline.amount, e.net, 0.01, 'take-home');
});

t('PCB27/LHDN/KPMG/STASH rate tables', () => {
  near(myTableTax(100000, 2027).tax, 9100, 1e-9, '2027 @100k'); near(myTableTax(150000, 2027).tax, 21100, 1e-9, '2027 @150k');
  near(myTableTax(400000, 2027).tax, 83600, 1e-9, '2027 @400k'); near(myTableTax(1000000, 2027).tax, 247600, 1e-9, '2027 @1M');
  near(myTableTax(2000000, 2027).tax, 547600, 1e-9, 'KPMG 2027 @2M'); near(myTableTax(2000000, 2026).tax, 528400, 1e-9, 'LHDN 2026 @2M');
  near(myTableTax(100000, 2026).tax, 9400, 1e-9, '2026 @100k'); near(myTableTax(600000, 2026).tax, 136400, 1e-9, '2026 @600k');
  near(myTableTax(120000, 2027).tax, 13900, 1e-9, 'STASH 120k 2027'); near(myTableTax(120000, 2026).tax, 14400, 1e-9, 'STASH 120k 2026');
});
t('KWSP Third Schedule rows (employee 11%)', () => {
  assert.equal(myEpfMonthly(1990, 0.11), 220); assert.equal(myEpfMonthly(3010, 0.11), 333); assert.equal(myEpfMonthly(5000, 0.11), 550);
  assert.equal(myEpfMonthly(5050, 0.11), 561); assert.equal(myEpfMonthly(9950, 0.11), 1100); assert.equal(myEpfMonthly(20000, 0.11), 2200);
  assert.equal(myEpfMonthly(5050, 0.12), 612); assert.equal(myEpfMonthly(4990, 0.13), 650); assert.equal(myEpfMonthly(25, 0.11), 5);
});
t('HRS: RM8,000 a month -> SOCSO 29.75 / EIS 11.90 / LINDUNG 44.65; employer SOCSO 104.15', () => {
  const r = calc({ salary: 96000 });
  near(line(r, 'socso') / 12, 29.75, 1e-9, 'socso'); near(line(r, 'eis') / 12, 11.9, 1e-9, 'eis'); near(line(r, 'lindung') / 12, 44.65, 1e-9, 'lindung');
  assert.equal(myPerkesoWage(8000), 5950);
  near(line(r, 'employer_cost'), 96000 + 12 * (960 + 104.15 + 11.9), 1e-6, 'employer cost with 12% EPF 960');
});
// [PCB27] official example, annualised: SOCSO/EIS off (the example claims no SOCSO relief), LINDUNG off
c('PCB27 worked example: RM5,500 a month, 3 children, spouse working -> tax RM1,140 (RM95 a month)',
  { salary: 66000, kids: 3, perkeso: false, lindung: false }, { tax: 1140, epf: 7260, socso: 0, eis: 0, lind: 0, ci: 44000, net: 57600 });
c('PY middle RM72,000 YA 2027', {}, { tax: 2121.5, epf: 7920, socso: 357, eis: 142.8, lind: 535.8, ci: 55650, net: 60922.9 });
c('PY middle RM72,000 YA 2026 (RM9,000 relief, 19%)', { ya: '2026' }, { tax: 2451.5, epf: 7920, socso: 357, eis: 142.8, lind: 535.8, ci: 58650, net: 60592.9 });
c('PY low RM36,000: rebate cancels tax', { salary: 36000 }, { tax: 0, epf: 3960, socso: 177, eis: 70.8, lind: 265.8, ci: 19690, net: 31526.4 });
c('PY low RM44,000 (just under break-even)', { salary: 44000 }, { tax: 0, epf: 4860, socso: 219, eis: 87.6, lind: 328.8, ci: 27650, net: 38504.6 });
c('PY RM120,000 YA 2027', { salary: 120000 }, { tax: 9976, epf: 13200, socso: 357, eis: 142.8, lind: 535.8, ci: 103650, net: 95788.4 });
c('PY RM120,000 YA 2026', { salary: 120000, ya: '2026' }, { tax: 11062.5, epf: 13200, socso: 357, eis: 142.8, lind: 535.8, ci: 106650, net: 94701.9 });
c('PY high RM240,000, spouse, 2 kids + 1 at university, RM3,000 life insurance', { salary: 240000, spouse: true, kids: 2, kidsHigher: 1, life: 3000 },
  { tax: 34762.5, epf: 26400, socso: 357, eis: 142.8, lind: 535.8, ci: 204650, net: 177801.9 });
c('PY high RM600,000', { salary: 600000 }, { tax: 131349, epf: 66000, socso: 357, eis: 142.8, lind: 535.8, ci: 583650, net: 401615.4 });
c('PY very high RM1,500,000 YA 2027 (30% above RM1M)', { salary: 1500000 }, { tax: 392695, epf: 165000, socso: 357, eis: 142.8, lind: 535.8, ci: 1483650, net: 941269.4 });
c('PY very high RM1,500,000 YA 2026', { salary: 1500000, ya: '2026' }, { tax: 384662, epf: 165000, socso: 357, eis: 142.8, lind: 535.8, ci: 1486650, net: 949302.4 });
c('PY non-resident RM96,000: flat 30%, EPF 2%', { salary: 96000, status: 'nonres' }, { tax: 28800, epf: 1920, socso: 0, eis: 0, lind: 535.8, net: 64744.2 });
c('PY foreign resident RM96,000: EPF 2%, no SOCSO/EIS', { salary: 96000, status: 'foreign' }, { tax: 5811.4, epf: 1920, socso: 0, eis: 0, lind: 535.8, ci: 81730, net: 87732.8 });
c('PY citizen 60+ RM84,000: no EPF, SOCSO or EIS', { salary: 84000, age: '60plus' }, { tax: 3997, epf: 0, socso: 0, eis: 0, lind: 535.8, ci: 71650, net: 79467.2 });
c('PY PR 60+ RM60,000: EPF 5.5%', { salary: 60000, status: 'pr', age: '60plus' }, { tax: 1161, epf: 3300, socso: 0, eis: 0, lind: 445.8, ci: 44350, net: 55093.2 });
c('PY chosen EPF rate 15% on RM300,000', { salary: 300000, epfRate: 15 }, { tax: 54512.5, epf: 45000, socso: 357, eis: 142.8, lind: 535.8, ci: 283650, net: 199451.9 });
t('Blank / zero / bad salary: friendly message, no throw', () => {
  for (const s of ['', 0, null, undefined, 'x', -100]) { const r = calculate({ salary: s }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/); }
  const r = calculate({ salary: 50000, kids: '', epfRate: '', life: '' }); assert.ok(Number.isFinite(r.headline.amount));
});

console.log(`${pass} passed`);
