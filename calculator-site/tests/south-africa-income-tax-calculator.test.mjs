// Tests for engines/south-africa-income-tax-calculator.js. Run: node tests/south-africa-income-tax-calculator.test.mjs
// Sources (opened 2026-12-31 / 2027-01-01):
//  [TBL]  SARS Monthly Tax Deduction Tables 2027
//         https://www.sars.gov.za/wp-content/uploads/Docs/PAYE/Tables/tables2026/PAYE-GEN-01-G01-A03-Monthly-Tax-Deduction-Tables-2027-External-Annexure.pdf
//         rows (annual equivalent -> monthly tax under 65 / 65-74 / 75+):
//         R119 748 -> R311 / 0 / 0; R240 444 -> R2 122 / R1 308 / R1 037; R300 240 -> R3 386 / R2 572 / R2 302;
//         R479 628 -> R7 675 / R6 861 / R6 591; R720 624 -> R14 756 / R13 943 / R13 672; R2 712 936 -> R85 331 / R84 517 / R84 246.
//         Above the table: 45% x (monthly pay - R226 078) + R85 331 (under 65), cents dropped.
//  [RATES] SARS rates of tax for individuals https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/ : thresholds R99 000 / R153 250 / R171 300.
//  [UIF]  SARS UIF https://www.sars.gov.za/types-of-tax/unemployment-insurance-fund/ : 1%, ceiling R17 712 a month, max R177.12.
//  [PY]   Other expected values computed from the SARS table with:
//         python3 -c "B=[(0,0,.18),(245100,44118,.26),(383100,79998,.31),(530200,125599,.36),(695800,185215,.39),(887000,259783,.41),(1878600,666339,.45)]; T=lambda ti:[b+r*(ti-lo) for lo,b,r in B if ti>lo or lo==0][-1]; g=600000; d=min(30000,.275*g,430000); print(T(g-d)-17820-12*(2*376+2*254))"
//         (same T with the rebates R17 820 / +R9 765 / +R3 249, medical credits 12 x (R376 x first two + R254 x rest), UIF 1% of min(g/12, 17 712) x 12).
// Tolerance: SARS monthly tables round to whole rands, so R0.50 a month on table rows (R1 above the table, where cents are dropped); R0.01 on python cases.
import assert from 'node:assert/strict';
import { calculate } from '../engines/south-africa-income-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ salary: 420000, age: 'under65', medPeople: 0, retirement: 0, uif: true, ...o });
const monthlyTax = (salary, age) => line(calc({ salary, age, uif: false }), 'income_tax') / 12;

const rows = [[119748, 311, 0, 0], [240444, 2122, 1308, 1037], [300240, 3386, 2572, 2302], [479628, 7675, 6861, 6591], [720624, 14756, 13943, 13672], [2712936, 85331, 84517, 84246]];
for (const [annual, u65, a65, a75] of rows) {
  t(`TBL monthly PAYE on R${annual} a year: ${u65} / ${a65} / ${a75}`, () => {
    near(monthlyTax(annual, 'under65'), u65, 0.5, 'under 65'); near(monthlyTax(annual, '65to74'), a65, 0.5, '65-74'); near(monthlyTax(annual, '75plus'), a75, 0.5, '75+');
  });
}
t('TBL above table: R300 000 a month -> 45% x (300 000 - 226 078) + 85 331 = R118 595 a month', () => near(monthlyTax(3600000, 'under65'), 118595, 1, 'very high'));
t('RATES thresholds: no tax at R99 000 (<65), R153 250 (65-74), R171 300 (75+); tax just above', () => {
  near(line(calc({ salary: 99000 }), 'income_tax'), 0, 0.01, '<65'); near(line(calc({ salary: 153250, age: '65to74' }), 'income_tax'), 0, 0.01, '65');
  near(line(calc({ salary: 171300, age: '75plus' }), 'income_tax'), 0, 0.01, '75'); assert.ok(line(calc({ salary: 100000 }), 'income_tax') > 0);
});
t('PY R420 000 under 65: tax 73 617, UIF 2 125.44 (capped), net 344 257.56 [UIF]', () => {
  const r = calc({}); near(line(r, 'income_tax'), 73617, 0.01, 'tax'); near(line(r, 'uif'), 2125.44, 0.01, 'uif'); near(r.headline.amount, 344257.56, 0.01, 'net');
});
t('PY R300 000, 2 on medical aid: tax 31 548 (9 024 credit), net 266 326.56', () => near(calc({ salary: 300000, medPeople: 2 }).headline.amount, 266326.56, 0.01, 'net'));
t('PY R600 000, 4 on medical aid, R30 000 retirement: tax 106 987, net 460 887.56', () => {
  const r = calc({ salary: 600000, medPeople: 4, retirement: 30000 }); near(line(r, 'income_tax'), 106987, 0.01, 'tax'); near(r.headline.amount, 460887.56, 0.01, 'net');
});
t('PY R1 000 000 with R400 000 retirement: deduction capped at 27.5% = 275 000; tax 178 783, net 419 091.56', () => {
  const r = calc({ salary: 1000000, retirement: 400000 }); near(line(r, 'taxable'), 725000, 0.01, 'taxable'); near(line(r, 'income_tax'), 178783, 0.01, 'tax'); near(r.headline.amount, 419091.56, 0.01, 'net');
});
t('PY very high R6 000 000, 3 on medical aid, R2 000 000 retirement: cap R430 000; tax 2 297 577, net 1 700 297.56', () => {
  const r = calc({ salary: 6000000, medPeople: 3, retirement: 2000000 }); near(line(r, 'income_tax'), 2297577, 0.01, 'tax'); near(r.headline.amount, 1700297.56, 0.01, 'net');
});
t('PY R120 000 with 2 on medical aid: credit larger than tax -> tax 0 (no refund), UIF 1 200, net 118 800', () => {
  const r = calc({ salary: 120000, medPeople: 2 }); near(line(r, 'income_tax'), 0, 0.01, 'tax'); near(r.headline.amount, 118800, 0.01, 'net');
});
t('UIF switch off: R50 000 -> net 50 000; on -> 49 500', () => {
  near(calc({ salary: 50000, uif: false }).headline.amount, 50000, 0.01, 'off'); near(calc({ salary: 50000 }).headline.amount, 49500, 0.01, 'on');
});
t('Zero / blank salary -> friendly message, no throw', () => {
  for (const s of [0, '', undefined, 'x']) { const r = calc({ salary: s }); assert.equal(r.headline.amount, 0); assert.equal(r.headline.display.text, '–'); }
  assert.doesNotThrow(() => calc({ medPeople: '', retirement: '' }));
});

console.log(`${pass} passed`);
