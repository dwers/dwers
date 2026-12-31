// Tests for engines/pregnancy-weight-gain-calculator.js. Run: node tests/pregnancy-weight-gain-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [IOM]  IOM/NRC 2009 Table S-1 https://www.nationalacademies.org/read/12584/chapter/2 : underweight 12.5-18 kg / 28-40 lb,
//         0.51 (0.44-0.58) kg/wk, 1 (1-1.3) lb/wk; normal 11.5-16 kg / 25-35 lb, 0.42 (0.35-0.50), 1 (0.8-1);
//         overweight 7-11.5 kg / 15-25 lb, 0.28 (0.23-0.33), 0.6 (0.5-0.7); obese 5-9 kg / 11-20 lb, 0.22 (0.17-0.27), 0.5 (0.4-0.6);
//         first trimester assumed 0.5-2 kg (1.1-4.4 lb). Twins provisional: normal 17-25 kg (37-54 lb), overweight 14-23 (31-50),
//         obese 11-19 (25-42), underweight none.
//  [CDC]  https://www.cdc.gov/maternal-infant-health/pregnancy-weight : same lb ranges; twins underweight 50-62 lb (Luke et al. 2003).
//  [PY]   BMI and the straight-line guide computed in python3, command pasted on the case.
// Tolerance: BMI 0.05 (shown to one decimal).
import assert from 'node:assert/strict';
import { calculate } from '../engines/pregnancy-weight-gain-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id);
const calc = (o) => calculate({ units: 'metric', weight: 60, heightCm: 165, heightFt: '', heightIn: '', babies: 'one', week: '', current: '', ...o });
const bmi = (r) => line(r, 'bmi').amount;

t('IOM: 60 kg, 165 cm -> BMI 22.0, healthy, 11.5-16 kg, 0.42 kg/week', () => {
  // python3 -c "print(60/1.65**2)" -> 22.0386
  const r = calc({});
  assert.ok(Math.abs(bmi(r) - 22.04) < 0.05);
  assert.equal(r.headline.display.text, '11.5–16 kg');
  assert.equal(line(r, 'total').text, '11.5–16 kg (25–35 lb)');
  assert.match(line(r, 'weekly').text, /about 0\.42 kg a week \(range 0\.35–0\.5\)/);
});
t('CDC imperial: 5 ft 4 in, 180 lb -> BMI 30.9, obesity, 11-20 lb, 0.5 lb/week', () => {
  // python3 -c "print(180*0.45359237/((64*2.54/100)**2))" -> 30.8966
  const r = calc({ units: 'imperial', weight: 180, heightFt: 5, heightIn: 4 });
  assert.ok(Math.abs(bmi(r) - 30.9) < 0.05);
  assert.equal(r.headline.display.text, '11–20 lb');
  assert.match(line(r, 'weekly').text, /about 0\.5 lb a week \(range 0\.4–0\.6\)/);
});
t('IOM boundaries at 200 cm: 74 kg = BMI 18.5 healthy; 100 kg = 25.0 overweight; 120 kg = 30.0 obesity', () => {
  // python3 -c "print(74/4, 100/4, 120/4)" -> 18.5 25.0 30.0
  assert.equal(calc({ weight: 74, heightCm: 200 }).headline.display.text, '11.5–16 kg');
  assert.equal(calc({ weight: 100, heightCm: 200 }).headline.display.text, '7–11.5 kg');
  assert.equal(calc({ weight: 120, heightCm: 200 }).headline.display.text, '5–9 kg');
  // python3 -c "print(73.9/4)" -> 18.475 rounds to 18.5 (healthy); 73.7/4 = 18.425 -> 18.4 underweight
  assert.equal(calc({ weight: 73.7, heightCm: 200 }).headline.display.text, '12.5–18 kg');
});
t('IOM underweight: 45 kg, 160 cm -> BMI 17.6, 12.5-18 kg, 0.51 kg/week', () => {
  // python3 -c "print(45/1.6**2)" -> 17.578
  const r = calc({ weight: 45, heightCm: 160 });
  assert.ok(Math.abs(bmi(r) - 17.58) < 0.05);
  assert.equal(line(r, 'total').text, '12.5–18 kg (28–40 lb)');
  assert.match(line(r, 'weekly').text, /0\.51 kg/);
});
t('IOM twins: healthy 37-54 lb; overweight 14-23 kg; obese 25-42 lb', () => {
  assert.equal(calc({ units: 'imperial', weight: 130, heightFt: 5, heightIn: 6, babies: 'twins' }).headline.display.text, '37–54 lb'); // BMI 21.0
  assert.equal(calc({ weight: 75, heightCm: 165, babies: 'twins' }).headline.display.text, '14–23 kg'); // 75/1.65^2 = 27.5
  assert.equal(calc({ units: 'imperial', weight: 200, heightFt: 5, heightIn: 4, babies: 'twins' }).headline.display.text, '25–42 lb'); // 34.3
});
t('CDC twins underweight: 50-62 lb (22.7-28.1 kg) with the Luke et al. note', () => {
  // python3 -c "print(50*0.45359237, 62*0.45359237)" -> 22.68 28.12
  const r = calc({ weight: 45, heightCm: 160, babies: 'twins' });
  assert.equal(r.headline.display.text, '22.7–28.1 kg');
  assert.ok(r.notes.some((n) => /Luke/.test(n)));
  assert.equal(line(r, 'weekly'), undefined);
});
t('PY guide at week 20, healthy, metric: 0.5+0.35*7 to 2+0.5*7 = 2.95-5.5 kg; gained 4 kg -> within', () => {
  // python3 -c "print(0.5+0.35*7, 2+0.5*7)" -> 2.95 5.5
  const r = calc({ week: 20, current: 64 });
  assert.equal(line(r, 'bynow').text, '3–5.5 kg'); // 2.95 shown to one decimal
  assert.equal(line(r, 'gained').amount, 4);
  assert.match(r.summary, /within this rough guide/);
});
t('PY guide at week 20, healthy, imperial: 1.1+0.8*7 to 4.4+1*7 = 6.7-11.4 lb; gained 15 lb -> more', () => {
  // python3 -c "print(1.1+0.8*7, 4.4+1*7)" -> 6.7 11.4
  const r = calc({ units: 'imperial', weight: 130, heightFt: 5, heightIn: 6, week: 20, current: 145 });
  assert.equal(line(r, 'bynow').text, '6.7–11.4 lb');
  assert.match(r.summary, /a little more/);
});
t('First trimester guide: week 10 -> 0-2 kg', () => assert.equal(line(calc({ week: 10 }), 'bynow').text, '0–2 kg'));
t('Blank and zero inputs give a dash, never throw', () => {
  assert.equal(calc({ weight: '' }).headline.display.text, '–');
  assert.equal(calc({ weight: 0 }).headline.display.text, '–');
  assert.match(calc({ heightCm: '' }).summary, /height in centimetres/);
  assert.match(calc({ units: 'imperial', weight: 150 }).summary, /feet and inches/);
});
t('Unlikely values are caught: 600 kg, 1e9 kg, 16.5 cm', () => {
  assert.match(calc({ weight: 600 }).summary, /looks unlikely/);
  assert.match(calc({ weight: 1e9 }).summary, /looks unlikely/);
  assert.match(calc({ heightCm: 16.5 }).summary, /looks unlikely/);
});
t('Medical-advice note present', () => assert.ok(calc({}).notes.some((n) => /not medical advice/.test(n))));

console.log(`${pass} passed`);
