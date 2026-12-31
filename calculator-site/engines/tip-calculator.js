// Tip calculator: tip = bill x tip %, total = bill + tip, split between N people, with an option to round each
// person's share up to a whole currency unit, and a table at 10, 15, 18, 20 and 25%. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s]/g, '');
  return s ? Number(s) : NaN;
};
const pct = (x) => `${+x.toFixed(2)}%`;
const MAX_PEOPLE = 1000;
const TABLE_RATES = [10, 15, 18, 20, 25];

const dash = (msg, cur) => ({ headline: { label: 'Tip', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'tip-calculator',
  category: 'everyday',
  title: 'Tip Calculator: Tip, Total and Split the Bill',
  short: 'Tip calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out the tip and total for a bill at any tip percentage, split it between people, and round each share up if you like.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Tip Calculator (same inputs: price, tip % and number of people; used as a layout reference)', url: 'https://www.calculator.net/tip-calculator.html' },
  ],
  assumptions: [
    'The tip is worked out on the bill amount you enter. If you want to tip on the amount before tax, enter the pre-tax amount and add the tax to the total yourself.',
    'Rounding up makes each person\'s share the next whole currency unit (for example $23.17 becomes $24.00); the extra goes to the tip.',
    'Splits are even. Up to 1,000 people.',
    'Tipping customs differ by country and by service; the calculator does not suggest a "right" percentage.',
  ],
  method: [
    'Tip = bill x tip % ÷ 100.',
    'Total = bill + tip; each person pays total ÷ number of people.',
    'With rounding up, each share is rounded up to the next whole unit, the total becomes share x people and the tip becomes that total minus the bill.',
  ],
  faq: [
    { q: 'How do I work out a 20% tip quickly?', a: 'Move the decimal point one place left to get 10%, then double it. On a $46.50 bill, 10% is $4.65 and 20% is $9.30.' },
    { q: 'Should I tip on the amount before or after tax?', a: 'Either is common. Tipping on the pre-tax amount gives a slightly smaller tip. Enter whichever amount you want the percentage taken from.' },
    { q: 'Why does rounding up change the tip percentage?', a: 'Rounding each share up adds a little to the total, and that extra goes to the server, so the real tip is a bit higher than the rate you chose. The result shows the actual tip and its percentage.' },
  ],
  guide: 'A tip is a percentage of the bill. Multiply the bill by the rate and divide by 100: on an $80 bill, an 18% tip is 80 x 18 ÷ 100 = $14.40, so the total is $94.40.\n\nTo split the bill, divide the total by the number of people. Four people sharing that $94.40 pay $23.60 each. If you would rather hand over round amounts, tick the round-up option: each share goes up to the next whole unit, and the small extra is added to the tip. The result shows the tip you actually leave and the percentage it works out to.\n\nThe table underneath shows the tip, total and share at 10%, 15%, 18%, 20% and 25%, so you can compare a few rates at a glance. These are only common rates, not advice: customs differ a lot between countries and between kinds of service, and in many places service is already included in the bill. Check the bill for a service charge before adding a tip.\n\nThe currency select only changes the symbol and number format; the arithmetic is the same in every currency.',
};

export const INPUTS = [
  { id: 'bill', label: 'Bill amount', type: 'money', default: 80, min: 0, step: 0.01, main: true },
  { id: 'tipPct', label: 'Tip', type: 'percent', default: 18, min: 0, max: 100, step: 0.5 },
  { id: 'people', label: 'Number of people', type: 'number', default: 1, min: 1, max: MAX_PEOPLE, step: 1 },
  { id: 'roundUp', label: 'Round each share up to a whole amount', type: 'checkbox', default: false },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const bill = readNum(v.bill);
  if (!Number.isFinite(bill) || bill <= 0) return dash('Enter the bill amount.', cur);
  let rate = readNum(v.tipPct);
  if (!Number.isFinite(rate) || rate < 0) rate = 0;
  const notes = [];
  if (rate > 100) notes.push('A tip over 100% of the bill: check the percentage.');
  let n = readNum(v.people);
  if (!Number.isFinite(n) || n < 1) n = 1;
  n = Math.floor(n);
  if (n > MAX_PEOPLE) { n = MAX_PEOPLE; notes.push(`Split capped at ${MAX_PEOPLE} people.`); }
  const round = v.roundUp === true || v.roundUp === 'true';

  const work = (r) => {
    const tip0 = bill * r / 100;
    const total0 = bill + tip0;
    let share = total0 / n;
    if (round) share = Math.ceil(share - 1e-9);
    const total = round ? share * n : total0;
    return { tip: total - bill, total, share };
  };
  const res = work(rate);
  const actualPct = res.tip / bill * 100;
  const lines = [
    { id: 'bill', label: 'Bill', amount: bill, kind: 'other' },
    { id: 'tip', label: round ? `Tip (${pct(actualPct)} after rounding)` : `Tip (${pct(rate)})`, amount: res.tip, kind: 'other' },
    { id: 'total', label: 'Total to pay', amount: res.total, kind: 'info' },
  ];
  if (n > 1) {
    lines.push({ id: 'perPerson', label: `Each person pays (${n} people)`, amount: res.share, kind: 'info' });
    lines.push({ id: 'tipPerPerson', label: 'Tip per person', amount: res.tip / n, kind: 'info' });
  }
  if (round && Math.abs(actualPct - rate) > 1e-9) notes.push(`Rounding up adds ${fmt(res.tip - bill * rate / 100, cur)} to the tip, so it works out to ${pct(actualPct)} of the bill.`);
  const rows = TABLE_RATES.map((r) => { const w = work(r); return [`${r}%`, fmt(w.tip, cur), fmt(w.total, cur), fmt(w.share, cur)]; });
  const split = n > 1 ? `, or ${fmt(res.share, cur)} each for ${n} people` : '';
  return {
    headline: { label: 'Tip', amount: res.tip },
    currency: cur,
    gross: null,
    lines,
    summary: `A ${pct(round ? actualPct : rate)} tip on ${fmt(bill, cur)} is ${fmt(res.tip, cur)}, making ${fmt(res.total, cur)} in total${split}.`,
    notes,
    table: { title: round ? 'Common tip rates (shares rounded up)' : 'Common tip rates', columns: ['Tip rate', 'Tip', 'Total', n > 1 ? 'Per person' : 'You pay'], rows },
  };
}
