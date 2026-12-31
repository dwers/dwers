// Tests for engines/pay-raise-calculator.js. Run: node tests/pay-raise-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [ADP]  ADP, How to calculate a percentage raise https://www.adp.com/resources/articles-and-insights/articles/c/calculate-percentage-raise.aspx :
//         $65,000 x 1.04 = $67,600 (raise $2,600).
//  [IC]   Inch Calculator pay raise calculator https://www.inchcalculator.com/pay-raise-calculator/ : $20/h + 3% = $20.60; $30/h + 3% = $30.90;
//         40 h x 52 weeks: $41,600 -> $42,848, raise $1,248 = 3%; $40,000 + 5% = $42,000.
//  [OPM]  US OPM 2,087-hour divisor fact sheet https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/ :
//         2,080 = 52 workweeks of 40 hours; federal hourly rate = annual / 2,087.
//  [PY]   python3 -c "print(50000+3000, 3000/50000*100, 21.5*2080, 25*1.035*37.5*48, (60000-50000)/50000*100, 55000/2087, 1e9*1.025, (48000-50000)/50000*100, 50000*1.03/2080, 50000*1.03/12, 50000*1.03/2080*40)"
//         -> 53000 6.0 44720.0 46575 20.0 26.35361763 1025000000 -4.0 24.75961538 4291.666667 990.3846154
// Tolerance: $0.005 (exact arithmetic, no rounding steps).
import assert from 'node:assert/strict';
import { calculate } from '../engines/pay-raise-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ mode: 'percent', payType: 'annual', pay: 50000, raisePct: 3, raiseAmt: '', newPay: '', hoursWeek: 40, weeksYear: 52, currency: 'USD', ...o });

t('ADP $65,000 + 4% = $67,600, raise $2,600', () => { const r = calc({ pay: 65000, raisePct: 4 }); near(r.headline.amount, 67600, 0.005, 'new'); near(line(r, 'raiseAnnual'), 2600, 0.005, 'raise'); });
t('IC $20 an hour + 3% = $20.60; $41,600 -> $42,848 a year (40 x 52); weekly $824', () => {
  const r = calc({ payType: 'hourly', pay: 20, raisePct: 3 }); near(r.headline.amount, 20.6, 0.005, 'hourly');
  near(line(r, 'oldAnnual'), 41600, 0.005, 'old annual'); near(line(r, 'newAnnual'), 42848, 0.005, 'new annual'); near(line(r, 'raiseAnnual'), 1248, 0.005, 'raise'); near(line(r, 'newWeekly'), 824, 0.005, 'weekly');
});
t('IC $30 an hour + 3% = $30.90', () => near(calc({ payType: 'hourly', pay: 30, raisePct: 3 }).headline.amount, 30.9, 0.005, 'new'));
t('IC $40,000 + 5% = $42,000', () => near(calc({ pay: 40000, raisePct: 5 }).headline.amount, 42000, 0.005, 'new'));
t('IC old and new pay $41,600 -> $42,848 is a 3% raise', () => { const r = calc({ mode: 'new', pay: 41600, newPay: 42848 }); near(r.headline.amount, 3, 1e-9, 'pct'); assert.equal(r.headline.display.unit, '%'); });
t('PY fixed raise $3,000 on $50,000 = $53,000 (6%); $1.50 on $20/h = $21.50 (7.5%), $44,720 a year', () => {
  const a = calc({ mode: 'amount', pay: 50000, raiseAmt: 3000 }); near(a.headline.amount, 53000, 0.005, 'new'); near(line(a, 'raisePct'), 6, 1e-9, 'pct');
  const b = calc({ mode: 'amount', payType: 'hourly', pay: 20, raiseAmt: 1.5 }); near(b.headline.amount, 21.5, 0.005, 'hourly'); near(line(b, 'raisePct'), 7.5, 1e-9, 'pct'); near(line(b, 'newAnnual'), 44720, 0.005, 'annual');
});
t('PY $50,000 + 3%: per hour $24.7596, per month $4,291.67, per week $990.38 (2,080 hours)', () => {
  const r = calc({}); near(line(r, 'newHourly'), 24.75961538, 0.005, 'hourly'); near(line(r, 'newMonthly'), 4291.666667, 0.005, 'monthly'); near(line(r, 'newWeekly'), 990.3846154, 0.005, 'weekly');
});
t('PY edited hours: $25/h + 3.5% at 37.5 h x 48 weeks = $46,575 a year', () => near(line(calc({ payType: 'hourly', pay: 25, raisePct: 3.5, hoursWeek: 37.5, weeksYear: 48 }), 'newAnnual'), 46575, 0.005, 'annual'));
t('OPM+PY $55,000 at 2,087 hours (40.134615 h x 52) -> $26.3536 an hour', () => near(line(calc({ pay: 55000, raisePct: 0, hoursWeek: 2087 / 52 }), 'newHourly'), 26.35361763, 0.0001, 'hourly'));
t('PY cut: $50,000 -> $48,000 is -4% with a note; zero raise keeps pay; very large $1 billion + 2.5% = $1,025,000,000', () => {
  const r = calc({ mode: 'new', newPay: 48000 }); near(r.headline.amount, -4, 1e-9, 'cut'); assert.ok(r.notes.some((n) => /pay cut/.test(n)));
  near(calc({ raisePct: 0 }).headline.amount, 50000, 0.005, 'zero');
  near(calc({ pay: 1e9, raisePct: 2.5 }).headline.amount, 1025000000, 0.01, 'large');
});
t('Blank or bad input: friendly messages, defaults for bad hours', () => {
  assert.equal(calc({ pay: '' }).headline.display.text, '–'); assert.match(calc({ pay: 0 }).summary, /current pay/);
  assert.match(calc({ raisePct: '' }).summary, /raise percentage/); assert.match(calc({ mode: 'amount' }).summary, /raise amount/);
  assert.match(calc({ mode: 'new' }).summary, /new pay/); assert.match(calc({ raisePct: -150 }).summary, /more than 100%/);
  const r = calc({ hoursWeek: 0, weeksYear: '' }); near(line(r, 'newHourly'), 24.75961538, 0.005, 'fallback 2,080');
});

console.log(`${pass} passed`);
