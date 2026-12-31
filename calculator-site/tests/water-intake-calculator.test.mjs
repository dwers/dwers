// Tests for engines/water-intake-calculator.js. Run: node tests/water-intake-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NASEM] DRIs: The Essential Guide to Nutrient Requirements, Water, Table 1 https://nap.edu/read/11537/chapter/15 :
//          total water AI (L/day) / from beverages: men 19+ 3.7 / 3.0; women 19+ 2.7 / 2.2; pregnancy 3.0 / 2.3;
//          lactation 3.8 / 3.1; boys 14-18 3.3 / 2.6; girls 14-18 2.3 / 1.8.
//  [NICE]  CG174 https://nice.org.uk/guidance/CG174/chapter/recommendations : 25 to 30 ml/kg/day of water.
//  [NATA]  https://pmc.ncbi.nlm.nih.gov/articles/PMC5634236 : adult sweat rates 0.5 to 4.0 L/h (0.5 L/h used as the minimum).
//  [NAS-NEWS] https://www.nationalacademies.org/news/report-sets-dietary-intake-levels-for-water-salt-and-potassium-to-maintain-health-and-reduce-chronic-disease-risk :
//          women about 2.7 litres (91 ounces), men about 3.7 litres (125 ounces) of total water a day.
//  [PY]    python3 arithmetic, command pasted on the case.
// Tolerance: displayed to 0.1 L; fl oz to the nearest ounce.
import assert from 'node:assert/strict';
import { calculate } from '../engines/water-intake-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id);
const calc = (o) => calculate({ group: 'woman', units: 'metric', weight: 70, exercise: 0, ...o });

t('NASEM: every life stage gives its Adequate Intake and drinks share', () => {
  const want = { man: [3.7, 3.0], woman: [2.7, 2.2], pregnant: [3.0, 2.3], breastfeeding: [3.8, 3.1], boy: [3.3, 2.6], girl: [2.3, 1.8] };
  for (const [group, [tot, dr]] of Object.entries(want)) {
    const r = calc({ group });
    assert.equal(r.headline.amount, tot, group); assert.equal(line(r, 'drinks').amount, dr, group);
  }
});
t('NICE + PY: 70 kg, no exercise -> 1.75-2.1 L shown as 1.8-2.1 L/day', () => {
  // python3 -c "print(70*0.025, 70*0.03)" -> 1.75 2.1
  const r = calc({});
  assert.equal(line(r, 'base').text, '1.8–2.1 L/day');
  assert.equal(line(r, 'estimate').text, '1.8–2.1 L/day');
});
t('NICE + NATA + PY: man 90 kg, 120 min exercise -> 2.25+1.0 to 2.7+1.0 = 3.3-3.7 L/day', () => {
  // python3 -c "print(90*0.025+1.0, 90*0.03+1.0)" -> 3.25 3.7
  const r = calc({ group: 'man', weight: 90, exercise: 120 });
  assert.equal(line(r, 'exercise').amount, 1);
  assert.equal(line(r, 'estimate').text, '3.3–3.7 L/day');
  assert.equal(r.headline.amount, 3.7);
});
t('NASEM + PY: pregnant 60 kg -> 1.5-1.8 + 0.3 = 1.8-2.1 L/day', () => {
  // python3 -c "print(60*0.025+0.3, 60*0.03+0.3)" -> 1.8 2.1
  const r = calc({ group: 'pregnant', weight: 60 });
  assert.equal(line(r, 'extra').amount, 0.3);
  assert.equal(line(r, 'estimate').text, '1.8–2.1 L/day');
});
t('NASEM + PY: breastfeeding 65 kg, 90 min -> + 1.1 + 0.75 = 3.475-3.8 shown 3.5-3.8 L/day', () => {
  // python3 -c "print(65*0.025+1.1+0.75, 65*0.03+1.1+0.75)" -> 3.475 3.8
  assert.equal(line(calc({ group: 'breastfeeding', weight: 65, exercise: 90 }), 'estimate').text, '3.5–3.8 L/day');
});
t('PY imperial: 150 lb, 60 min -> 2.2-2.5 L (74-86 fl oz); man AI 3.7 L = 125 fl oz', () => {
  // python3 -c "kg=150*0.45359237;lo=kg*0.025+0.5;hi=kg*0.03+0.5;print(lo,hi,lo*1000/29.5735295625,hi*1000/29.5735295625,3.7*1000/29.5735295625)"
  //   -> 2.2010 2.5412 74.42 85.93 125.11
  const r = calc({ units: 'imperial', weight: 150, exercise: 60 });
  assert.equal(line(r, 'estimate').text, '2.2–2.5 L/day (74–86 fl oz)');
  assert.equal(line(calc({ group: 'man', units: 'imperial', weight: 150 }), 'aioz').amount, 125);
});
t('Blank or zero weight: still shows the NASEM figure, no estimate, never throws', () => {
  for (const weight of ['', 0, null]) {
    const r = calc({ weight });
    assert.equal(r.headline.amount, 2.7); assert.equal(line(r, 'estimate'), undefined);
  }
});
t('Very large inputs: 5000 kg rejected with a note; 2000 minutes capped at 600 (5 L)', () => {
  assert.ok(calc({ weight: 5000 }).notes.some((n) => /looks unlikely/.test(n)));
  const r = calc({ exercise: 2000 });
  assert.equal(line(r, 'exercise').amount, 5); assert.ok(r.notes.some((n) => /capped/.test(n)));
});
t('Unknown group falls back to women; labels say which figure is official and which is an estimate', () => {
  const r = calc({ group: 'xyz' });
  assert.equal(r.headline.amount, 2.7);
  assert.match(line(r, 'ai').label, /^Official/); assert.match(line(r, 'estimate').label, /^Estimate/);
  assert.ok(r.notes.some((n) => /not medical advice/.test(n)));
});

t('NAS-NEWS: imperial women 2.7 L = 91 fl oz, men 3.7 L = 125 fl oz', () => {
  assert.equal(line(calc({ units: 'imperial', weight: 150 }), 'aioz').amount, 91);
  assert.equal(line(calc({ group: 'man', units: 'imperial', weight: 150 }), 'aioz').amount, 125);
});

console.log(`${pass} passed`);
