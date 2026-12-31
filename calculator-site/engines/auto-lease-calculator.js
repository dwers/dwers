// US auto lease calculator: gross and adjusted capitalized cost, residual % of MSRP, money factor (APR = MF x 2,400),
// monthly depreciation fee + rent (finance) fee + sales tax on the monthly payment, fees, due at signing and total lease cost.
// Pure ES module, no imports.

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);

export const META = {
  id: 'auto-lease-calculator',
  category: 'mortgages-and-loans',
  title: 'Auto Lease Calculator (US): Money Factor, Residual and Tax',
  short: 'Auto lease',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Car lease payment from cap cost, cap cost reductions, residual %, money factor or APR and term, with sales tax on the payment, fees and total cost.',
  checked: '2026-12-31',
  sources: [
    { label: 'Federal Reserve: Keys to Vehicle Leasing, sample lease disclosure (gross and adjusted cap cost, residual, depreciation, rent charge, monthly tax)', url: 'https://www.federalreserve.gov/pubs/leasing/formce/description.htm' },
    { label: 'Federal Reserve: Keys to Vehicle Leasing, frequently asked questions (cap cost reduction, money factor, rent charge)', url: 'https://www.federalreserve.gov/pubs/Leasing/resource/faq.htm' },
    { label: 'Federal Reserve: Keys to Vehicle Leasing, what makes up a monthly payment (sales or use tax on the payment)', url: 'https://www.federalreserve.gov/Pubs/Leasing/resource/different/payments.htm' },
    { label: 'Calculator.net: Auto Lease Calculator (worked example; APR = money factor x 2,400)', url: 'https://www.calculator.net/auto-lease-calculator.html' },
  ],
  assumptions: [
    'Sales tax is charged on each monthly payment, as in most states; a few states tax the whole price or the total of payments upfront instead.',
    'Fees you choose to capitalize (for example an acquisition fee) and any amount still owed on a trade-in are added to the gross capitalized cost.',
    'Cash down, the trade-in value and rebates are capitalized cost reductions; tax on a cash down payment is not included.',
    'The residual is a percentage of MSRP set by the leasing company; if MSRP is left empty the price is used.',
    'Rent charge per month = (adjusted capitalized cost + residual) x money factor, the method most US leasing companies use; money factor = APR / 2,400.',
    'Due at signing counts the first payment, the cash down payment and fees paid upfront; security deposits and registration are not included unless entered as upfront fees.',
  ],
  method: [
    'Gross capitalized cost = negotiated price + capitalized fees + amount still owed on the trade-in.',
    'Capitalized cost reduction = cash down + trade-in value + rebates; adjusted capitalized cost = gross capitalized cost - reductions.',
    'Residual value = residual % x MSRP.',
    'Depreciation fee = (adjusted capitalized cost - residual) / months; finance (rent) fee = (adjusted capitalized cost + residual) x money factor.',
    'Base payment = depreciation fee + finance fee; sales tax = base payment x tax rate; monthly payment = base payment + tax.',
    'Total lease cost = monthly payment x months + cash down + trade-in value + rebates used + upfront fees.',
  ],
  faq: [
    { q: 'How do I turn a money factor into an interest rate?', a: 'Multiply it by 2,400. A money factor of 0.0025 is about 6% APR, and 0.00125 is about 3%. To go the other way, divide the APR by 2,400.' },
    { q: 'Why is putting a lot of money down on a lease risky?', a: 'A cap cost reduction lowers the payment, but if the car is stolen or written off early, insurance and gap coverage pay the leasing company, and the money you put down is usually lost. Many people keep the down payment small for that reason.' },
    { q: 'Is sales tax charged on the whole car?', a: 'In most states you pay tax only on each monthly payment, because you are paying for the use of the car. A few states tax the price or the total of payments upfront instead, so check your state rules or the dealer worksheet.' },
    { q: 'Who sets the residual percentage?', a: 'The leasing company sets it for each model, term and yearly mileage, as a percentage of MSRP. It is not negotiable, but a higher residual means a lower payment, so it is worth comparing models and leasing companies.' },
  ],
  guide: 'A car lease payment has three parts. The depreciation fee pays for the value the car loses while you drive it: the adjusted capitalized cost (the price you agree, plus fees you roll in, minus your down payment, trade-in and rebates) less the residual value, spread over the months of the lease. The finance fee, called the rent charge in the lease disclosure, is the cost of the money tied up in the car. Most leasing companies work it out as the adjusted capitalized cost plus the residual, times the money factor. In most states, sales tax is then added to each monthly payment.\n\nThe money factor is the lease rate written as a small decimal. Multiply by 2,400 to compare it with a loan APR; a money factor of 0.0025 is about 6%. Dealers can mark the money factor up above the leasing company\'s base rate, so ask for the number and compare it with published rates. The residual is set by the leasing company as a percentage of the MSRP, not the price you negotiate, so negotiating the price down lowers the depreciation fee directly.\n\nEnter fees you are rolling into the lease, such as an acquisition fee, as capitalized fees, and fees you pay at signing as upfront fees. If you still owe money on your trade-in, that balance is added to the capitalized cost. The total lease cost adds every payment to what you hand over at the start, which is the fairest way to compare one lease with another or with buying.\n\nState tax rules differ: a few states tax the full price or the total of payments upfront. The figures here are estimates; your lease agreement shows the exact capitalized cost, rent charge and payment.',
};

export const INPUTS = [
  { id: 'price', label: 'Negotiated price (cap cost)', type: 'money', default: 50000, min: 0, step: 500, main: true },
  { id: 'msrp', label: 'MSRP (for the residual)', type: 'money', default: 50000, min: 0, step: 500, help: 'Leave empty to use the negotiated price.' },
  { id: 'termMonths', label: 'Lease term (months)', type: 'number', default: 36, min: 1, max: 84, step: 12 },
  { id: 'residualPct', label: 'Residual (% of MSRP)', type: 'percent', default: 50, min: 0, max: 100, step: 1 },
  { id: 'rateType', label: 'Lease rate given as', type: 'select', default: 'mf', options: [{ value: 'mf', label: 'Money factor' }, { value: 'apr', label: 'APR (%)' }] },
  { id: 'moneyFactor', label: 'Money factor', type: 'number', default: 0.0025, min: 0, max: 0.02, step: 0.00005 },
  { id: 'apr', label: 'APR (if given instead)', type: 'percent', default: 6, min: 0, max: 40, step: 0.05 },
  { id: 'down', label: 'Cash down (cap cost reduction)', type: 'money', default: 0, min: 0, step: 500 },
  { id: 'tradeIn', label: 'Trade-in value', type: 'money', default: 0, min: 0, step: 500 },
  { id: 'owed', label: 'Amount owed on trade-in', type: 'money', default: 0, min: 0, step: 500 },
  { id: 'rebate', label: 'Rebates and incentives', type: 'money', default: 0, min: 0, step: 250 },
  { id: 'salesTax', label: 'Sales tax rate (on the payment)', type: 'percent', default: 7, min: 0, max: 15, step: 0.025 },
  { id: 'capFees', label: 'Fees added to the lease (e.g. acquisition)', type: 'money', default: 0, min: 0, step: 50 },
  { id: 'upfrontFees', label: 'Fees paid at signing', type: 'money', default: 0, min: 0, step: 50, advanced: true },
];

const blank = (summary) => ({ headline: { label: 'Monthly lease payment', amount: 0, display: { text: '–' } }, currency: 'USD', gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const price = Math.max(0, num(v.price));
  const n = Math.round(Math.max(0, num(v.termMonths)));
  if (!(price > 0)) return blank('Enter the negotiated price of the car.');
  if (!(n > 0)) return blank('Enter the lease term in months.');
  const msrp = num(v.msrp) > 0 ? num(v.msrp) : price;
  const capFees = Math.max(0, num(v.capFees)), owed = Math.max(0, num(v.owed));
  const down = Math.max(0, num(v.down)), trade = Math.max(0, num(v.tradeIn)), rebate = Math.max(0, num(v.rebate));
  const upfront = Math.max(0, num(v.upfrontFees));
  const gross = price + capFees + owed;
  const reduction = down + trade + rebate;
  const adj = gross - reduction;
  const residual = msrp * Math.min(100, Math.max(0, num(v.residualPct))) / 100;
  const mf = v.rateType === 'apr' ? Math.max(0, num(v.apr)) / 2400 : Math.max(0, num(v.moneyFactor));
  const taxRate = Math.max(0, num(v.salesTax)) / 100;
  if (!(adj > 0)) return blank('Your down payment, trade-in and rebates cover the whole capitalized cost, so there is nothing left to lease.');
  const notes = [];
  if (adj < residual) notes.push('The adjusted capitalized cost is below the residual, so the depreciation fee is negative. Lower the cap cost reduction or check the residual.');
  const dep = (adj - residual) / n;
  const fin = (adj + residual) * mf;
  const base = dep + fin;
  const tax = base * taxRate;
  const pay = base + tax;
  const totalPay = pay * n;
  const signing = pay + down + upfront;
  const totalCost = totalPay + down + trade + rebate + upfront;
  if (owed > trade) notes.push(`You owe ${fmt(owed - trade)} more on your trade-in than it is worth; that is added to the lease and you pay rent charge on it.`);
  if (mf * 2400 > 10) notes.push('This money factor is above 10% APR; ask the dealer for the leasing company\'s base money factor to check for a markup.');
  if (n > 48) notes.push('Leases longer than the car\'s bumper-to-bumper warranty can leave you paying for repairs.');
  notes.push('Due at signing includes the first payment; tax on a cash down payment, registration and a security deposit are not included.');
  return {
    headline: { label: 'Monthly lease payment', amount: pay },
    currency: 'USD',
    gross: totalCost > 0 ? totalCost : null,
    lines: [
      { id: 'depreciation', label: 'Depreciation fee', amount: dep, kind: 'other' },
      { id: 'finance', label: 'Finance (rent) fee', amount: fin, kind: 'loan' },
      { id: 'base', label: 'Base payment (before tax)', amount: base, kind: 'info' },
      { id: 'sales_tax', label: 'Sales tax on the payment', amount: tax, kind: 'tax' },
      { id: 'gross_cap', label: 'Gross capitalized cost', amount: gross, kind: 'info' },
      { id: 'reduction', label: 'Cap cost reduction', amount: reduction, kind: 'info' },
      { id: 'adjusted_cap', label: 'Adjusted capitalized cost', amount: adj, kind: 'info' },
      { id: 'residual', label: 'Residual value', amount: residual, kind: 'info' },
      { id: 'apr_equiv', label: 'Equivalent APR (money factor x 2,400)', amount: 0, kind: 'info', text: `${+(mf * 2400).toFixed(3)}% (MF ${+mf.toFixed(6)})` },
      { id: 'due_signing', label: 'Due at signing', amount: signing, kind: 'info' },
      { id: 'total_payments', label: `Total of ${n} payments`, amount: totalPay, kind: 'info' },
      { id: 'total_rent', label: 'Total rent charge', amount: fin * n, kind: 'info' },
      { id: 'total_tax', label: 'Total sales tax', amount: tax * n, kind: 'info' },
      { id: 'total_cost', label: 'Total lease cost', amount: totalCost, kind: 'info' },
    ],
    summary: `You pay ${fmt(pay)} a month for ${n} months (${fmt(dep)} depreciation, ${fmt(fin)} rent charge and ${fmt(tax)} tax), ${fmt(signing)} due at signing, and ${fmt(totalCost)} for the whole lease.`,
    notes,
  };
}
