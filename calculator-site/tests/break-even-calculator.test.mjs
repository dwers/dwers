// Tests for engines/break-even-calculator.js. Run: node tests/break-even-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [OSX] OpenStax Principles of Managerial Accounting 3.2 https://openstax.org/books/principles-managerial-accounting/pages/3-2-calculate-a-break-even-point-in-units-and-dollars :
//        Hicks: price $100, variable $20, fixed $18,000 -> CM $80, 80%, 225 units, $22,500; $16,000 profit -> 425 units;
//        $24,000 after tax at 40% -> $40,000 pre-tax, 725 units, $72,500; 175 units -> loss $4,000; 300 units -> profit $6,000.
//        Channing's Chairs: $1,250 / $850 / $16,800 -> 42 units, $52,500 (32%). Marshall & Hirito: $400 / $150 / $14,000 ->
//        56 returns, $22,400; $10,000 profit -> 96 returns, $38,400. Salon: $35 / $20 / $3,000 -> 200. College Creations:
//        $500 / $300 / $100,000 -> 500 lofts; $50,000 profit -> 750.
//  [PY]  python3 -c "import math; print(10000/3, math.ceil(10000/3), 10000/(3/7), (10000+5000)/3)" -> 3333.33 3334 23333.33 5000.0
// Tolerance: $0.005 and 1e-6 units.
import assert from 'node:assert/strict';
import { calculate } from '../engines/break-even-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ fixed: 18000, price: 100, variable: 20, target: '', taxRate: 0, units: '', currency: 'USD', ...o });

t('OSX Hicks: CM $80 (80%), break-even 225 units, $22,500', () => {
  const r = calc({}); near(line(r, 'cm'), 80, 0.005, 'cm'); near(line(r, 'cmr'), 80, 1e-9, 'cmr'); near(line(r, 'beUnits'), 225, 1e-6, 'units');
  near(line(r, 'beSales'), 22500, 0.005, 'sales'); assert.equal(r.headline.display.amount, 225); near(r.headline.amount, 22500, 0.005, 'headline');
});
t('OSX Hicks: $16,000 target -> 425 units, $42,500', () => { const r = calc({ target: 16000 }); assert.equal(line(r, 'tUnits'), 425); near(line(r, 'tSales'), 42500, 0.005, 'sales'); });
t('OSX Hicks: $24,000 after tax at 40% -> $40,000 before tax, 725 units, $72,500', () => {
  const r = calc({ target: 24000, taxRate: 40 }); near(line(r, 'preTax'), 40000, 0.005, 'pretax'); assert.equal(line(r, 'tUnits'), 725); near(line(r, 'tSales'), 72500, 0.005, 'sales');
});
t('OSX Hicks: 175 units -> loss $4,000; 300 units -> profit $6,000', () => {
  const a = calc({ units: 175 }); near(line(a, 'profitAt'), -4000, 0.005, '175'); assert.ok(a.notes.some((n) => /loss of \$4,000\.00/.test(n)));
  const b = calc({ units: 300 }); near(line(b, 'profitAt'), 6000, 0.005, '300'); near(line(b, 'safety'), 7500, 0.005, 'safety 30,000 - 22,500');
});
t("OSX Channing's Chairs: $1,250 / $850 / $16,800 -> 42 units, $52,500, 32%", () => { const r = calc({ fixed: 16800, price: 1250, variable: 850 }); near(line(r, 'beUnits'), 42, 1e-6, 'u'); near(line(r, 'beSales'), 52500, 0.005, 's'); near(line(r, 'cmr'), 32, 1e-9, 'cmr'); });
t('OSX Marshall & Hirito: 56 returns, $22,400; $10,000 profit -> 96 returns, $38,400', () => {
  const r = calc({ fixed: 14000, price: 400, variable: 150, target: 10000 }); near(line(r, 'beUnits'), 56, 1e-6, 'u'); near(line(r, 'beSales'), 22400, 0.005, 's'); assert.equal(line(r, 'tUnits'), 96); near(line(r, 'tSales'), 38400, 0.005, 'ts');
});
t('OSX salon $35 / $20 / $3,000 -> 200; College Creations $500 / $300 / $100,000 -> 500, $50,000 profit -> 750', () => {
  near(line(calc({ fixed: 3000, price: 35, variable: 20 }), 'beUnits'), 200, 1e-6, 'salon');
  const r = calc({ fixed: 100000, price: 500, variable: 300, target: 50000 }); near(line(r, 'beUnits'), 500, 1e-6, 'cc'); assert.equal(line(r, 'tUnits'), 750);
});
t('PY non-whole break-even: $10,000 fixed, $7 price, $4 variable -> 3,333.33 units (3,334 whole), $23,333.33; $5,000 target -> 5,000 units', () => {
  const r = calc({ fixed: 10000, price: 7, variable: 4, target: 5000 }); near(line(r, 'beUnits'), 3333.3333, 1e-4, 'u'); assert.equal(r.headline.display.amount, 3334);
  near(line(r, 'beSales'), 23333.3333, 0.005, 's'); assert.equal(line(r, 'tUnits'), 5000);
});
t('Price at or below variable cost, blank or zero price, blank fixed -> dash with message', () => {
  for (const o of [{ price: 20 }, { price: 15 }, { price: '' }, { price: 0 }, { fixed: '' }]) { const r = calc(o); assert.equal(r.headline.display.text, '–', JSON.stringify(o)); assert.ok(r.summary.length > 10); }
  assert.match(calc({ price: 15 }).summary, /no break-even/);
});
t('Zero fixed costs -> 0 units; very large fixed $50 billion; table has 11 rows; GBP', () => {
  assert.equal(calc({ fixed: 0 }).headline.display.amount, 0);
  near(line(calc({ fixed: 5e10 }), 'beUnits'), 625e6, 1e-3, 'large'); assert.equal(calc({}).table.rows.length, 11);
  assert.match(calc({ currency: 'GBP' }).summary, /£18,000\.00/);
});

console.log(`${pass} passed`);
