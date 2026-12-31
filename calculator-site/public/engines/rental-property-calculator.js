// Rental property calculator: monthly cash flow, net operating income, cap rate, cash-on-cash return and gross rent
// multiplier for a rental bought with a mortgage, after vacancy, management, maintenance, property tax, insurance and
// other costs; 10-year table with rent, cost and value growth. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur, d = 2) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const pos = (x) => Math.max(0, num(x));
const pc = (x) => `${+(x * 100).toFixed(2)}%`;

export function payment(loan, yearlyRate, years) {
  const n = Math.round(years * 12);
  if (!(loan > 0) || !(n > 0)) return 0;
  const i = yearlyRate / 12;
  return i === 0 ? loan / n : loan * i / (1 - Math.pow(1 + i, -n));
}
export function balanceAfter(loan, yearlyRate, years, months) {
  const n = Math.round(years * 12);
  if (!(loan > 0) || months >= n) return 0;
  const i = yearlyRate / 12;
  if (i === 0) return loan * (1 - months / n);
  const pmt = payment(loan, yearlyRate, years);
  return loan * Math.pow(1 + i, months) - pmt * (Math.pow(1 + i, months) - 1) / i;
}

export const META = {
  id: 'rental-property-calculator',
  category: 'savings-and-investing',
  title: 'Rental Property Calculator: Cash Flow, Cap Rate and Cash-on-Cash',
  short: 'Rental property',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Rental cash flow, cap rate, cash-on-cash return and gross rent multiplier after mortgage and costs, with a 10-year projection.',
  checked: '2026-12-31',
  sources: [
    { label: 'Texas A&M Real Estate Center, Tierra Grande: Expected Rate of Return (cap rate and cash-on-cash definitions)', url: 'https://trerc.tamu.edu/wp-content/uploads/files/PDFs/Articles/1145.pdf' },
    { label: 'LoopNet: Cash-on-cash return in real estate investments (worked example)', url: 'https://loopnet.com/cre-explained/tools/cash-on-cash-return-in-real-estate-investments' },
    { label: 'LoopNet: Gross rent multiplier (worked example)', url: 'https://loopnet.com/cre-explained/tools/gross-rent-multiplier-grm-in-real-estate-investments' },
    { label: 'Calculator.net Amortization Calculator (independent check of the mortgage payment)', url: 'https://www.calculator.net/amortization-calculator.html' },
    { label: 'Calculator.net Rental Property Calculator (cap rate definition, 1% and 50% rules)', url: 'https://www.calculator.net/rental-property-calculator.html' },
  ],
  assumptions: [
    'The mortgage is a fixed-rate loan repaid monthly; the payment covers principal and interest only (tax and insurance are entered separately).',
    'Vacancy is a share of the scheduled rent that is not collected. Management and maintenance are a share of the rent actually collected.',
    'Rent and other income grow by the rent growth rate each year; property tax, insurance, HOA and other costs grow by the cost growth rate; the property value grows by the value growth rate.',
    'Figures are before income tax, depreciation and the costs of selling.',
  ],
  method: [
    'Gross rent = monthly rent x 12 (plus other income); collected rent = gross rent - vacancy.',
    'Operating costs = property tax + insurance + HOA and other costs + management + maintenance (the mortgage is not an operating cost).',
    'Net operating income (NOI) = collected rent - operating costs.',
    'Cash flow = NOI - mortgage payments (principal and interest, 12 a year); monthly cash flow = cash flow / 12.',
    'Cap rate = NOI / purchase price. Cash-on-cash return = yearly cash flow / cash invested (down payment + closing and repair costs).',
    'Gross rent multiplier = purchase price / yearly scheduled rent.',
  ],
  faq: [
    { q: 'What is a good cap rate?', a: 'It depends on the area and property type. Lower cap rates are usual for safe, high-demand areas and higher ones for riskier properties. Comparing a property with similar ones nearby tells you more than any single number.' },
    { q: 'What is the difference between cap rate and cash-on-cash return?', a: 'Cap rate ignores financing: it is NOI divided by the price, as if you paid cash. Cash-on-cash return includes the mortgage: it is the cash left after loan payments divided by the cash you actually put in.' },
    { q: 'What is the gross rent multiplier?', a: 'The price divided by a year of gross rent. A $200,000 property renting for $24,000 a year has a GRM of 8.33. A lower GRM means the rent is high compared with the price.' },
    { q: 'Why can cash flow be negative while the investment still makes money?', a: 'Part of each mortgage payment repays principal, which builds equity, and the property may rise in value. The table shows equity alongside cash flow for that reason.' },
  ],
  guide: "A rental pays you twice: through cash flow each month and through equity as the loan is repaid and the property gains value. This calculator puts both side by side. Enter the purchase price, your down payment and loan terms, the monthly rent, and the running costs. Leave a cost empty if it does not apply.\n\nThe first key figure is net operating income (NOI): rent collected after vacancy, minus all operating costs, but before the mortgage. Dividing NOI by the price gives the cap rate, which lets you compare properties regardless of how they are financed. Subtract the mortgage payments from NOI and you get cash flow. Dividing a year of cash flow by the cash you put in (down payment plus closing and repair costs) gives the cash-on-cash return.\n\nBe realistic about costs. Allow for empty months between tenants, repairs and replacements, and property management even if you plan to manage it yourself. Investors often use rough checks such as the 50% rule (operating costs take about half the rent) and the 1% rule (monthly rent of at least 1% of the price), but a full budget like this one is more reliable.\n\nThe 10-year table grows rent, costs and value at the rates you choose and shows the loan balance and your equity each year. Results are before income tax and selling costs, and growth rates are assumptions, not forecasts.",
};

export const INPUTS = [
  { id: 'price', label: 'Purchase price', type: 'money', default: 250000, min: 0, step: 1000, main: true },
  { id: 'downPct', label: 'Down payment', type: 'percent', default: 20, min: 0, max: 100, step: 1 },
  { id: 'closing', label: 'Closing and repair costs', type: 'money', default: 7500, min: 0, step: 100, help: 'Cash paid at purchase on top of the down payment.' },
  { id: 'rate', label: 'Mortgage interest rate', type: 'percent', default: 6.5, min: 0, max: 30, step: 0.05 },
  { id: 'term', label: 'Loan term (years)', type: 'number', default: 30, min: 1, max: 50, step: 1 },
  { id: 'rent', label: 'Monthly rent', type: 'money', default: 2000, min: 0, step: 25, required: true },
  { id: 'vacancy', label: 'Vacancy', type: 'percent', default: 5, min: 0, max: 100, step: 0.5, help: 'Share of the year the property is empty or rent is unpaid.' },
  { id: 'management', label: 'Management fee (% of rent collected)', type: 'percent', default: 8, min: 0, max: 100, step: 0.5 },
  { id: 'maintenance', label: 'Maintenance (% of rent collected)', type: 'percent', default: 5, min: 0, max: 100, step: 0.5 },
  { id: 'tax', label: 'Property tax per year', type: 'money', default: 3000, min: 0, step: 100 },
  { id: 'insurance', label: 'Insurance per year', type: 'money', default: 1200, min: 0, step: 50 },
  { id: 'hoa', label: 'HOA and other costs per month', type: 'money', default: 0, min: 0, step: 10, advanced: true },
  { id: 'otherIncome', label: 'Other income per month', type: 'money', default: 0, min: 0, step: 10, advanced: true, help: 'Parking, laundry, storage.' },
  { id: 'rentGrowth', label: 'Rent growth per year', type: 'percent', default: 3, min: -20, max: 30, step: 0.5, advanced: true },
  { id: 'costGrowth', label: 'Cost growth per year', type: 'percent', default: 3, min: -20, max: 30, step: 0.5, advanced: true },
  { id: 'valueGrowth', label: 'Property value growth per year', type: 'percent', default: 3, min: -20, max: 30, step: 0.5, advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

// One year of operations; y = 0 for year 1.
function yearOps(p, y) {
  const g = Math.pow(1 + p.rentGrowth, y), c = Math.pow(1 + p.costGrowth, y);
  const scheduled = p.rent * 12 * g;
  const gross = (p.rent + p.otherIncome) * 12 * g;
  const vacancyLoss = gross * p.vacancy;
  const collected = gross - vacancyLoss;
  const management = collected * p.management;
  const maintenance = collected * p.maintenance;
  const fixedCosts = (p.tax + p.insurance + p.hoa * 12) * c;
  const opex = fixedCosts + management + maintenance;
  const noi = collected - opex;
  return { scheduled, gross, vacancyLoss, collected, management, maintenance, fixedCosts, opex, noi };
}

export function calculate(v) {
  const cur = curOf(v.currency);
  const price = num(v.price);
  const blank = (summary) => ({ headline: { label: 'Monthly cash flow', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });
  if (!(price > 0)) return blank('Enter the purchase price.');
  if (v.rent === '' || v.rent === undefined || v.rent === null || num(v.rent) < 0) return blank('Enter the monthly rent.');
  const p = {
    rent: pos(v.rent), otherIncome: pos(v.otherIncome), vacancy: Math.min(1, pos(v.vacancy) / 100),
    management: pos(v.management) / 100, maintenance: pos(v.maintenance) / 100,
    tax: pos(v.tax), insurance: pos(v.insurance), hoa: pos(v.hoa),
    rentGrowth: num(v.rentGrowth) / 100, costGrowth: num(v.costGrowth) / 100, valueGrowth: num(v.valueGrowth) / 100,
  };
  const downPct = Math.min(1, pos(v.downPct) / 100);
  const down = price * downPct;
  const loan = price - down;
  const rate = pos(v.rate) / 100;
  const term = num(v.term);
  if (loan > 0 && !(term > 0)) return blank('Enter the loan term in years.');
  const closing = pos(v.closing);
  const pmt = payment(loan, rate, term);
  const nPay = Math.round(term * 12);
  const debt = loan > 0 ? Math.min(12, nPay) * pmt : 0;
  const y1 = yearOps(p, 0);
  const cash = y1.noi - debt;
  const invested = down + closing;
  const cap = y1.noi / price;
  const coc = invested > 0 ? cash / invested : null;
  const grm = y1.scheduled > 0 ? price / y1.scheduled : null;

  const rows = [];
  let cum = 0;
  for (let y = 0; y < 10; y++) {
    const o = yearOps(p, y);
    const yearDebt = Math.max(0, Math.min(12, nPay - y * 12)) * pmt;
    const cf = o.noi - (loan > 0 ? yearDebt : 0);
    cum += cf;
    const value = price * Math.pow(1 + p.valueGrowth, y + 1);
    const bal = balanceAfter(loan, rate, term, (y + 1) * 12);
    rows.push([String(y + 1), fmt(o.gross, cur, 0), fmt(o.noi, cur, 0), fmt(cf, cur, 0), fmt(cum, cur, 0), fmt(value, cur, 0), fmt(bal, cur, 0), fmt(value - bal, cur, 0)]);
  }

  const notes = [];
  if (cash < 0) notes.push(`The rent does not cover all costs and the mortgage in year 1: you would pay in ${fmt(-cash / 12, cur)} a month.`);
  if (p.rent > 0 && p.rent < price * 0.01) notes.push(`Monthly rent is ${pc(p.rent / price)} of the price, below the 1% rule of thumb some investors use.`);
  if (invested === 0) notes.push('No cash invested, so cash-on-cash return cannot be worked out.');

  const lines = [
    { id: 'gross', label: 'Gross rent and income (year 1)', amount: y1.gross, kind: 'info' },
    { id: 'vacancyLoss', label: 'Vacancy loss', amount: y1.vacancyLoss, kind: 'other' },
    { id: 'management', label: 'Management', amount: y1.management, kind: 'other' },
    { id: 'maintenance', label: 'Maintenance', amount: y1.maintenance, kind: 'other' },
    { id: 'taxIns', label: 'Property tax, insurance, HOA and other', amount: y1.fixedCosts, kind: 'other' },
    { id: 'noi', label: 'Net operating income (NOI)', amount: y1.noi, kind: 'info' },
    { id: 'debt', label: `Mortgage payments (${fmt(pmt, cur)} a month)`, amount: debt, kind: 'loan' },
    { id: 'cashflow', label: 'Cash flow (year 1)', amount: cash, kind: 'info' },
    { id: 'cap', label: 'Cap rate', amount: cap * 100, kind: 'info', unit: '%' },
    coc === null ? { id: 'coc', label: 'Cash-on-cash return', amount: 0, kind: 'info', text: 'n/a' } : { id: 'coc', label: 'Cash-on-cash return', amount: coc * 100, kind: 'info', unit: '%' },
    grm === null ? { id: 'grm', label: 'Gross rent multiplier', amount: 0, kind: 'info', text: 'n/a' } : { id: 'grm', label: 'Gross rent multiplier', amount: grm, kind: 'info', unit: 'x' },
    { id: 'invested', label: 'Cash invested (down payment + closing)', amount: invested, kind: 'info' },
    { id: 'loan', label: 'Loan amount', amount: loan, kind: 'info' },
  ];
  return {
    headline: { label: 'Monthly cash flow', amount: cash / 12 },
    currency: cur,
    gross: null,
    lines,
    summary: `Year 1: NOI of ${fmt(y1.noi, cur, 0)} less ${fmt(debt, cur, 0)} of mortgage payments leaves ${fmt(cash / 12, cur)} a month; cap rate ${pc(cap)}${coc === null ? '' : `, cash-on-cash return ${pc(coc)}`}.`,
    notes,
    table: { title: '10-year projection', columns: ['Year', 'Gross rent', 'NOI', 'Cash flow', 'Total cash flow', 'Value', 'Loan balance', 'Equity'], rows },
  };
}
