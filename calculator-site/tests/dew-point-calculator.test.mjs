// Tests for engines/dew-point-calculator.js. Run: node tests/dew-point-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [LAW] Lawrence (2005) BAMS https://inspectapedia.com/Environment/Dew-Point-Calculation-Lawrence.pdf : A1 = 17.625, B1 = 243.04 °C,
//        C1 = 610.94 Pa (Alduchov & Eskridge 1996); Table 1 at t = 15 °C: RH 80% -> 11.58 °C, 60% -> 7.30 °C, 50% -> 4.66 °C.
//  [PY]  python3: A=17.625;B=243.04;g=lambda t,rh: math.log(rh/100)+A*t/(B+t); td=lambda t,rh: B*g(t,rh)/(A-g(t,rh));
//        rh=lambda t,d: 100*math.exp(A*d/(B+d))/math.exp(A*t/(B+t))
// Tolerance: 0.005 °C against Lawrence's 2-decimal table; 1e-9 for python values.
import assert from 'node:assert/strict';
import { calculate } from '../engines/dew-point-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const DP = (temp, rh, units = 'C') => calculate({ temp, rh, mode: 'dewpoint', dewpoint: '', units });
const RH = (temp, dewpoint, units = 'C') => calculate({ temp, dewpoint, mode: 'rh', rh: '', units });

t('LAW Table 1: 15 °C at 80/60/50% -> 11.58, 7.30, 4.66 °C', () => { near(DP(15, 80).headline.amount, 11.58, 0.005, '80'); near(DP(15, 60).headline.amount, 7.30, 0.005, '60'); near(DP(15, 50).headline.amount, 4.66, 0.005, '50'); });
// [PY] td(20,60) -> 11.999894615745436 ; td(30,90) -> 28.178552431720792
t('PY 20 °C 60% -> 11.99989 °C; 30 °C 90% -> 28.17855 °C', () => { near(DP(20, 60).headline.amount, 11.999894615745436, 1e-9, '20'); near(DP(30, 90).headline.amount, 28.178552431720792, 1e-9, '30'); });
// [PY] zero and below freezing: td(0,50) -> -9.196480905125012 ; td(-10,80) -> -12.795103808923285
t('PY 0 °C 50% -> -9.19648 °C; -10 °C 80% -> -12.79510 °C (frost-point note)', () => { near(DP(0, 50).headline.amount, -9.196480905125012, 1e-9, '0'); const r = DP(-10, 80); near(r.headline.amount, -12.795103808923285, 1e-9, '-10'); assert.ok(r.notes.some((n) => /frost point/.test(n))); });
t('100% humidity -> dew point equals temperature (25 °C)', () => near(DP(25, 100).headline.amount, 25, 1e-9, '100%'));
// [PY] very dry: td(40,5) -> -6.768664414911071
t('PY 40 °C 5% -> -6.76866 °C', () => near(DP(40, 5).headline.amount, -6.768664414911071, 1e-9, 'dry'));
// [PY] °F: c2f(td(f2c(86),70)) -> 75.07484210270678
t('PY 86 °F 70% -> 75.0748 °F (unit switch)', () => near(DP(86, 70, 'F').headline.amount, 75.07484210270678, 1e-9, 'F'));
// [PY] rh(20,10) -> 52.54132558106588 ; rh(f2c(77), f2c(59)) -> 53.83064226424434 ; rh(30,30) -> 100
t('PY RH from dew point: 20/10 °C -> 52.5413%; 77/59 °F -> 53.8306%; equal -> 100%', () => {
  near(RH(20, 10).headline.amount, 52.54132558106588, 1e-9, 'C'); near(RH(77, 59, 'F').headline.amount, 53.83064226424434, 1e-9, 'F'); near(RH(30, 30).headline.amount, 100, 1e-9, 'eq');
});
t('Round trip: RH from the dew point found for 15 °C 60% gives 60%', () => near(RH(15, DP(15, 60).headline.amount).headline.amount, 60, 1e-9, 'trip'));
// [LAW] C1 = 610.94 Pa: saturation vapour pressure at 0 °C = 6.1094 hPa ; python: 6.1094*exp(17.625*20/(243.04+20)) -> 23.334406230993576
t('LAW/PY vapour pressure: 6.1094 hPa at 0 °C dew point; 23.3344 hPa saturation at 20 °C', () => { near(line(DP(0, 100), 'vp'), 6.1094, 1e-9, '0'); near(line(DP(20, 60), 'svp'), 23.334406230993576, 1e-9, '20'); });
t('Bad inputs give a message, no throw: blank, RH 0 or 120, dew point above temperature, 200 °C', () => {
  for (const r of [DP('', 50), DP(20, ''), DP(20, 0), DP(20, 120), RH(20, 25), RH(20, ''), DP(200, 50)]) { assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 5); }
});

console.log(`${pass} passed`);
