// Tests for engines/fat-intake-calculator.js. Run: node tests/fat-intake-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [MAYO] Mayo Clinic News Network https://newsnetwork.mayoclinic.org/discussion/fat-grams-how-to-track-fat-in-your-diet/ :
//         2,000 kcal -> total fat 44 to 78 g (20-35%), saturated fat no more than 22 g (10%).
//  [PY] python3 -c "for c in (2000,2500,1600,1200,3000,12000): print(c, c*.2/9, c*.35/9, c*.3/9, c*.1/9, c*.25/9)"
//       -> 2000 44.444 77.778 66.667 22.222 55.556 | 2500 55.556 97.222 83.333 27.778 69.444 | 1600 35.556 62.222 53.333 17.778 44.444
//          1200 26.667 46.667 40 13.333 33.333 | 3000 66.667 116.667 100 33.333 83.333 | 12000 266.667 466.667 400 133.333 333.333
// Tolerance 0.001 g (0.5 g for the Mayo whole-gram figures).
import assert from 'node:assert/strict';
import { calculate } from '../engines/fat-intake-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id) || { amount: NaN };
const calc = (o) => calculate({ calories: 2000, share: 30, ...o });
const c = (name, o, lo, hi, target, sat, tol = 0.001) => t(name, () => { const r = calc(o); near(line(r, 'low').amount, lo, tol, 'low'); near(line(r, 'high').amount, hi, tol, 'high'); near(r.headline.amount, target, tol, 'target'); near(line(r, 'sat').amount, sat, tol, 'sat'); });

c('MAYO 2,000 kcal -> 44-78 g, sat <= 22 g', {}, 44, 78, 66.667, 22, 0.5);
t('MAYO range text 44–78 g a day', () => assert.equal(line(calc({}), 'range').text, '44–78 g a day'));
c('PY 2,500 kcal at 25%', { calories: 2500, share: 25 }, 55.5556, 97.2222, 69.4444, 27.7778);
c('PY 1,600 kcal at 25%', { calories: 1600, share: 25 }, 35.5556, 62.2222, 44.4444, 17.7778);
c('PY 1,200 kcal at 30%', { calories: 1200 }, 26.6667, 46.6667, 40, 13.3333);
c('PY 3,000 kcal at 35%', { calories: 3000, share: 35 }, 66.6667, 116.6667, 116.6667, 33.3333);
c('PY very large 12,000 kcal at 30%', { calories: 12000 }, 266.6667, 466.6667, 400, 133.3333);
c('Share 50% is capped to 35% (2,000 kcal -> 77.78 g)', { share: 50 }, 44.4444, 77.7778, 77.7778, 22.2222);
t('Capped share gives a note', () => assert.ok(calc({ share: 50 }).notes.some((n) => /outside the 20-35%/.test(n))));
t('Zero, blank, absurd calories -> friendly message', () => { for (const x of [0, '', null]) assert.equal(calc({ calories: x }).headline.display.text, '–'); assert.match(calc({ calories: 30000 }).summary, /20,000/); });
t('Blank share falls back to 30%; note says not medical advice', () => { const r = calc({ share: '' }); near(r.headline.amount, 66.6667, 0.001, 't'); assert.match(r.notes[0], /not medical advice/); });

console.log(`${pass} passed`);
