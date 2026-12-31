// Tests for engines/inflation-calculator.js. Run: node tests/inflation-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [BLS]  BLS Historical CPI-U table (annual averages 1913-2020) https://www.bls.gov/cpi/tables/supplemental-files/historical-cpi-u-202101.pdf
//         and BLS monthly CPI-U table https://www.bls.gov/regions/mid-atlantic/data/consumerpriceindexhistorical_us_table.htm
//  [IN13] in2013dollars.com US inflation calculator (independent; uses BLS CPI-U annual averages; results in page text):
//         https://www.in2013dollars.com/us/inflation/<year>?endYear=<year>&amount=<n> and /2000-dollars-in-<year>?amount=100
//  [ONS]  ONS D7BT (CPI index), D7G7 (CPI annual rate), CHAW (RPI index) pages.
//  The BLS CPI Inflation Calculator (data.bls.gov/cgi-bin/cpicalc.pl) could not be read (robots disallowed) and compares months, not years.
// Tolerance: $0.005 (pages print cents).
import assert from 'node:assert/strict';
import { calculate } from '../engines/inflation-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const c = (o) => calculate({ index: 'US', amount: 100, fromYear: 2000, toYear: 2025, ...o });
const line = (r, id) => r.lines.find((l) => l.id === id).amount;

t('[IN13] $100 in 2000 = $186.96 in 2025 (CPI 172.200 -> 321.943), +86.96%, 2.53% a year', () => {
  const r = c({});
  near(r.headline.amount, 186.96, 0.005, 'value'); near(line(r, 'cumulative'), 86.96, 1e-9, 'cum'); near(line(r, 'average'), 2.53, 1e-9, 'avg');
});
t('[IN13] $1,000 in 1970 = $8,297.50 in 2025 (38.8 -> 321.943), +729.75%', () => {
  const r = c({ amount: 1000, fromYear: 1970 });
  near(r.headline.amount, 8297.50, 0.005, 'value'); near(line(r, 'cumulative'), 729.75, 1e-9, 'cum');
});
t('[IN13] $100 in 1920 = $65.00 in 1933 (20.0 -> 13.0), -35%', () => {
  const r = c({ fromYear: 1920, toYear: 1933 });
  near(r.headline.amount, 65, 1e-9, 'value'); near(line(r, 'cumulative'), -35, 1e-9, 'cum');
});
t('[IN13] $100 in 2000 = $150.30 in 2020, $169.95 in 2022, $176.95 in 2023, $139.38 in 2016', () => {
  near(c({ toYear: 2020 }).headline.amount, 150.30, 0.005, '2020');
  near(c({ toYear: 2022 }).headline.amount, 169.95, 0.005, '2022');
  near(c({ toYear: 2023 }).headline.amount, 176.95, 0.005, '2023');
  near(c({ toYear: 2016 }).headline.amount, 139.38, 0.005, '2016');
});
t('[BLS] 2021-2025 annual averages = mean of BLS monthly indexes (2025: 11 months, October missing) -> 321.943; 2024 313.689', () => {
  const m2025 = [317.671, 319.082, 319.799, 320.795, 321.465, 322.561, 323.048, 323.976, 324.800, 324.122, 324.054];
  const m2024 = [308.417, 310.326, 312.332, 313.548, 314.069, 314.175, 314.540, 314.796, 315.301, 315.664, 315.493, 315.605];
  const avg = (a) => Math.round(a.reduce((x, y) => x + y) / a.length * 1000) / 1000;
  near(line(c({ fromYear: 2025 }), 'index_to'), avg(m2025), 1e-9, '2025'); near(line(c({ toYear: 2024 }), 'index_to'), avg(m2024), 1e-9, '2024');
});
t('[ONS D7BT, by hand] UK CPI: £100 in 2000 = 100 x 138.4 / 72.7 = £190.37 in 2025', () => {
  const r = c({ index: 'UK-CPI' });
  near(r.headline.amount, 190.37, 0.005, 'value'); assert.equal(r.currency, 'GBP');
});
t('[ONS D7G7] UK CPI index ratio 2000->2025 agrees with the chained official annual rates (1.9082) within index rounding (0.5%)', () => {
  const rates = [1.2, 1.3, 1.4, 1.3, 2.1, 2.3, 2.3, 3.6, 2.2, 3.3, 4.5, 2.8, 2.6, 1.5, 0.0, 0.7, 2.7, 2.5, 1.8, 0.9, 2.6, 9.1, 7.3, 2.5, 3.4];
  const chain = rates.reduce((a, x) => a * (1 + x / 100), 1);
  const ratio = 1 + line(c({ index: 'UK-CPI' }), 'cumulative') / 100;
  assert.ok(Math.abs(ratio / chain - 1) < 0.005, `${ratio} vs ${chain}`);
});
t('[ONS CHAW, by hand] UK RPI: £1,000 in 2010 = 1000 x 402.7 / 223.6 = £1,800.98 in 2025; 2022 RPI inflation 11.6%', () => {
  const r = c({ index: 'UK-RPI', amount: 1000, fromYear: 2010 });
  near(r.headline.amount, 1800.98, 0.005, 'value');
  assert.equal(r.table.rows.find((x) => x[0] === '2022')[2], '11.6%');
});
t('[BLS, by hand] backwards: $100 in 2025 was worth 100 x 172.2 / 321.943 = $53.49 in 2000', () => {
  near(c({ fromYear: 2025, toYear: 2000 }).headline.amount, 53.49, 0.005, 'value');
});
t('out-of-range years are moved into the data range with a note; 1913-2025 table <= 60 rows', () => {
  const r = c({ index: 'UK-CPI', fromYear: 1950 });
  assert.ok(r.notes.length && /1988/.test(r.notes[0]));
  assert.ok(c({ fromYear: 1913 }).table.rows.length <= 60);
  for (const index of ['US', 'UK-CPI', 'UK-RPI']) assert.ok(!/NaN|Infinity|undefined/.test(JSON.stringify(c({ index }))));
});
console.log(`${pass} tests passed`);
