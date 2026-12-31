// Tests for engines/cooking-measurement-converter.js. Run: node tests/cooking-measurement-converter.test.mjs
// Sources (opened 2026-12-31):
//  [KA]   King Arthur Baking ingredient weight chart https://kingarthurbaking.com/learn/ingredient-weight-chart :
//         All-Purpose Flour 1 cup 120 g; Sugar (granulated white) 1 cup 198 g; Brown sugar (packed) 1 cup 213 g;
//         Butter 8 tablespoons (1/2 cup) 113 g; Rice (long grain, dry) 1/2 cup 99 g; Milk (fresh) 1 cup 227 g;
//         Water 1 cup 227 g; Honey 1 tablespoon 21 g; Oats (old-fashioned or quick-cooking) 1 cup 89 g.
//  [HB44] NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c :
//         cup = 8 fluid ounces; tablespoon = 3 teaspoons; US fl oz 29.573 53 ml.
//  [PY]   python3 exact fractions, one-line command in the comment.
// Tolerance: relative 1e-9 on the numeric amount; display text compared exactly (4 significant figures by default).
import assert from 'node:assert/strict';
import { calculate } from '../engines/cooking-measurement-converter.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const calc = (o) => calculate({ value: 1, from: 'cup_us', to: 'g', ingredient: 'flour', sig: '4', ...o });
const rel = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const c = (name, o, amount, text) => t(name, () => { const r = calc(o); rel(r.headline.amount, amount, 'amount'); if (text) assert.equal(r.headline.display.text, text); });

c('KA 1 cup flour = 120 g', {}, 120, '120 g');
c('KA 1/2 cup butter = 113 g', { value: 0.5, ingredient: 'butter' }, 113, '113 g');
c('KA 8 tbsp butter = 113 g', { value: 8, from: 'tbsp', ingredient: 'butter' }, 113, '113 g');
c('KA 1 tbsp honey = 21 g', { from: 'tbsp', ingredient: 'honey' }, 21, '21 g');
c('KA 1/2 cup rice = 99 g', { value: 0.5, ingredient: 'rice' }, 99, '99 g');
c('KA 1 cup brown sugar (packed) = 213 g', { ingredient: 'brown_sugar' }, 213, '213 g');
// [PY] python3 -c "print(89*3)" -> 267
c('KA/PY 3 cups oats = 267 g', { value: 3, ingredient: 'oats' }, 267, '267 g');
c('KA 1 cup milk = 227 g', { ingredient: 'milk' }, 227, '227 g');
// [PY] python3 -c "print(250/198)" -> 1.2626262626262625
c('KA/PY 250 g sugar = 1.263 US cups (about 1 1/4)', { value: 250, from: 'g', to: 'cup_us', ingredient: 'sugar' }, 1.2626262626262625, '1.263 US cups (about 1 1/4)');
// [PY] python3 -c "from fractions import Fraction as F; print(float(120*250/F('236.5882365')))" -> 126.80258513191124
c('KA/PY 1 metric cup flour = 126.8 g', { from: 'cup_metric' }, 126.80258513191124, '126.8 g');
c('HB44 1 US cup = 16 tbsp', { to: 'tbsp' }, 16, '16 tbsp');
c('HB44 1 tbsp = 3 tsp', { from: 'tbsp', to: 'tsp' }, 3, '3 tsp');
c('HB44 1 US cup = 8 US fl oz', { to: 'floz' }, 8, '8 US fl oz');
c('1 US cup = 236.6 ml (236.5882365 exact)', { to: 'ml' }, 236.5882365, '236.6 ml');
// [PY] python3 -c "from fractions import Fraction as F; print(float(500/F('236.5882365')))" -> 2.113376418865187
c('PY 500 ml = 2.113 US cups (about 2 1/8, within 1%)', { value: 500, from: 'ml', to: 'cup_us' }, 2.113376418865187, '2.113 US cups (about 2 1/8)');
c('PY 2 metric cups = 500 ml', { value: 2, from: 'cup_metric', to: 'ml' }, 500, '500 ml');
// [PY] python3 -c "print(10**6/120)" -> 8333.333333333334
c('PY very large 1,000,000 g flour = 8,333 US cups', { value: 1e6, from: 'g', to: 'cup_us' }, 8333.333333333334, '8,333 US cups');
c('zero converts to 0', { value: 0 }, 0, '0 g');
t('blank input gives a friendly message', () => { const r = calc({ value: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the amount/); });
t('table lists all 9 ingredients; 1 cup honey = 336 g (16 x 21)', () => { const r = calc({}); assert.equal(r.table.rows.length, 9); assert.equal(r.table.rows.find((x) => x[0] === 'Honey')[1], '336 g'); });
t('water note mentions 227 g and density', () => assert.match(calc({ ingredient: 'water' }).notes.join(' '), /227 g.*1 g per ml/));

console.log(`${pass} passed`);
