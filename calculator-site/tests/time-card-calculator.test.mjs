// Tests for engines/time-card-calculator.js. Run: node tests/time-card-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [DOL] DOL Fact Sheet #23 https://www.dol.gov/whd/regs/compliance/whdfs23.htm : overtime "for hours worked in excess of
//        40 in a workweek" at "not less than time and one-half"; no daily overtime under the FLSA.
//  [CA]  California DIR overtime FAQ https://dir.ca.gov/dlse/FAQ_overtime.htm : 1.5x over 8 hours in a workday.
//  [PY]  Separate python3 computation, script /tmp/chk/timecard.py (python3 -I): datetime.strptime per day (+1 day when
//        overnight), minus break; weekly OT = max(0, total - 40 h); daily OT = sum(max(0, day - 8 h)) + max(0, rest - 40 h);
//        pay = reg x rate + OT x rate x mult, rounded to cents. Output pasted in each case.
// Tolerance: hours to 4 decimals; pay to $0.005.
import assert from 'node:assert/strict';
import { calculate } from '../engines/time-card-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const K = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const calc = (days, o = {}) => {
  const v = { otRule: 'week40', rate: 0, otMult: 1.5, currency: 'USD' };
  K.forEach((k, i) => { const d = days[i] || ['', '', 0]; v[k + 'Start'] = d[0]; v[k + 'End'] = d[1]; v[k + 'Break'] = d[2]; });
  return calculate({ ...v, ...o });
};
const rep = (n, d) => Array(n).fill(d);
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: got ${a}, expected ${b}`);
const c = (name, days, o, tot, reg, ot, pay) => t(name, () => {
  const r = calc(days, o);
  near(L(r, 'decimal').amount, tot, 1e-4, 'total'); near(L(r, 'regular').amount, reg, 1e-4, 'regular'); near(L(r, 'overtime').amount, ot, 1e-4, 'overtime');
  if (pay !== null) near(L(r, 'pay').amount, pay, 0.005, 'pay');
});

c('PY 5 x 09:00-17:30 less 30 min = 40 h exactly, no OT, $800 at $20', rep(5, ['09:00', '17:30', 30]), { rate: 20 }, 40, 40, 0, 800);
c('DOL/PY 5 x 08:00-18:00 less 30 min = 47.5 h: 7.5 OT, $1,025 at $20', rep(5, ['08:00', '18:00', 30]), { rate: 20 }, 47.5, 40, 7.5, 1025);
c('CA/PY same week, daily rule: 1.5 h OT a day = 7.5 OT, $1,025', rep(5, ['08:00', '18:00', 30]), { rate: 20, otRule: 'day8' }, 47.5, 40, 7.5, 1025);
c('CA/PY 3 x 12 h + 2 x 4 h, daily rule: 44 h, 32 reg, 12 OT, $925 at $18.50', [...rep(3, ['07:00', '19:00', 0]), ...rep(2, ['09:00', '13:00', 0])], { rate: 18.5, otRule: 'day8' }, 44, 32, 12, 925);
c('DOL/PY same week, weekly rule: 40 reg, 4 OT, $851', [...rep(3, ['07:00', '19:00', 0]), ...rep(2, ['09:00', '13:00', 0])], { rate: 18.5 }, 44, 40, 4, 851);
c('PY overnight 6 x 22:00-06:30 less 30 = 48 h, 8 OT, $1,300 at $25', rep(6, ['22:00', '06:30', 30]), { rate: 25 }, 48, 40, 8, 1300);
c('CA/PY daily + weekly: 4 x 8 h + 12 h + 10 h = 54 h, 14 OT, $1,830 at $30', [...rep(4, ['09:00', '17:00', 0]), ['09:00', '21:00', 0], ['10:00', '20:00', 0]], { rate: 30, otRule: 'day8' }, 54, 40, 14, 1830);
c('PY very large: 7 x 00:00-23:59 = 167.8833 h, $295,766.67 at $1,000, 2x OT', rep(7, ['00:00', '23:59', 0]), { rate: 1000, otMult: 2 }, 167.8833, 40, 127.8833, 295766.67);
c('PY one day 09:00-17:00 less 60 = 7 h, $105 at $15', [['09:00', '17:00', 60]], { rate: 15 }, 7, 7, 0, 105);
c('PY no overtime option: 40 h all regular', rep(5, ['09:00', '17:30', 30]), { rate: 20, otRule: 'none' }, 40, 40, 0, 800);
t('Zero rate: hours shown, no pay lines', () => { const r = calc(rep(5, ['08:00', '18:00', 30])); assert.equal(L(r, 'pay').amount, undefined); assert.equal(r.headline.display.text, '47:30 (47.5 hours)'); });
t('Currency switch: GBP formats pay in pounds', () => { const r = calc([['09:00', '17:00', 60]], { rate: 15, currency: 'GBP' }); assert.equal(r.currency, 'GBP'); assert.match(r.summary, /£105\.00/); });
t('Only filled days count; half-filled day skipped with a note; table has one row per counted day', () => {
  const r = calc([['09:00', '17:00', 0], ['09:00', '', 0], ['', '', 0], ['10:00', '14:00', 0]]);
  near(L(r, 'decimal').amount, 12, 1e-9, 'total'); assert.equal(r.table.rows.length, 2); assert.ok(r.notes.some((n) => /Tuesday/.test(n)));
});
t('No days, or blank everything, gives a message, never throws', () => {
  for (const r of [calc([]), calculate({}), calc([['25:00', '10:00', 0]])]) { assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 10); }
});
console.log(`${pass} passed`);
