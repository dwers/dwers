// Tests for engines/final-grade-calculator.js. Run: node tests/final-grade-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CS]   CalculatorSoup https://www.calculatorsoup.com/calculators/statistics/final-grade-calculator.php :
//         current 85, target 90, final 40% -> F = (90 − 0.6 x 85) / 0.4 = 97.5%
//         reverse example: current 91, final 88.6 at 15% -> course 90.64, so needing 90.64 from 91 at 15% -> 88.6
//  [UCAL] University of Calgary tip sheet https://www.ucalgary.ca/sites/default/files/teams/23/How%20to%20Calculate%20your%20Grades%20Tip%20Sheet.pdf :
//         55 of 70 so far (78.571%), final worth 30, goal 80 -> 25/30 = 83.33%
//  [PY]   python3 -c "f=lambda C,G,W:(G-C*(1-W/100))/(W/100); print(f(70,90,20), f(95,80,25), f(0,60,50), f(88,90,100), f(72.4,77,35), f(99.99,97,1))"
//         -> 170.0 35.0 120.0 90.0 85.542857 -199.01 ; python3 -c "print(70*.8+100*.2, 95*.75)" -> 76.0 71.25
// Tolerance: 1e-9 (1e-6 for the CS reverse example, which is rounded on the page to 2 places).
import assert from 'node:assert/strict';
import { calculate } from '../engines/final-grade-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const n = (current, target, weight) => line(calculate({ current, target, weight }), 'needed');

t('CS statistics example 85 -> 90 with a 40% final -> 97.5%', () => near(n(85, 90, 40), 97.5, 1e-9, 'need'));
t('CS economics example reversed: 91 -> 90.64 with 15% -> 88.6%', () => near(n(91, 90.64, 15), 88.6, 1e-6, 'need'));
t('UCAL 55/70 = 78.571% -> 80 with a 30% final -> 83.33%', () => near(n(5500 / 70, 80, 30), 250 / 3, 1e-9, 'need'));
t('PY out of reach: 70 -> 90 at 20% -> 170%, best 76%', () => {
  const r = calculate({ current: 70, target: 90, weight: 20 }); near(line(r, 'needed'), 170, 1e-9, 'need'); near(line(r, 'best'), 76, 1e-9, 'best'); assert.match(r.summary, /more than a perfect score/);
});
t('PY already there: 95 -> 80 at 25% -> 35% needed, worst case 71.25%', () => { const r = calculate({ current: 95, target: 80, weight: 25 }); near(line(r, 'needed'), 35, 1e-9, 'need'); near(line(r, 'worst'), 71.25, 1e-9, 'worst'); });
t('PY zero current grade: 0 -> 60 at 50% -> 120%', () => near(n(0, 60, 50), 120, 1e-9, 'need'));
t('PY final is 100%: 88 -> 90 -> 90%', () => near(n(88, 90, 100), 90, 1e-9, 'need'));
t('PY 72.4 -> 77 at 35% -> 85.542857%', () => near(n(72.4, 77, 35), 85.54285714285714, 1e-9, 'need'));
t('PY tiny weight: 99.99 -> 97 at 1% -> -199.01, headline 0 and "even with 0%"', () => {
  const r = calculate({ current: 99.99, target: 97, weight: 1 }); near(line(r, 'needed'), -199.01, 1e-6, 'need'); assert.equal(r.headline.amount, 0); assert.match(r.summary, /even with 0%/);
});
t('Letter table for CS example: A- (90) needs 97.5%, A (93) out of reach, D- (60) needs 22.5% (python3 -c "print((60-85*0.6)/0.4)" -> 22.5)', () => {
  const rows = calculate({ current: 85, target: 90, weight: 40 }).table.rows;
  assert.equal(rows.length, 12); assert.equal(rows[2][1], '97.5%'); assert.match(rows[1][1], /out of reach/); assert.equal(rows[11][1], '22.5%');
  assert.equal(calculate({ current: 95, target: 80, weight: 25 }).table.rows[11][1], '0% (already reached)'); // python3 -c "print((60-95*0.75)/0.25)" -> -45.0
});
t('Blank, zero or over-100 weight -> dash, no throw', () => {
  for (const o of [{ current: '', target: 90, weight: 30 }, { current: 80, target: '', weight: 30 }, { current: 80, target: 90, weight: 0 }, { current: 80, target: 90, weight: 120 }, { current: -5, target: 90, weight: 30 }]) assert.equal(calculate(o).headline.display.text, '–');
});

console.log(`${pass} passed`);
