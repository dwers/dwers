// Lease calculator: monthly lease payment from the price, the residual value, an interest rate or money factor and the term.
// Two methods: the finance (annuity) method used for equipment and finance leases, and the money-factor method used for most
// vehicle leases (depreciation + rent charge). Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);

/** Annuity lease payment: value PV, residual FV, monthly rate i, n months; advance = payments at the start of each month. */
export function annuityLease(PV, FV, i, n, advance = false) {
  if (!(n > 0)) return 0;
  if (i === 0) return (PV - FV) / n;
  const a = (PV - FV / Math.pow(1 + i, n)) * i / (1 - Math.pow(1 + i, -n));
  return advance ? a / (1 + i) : a;
}

export const META = {
  id: 'lease-calculator',
  category: 'mortgages-and-loans',
  title: 'Lease Calculator: Monthly Payment from Residual and Rate',
  short: 'Lease calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out a monthly lease payment from the price, residual value, interest rate or money factor and term, by the finance or car-lease method.',
  checked: '2026-12-31',
  sources: [
    { label: 'Federal Reserve: Keys to Vehicle Leasing, sample lease disclosure (cap cost, residual, depreciation, rent charge)', url: 'https://www.federalreserve.gov/pubs/leasing/formce/description.htm' },
    { label: 'Federal Reserve: Keys to Vehicle Leasing, frequently asked questions (money factor and rent charge)', url: 'https://www.federalreserve.gov/pubs/Leasing/resource/faq.htm' },
    { label: 'Calculator.net: Lease Calculator (independent check of the finance method)', url: 'https://www.calculator.net/lease-calculator.html' },
    { label: 'Calculator.net: Auto Lease Calculator (worked example of the money-factor method; APR = money factor x 2,400)', url: 'https://www.calculator.net/auto-lease-calculator.html' },
  ],
  assumptions: [
    'The finance method treats the lease as a loan of the price that leaves the residual value unpaid at the end; interest is charged monthly at the yearly rate / 12.',
    'The money-factor method charges depreciation (net price minus residual, spread evenly) plus a monthly rent charge of (net price + residual) x money factor.',
    'A money factor converts to a yearly rate by multiplying by 2,400 (or a rate divides by 2,400).',
    'Payments are at the end of each month unless you choose payments in advance (finance method only; the money-factor method already reflects how car leases are priced).',
    'Taxes and fees are not included; use the auto lease calculator for a US car lease with sales tax and fees.',
  ],
  method: [
    'Net price = price - down payment; residual = the amount entered, or residual % x price.',
    'Finance method: payment = (net price - residual / (1 + r) to the power n) x r / (1 - (1 + r) to the power -n), with r = yearly rate / 12; in advance, divide by (1 + r).',
    'Money-factor method: depreciation = (net price - residual) / n; rent charge = (net price + residual) x money factor; payment = depreciation + rent charge.',
    'Total of payments = payment x n; the cost of money (interest or rent charge) = total of payments - (net price - residual).',
  ],
  faq: [
    { q: 'What is a money factor?', a: 'It is the lease rate written as a small decimal. Multiply it by 2,400 to get a rough yearly rate: a money factor of 0.0025 is about 6%.' },
    { q: 'Why do the two methods give different payments?', a: 'The money-factor shortcut charges rent on the average of the net price and the residual, while the finance method charges interest on the actual balance each month. They are close but not identical; your lease contract decides which one applies.' },
    { q: 'What is a residual value?', a: 'The value the item is expected to have at the end of the lease. You pay for the drop from the price to the residual, plus a charge for the money tied up. A higher residual means a lower payment.' },
  ],
  guide: 'A lease payment pays for two things: the part of the item\'s value you use up, and a charge for the money tied up in it. The part you use up is the difference between the price (less any down payment) and the residual value, the amount it should be worth when the lease ends. The charge for money is like interest, and leasing companies express it either as a yearly rate or as a money factor.\n\nThis calculator offers both common methods. The finance method is the one used for equipment and many business leases: it treats the lease as a loan of the price that is only partly paid off, leaving the residual as a balloon at the end. The money-factor method is the shortcut most car leasing companies use: depreciation spread evenly over the months, plus a rent charge of the net price plus the residual, times the money factor. To turn a money factor into a rate, multiply by 2,400; to go the other way, divide the rate by 2,400.\n\nEnter the residual as an amount, or leave that box empty and give it as a percentage of the price. Choose payments in advance if your first payment is due at signing, which lowers each finance-method payment slightly.\n\nThe result excludes sales tax, registration and leasing fees. For a US vehicle lease with tax on the payment, trade-in and acquisition fees, use the auto lease calculator.',
};

export const INPUTS = [
  { id: 'price', label: 'Price (asset value)', type: 'money', default: 20000, min: 0, step: 500, main: true },
  { id: 'residual', label: 'Residual value at the end', type: 'money', default: 8000, min: 0, step: 500 },
  { id: 'residualPct', label: 'Residual (% of price, if no amount)', type: 'percent', default: 40, min: 0, max: 100, step: 1 },
  { id: 'termMonths', label: 'Lease term (months)', type: 'number', default: 36, min: 1, max: 120, step: 1 },
  { id: 'rateType', label: 'Rate given as', type: 'select', default: 'rate', options: [{ value: 'rate', label: 'Interest rate (% a year)' }, { value: 'mf', label: 'Money factor' }] },
  { id: 'rate', label: 'Interest rate (per year)', type: 'percent', default: 6, min: 0, max: 50, step: 0.05 },
  { id: 'moneyFactor', label: 'Money factor', type: 'number', default: 0.0025, min: 0, max: 0.02, step: 0.0001 },
  { id: 'method', label: 'Method', type: 'select', default: 'finance', options: [
    { value: 'finance', label: 'Finance method (equipment, business leases)' },
    { value: 'mf', label: 'Money-factor method (car leases)' }] },
  { id: 'down', label: 'Down payment', type: 'money', default: 0, min: 0, step: 500, advanced: true },
  { id: 'advance', label: 'Payments in advance (first due at signing)', type: 'checkbox', default: false, advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const blank = (summary, cur) => ({ headline: { label: 'Monthly lease payment', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const price = Math.max(0, num(v.price));
  const down = Math.max(0, num(v.down));
  const net = price - down;
  const n = Math.round(Math.max(0, num(v.termMonths)));
  if (!(price > 0)) return blank('Enter the price of what you are leasing.', cur);
  if (!(n > 0)) return blank('Enter the lease term in months.', cur);
  if (!(net > 0)) return blank('The down payment covers the whole price, so there is nothing to lease.', cur);
  const resAmt = Math.max(0, num(v.residual));
  const residual = resAmt > 0 ? resAmt : price * Math.min(100, Math.max(0, num(v.residualPct))) / 100;
  const useMf = v.rateType === 'mf';
  const mf = useMf ? Math.max(0, num(v.moneyFactor)) : Math.max(0, num(v.rate)) / 2400;
  const yr = mf * 24; // yearly rate as a decimal
  const method = v.method === 'mf' ? 'mf' : 'finance';
  const notes = [];
  if (residual >= net) notes.push('The residual is at least the net price, so the payment covers only the cost of money. Check the residual value.');

  let pay, dep = (net - residual) / n, rent = 0;
  if (method === 'mf') { rent = (net + residual) * mf; pay = dep + rent; }
  else { pay = annuityLease(net, residual, yr / 12, n, !!v.advance); rent = pay - dep; }
  const total = pay * n;
  const charge = total - (net - residual);

  const lines = [
    { id: 'payment', label: 'Monthly payment', amount: pay, kind: 'info' },
    { id: 'depreciation', label: 'Depreciation part (per month)', amount: dep, kind: 'other' },
    { id: 'rent', label: method === 'mf' ? 'Rent charge (per month)' : 'Interest part (average per month)', amount: rent, kind: 'loan' },
    { id: 'residual', label: 'Residual value', amount: residual, kind: 'info' },
    { id: 'total', label: `Total of ${n} payments`, amount: total, kind: 'info' },
    { id: 'charge', label: method === 'mf' ? 'Total rent charge' : 'Total interest', amount: charge, kind: 'info' },
    { id: 'rate_equiv', label: useMf ? 'Equivalent yearly rate (MF x 2,400)' : 'Equivalent money factor (rate / 2,400)', amount: useMf ? yr * 100 : mf, kind: 'info', text: useMf ? `${+(yr * 100).toFixed(4)}%` : `${+mf.toFixed(6)}` },
  ];
  if (down > 0) lines.splice(3, 0, { id: 'down', label: 'Down payment', amount: down, kind: 'info' });
  if (method === 'mf' && v.advance) notes.push('Payments in advance only change the finance method; the money-factor method is already set up the way car leases are priced.');
  if (method === 'finance' && v.advance) notes.push('With payments in advance the first payment is due at signing, so each payment is slightly lower.');
  return {
    headline: { label: 'Monthly lease payment', amount: pay },
    currency: cur,
    gross: total > 0 ? total : null,
    lines,
    summary: `Leasing ${fmt(price, cur)}${down > 0 ? ` with ${fmt(down, cur)} down` : ''} for ${n} months with a ${fmt(residual, cur)} residual costs ${fmt(pay, cur)} a month, ${fmt(total, cur)} in all, of which ${fmt(charge, cur)} is the cost of money.`,
    notes,
  };
}
