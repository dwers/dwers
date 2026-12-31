// Tests for engines/horsepower-calculator.js. Run: node tests/horsepower-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [AJD] https://www.ajdesigner.com/horsepower-from-torque/ : 350 lb-ft x 4,000 / 5,252 ≈ 266.6 hp; 1,050 lb-ft x 1,800 / 5,252 ≈ 359.9 hp.
//  [HSW] https://auto.howstuffworks.com/question622.htm : 300 lb-ft at 4,000 rpm -> 228 hp.
//  [NIST] SP 811 B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 :
//         hp = 745.6999 W, metric hp = 735.4988 W, electric hp = 746 W, lbf·ft = 1.355818 N·m.
//  [PY]  python3 with lbft=0.3048*0.45359237*9.80665; HP=550*lbft; PS=75*9.80665 (commands in comments).
// Tolerance: 0.05 hp against published examples (rounded to 0.1, and they use 5252 not 5252.113); 1e-6 relative for python.
import assert from 'node:assert/strict';
import { calculate } from '../engines/horsepower-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, 1e-6 * Math.max(1, Math.abs(b)), msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { mode: 'hp', torque: '', torqueUnit: 'lbft', rpm: '', power: '', powerUnit: 'hp' };
const calc = (o) => calculate({ ...base, ...o });

t('AJD 350 lb-ft at 4,000 rpm -> 266.6 hp', () => near(calc({ torque: 350, rpm: 4000 }).headline.amount, 266.6, 0.05, 'hp'));
t('AJD 1,050 lb-ft at 1,800 rpm -> 359.9 hp', () => near(calc({ torque: 1050, rpm: 1800 }).headline.amount, 359.9, 0.05, 'hp'));
t('HSW 300 lb-ft at 4,000 rpm -> 228 hp (228.48 with 5252)', () => near(calc({ torque: 300, rpm: 4000 }).headline.amount, 228.48, 0.05, 'hp'));
// python3 -c "import math;lbft=0.3048*0.45359237*9.80665;HP=550*lbft;PS=75*9.80665;W=300*lbft*2*math.pi*4000/60;print(W/HP,W/1000,W/PS)"
//  -> 228.47946571562127 170.37710824332453 231.6483994613513
t('PY 300 lb-ft 4,000 rpm: 228.4795 hp, 170.3771 kW, 231.6484 PS', () => { const r = calc({ torque: 300, rpm: 4000 }); rel(line(r, 'hp'), 228.47946571562127, 'hp'); rel(line(r, 'kw'), 170.37710824332453, 'kW'); rel(line(r, 'ps'), 231.6483994613513, 'PS'); });
// python3 -c "import math;HP=550*0.3048*0.45359237*9.80665;print(400*2*math.pi*6000/60/HP, 400*2*math.pi*6000/60/1000)" -> 337.0356115978698 251.32741228718345
t('PY 400 N·m at 6,000 rpm -> 337.036 hp, 251.327 kW (N·m unit)', () => { const r = calc({ torque: 400, torqueUnit: 'nm', rpm: 6000 }); rel(r.headline.amount, 337.0356115978698, 'hp'); rel(line(r, 'kw'), 251.32741228718345, 'kW'); });
// [NIST] 1 hp = 745.6999 W; python3 -c "print(100000/745.6998715822704, 100000/735.49875)" -> 134.10220895950278 135.96216173039045
t('NIST/PY convert 100 kW -> 134.102 hp, 135.962 PS', () => { const r = calc({ mode: 'convert', power: 100, powerUnit: 'kW' }); rel(r.headline.amount, 134.10220895950278, 'hp'); rel(line(r, 'ps'), 135.96216173039045, 'PS'); });
t('NIST 1 hp = 745.6999 W; 1 PS = 735.4988 W; 1 electric hp = 746 W', () => {
  near(line(calc({ mode: 'convert', power: 1, powerUnit: 'hp' }), 'w'), 745.6999, 0.00005, 'hp W');
  near(line(calc({ mode: 'convert', power: 1, powerUnit: 'ps' }), 'w'), 735.4988, 0.00005, 'PS W');
  near(line(calc({ mode: 'convert', power: 1, powerUnit: 'ehp' }), 'w'), 746, 1e-9, 'ehp W');
});
// [AJD] lb-ft = hp x 5252 / rpm: 200 x 5252 / 5000 = 210.08; exact python 210.0845248813019 lb-ft, 284.8363695007438 N·m
t('Torque from 200 hp at 5,000 rpm -> 210.08 lb-ft, 284.84 N·m', () => { const r = calc({ mode: 'torque', power: 200, rpm: 5000 }); rel(r.headline.amount, 210.0845248813019, 'lbft'); near(r.headline.amount, 210.08, 0.01, 'vs 5252'); rel(line(r, 'nm'), 284.8363695007438, 'Nm'); });
// python3 -c "import math;print(5*746*60/(2*math.pi*1750))" -> 20.353643579409244 (electric hp motor)
t('PY 5 electric hp motor at 1,750 rpm -> 20.354 N·m', () => rel(line(calc({ mode: 'torque', power: 5, powerUnit: 'ehp', rpm: 1750 }), 'nm'), 20.353643579409244, 'Nm'));
// python3 -c "import math;lbft=0.3048*0.45359237*9.80665;print(2000*lbft*2*math.pi*1e5/60/(550*lbft))" -> 38079.910952603546
t('PY very large 2,000 lb-ft at 100,000 rpm -> 38,079.91 hp', () => rel(calc({ torque: 2000, rpm: 100000 }).headline.amount, 38079.910952603546, 'hp'));
t('Torque and power equal at 5,252 rpm (to 0.002%)', () => near(calc({ torque: 500, rpm: 5252 }).headline.amount, 500, 0.02, 'hp'));
t('Zero gives 0 hp; blank, negative and bad inputs give a message', () => {
  assert.equal(calc({ torque: 0, rpm: 3000 }).headline.amount, 0);
  for (const o of [{}, { torque: 300 }, { torque: -1, rpm: 100 }, { mode: 'torque', power: 100, rpm: 0 }, { mode: 'convert', power: '' }, { torque: 1e12, rpm: 100 }]) { const r = calc(o); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 5); }
});

console.log(`${pass} passed`);
