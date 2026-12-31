// Tests for engines/voltage-drop-calculator.js. Run: node tests/voltage-drop-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [T8]   NEC 2017 Chapter 9 Table 8 https://www.lorisweb.com/CMGT235/DIS26/Chapter%209%20NEC%202017.pdf (DC ohm/kFT at 75 °C, Note 2 alpha)
//  [HOLT] Mike Holt voltage drop worked examples https://www.mikeholt.com/technical-voltage-drop-calculations-part-one.php
//  [EEP]  EE Power NEC basics example 2 https://eepower.com/technical-articles/national-electrical-code-basics-computing-voltage-drop-in-branch-circuits-and-feeders-part-1/
//  [PY]   python3 one-liners with the Table 8 value, commands in the comments.
// Tolerance: 0.005 V for python checks; 0.05 V / 0.05% against the published examples, which round to 0.1 V and 0.1%.
import assert from 'node:assert/strict';
import { calculate } from '../engines/voltage-drop-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id) || { amount: NaN };
const base = { current: 16, voltage: 120, length: 100, lengthUnit: 'ft', system: '1ph', material: 'cu', size: '12', mm2: '', stranding: 'stranded', temp: 75 };
const c = (name, o, vd, pct, tol = 0.005) => t(name, () => { const r = calculate({ ...base, ...o }); near(r.headline.amount, vd, tol, 'drop V'); if (pct !== null) near(line(r, 'drop_pct').amount, pct, tol, 'drop %'); });

// [HOLT] ex.1: two No. 12, load 100 ft away, 16 A, 120 V -> 6.4 V (5.3%) with 2 ohm/kft; [PY] Table 8 1.98: python3 -c "print(2*1.98*16*100/1000)" -> 6.336
c('HOLT 12 AWG Cu 16 A 100 ft 120 V -> 6.34 V, 5.28%', {}, 6.336, 5.28);
// [HOLT] ex.2: No. 6, 160 ft, 44 A, 240 V -> 6.9 V (2.9%); python3 -c "print(2*0.491*44*160/1000)" -> 6.91328
c('HOLT 6 AWG Cu 44 A 160 ft 240 V -> 6.9 V, 2.9%', { size: '6', current: 44, length: 160, voltage: 240 }, 6.9, 2.9, 0.05);
// [HOLT] ex.4: 208 V three-phase, 100 A, No. 1 aluminum, 80 ft -> 3.5 V (1.7%)
c('HOLT 1 AWG Al 3-phase 100 A 80 ft 208 V -> 3.5 V, 1.7%', { size: '1', material: 'al', system: '3ph', current: 100, length: 80, voltage: 208 }, 3.5, 1.7, 0.05);
// [EEP] ex.2: 240 V, 14 A, 60 m, No. 10 (3.984 ohm/km) -> 6.69 V (2.79%). Table 8 solid 10 AWG 1.21 ohm/kft gives
// python3 -c "print(2*1.21*14*(60/0.3048)/1000)" -> 6.66929 (metre unit switch)
c('EEP/PY 10 AWG solid Cu 14 A 60 m 240 V -> 6.669 V', { size: '10', stranding: 'solid', current: 14, length: 60, lengthUnit: 'm', voltage: 240 }, 6.669291, 2.77887);
t('EEP published 6.69 V is within 0.03 V of the Table 8 result', () => near(calculate({ ...base, size: '10', stranding: 'solid', current: 14, length: 60, lengthUnit: 'm', voltage: 240 }).headline.amount, 6.69, 0.03, 'drop'));
// [PY] DC: python3 -c "print(2*3.07*10*20/1000)" -> 1.228 (14 AWG solid, 12 V, 10 A, 20 ft); % = 10.2333
c('PY DC 14 AWG solid 10 A 20 ft 12 V -> 1.228 V', { system: 'dc', size: '14', stranding: 'solid', current: 10, length: 20, voltage: 12 }, 1.228, 10.233333);
// [PY] large: python3 -c "import math;print(math.sqrt(3)*0.100*150*300/1000)" -> 7.79423, 1.6238%
c('PY 4/0 Al 3-phase 150 A 300 ft 480 V -> 7.794 V', { size: '4/0', material: 'al', system: '3ph', current: 150, length: 300, voltage: 480 }, 7.794229, 1.623798);
// [T8 Note 2] 20 °C: python3 -c "print(2*1.98*(1+0.00323*(20-75))*16*100/1000)" -> 5.2104096
c('PY 12 AWG Cu at 20 °C -> 5.2104 V', { temp: 20 }, 5.2104096, null);
// [PY] custom 2.5 mm² Cu, 10 A, 30 m, 230 V with K=12.9: python3 -c "import math;cm=1/(math.pi/4*0.0254**2);print(2*12.9/(2.5*cm)*1000*10*(30/0.3048)/1000)" -> 5.14687
c('PY custom 2.5 mm² Cu 10 A 30 m 230 V -> 5.147 V', { size: 'mm2', mm2: 2.5, current: 10, length: 30, lengthUnit: 'm', voltage: 230 }, 5.146871, 2.237770);
// Smallest size for 3%: need R <= 3.6*1000/(2*16*100) = 1.125 ohm/kft -> 8 AWG (0.778) per [T8]
t('Smallest size within 3% for HOLT ex.1 is 8 AWG; 5% warning shown', () => { const r = calculate(base); assert.match(line(r, 'best').text, /^8 AWG copper/); assert.ok(r.notes.some((n) => /Over 5%/.test(n))); });
t('Zero current gives 0 V drop; blank and bad inputs give a message, no throw', () => {
  near(calculate({ ...base, current: 0 }).headline.amount, 0, 1e-12, 'zero');
  for (const o of [{ current: '' }, { voltage: '' }, { voltage: 0 }, { length: '' }, { length: -5 }, { size: 'mm2', mm2: '' }, { current: 1e9 }]) {
    const r = calculate({ ...base, ...o }); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 5);
  }
});

console.log(`${pass} passed`);
