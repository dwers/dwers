// Depreciation calculator: straight-line, declining balance at any rate (200%, 150% ...), declining balance switching to
// straight-line, sum-of-the-years'-digits, units of production, and US MACRS GDS half-year percentages (IRS Pub 946
// Table A-1). Yearly table of depreciation, accumulated depreciation and book value. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const pct = (x, d = 2) => `${+x.toFixed(d)}%`;

// IRS Publication 946, Appendix A, Table A-1: 3-, 5-, 7-, 10-, 15- and 20-year property, half-year convention (percent of basis).
export const MACRS_HY = {
  3: [33.33, 44.45, 14.81, 7.41],
  5: [20.00, 32.00, 19.20, 11.52, 11.52, 5.76],
  7: [14.29, 24.49, 17.49, 12.49, 8.93, 8.92, 8.93, 4.46],
  10: [10.00, 18.00, 14.40, 11.52, 9.22, 7.37, 6.55, 6.55, 6.56, 6.55, 3.28],
  15: [5.00, 9.50, 8.55, 7.70, 6.93, 6.23, 5.90, 5.90, 5.91, 5.90, 5.91, 5.90, 5.91, 5.90, 5.91, 2.95],
  20: [3.750, 7.219, 6.677, 6.177, 5.713, 5.285, 4.888, 4.522, 4.462, 4.461, 4.462, 4.461, 4.462, 4.461, 4.462, 4.461, 4.462, 4.461, 4.462, 4.461, 2.231],
};

const METHODS = [
  { value: 'sl', label: 'Straight-line' },
  { value: 'dbsl', label: 'Declining balance, switch to straight-line' },
  { value: 'db', label: 'Declining balance (no switch)' },
  { value: 'syd', label: "Sum-of-the-years' digits" },
  { value: 'units', label: 'Units of production' },
  { value: 'macrs', label: 'US MACRS (GDS, half-year)' },
];
const MAX_LIFE = 50;

export const META = {
  id: 'depreciation-calculator',
  category: 'business',
  title: 'Depreciation Calculator: Straight-Line, Declining Balance, SYD, MACRS',
  short: 'Depreciation',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: "Depreciation by year with straight-line, double or 150% declining balance, sum-of-the-years' digits, units of production or US MACRS tables.",
  checked: '2026-12-31',
  sources: [
    { label: 'IRS Publication 946, How To Depreciate Property (MACRS, Appendix A Table A-1)', url: 'https://www.irs.gov/publications/p946' },
    { label: 'IRS Publication 946 (1996 edition): worked examples using Table A-1 3-year rates 33.33%, 44.45%, 14.81%', url: 'https://stuff.mit.edu/afs/net/dev/reference/taxes/1996/federal/publications/p946.pdf' },
    { label: 'Cengage (Whittenburg, Income Tax Fundamentals) Table 8.2: MACRS half-year percentages reproduced from the IRS table', url: 'https://cxp.cengage.com/contentservice/assets/T=1618167328102/whitf38h/images/ch08/tables_8-2_8-3_8-5.html' },
    { label: 'Iowa State University CALT: Using percentage tables to calculate depreciation', url: 'https://www.calt.iastate.edu/taxplace-article/using-percentage-tables-calculate-depreciation' },
    { label: 'California State University Northridge: Depreciation methods with worked examples', url: 'https://www.csun.edu/~hfact004/Depreciation.html' },
    { label: 'OpenStax Principles of Accounting Vol. 1, 11.3 Depreciation methods', url: 'https://openstax.org/books/principles-financial-accounting/pages/11-3-explain-and-apply-depreciation-methods-to-allocate-capitalized-costs' },
  ],
  assumptions: [
    'Book methods (all except MACRS) count whole years from the date the asset is placed in service; there is no partial first year.',
    'Useful life is rounded to whole years and capped at 50 years.',
    'Declining balance never takes the book value below salvage value. Without the switch, the last year of the life takes whatever is left down to salvage value, as textbooks do.',
    'MACRS uses the IRS Table A-1 percentages (general depreciation system, half-year convention) on the full cost; salvage value is ignored, as MACRS requires. It does not apply the mid-quarter convention, bonus depreciation or a section 179 deduction.',
    'This is a planning tool, not tax advice; check the rules for your own tax return.',
  ],
  method: [
    'Depreciable base = cost - salvage value.',
    'Straight-line: base / life each year.',
    'Declining balance: book value at the start of the year x (rate / life), where the rate is 200% for double-declining or 150%; never below salvage value.',
    'Switch to straight-line: each year take the larger of the declining-balance amount and the remaining base spread evenly over the remaining years.',
    "Sum-of-the-years' digits: base x (years left including this one) / (1 + 2 + ... + life).",
    'Units of production: base / total expected units x units used that year.',
    'MACRS: cost x the IRS Table A-1 percentage for the recovery year.',
  ],
  faq: [
    { q: 'What is double-declining balance?', a: 'It applies twice the straight-line rate to the book value each year. For a 5-year asset the straight-line rate is 20%, so double-declining takes 40% of what is left each year. Bigger deductions come early and shrink later.' },
    { q: 'Why switch from declining balance to straight-line?', a: 'Declining balance never quite reaches salvage value, and its yearly amount keeps shrinking. Switching to straight-line once that gives a bigger amount spreads the rest evenly and finishes on time. MACRS tables have this switch built in.' },
    { q: 'Why does 5-year MACRS property take 6 years?', a: 'The half-year convention treats the asset as placed in service in the middle of the first year, so only half a year of depreciation is taken then and the last half year falls in year 6.' },
    { q: 'Does MACRS use salvage value?', a: 'No. MACRS recovers the full cost (less any section 179 or bonus amount), so salvage value is treated as zero.' },
  ],
  guide: "Depreciation spreads the cost of an asset, such as a machine, vehicle or computer, over the years you use it. Enter the cost, the value you expect it to have at the end (salvage value) and its useful life, then pick a method. The table shows each year's depreciation, the running total and the book value left.\n\nStraight-line is the simplest: the same amount every year. Accelerated methods, such as double-declining balance (200%), 150% declining balance and sum-of-the-years' digits, take more in the early years, which often matches how fast equipment loses value. Units of production ties depreciation to use: enter the total units the asset should produce and the units for each year.\n\nFor US federal tax returns, most business property placed in service after 1986 uses MACRS. Pick MACRS and the recovery class (for example 5-year for computers and cars, 7-year for office furniture) and the calculator applies the IRS percentage table for the half-year convention. MACRS ignores salvage value and runs one year longer than the class life because of the half-year convention.\n\nResults are for planning. Tax rules on bonus depreciation, section 179, the mid-quarter convention and listed property can change your actual deduction, so check IRS Publication 946 or a tax professional.",
};

export const INPUTS = [
  { id: 'cost', label: 'Asset cost', type: 'money', default: 50000, min: 0, step: 100, main: true },
  { id: 'salvage', label: 'Salvage value', type: 'money', default: 5000, min: 0, step: 100, help: 'Value expected at the end of its life. Ignored for MACRS.' },
  { id: 'life', label: 'Useful life (years)', type: 'number', default: 10, min: 1, max: MAX_LIFE, step: 1 },
  { id: 'method', label: 'Method', type: 'select', default: 'sl', options: METHODS },
  { id: 'dbRate', label: 'Declining balance rate (% of straight-line)', type: 'number', default: 200, min: 1, max: 1000, step: 25, help: '200 = double-declining, 150 = 150% declining balance.' },
  { id: 'macrsClass', label: 'MACRS recovery class', type: 'select', default: '5', options: [3, 5, 7, 10, 15, 20].map((y) => ({ value: String(y), label: `${y}-year property` })) },
  { id: 'totalUnits', label: 'Total expected units (units of production)', type: 'number', default: 100000, min: 0, step: 1000, advanced: true },
  { id: 'unitsByYear', label: 'Units used each year (units of production)', type: 'text', default: '', placeholder: 'e.g. 6000, 9000, 12000', advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

// Returns { dep: [yearly amounts], pct?: [percent column], notes: [] }
export function schedule({ cost, salvage, life, method, dbRate, macrsClass, totalUnits, units, cur = 'USD' }) {
  const notes = [];
  const dep = [];
  if (method === 'macrs') {
    const p = MACRS_HY[macrsClass] || MACRS_HY[5];
    return { dep: p.map((x) => cost * x / 100), pct: p, notes };
  }
  const base = Math.max(0, cost - salvage);
  if (method === 'units') {
    if (!(totalUnits > 0)) return { dep: [], notes: ['Enter the total units the asset is expected to produce.'] };
    const perUnit = base / totalUnits;
    let left = base;
    for (const u of units.slice(0, 60)) { const d = Math.min(left, Math.max(0, u) * perUnit); dep.push(d); left -= d; }
    if (units.length > 60) notes.push('Only the first 60 years of units are used.');
    if (left > 1e-6 && units.length) notes.push(`${fmt(left, cur)} of the depreciable base is still left after the years entered.`);
    return { dep, notes, perUnit };
  }
  if (method === 'sl') { for (let y = 0; y < life; y++) dep.push(base / life); return { dep, notes }; }
  if (method === 'syd') {
    const s = life * (life + 1) / 2;
    for (let y = 0; y < life; y++) dep.push(base * (life - y) / s);
    return { dep, notes };
  }
  // declining balance (with or without switch)
  const r = dbRate / 100 / life;
  let book = cost;
  let switched = 0;
  for (let y = 0; y < life; y++) {
    const room = Math.max(0, book - salvage);
    let d = Math.min(room, book * r);
    if (method === 'dbsl') {
      const sl = room / (life - y);
      if (sl > d + 1e-9) { d = sl; if (!switched) switched = y + 1; }
    } else if (y === life - 1 && room - d > 1e-9) {
      notes.push(`The last year includes ${fmt(room - d, cur)} more than the declining-balance amount, to bring the book value down to salvage value.`);
      d = room;
    }
    dep.push(d); book -= d;
  }
  if (method === 'dbsl' && switched) notes.push(`Switches to straight-line in year ${switched}.`);
  if (r >= 1) notes.push('The rate is at or above 100% of book value a year, so the asset is written down to salvage value in the first year.');
  return { dep, notes };
}

export function calculate(v) {
  const cur = curOf(v.currency);
  const cost = Math.max(0, num(v.cost));
  const method = METHODS.some((m) => m.value === v.method) ? v.method : 'sl';
  const salvageIn = Math.max(0, num(v.salvage));
  const salvage = method === 'macrs' ? 0 : salvageIn;
  const lifeIn = num(v.life);
  const life = Math.min(MAX_LIFE, Math.max(1, Math.round(lifeIn || 0)));
  const dbRate = num(v.dbRate) > 0 ? num(v.dbRate) : 200;
  const macrsClass = MACRS_HY[String(v.macrsClass)] ? String(v.macrsClass) : '5';
  const totalUnits = Math.max(0, num(v.totalUnits));
  const units = String(v.unitsByYear ?? '').split(/[\s,;]+/).filter((s) => s !== '').map((s) => Number(s.replace(/_/g, ''))).filter((n) => Number.isFinite(n));
  const methodLabel = method === 'macrs' ? `US MACRS ${macrsClass}-year (half-year)` : method === 'dbsl' || method === 'db' ? `${+dbRate.toFixed(2)}% declining balance${method === 'dbsl' ? ', switch to straight-line' : ''}` : METHODS.find((m) => m.value === method).label;

  const blank = (summary) => ({ headline: { label: 'First-year depreciation', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });
  if (!(cost > 0)) return blank('Enter the cost of the asset to see its depreciation.');
  if (method !== 'macrs' && salvage >= cost) return blank('The salvage value is at or above the cost, so there is nothing to depreciate.');
  if (method !== 'macrs' && method !== 'units' && !(lifeIn > 0)) return blank('Enter the useful life in years.');
  if (method === 'units' && !units.length) return blank('Enter the units used in each year, for example 6000, 9000, 12000.');

  const notes = [];
  if (method !== 'macrs' && method !== 'units' && lifeIn !== life) notes.push(lifeIn > MAX_LIFE ? `Useful life capped at ${MAX_LIFE} years.` : `Useful life rounded to ${life} ${life === 1 ? 'year' : 'years'}.`);
  if (method === 'macrs' && salvageIn > 0) notes.push('MACRS ignores salvage value, so the full cost is depreciated.');
  const s = schedule({ cost, salvage, life, method, dbRate, macrsClass, totalUnits, units, cur });
  notes.push(...s.notes);
  if (!s.dep.length) return blank(s.notes[0] || 'Check the inputs.');

  let acc = 0;
  const rows = s.dep.map((d, i) => {
    acc += d;
    const row = [String(i + 1), fmt(d, cur), fmt(acc, cur), fmt(cost - acc, cur)];
    if (s.pct) row.splice(1, 0, `${s.pct[i].toFixed(macrsClass === '20' ? 3 : 2)}%`);
    else if (method === 'units') row.splice(1, 0, new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(units[i]));
    return row;
  });
  const total = acc;
  const first = s.dep[0];
  const columns = s.pct ? ['Year', 'Rate', 'Depreciation', 'Accumulated', 'Book value'] : method === 'units' ? ['Year', 'Units', 'Depreciation', 'Accumulated', 'Book value'] : ['Year', 'Depreciation', 'Accumulated', 'Book value'];
  if (method === 'macrs') notes.push('The MACRS percentages add up to 100% of cost over the recovery period plus one year (half-year convention).');

  const lines = [
    { id: 'base', label: method === 'macrs' ? 'Depreciable basis' : 'Depreciable base (cost - salvage)', amount: cost - salvage, kind: 'info' },
    { id: 'first', label: 'Year 1 depreciation', amount: first, kind: 'other' },
    { id: 'total', label: `Total over ${s.dep.length} ${s.dep.length === 1 ? 'year' : 'years'}`, amount: total, kind: 'info' },
    { id: 'book', label: 'Book value at the end', amount: cost - total, kind: 'info' },
    { id: 'method', label: 'Method', amount: 0, kind: 'info', text: methodLabel },
  ];
  if (method === 'units') lines.splice(1, 0, { id: 'perunit', label: 'Depreciation per unit', amount: s.perUnit, kind: 'info' });
  if (method === 'dbsl' || method === 'db') lines.splice(1, 0, { id: 'rate', label: 'Rate on book value each year', amount: 0, kind: 'info', text: pct(dbRate / life, 4) });

  return {
    headline: { label: 'First-year depreciation', amount: first },
    currency: cur,
    gross: null,
    lines,
    summary: `With ${methodLabel.toLowerCase().replace('us macrs', 'US MACRS')}, an asset costing ${fmt(cost, cur)} depreciates ${fmt(first, cur)} in year 1 and ${fmt(total, cur)} in total, leaving a book value of ${fmt(cost - total, cur)}.`,
    notes,
    table: { title: 'Depreciation schedule by year', columns, rows },
  };
}
