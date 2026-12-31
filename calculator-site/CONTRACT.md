# Calculator engine contract (dwers.com calculator site)

Each calculator is ONE plain ES module in engines/<id>.js. No npm packages, no imports except other files in engines/
(e.g. a shared engines/us-federal.js). Must run unchanged in browsers and in Node 22 (`node tests/<id>.test.mjs`).
No DOM, no fetch, no Date.now()-dependent logic. Pure functions only.

## Exports
```js
export const META = {
  id: 'uk-take-home-pay-calculator',      // also the page address: dwers.com/<id>
  category: 'pay-and-salary',             // one of: pay-and-salary, income-tax, pensions-and-loans, everyday, mortgages-and-loans, savings-and-investing, health-and-fitness, math, dates-and-time, home-and-building, conversions
  title: 'UK Take-Home Pay Calculator 2026/27',
  short: 'UK take-home pay',               // card label
  country: 'UK',                            // UK | US | CA | AU | DE | ALL
  lang: 'en',                               // 'de' for the German page (all labels in German)
  currency: 'GBP',                          // ISO code
  year: '2026/27',                          // tax year the figures are for
  periods: ['year','month','week'],         // result display periods the UI offers (year, month, fortnight, week, biweekly, semimonthly, day, hour). [] = not periodic
  description: 'One sentence for search results (max 155 chars).',
  checked: '2026-12-31',                    // date rates were checked
  sources: [{ label: 'GOV.UK: Rates and thresholds for employers 2026 to 2027', url: 'https://www.gov.uk/...' }], // official pages actually opened
  assumptions: ['Plain sentence each.'],
  method: ['Plain-language steps of how the result is worked out, one sentence each, with the key rates.'],
  faq: [{ q: 'Question people really ask', a: 'Short accurate answer.' }],   // 2-5 items
  guide: 'Markdown-free plain text, 2-4 short paragraphs (separated by \n\n), specific to this country\'s rules, 150-400 words. Original wording.',
};

export const INPUTS = [
  // type: money | number | percent | select | checkbox ; money values are annual unless the field says otherwise
  { id: 'salary', label: 'Annual salary', type: 'money', default: 35000, min: 0, step: 500, main: true },
  { id: 'region', label: 'Where you live', type: 'select', default: 'ruk', options: [{ value: 'ruk', label: 'England, Wales or NI' }, { value: 'scotland', label: 'Scotland' }] },
  { id: 'pension', label: 'Pension contribution', type: 'percent', default: 5, min: 0, max: 100, step: 0.5, advanced: true, help: 'optional short help' },
];
// main: true = the one field the UI gives a slider + compare column. advanced: true = hidden under "More options".

export function calculate(v) {
  // v = { [input id]: value } (numbers for money/number/percent, string for select, boolean for checkbox)
  return {
    headline: { label: 'Take-home pay', amount: 28123.45 }, // ANNUAL amount (UI divides by period when META.periods non-empty)
    gross: 35000,                                              // annual gross the lines are measured against (or null)
    lines: [ // every deduction or component, ANNUAL, positive numbers
      { id: 'income_tax', label: 'Income tax', amount: 4486, kind: 'tax' },      // kind: tax | social | pension | loan | other | info
      { id: 'ni', label: 'National Insurance', amount: 1394.4, kind: 'social' },
    ],
    marginalRate: 0.28,   // optional, 0-1
    effectiveRate: 0.17,  // optional, 0-1 share of gross going to tax+social
    summary: 'One plain sentence with the key numbers, e.g. "You keep £28,123 a year; 20% of your salary goes to tax and National Insurance."',
    notes: [],            // optional extra plain sentences (warnings, e.g. "Over £100,000 your personal allowance shrinks.")
    table: { title: 'Amortization schedule by year', columns: ['Year', 'Interest', 'Principal', 'Balance'], rows: [['1', '$1,234', '$5,678', '$190,000']] }, // optional; cells already formatted strings; keep to <= 60 rows (yearly, not monthly)
  };
}
```
- Keep full precision internally; round only where the official method rounds (e.g. payroll tables).
- `kind: 'info'` lines are shown but not counted as deductions (e.g. employer cost, taxable income).
- Labels in the page language. Numbers in `summary` formatted with Intl.NumberFormat for the currency, no decimals unless needed.

## Tests: tests/<id>.test.mjs
- Plain node:assert, run with `node tests/<id>.test.mjs`, prints PASS lines, exits non-zero on failure.
- At least 8 cases per calculator across low, middle, high and very high incomes and the main options.
- Every expected value comes from an OFFICIAL worked example/table/calculator or from a trusted independent calculator, never from the engine itself. Comment the source + URL on each case. Tolerance: payroll-table rounding only (state it).

## Verification note: verify/<id>.md
- Sources opened (URL + date), every test case with expected vs engine result and where the expected came from, any mismatch and its fix,
  and anything that could NOT be verified (say so plainly).

## Page rules (the site already does these for every calculator; don't build them in the engine)
- Inputs start EMPTY (all money fields, with an "e.g." placeholder from `default`), and no result shows until the main field has a value. So `default` is only a hint; still give a sensible one.
- Visitors can Add each result to a list and turn the list into a PDF receipt; the engine's labels, lines, summary and table go into it, so keep labels short and clear.
