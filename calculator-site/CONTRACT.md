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

## Non-money calculators (health, math, dates, home, conversions, science) — added 2026-12-31
The page now supports these extras. Use them instead of forcing everything into money.
- Categories `science-and-tech` (Ohm's law, wind chill, subnet, etc.) and `business` (margin, markup, commission, depreciation, break-even) are also allowed.
- Input types (in addition to money | number | percent | select | checkbox):
  - `date`: value is a 'YYYY-MM-DD' string, or '' when the box is empty. `today: true` makes the page fill in today's date when it opens (use only for an "as of" / "today" date; the engine must never call Date.now() or new Date() without arguments).
  - `time`: value is 'HH:MM' (24-hour) or ''.
  - `text`: free text, e.g. a list of numbers '12, 15, 9' or an expression '2*(3+4)'. Give `placeholder: 'e.g. 12, 15, 9'`. Value is a string ('' when empty).
  - Number fields: `allowZero: true` on the main input lets 0 count as a value (e.g. temperature 0 °C, a math input).
- Which boxes start empty: the main input, every `required: true` input, every money field, every date/time/text field (except `today: true`), and any input with `blank: true`. Other number/percent fields show their default. So pick defaults that are sensible settings (e.g. interest rate, activity level), never sample answers.
- `required: true` on an input: the result also waits until this box has a value (e.g. both dates of "days between dates", height AND weight for BMI). The main input is always required.
- `calculate(v)` must never throw on '' or 0 inputs. When something needed is missing or invalid, return a normal result whose headline is `{ label, amount: 0, display: { text: '–' } }` and a summary saying what is missing.
- Headline display: `headline.display` may be `{ amount, unit, digits }` (number + unit, e.g. 24.2 'kg/m²', or unit '%'), or `{ text: '3/4' }` / `{ text: 'Tuesday, 4 March 2027' }` for a non-number answer. `headline.amount` should still be a number (0 if meaningless).
- Lines: `{ id, label, amount, kind: 'info', unit: 'kg' }` shows a number with a unit; `{ id, label, amount: 0, kind: 'info', text: '53.5 – 72.1 kg' }` shows a string. Lines with unit or text are never treated as money. Use kind 'info' for non-money lines.
- Set `gross: null` for non-money calculators (no share-of-gross column).
- `META.compare: false` hides the "compare two values" box (it is hidden automatically when the main input is not money/number/percent).
- Metric/imperial: use a select input `units` with options metric/imperial (default metric for ALL-country pages, unless the calculator is US-only) and have both sets of fields; hidden-field logic is not available, so name fields clearly, e.g. "Height (cm)" and "Height (feet)" + "Height (inches)", and use whichever set matches `units`. Simpler: one field whose label says both, plus a units select that changes how it is read — choose the clearest.
- Health calculators: add a plain note that the result is general information, not medical advice, and name the formula (e.g. Mifflin-St Jeor). Sources should be official health bodies (CDC, NIH/NHLBI, NHS, WHO, ACOG, NKF) or the original published formula.
- Math calculators: tests may use Python's own `fractions`, `statistics`, `math`, `decimal` modules (python3 is installed) or textbook worked examples as the independent check; say which in the comment. Never take an expected value from the engine.
- Before you finish, run `node tests/check-engine.mjs <id> ...` (shape check, safe to run in parallel) and `node tests/<id>.test.mjs` for each of yours. Do NOT run build.mjs or tests/run-all.mjs (other people are writing files at the same time).
