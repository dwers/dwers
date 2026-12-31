// Tests for engines/bac-calculator.js. Run: node tests/bac-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [WSP] Washington State Patrol, Widmark's Equation https://wsp.wa.gov/breathtest/docs/webdms/Studies_Articles/Widmarks%20Equation%2003-07-2002.pdf
//        Example 2: female 125 lb, r 0.55, beta 0.017, 4 h, 7 drinks of 1 fl oz 80-proof vodka (0.40 fl oz alcohol,
//        ethanol 0.8 oz per fl oz) -> 0.136 g/100 ml. Example 1: male 180 lb (used in its working), r 0.68, beta 0.015,
//        5 h, BAC 0.15 -> 11.5 beers of 0.48 fl oz alcohol; run backwards, 11.5 such drinks -> about 0.15.
//        Grams per WSP drink: 0.40 x 0.8 oz x 28.349523125 g/oz = 9.0718 g; 0.48 x 0.8 x 28.349523125 = 10.886 g.
//  [PY]  python3 -c "def bac(n,per,kg,r,h,b=0.015): p=n*per/(kg*1000*r)*100; return p, max(0,p-b*h), max(0,p/b-h)
//        print(bac(4,14,80,.68,2))"   (same function for every case; printed values in each comment)
// Grams per drink: NIAAA 14 g (US), NHS 8 g (UK unit), health.gov.au 10 g, Health Canada 13.45 g.
// Tolerance 1e-9 for python cases; 0.0005 for WSP's 3-decimal 0.136 and 0.002 for its back-calculated 0.15.
import assert from 'node:assert/strict';
import { calculate } from '../engines/bac-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`);
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const run = (o) => calculate({ drinks: 3, units: 'metric', weight: 70, sex: 'male', hours: 1, size: 'us', grams: 14, beta: 0.015, ...o });
const c = (name, o, peak, now, tol = 1e-9) => t(name, () => { const r = run(o); near(L(r, 'peak').amount, peak, tol, 'peak'); near(r.headline.amount, now, tol, 'now'); });

c('WSP example 2: woman 125 lb, 7 vodkas, 4 h, beta 0.017 -> 0.136', { sex: 'female', units: 'imperial', weight: 125, drinks: 7, hours: 4, size: 'custom', grams: 0.4 * 0.8 * 28.349523125, beta: 0.017 }, 0.2036363636, 0.136, 0.0005);
c('WSP example 1 backwards: man 180 lb, 11.5 beers, 5 h -> about 0.15', { units: 'imperial', weight: 180, drinks: 11.5, hours: 5, size: 'custom', grams: 0.48 * 0.8 * 28.349523125 }, 0.2254901961, 0.15, 0.002);
c('PY guide example: man 80 kg, 4 US drinks, 2 h', { weight: 80, drinks: 4, hours: 2 }, 0.10294117647058822, 0.07294117647058822);
c('PY man 70 kg, 3 drinks, 1 h', {}, 0.08823529411764706, 0.07323529411764707);
c('PY woman 60 kg, 3 drinks, 1 h', { sex: 'female', weight: 60 }, 0.1272727272727273, 0.11227272727272729);
c('PY imperial man 160 lb, 5 drinks, 3 h', { units: 'imperial', weight: 160, drinks: 5, hours: 3 }, 0.14184152897924107, 0.09684152897924107);
c('PY UK units: woman 65 kg, 6 units (8 g), 2 h', { sex: 'female', weight: 65, drinks: 6, hours: 2, size: 'uk' }, 0.13426573426573427, 0.10426573426573427);
c('PY Australian: man 90 kg, 5 drinks (10 g), blank hours = peak', { weight: 90, drinks: 5, hours: '', size: 'au' }, 0.08169934640522875, 0.08169934640522875);
c('PY Canadian: woman 55 kg, 2 drinks (13.45 g), 10 h -> 0 (never negative)', { sex: 'female', weight: 55, drinks: 2, hours: 10, size: 'ca' }, 0.08892561983471073, 0);
c('PY zero drinks -> 0', { drinks: 0 }, 0, 0);
t('PY very large: man 70 kg, 20 drinks, 0 h -> 0.588 and a life-threatening warning', () => {
  const r = run({ drinks: 20, hours: 0 }); near(r.headline.amount, 0.5882352941176471, 1e-9, 'bac'); assert.ok(r.notes.some((n) => /life-threatening/.test(n)));
});
t('PY time until about zero: man 80 kg, 4 drinks, 2 h -> 4.8627 h = 4 h 52 min', () => assert.equal(L(run({ weight: 80, drinks: 4, hours: 2 }), 'toZero').text, '4 h 52 min'));
t('estimate warning: never use it to decide whether to drive', () => { const r = run({}); assert.match(r.summary, /never use it to decide whether you can drive/); assert.ok(r.notes.some((n) => /Never use it to decide whether it is safe to drive/.test(n))); });
t('blank or zero weight, blank drinks give a message; caps apply', () => {
  for (const o of [{ weight: '' }, { weight: 0 }, { drinks: '' }, { drinks: -1 }]) { const r = run(o); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 10); }
  assert.ok(run({ drinks: 500 }).notes.some((n) => /capped at 100/.test(n)));
  assert.ok(run({ hours: 1000 }).notes.some((n) => /capped at 72/.test(n)));
});

console.log(`${pass} passed`);
