import assert from 'node:assert/strict';
import { calculate, META, INPUTS } from '../engines/hourly-to-salary-calculator.js';
let n = 0;
const near = (a, b, tol, msg) => { assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`); console.log('PASS', msg); n++; };
const base = Object.fromEntries(INPUTS.map(i => [i.id, i.default]));
const L = (r, id) => r.lines.find(l => l.id === id).amount;
// 1. OPM fact sheet: GS-13 step 1 DC, $89,033 / 2,087 hours = $42.66 (rounded to cent); biweekly = 42.66 x 80 = $3,412.80
// https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/
let r = calculate({ ...base, mode: 'salary', amount: 89033, hours: 40, weeks: 52.175 });
near(Math.round(L(r, 'hourly') * 100) / 100, 42.66, 0.001, 'OPM 89,033 / 2,087 h = 42.66');
near(Math.round(L(r, 'hourly') * 100) / 100 * 80, 3412.80, 0.001, 'OPM biweekly 3,412.80');
near(L(r, 'paid_hours'), 2087, 1e-9, 'OPM 2,087 hours');
// 2. OPM: pre-1984 divisor 2,080 = 52 weeks x 40 hours
r = calculate({ ...base, mode: 'hourly', amount: 1, hours: 40, weeks: 52 });
near(L(r, 'paid_hours'), 2080, 1e-9, '2,080-hour year');
// 3. $20/h full time = 20 x 2080 = 41,600 (arithmetic of the OPM 2,080 definition)
r = calculate({ ...base, amount: 20 });
near(r.headline.amount, 41600, 1e-6, '$20/h = $41,600');
near(L(r, 'monthly'), 41600 / 12, 1e-6, 'monthly = annual/12');
near(L(r, 'weekly'), 800, 1e-6, 'weekly = 20 x 40');
near(L(r, 'daily'), 160, 1e-6, 'daily = 8 h x 20');
// 4. Part-time 25 h at 18 = 23,400
r = calculate({ ...base, amount: 18, hours: 25 });
near(r.headline.amount, 23400, 1e-6, 'part-time 18 x 25 x 52');
// 5. Unpaid weeks: 2 unpaid weeks at $30/h, 40 h -> 30 x 40 x 50 = 60,000
r = calculate({ ...base, amount: 30, unpaid: 2 });
near(r.headline.amount, 60000, 1e-6, '2 unpaid weeks');
// 6. Salary 52,000 -> 25/h on 2080 h
r = calculate({ ...base, mode: 'salary', amount: 52000 });
near(L(r, 'hourly'), 25, 1e-9, '52,000 salary = 25/h');
// 7. Zero / edge
r = calculate({ ...base, amount: 0 });
near(r.headline.amount, 0, 0, 'zero wage');
r = calculate({ ...base, mode: 'salary', amount: 50000, unpaid: 52 });
near(L(r, 'hourly'), 0, 0, 'no paid weeks -> hourly 0, no crash');
assert.equal(META.id, 'hourly-to-salary-calculator');
console.log(`${n} checks passed`);
