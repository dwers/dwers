// Tests for engines/philippines-income-tax-calculator.js. Run: node tests/philippines-income-tax-calculator.test.mjs
// Sources (opened 2026-12-31 / 2027-01-01):
//  [BIR]  TRAIN table from 1 Jan 2023 (RR 11-2018 Annex E; BIR table in OCA Circular 35-2024
//         https://oca.judiciary.gov.ph/wp-content/uploads/2024/02/OCA-Circular-No.-35-2024.pdf):
//         0% to 250,000; 15% to 400,000; 22,500 + 20% to 800,000; 102,500 + 25% to 2M; 402,500 + 30% to 8M; 2,202,500 + 35%.
//  [SSS]  SSS schedule from Jan 2025 (https://www.sss.gov.ph/?p=2292 and KPMG summary of Circular 2024-006):
//         employee 5% of MSC; below 5,250 -> P250; 34,250-34,749.99 -> P1,725; 34,750 and over -> P1,750.
//  [PHIC] PhilHealth 5% shared equally, floor 10,000, ceiling 100,000 (PA2025-0002, PC 2020-0005).
//  [HDMF] Pag-IBIG Circular 460: 2% employee over P1,500, maximum fund salary P10,000.
//  [PY]   Separate python3 computation of the official tables, script /tmp/ph.py (kept in verify note), e.g.
//         python3 -c "import math;S=520000;m=S/13;msc=min(35000,max(5000,500*math.floor((m+250)/500)));soc=12*(.05*msc+.025*min(1e5,max(1e4,m))+.02*min(1e4,m));ti=S-min(9e4,m)-soc;print(ti,22500+.2*(ti-4e5))"
//         -> 444600.0 31420.0
// Tolerance: P0.01 (the annual method has no rounding steps).
import assert from 'node:assert/strict';
import { calculate, phTableTax, phSssMsc } from '../engines/philippines-income-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ salary: 520000, has13th: true, benefits: 0, mwe: false, ...o });
const c = (name, o, exp) => t(name, () => {
  const r = calc(o);
  near(line(r, 'income_tax'), exp.tax, 0.01, 'tax');
  near(line(r, 'sss'), exp.sss, 0.01, 'sss');
  near(line(r, 'philhealth'), exp.ph, 0.01, 'philhealth');
  near(line(r, 'pagibig'), exp.pg, 0.01, 'pagibig');
  near(line(r, 'taxable'), exp.ti, 0.01, 'taxable');
  near(r.headline.amount, exp.net, 0.01, 'take-home');
});

// BIR table points
t('BIR table: P250,000 -> 0; P400,000 -> 22,500; P800,000 -> 102,500; P2M -> 402,500; P8M -> 2,202,500', () => {
  near(phTableTax(250000).tax, 0, 1e-9, '250k'); near(phTableTax(400000).tax, 22500, 1e-9, '400k');
  near(phTableTax(800000).tax, 102500, 1e-9, '800k'); near(phTableTax(2000000).tax, 402500, 1e-9, '2M');
  near(phTableTax(8000000).tax, 2202500, 1e-9, '8M'); near(phTableTax(10000000).tax, 2902500, 1e-9, '10M = 2,202,500 + 35% x 2M');
});
t('SSS MSC brackets: 5,249.99 -> 5,000; 5,250 -> 5,500; 34,500 -> 34,500 (P1,725); 34,750 -> 35,000 (P1,750)', () => {
  assert.equal(phSssMsc(5249.99), 5000); assert.equal(phSssMsc(5250), 5500); assert.equal(phSssMsc(1000), 5000);
  assert.equal(phSssMsc(34500), 34500); assert.equal(phSssMsc(34749.99), 34500); assert.equal(phSssMsc(34750), 35000); assert.equal(phSssMsc(90000), 35000);
  near(0.05 * phSssMsc(34600), 1725, 1e-9, 'employee 1,725'); near(0.05 * phSssMsc(4000), 250, 1e-9, 'employee 250');
});
// [PY] P40,000 a month x 13 = P520,000
c('PY middle P520,000 incl. 13th month (P40,000 a month)', {}, { tax: 31420, sss: 21000, ph: 12000, pg: 2400, ti: 444600, net: 453180 });
// [PY] low P370,000
c('PY low P370,000', { salary: 370000 }, { tax: 9525, sss: 17100, ph: 8538.4615, pg: 2400, ti: 313500, net: 332436.5385 });
// [PY] very low P65,000 (P5,000 a month): SSS and PhilHealth floors
c('PY very low P65,000 (floors: SSS MSC 5,000, PhilHealth 10,000)', { salary: 65000 }, { tax: 0, sss: 3000, ph: 3000, pg: 1200, ti: 52800, net: 57800 });
// [PY] minimum wage earner P260,000
c('PY minimum wage earner P260,000 -> no tax', { salary: 260000, mwe: true }, { tax: 0, sss: 12000, ph: 6000, pg: 2400, ti: 0, net: 239600 });
// [PY] MWE with P200,000 bonuses: only benefits above P90,000 taxed (125,384.62 < 250,000 so still 0)
c('PY MWE with P200,000 bonuses: taxable = benefits above P90,000', { salary: 400000, benefits: 200000, mwe: true }, { tax: 0, sss: 9300, ph: 4615.3846, pg: 2400, ti: 125384.6154, net: 383684.6154 });
c('PY P650,000', { salary: 650000 }, { tax: 54820, sss: 21000, ph: 15000, pg: 2400, ti: 561600, net: 556780 });
// [PY] high P1.3M: PhilHealth at ceiling (100,000 a month)
c('PY high P1,300,000 (PhilHealth ceiling)', { salary: 1300000 }, { tax: 191650, sss: 21000, ph: 30000, pg: 2400, ti: 1156600, net: 1054950 });
c('PY high P3,900,000 (30% band)', { salary: 3900000 }, { tax: 929480, sss: 21000, ph: 30000, pg: 2400, ti: 3756600, net: 2917120 });
c('PY very high P13,000,000 (35% band)', { salary: 13000000 }, { tax: 3902310, sss: 21000, ph: 30000, pg: 2400, ti: 12856600, net: 9044290 });
// [PY] no 13th month: P120,000 x 12
c('PY P1,440,000 with no 13th month', { salary: 1440000, has13th: false }, { tax: 249150, sss: 21000, ph: 30000, pg: 2400, ti: 1386600, net: 1137450 });
// [PY] P800,000 incl. 13th month and P100,000 other bonus: benefits 153,846.15, exempt 90,000
c('PY P800,000 with P100,000 bonus (benefits above P90,000 taxed)', { salary: 800000, benefits: 100000 }, { tax: 76589.2308, sss: 21000, ph: 16153.8462, pg: 2400, ti: 670446.1538, net: 683856.9231 });
t('Blank and zero salary give a friendly message, no throw', () => {
  for (const s of ['', 0, null, undefined, 'abc', -5]) { const r = calculate({ salary: s }); assert.equal(r.headline.amount, 0); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/); }
});
t('Marginal rate 20% at P520,000; effective rate shares tax + contributions', () => {
  const r = calc({}); assert.equal(r.marginalRate, 0.2); near(r.effectiveRate, (31420 + 21000 + 12000 + 2400) / 520000, 1e-9, 'eff');
});

console.log(`${pass} passed`);
