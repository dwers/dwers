// Tests for engines/estate-tax-calculator.js. Run: node tests/estate-tax-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [I706]  IRS Instructions for Form 706 (07/2026) https://www.irs.gov/instructions/i706 : for 2026 deaths basic exclusion
//          $15,000,000 and basic credit amount $5,945,800 (line 9e when no DSUE); Table A tops out at $345,800 + 40% over $1,000,000.
//  [RP]    Rev. Proc. 2026-35 sec. 3.44 https://www.irs.gov/pub/irs-drop/rp-26-35.pdf and IR-2026-133
//          https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts :
//          2027 basic exclusion amount $15,480,000.
//  [2001]  26 USC 2001(c) https://www.law.cornell.edu/uscode/text/26/2001 : bracket bases $1,800 at $10,000 ... $155,800 at
//          $500,000, $345,800 at $1,000,000.
//  [2010]  26 USC 2010(c)(4) https://www.law.cornell.edu/uscode/text/26/2010 : DSUE = lesser of basic exclusion amount and unused exclusion.
//  [PY]    python3 -c "S=[(0,0,.18),(10000,1800,.20),(20000,3800,.22),(40000,8200,.24),(60000,13000,.26),(80000,18200,.28),(100000,23800,.30),(150000,38800,.32),(250000,70800,.34),(500000,155800,.37),(750000,248300,.39),(1000000,345800,.40)]
//          T=lambda a: (lambda r: r[1]+(a-r[0])*r[2])(([x for x in S if a>x[0]] or [S[0]])[-1]); B=15480000
//          print(T(15e6),T(B),T(5000),T(15000),T(123456),T(20e6)-T(B),T(40e6)-T(B+15e6),T(18e6)-T(B),T(20e6)-T(15e6),T(20e6)-300000-T(B),T(21.5e6)-T(B))"
//          -> 5945800 6137800 900 2800 30836.8 1808000 3808000 1008000 2000000 1508000 2408000
// Tolerance: $0.01 (exact statute arithmetic).
import assert from 'node:assert/strict';
import { calculate, tentativeTax, BEA } from '../engines/estate-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ gross: 0, year: '2027', debts: '', marital: '', charitable: '', gifts: '', dsue: '', married: false, stateTax: '', giftTax: '', ...o });

t('RP 2027 basic exclusion $15,480,000; I706 2026 $15,000,000', () => { assert.equal(BEA[2027], 15480000); assert.equal(BEA[2026], 15000000); });
t('I706 credit on $15,000,000 = $5,945,800; PY credit on $15,480,000 = $6,137,800', () => {
  near(tentativeTax(15000000), 5945800, 0.01, '2026'); near(tentativeTax(15480000), 6137800, 0.01, '2027');
  near(line(calc({ gross: 1 }), 'credit'), 6137800, 0.01, 'credit line');
});
t('2001 bracket bases: $10,000 -> $1,800; $500,000 -> $155,800; $1,000,000 -> $345,800; PY $5,000 -> $900, $15,000 -> $2,800, $123,456 -> $30,836.80', () => {
  near(tentativeTax(10000), 1800, 0.01, '10k'); near(tentativeTax(500000), 155800, 0.01, '500k'); near(tentativeTax(1000000), 345800, 0.01, '1m');
  near(tentativeTax(5000), 900, 0.01, '5k'); near(tentativeTax(15000), 2800, 0.01, '15k'); near(tentativeTax(123456), 30836.8, 0.01, '123,456');
});
t('PY $20 million estate, 2027, no deductions -> $1,808,000', () => { const r = calc({ gross: 20000000 }); near(r.headline.amount, 1808000, 0.01, 'tax'); assert.equal(r.marginalRate, 0.4); });
t('PY same estate, 2026 -> $2,000,000', () => near(calc({ gross: 20000000, year: '2026' }).headline.amount, 2000000, 0.01, 'tax'));
t('PY $40 million estate with $15 million DSUE -> $3,808,000; DSUE above the exclusion is capped', () => {
  near(calc({ gross: 40000000, dsue: 15000000 }).headline.amount, 3808000, 0.01, 'tax');
  const r = calc({ gross: 40000000, dsue: 20000000 }); near(line(r, 'exclusion'), 30960000, 0.01, 'capped'); assert.ok(r.notes.some((n) => /capped/.test(n)));
});
t('PY $10 million estate + $8 million adjusted taxable gifts -> $1,008,000; $300,000 gift tax payable on a $20 million base -> $1,508,000', () => {
  near(calc({ gross: 10000000, gifts: 8000000 }).headline.amount, 1008000, 0.01, 'gifts');
  near(calc({ gross: 20000000, giftTax: 300000 }).headline.amount, 1508000, 0.01, 'gift tax');
});
t('PY $30 million gross less $2m debts, $5m to spouse, $1m to charity, $0.5m state tax -> taxable $21.5m, tax $2,408,000', () => {
  const r = calc({ gross: 30000000, debts: 2000000, marital: 5000000, charitable: 1000000, stateTax: 500000 }); near(line(r, 'taxable'), 21500000, 0.01, 'taxable'); near(r.headline.amount, 2408000, 0.01, 'tax');
});
t('Below the exclusion and all to spouse -> $0; portability shows unused exclusion', () => {
  const a = calc({ gross: 5000000, married: true }); near(a.headline.amount, 0, 0.01, 'tax'); near(line(a, 'portable'), 10480000, 0.01, 'portable');
  near(calc({ gross: 50000000, marital: 50000000 }).headline.amount, 0, 0.01, 'marital');
  near(line(calc({ gross: 5000000, married: true, dsue: 15000000 }), 'portable'), 15480000, 0.01, 'portable capped at BEA');
});
t('Blank gross gives a dash; zero gross gives $0; deductions above gross limited; very large $5 billion', () => {
  assert.equal(calc({ gross: '' }).headline.display.text, '–'); near(calc({ gross: 0 }).headline.amount, 0, 0.01, 'zero');
  const r = calc({ gross: 1000000, debts: 3000000 }); near(line(r, 'taxable'), 0, 0.01, 'limited'); assert.ok(r.notes.length);
  near(calc({ gross: 5e9 }).headline.amount, 0.4 * (5e9 - 15480000), 0.01, 'large');
});

console.log(`${pass} passed`);
