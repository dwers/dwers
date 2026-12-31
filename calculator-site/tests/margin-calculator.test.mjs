// Tests for engines/margin-calculator.js. Run: node tests/margin-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [TMU] Toronto Metropolitan University, Margins vs Markups https://www.torontomu.ca/content/dam/tedrogersschool/success/resources/MKT100_MKT300_Margins_vs_Markups.pdf :
//        hat $10 cost, $15 price -> $5, margin 33%, markup 50%; chain 10/(1-20%) = 12.50, x1.10 = 13.75, x1.30 = 17.88.
//  [AC]  AccountingCoach https://accountingcoach.com/blog/gross-margin-markup : $8 cost, $10 price -> 20% margin, 25% markup.
//  [CN]  Calculator.net margin calculator https://www.calculator.net/margin-calculator.html : margin 25.00%, profit $40.00,
//        markup 33.33% (cost $120, revenue $160).
//  [PY]  python3 -c "print(50*(1-0.2), 17.875/1.3, (80-100)/80, (80-100)/100, 0.3/0.7)" -> 40.0 13.75 -0.25 -0.2 0.428571...
// Tolerance: 0.005 (cents) and 0.005 percentage points.
import assert from 'node:assert/strict';
import { calculate } from '../engines/margin-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ known: 'cp', cost: '', price: '', margin: '', markup: '', currency: 'USD', ...o });
const chk = (r, cost, price, margin, markup) => { near(line(r, 'cost'), cost, 0.005, 'cost'); near(line(r, 'price'), price, 0.005, 'price'); near(line(r, 'margin'), margin, 0.005, 'margin'); near(line(r, 'markup'), markup, 0.005, 'markup'); };

t('TMU hat cost $10, price $15 -> profit $5, margin 33.33%, markup 50%', () => {
  const r = calc({ cost: 10, price: 15 }); chk(r, 10, 15, 33.3333, 50); near(line(r, 'profit'), 5, 0.005, 'profit'); near(r.headline.display.amount, 33.3333, 0.005, 'headline');
});
t('AC cost $8, price $10 -> margin 20%, markup 25%', () => chk(calc({ cost: 8, price: 10 }), 8, 10, 20, 25));
t('CN cost $120, price $160 -> margin 25%, profit $40, markup 33.33%', () => { const r = calc({ cost: 120, price: 160 }); chk(r, 120, 160, 25, 33.3333); near(line(r, 'profit'), 40, 0.005, 'profit'); });
t('TMU manufacturer: cost $10 at 20% margin -> price $12.50', () => { const r = calc({ known: 'cm', cost: 10, margin: 20 }); near(r.headline.amount, 12.5, 0.005, 'price'); near(line(r, 'markup'), 25, 0.005, 'markup'); });
t('TMU wholesaler/retailer: $12.50 + 10% markup = $13.75; $13.75 + 30% = $17.88', () => {
  near(calc({ known: 'ck', cost: 12.5, markup: 10 }).headline.amount, 13.75, 0.005, 'wholesale');
  near(calc({ known: 'ck', cost: 13.75, markup: 30 }).headline.amount, 17.875, 0.005, 'retail');
});
t('PY price $50 at 20% margin -> cost $40', () => { const r = calc({ known: 'pm', price: 50, margin: 20 }); near(r.headline.amount, 40, 0.005, 'cost'); assert.equal(r.headline.label, 'Cost'); });
t('PY price $17.875 at 30% markup -> cost $13.75', () => near(calc({ known: 'pk', price: 17.875, markup: 30 }).headline.amount, 13.75, 0.005, 'cost'));
t('PY loss: cost $100, price $80 -> margin -25%, markup -20%, loss note', () => { const r = calc({ cost: 100, price: 80 }); chk(r, 100, 80, -25, -20); assert.ok(r.notes.some((n) => /loss/.test(n))); });
t('PY 30% margin needs a 42.86% markup', () => near(line(calc({ known: 'cm', cost: 70, margin: 30 }), 'markup'), 42.857, 0.005, 'markup'));
t('Blank, zero and impossible inputs give a dash and a message', () => {
  for (const o of [{}, { cost: 0, price: 10 }, { cost: 10 }, { known: 'cm', cost: 10, margin: 100 }, { known: 'pk', price: 10, markup: -100 }, { known: 'pm', price: '', margin: 20 }]) {
    const r = calc(o); assert.equal(r.headline.display.text, '–', JSON.stringify(o)); assert.ok(r.summary.length > 10);
  }
});
t('Zero margin keeps price = cost; very large cost $5 billion at 40% markup; GBP and PKR formatting', () => {
  near(calc({ known: 'cm', cost: 99, margin: 0 }).headline.amount, 99, 1e-9, 'zero margin');
  near(calc({ known: 'ck', cost: 5e9, markup: 40 }).headline.amount, 7e9, 0.01, 'large');
  assert.match(calc({ cost: 8, price: 10, currency: 'GBP' }).summary, /£8\.00/);
  assert.match(calc({ cost: 8, price: 10, currency: 'PKR' }).summary, /Rs/);
});

console.log(`${pass} passed`);
