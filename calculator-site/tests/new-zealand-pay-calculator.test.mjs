// Tests for engines/new-zealand-pay-calculator.js. Run: node tests/new-zealand-pay-calculator.test.mjs
// Sources (opened 2026-12-31 / 2027-01-01):
//  [IR340]  Inland Revenue IR340 weekly PAYE tables from 1 April 2026 (tax code M includes ACC levy; ME includes IETC; SL = student loan):
//           $500/wk M 75.25, ME 65.25, SL 4.32;  $800/wk M 133.00, ME 123.00, SL 40.32;  $900/wk M 152.25, ME 142.25, SL 52.32.
//           https://www.ird.govt.nz/-/media/project/ir/home/documents/forms-and-guides/ir300---ir399/ir340/ir340-apr-2026.pdf
//  [IR335]  Inland Revenue IR335 Employer's guide Sept 2026: ACC 1.75% to $156,641, maximum levy $2,741.22; student loan threshold $24,128 ($464/wk),
//           example: fortnightly $1,700 - $928 = $772 x 12% = $92.64; IETC $10/wk, -13c per $ over $66,000, nil from $70,000.
//           https://www.ird.govt.nz/-/media/project/ir/home/documents/forms-and-guides/ir300---ir399/ir335/ir335.pdf?modified=20260914215411
//  [NZT]    nztax.tools "Tax on a $70,000 salary (2026-27)" (independent): tax $13,220.50, ACC $1,225.00, KiwiSaver 3.5% $2,450, net $53,104.50.
//           https://nztax.tools/tax-on-70000-salary/   and calculate.co.nz (tax about $13,221, ACC about $1,225) https://www.calculate.co.nz/what-is-my-take-home-pay-nz.php
//  [PY]     python3 computation of the official brackets, e.g.
//           python3 -c "b=[(15600,.105),(53500,.175),(78100,.30),(180000,.33),(1e18,.39)];..."  (values pasted in each case)
// Tolerance: $0.01 (IR340 rows are exact cents at these earnings); $0.5 on rounded independent figures.
import assert from 'node:assert/strict';
import { calculate, incomeTax, accLevy, ietc } from '../engines/new-zealand-pay-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const calc = (o) => calculate({ salary: 70000, kiwisaver: '3.5', studentLoan: false, ietc: false, ...o });

for (const [w, m, me, sl] of [[500, 75.25, 65.25, 4.32], [800, 133.0, 123.0, 40.32], [900, 152.25, 142.25, 52.32]]) {
  t(`IR340 $${w}/week: M ${m}, ME ${me}, SL ${sl}`, () => {
    const s = w * 52;
    near(line(calc({ salary: s }), 'paye') / 52, m, 0.01, 'M');
    near(line(calc({ salary: s, ietc: true }), 'paye') / 52, me, 0.01, 'ME');
    near(line(calc({ salary: s, studentLoan: true }), 'student_loan') / 52, sl, 0.01, 'SL');
    near(line(calc({ salary: s }), 'kiwisaver') / 52, 0.035 * w, 1e-9, 'KS 3.5%');
  });
}
t('NZT $70,000, KiwiSaver 3.5%: tax 13,220.50, ACC 1,225, KS 2,450, net 53,104.50', () => {
  const r = calc({});
  near(line(r, 'income_tax'), 13220.5, 0.01, 'tax'); near(line(r, 'acc'), 1225, 0.01, 'acc'); near(line(r, 'kiwisaver'), 2450, 0.01, 'ks');
  near(r.headline.amount, 53104.5, 0.01, 'net'); near(r.marginalRate, 0.30 + 0.0175, 1e-9, 'marginal');
});
t('IR335 ACC maximum: $300,000 pays $2,741.22; PY net 201,181.28 with no KiwiSaver', () => {
  const r = calc({ salary: 300000, kiwisaver: 'none' });
  near(line(r, 'acc'), 2741.22, 0.005, 'acc'); near(r.headline.amount, 201181.2825, 0.01, 'net'); near(r.marginalRate, 0.39, 1e-9, 'marginal');
});
t('IR335 student loan example: fortnightly $1,700 -> $92.64', () => {
  near(line(calc({ salary: 1700 * 26, studentLoan: true }), 'student_loan') / 26, 92.64, 0.01, 'SL');
});
t('IR335 IETC: $520 at $24,000-$66,000, $260 at $68,000, nil at $70,000; PY $68,000 at 3%: net 52,409.50', () => {
  near(ietc(24000), 520, 0, '24k'); near(ietc(66000), 520, 0, '66k'); near(ietc(68000), 260, 1e-9, '68k'); near(ietc(70000), 0, 0, '70k'); near(ietc(23999), 0, 0, 'below');
  near(calc({ salary: 68000, kiwisaver: '3', ietc: true }).headline.amount, 52409.5, 0.01, 'net');
});
t('PY $100,000, KiwiSaver 4%, student loan: tax 22,877.50, SL 9,104.64, net 62,267.86', () => {
  const r = calc({ salary: 100000, kiwisaver: '4', studentLoan: true });
  near(line(r, 'income_tax'), 22877.5, 0.01, 'tax'); near(line(r, 'student_loan'), 9104.64, 0.01, 'sl'); near(r.headline.amount, 62267.86, 0.01, 'net');
});
t('PY very high $200,000, KiwiSaver 10%, student loan: net 99,076.64; no government contribution over $180,000', () => {
  const r = calc({ salary: 200000, kiwisaver: '10', studentLoan: true });
  near(r.headline.amount, 99076.6425, 0.01, 'net'); assert.equal(line(r, 'gov_contribution'), 0);
});
t('PY low $15,000 with loan and IETC ticked: no SL, no IETC, net 12,637.50', () => {
  const r = calc({ salary: 15000, studentLoan: true, ietc: true });
  near(line(r, 'student_loan'), 0, 0, 'sl'); near(r.headline.amount, 12637.5, 0.01, 'net');
});
t('PY $53,500 top of 17.5% band, KiwiSaver 6%: tax 8,270.50, net 41,083.25', () => {
  near(incomeTax(53500), 8270.5, 1e-9, 'tax'); near(calc({ salary: 53500, kiwisaver: '6' }).headline.amount, 41083.25, 0.01, 'net');
});
t('PY government KiwiSaver contribution: 25c per $ up to $260.72 (3.5% of $70,000 -> $260.72; 3.5% of $20,000 -> $175)', () => {
  near(line(calc({}), 'gov_contribution'), 260.72, 1e-9, '70k'); near(line(calc({ salary: 20000 }), 'gov_contribution'), 175, 1e-9, '20k');
  near(accLevy(-5), 0, 0, 'negative');
});
t('Blank, zero and bad inputs give a friendly message, never throw', () => {
  for (const s of ['', 0, -1, 'x']) { const r = calculate({ salary: s }); assert.equal(r.headline.display.text, '–'); }
  const r = calculate({ salary: 50000, kiwisaver: 'weird' }); near(line(r, 'kiwisaver'), 1750, 1e-9, 'falls back to 3.5%');
});

console.log(`${pass} passed`);
