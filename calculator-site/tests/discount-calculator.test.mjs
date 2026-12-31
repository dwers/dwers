// Tests for engines/discount-calculator.js. Run: node tests/discount-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CS]  CalculatorSoup https://www.calculatorsoup.com/calculators/financial/discount-calculator.php :
//        $120 list, 75% off -> $30 sale, save $90; $120 list, $90 sale -> 25%, save $30; lava lamp $165.99 -> $89.63 = 46%
//  [NZ]  calculate.co.nz https://www.calculate.co.nz/discount-stacking-calculator.php : $100, 20% then 10% -> $72, saved $28, 28%
//  [PY]  python3 -c "s=249.99*0.7*0.85; print(s, 1-(0.7*0.85), s*1.0825); print(59.99*(1-0.4)*1.13); print(1e9*0.95, (50-60)/50*100)"
//        -> 148.74405 0.405 161.015434125 ; 40.67322 ; 950000000.0 -20.0
// Tolerance: 1e-6 (2 decimals where the source rounds, e.g. 46%).
import assert from 'node:assert/strict';
import { calculate } from '../engines/discount-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ mode: 'sale', price: 120, discount: 25, salePrice: '', extra: 0, tax: 0, currency: 'USD', ...o });

t('CS $120 at 75% off -> $30, save $90', () => { const r = calc({ discount: 75 }); near(r.headline.amount, 30, 1e-6, 'sale'); near(line(r, 'savings'), 90, 1e-6, 'save'); });
t('CS $120 -> $90 is 25% off, save $30', () => { const r = calc({ mode: 'percent', salePrice: 90 }); near(r.headline.amount, 25, 1e-9, 'pct'); near(line(r, 'savings'), 30, 1e-6, 'save'); });
t('CS lava lamp $165.99 -> $89.63 = 46%', () => near(calc({ mode: 'percent', price: 165.99, salePrice: 89.63 }).headline.amount, 46, 0.005, 'pct'));
t('NZ $100, 20% then extra 10% -> $72, saved $28, 28% combined', () => {
  const r = calc({ price: 100, discount: 20, extra: 10 }); near(r.headline.amount, 72, 1e-9, 'sale'); near(line(r, 'savings'), 28, 1e-9, 'save'); near(line(r, 'percentOff'), 28, 1e-9, 'pct'); near(line(r, 'afterFirst'), 80, 1e-9, 'after1');
});
t('PY $249.99, 30% + extra 15%, 8.25% tax -> $148.74405, 40.5%, $161.015434', () => {
  const r = calc({ price: 249.99, discount: 30, extra: 15, tax: 8.25 });
  near(r.headline.amount, 148.74405, 1e-6, 'sale'); near(line(r, 'percentOff'), 40.5, 1e-9, 'pct'); near(line(r, 'withTax'), 161.015434125, 1e-6, 'tax');
});
t('PY CAD $59.99, 40% off, 13% tax -> $40.67322', () => near(line(calc({ price: 59.99, discount: 40, tax: 13, currency: 'CAD' }), 'withTax'), 40.67322, 1e-6, 'tax'));
t('PY very large $1,000,000,000 at 5% off -> $950,000,000', () => near(calc({ price: 1e9, discount: 5 }).headline.amount, 950000000, 1e-3, 'sale'));
t('PY sale price above original: $50 -> $60 is a 20% increase', () => { const r = calc({ mode: 'percent', price: 50, salePrice: 60 }); near(r.headline.amount, 20, 1e-9, 'pct'); assert.equal(r.headline.label, 'Price increase'); assert.ok(r.notes.length); });
t('Zero discount -> sale = price, with a note; 100% off -> 0', () => { const r = calc({ discount: 0 }); near(r.headline.amount, 120, 1e-9, 'sale'); assert.ok(r.notes.length); near(calc({ discount: 100 }).headline.amount, 0, 1e-12, 'free'); });
t('Sale price of 0 in percent mode -> 100% off', () => near(calc({ mode: 'percent', salePrice: 0 }).headline.amount, 100, 1e-9, 'pct'));
t('Blank price, blank sale price in percent mode, blank rates -> no throw', () => {
  assert.equal(calc({ price: '' }).headline.display.text, '–');
  assert.equal(calc({ mode: 'percent', salePrice: '' }).headline.display.text, '–');
  near(calc({ discount: '', extra: '', tax: '' }).headline.amount, 120, 1e-9, 'blank rates');
});
t('INR and PKR summaries format', () => { assert.match(calc({ currency: 'INR' }).summary, /₹/); assert.match(calc({ currency: 'PKR' }).summary, /Rs/); });

console.log(`${pass} passed`);
