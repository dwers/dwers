// US VA mortgage calculator: VA funding fee by loan type, down payment and first or later use (va.gov table effective
// 7 April 2023), exemptions, fee financed or paid in cash, and the monthly payment with tax, insurance and HOA. No mortgage
// insurance on VA loans. Pure ES module, no imports.

const usd = (x, d = 2) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);

/** VA funding fee rate (decimal) from the va.gov table effective 7 April 2023. downShare = down payment / price. */
export function fundingFeeRate(type, downShare, later) {
  if (type === 'irrrl' || type === 'assumption') return 0.005;
  if (type === 'manufactured') return 0.01;
  if (type === 'cashout') return later ? 0.033 : 0.0215;
  if (downShare >= 0.10 - 1e-12) return 0.0125;
  if (downShare >= 0.05 - 1e-12) return 0.015;
  return later ? 0.033 : 0.0215;
}

export const META = {
  id: 'va-mortgage-calculator',
  category: 'mortgages-and-loans',
  title: 'VA Mortgage Calculator 2027 with Funding Fee',
  short: 'VA mortgage',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'VA home loan payment with the current VA funding fee by down payment and first or later use, exemptions, tax, insurance and HOA. No PMI.',
  checked: '2026-12-31',
  sources: [
    { label: 'VA.gov: VA funding fee and loan closing costs (rates effective 7 April 2023, exemptions)', url: 'https://www.va.gov/housing-assistance/home-loans/funding-fee-and-closing-costs/' },
    { label: 'VA.gov: VA-backed purchase loan (no down payment if the price is at or below appraised value; no PMI or MIP)', url: 'https://www.va.gov/housing-assistance/home-loans/loan-types/purchase-loan/' },
    { label: 'Calculator.net: VA Mortgage Calculator (independent check of funding fee and payment)', url: 'https://www.calculator.net/va-mortgage-calculator.html' },
  ],
  assumptions: [
    'Funding fee rates are those on va.gov effective 7 April 2023, which were still shown as current on 31 December 2026.',
    'The funding fee is a percentage of the loan amount (price minus down payment for a purchase), and is added to the loan unless you pay it at closing.',
    'For a refinance, enter the new loan amount in the main box; the down payment is ignored.',
    'VA loans have no monthly mortgage insurance. Closing costs other than the funding fee are not included.',
    'Interest is charged monthly at the yearly rate / 12 on a fixed-rate loan; tax and insurance stay the same each year.',
  ],
  method: [
    'Purchase or construction loan: fee 2.15% (first use) or 3.3% (later use) with under 5% down, 1.5% with 5% or more, 1.25% with 10% or more.',
    'Cash-out refinance 2.15% (first use) or 3.3% (later use); interest rate reduction refinance (IRRRL) 0.5%; manufactured home not permanently affixed 1%; loan assumption 0.5%.',
    'Exempt borrowers (for example those receiving VA disability compensation) pay no fee.',
    'Loan = base loan + funding fee if financed; principal and interest = loan x r / (1 - (1 + r) to the power -n), r = yearly rate / 12.',
    'Monthly payment = principal and interest + property tax / 12 + home insurance / 12 + HOA.',
  ],
  faq: [
    { q: 'How much is the VA funding fee in 2027?', a: 'For a purchase with less than 5% down it is 2.15% of the loan the first time you use the benefit and 3.3% after that. With 5% down it drops to 1.5%, and with 10% down to 1.25%, whether or not you have used the benefit before.' },
    { q: 'Who does not have to pay the funding fee?', a: 'You are exempt if you receive VA compensation for a service-connected disability (or are eligible for it but get retirement or active-duty pay instead), receive Dependency and Indemnity Compensation as a surviving spouse, have a proposed or memorandum rating before closing under a pre-discharge claim, or are on active duty and show evidence of a Purple Heart by closing.' },
    { q: 'Do VA loans need a down payment or PMI?', a: 'A VA purchase loan needs no down payment as long as the price is not above the appraised value, and VA loans never charge PMI or MIP. A down payment of 5% or 10% still helps by lowering the funding fee.' },
    { q: 'Can I roll the funding fee into the loan?', a: 'Yes. Most borrowers add it to the loan amount, which means paying interest on it. You can also pay it in cash at closing.' },
  ],
  guide: 'A VA-backed home loan lets eligible Veterans, service members and some surviving spouses buy with no down payment and no monthly mortgage insurance. Instead, most borrowers pay a one-time VA funding fee, which helps keep the program running for future borrowers. The fee is a percentage of the loan amount and depends on the type of loan, how much you put down and whether you have used the benefit before.\n\nFor a purchase or construction loan the fee is 2.15% for first use and 3.3% for later use when you put down less than 5%. Put down 5% or more and it falls to 1.5%; put down 10% or more and it is 1.25%, for first or later use. A cash-out refinance costs 2.15% or 3.3%, an interest rate reduction refinance (IRRRL) 0.5%, a manufactured home loan 1% and a loan assumption 0.5%. These rates have applied since 7 April 2023.\n\nSome borrowers pay no fee at all, including those receiving VA disability compensation, surviving spouses receiving Dependency and Indemnity Compensation, and active-duty members with a Purple Heart. Tick the exemption box if that applies to you. You can add the fee to the loan or pay it at closing; financing it raises the payment slightly and costs interest over the years.\n\nThe monthly payment shown includes principal and interest, property tax, homeowners insurance and any HOA fee. Lenders also charge closing costs and look at your income and debts, and the VA requires a Certificate of Eligibility, so treat this as an estimate.',
};

export const INPUTS = [
  { id: 'price', label: 'Home price (or new loan amount for a refinance)', type: 'money', default: 400000, min: 0, step: 5000, main: true },
  { id: 'loanType', label: 'Type of loan', type: 'select', default: 'purchase', options: [
    { value: 'purchase', label: 'Purchase or construction' }, { value: 'cashout', label: 'Cash-out refinance' },
    { value: 'irrrl', label: 'Interest rate reduction refinance (IRRRL)' }, { value: 'manufactured', label: 'Manufactured home (not permanently affixed)' },
    { value: 'assumption', label: 'Loan assumption' }] },
  { id: 'use', label: 'VA loan benefit', type: 'select', default: 'first', options: [{ value: 'first', label: 'First use' }, { value: 'later', label: 'Used before' }] },
  { id: 'downPct', label: 'Down payment (% of price)', type: 'percent', default: 0, min: 0, max: 100, step: 0.5 },
  { id: 'downAmt', label: 'Down payment in dollars (optional)', type: 'money', default: 0, min: 0, step: 1000, help: 'If you enter an amount, it is used instead of the percentage.' },
  { id: 'exempt', label: 'Exempt from the funding fee', type: 'checkbox', default: false, help: 'For example if you receive VA disability compensation, receive DIC as a surviving spouse, or have a Purple Heart on active duty.' },
  { id: 'financeFee', label: 'Add the funding fee to the loan', type: 'checkbox', default: true },
  { id: 'rate', label: 'Interest rate (yearly)', type: 'percent', default: 6, min: 0, max: 20, step: 0.125 },
  { id: 'term', label: 'Loan term', type: 'select', default: '30', options: [{ value: '30', label: '30 years' }, { value: '25', label: '25 years' }, { value: '20', label: '20 years' }, { value: '15', label: '15 years' }, { value: '10', label: '10 years' }] },
  { id: 'taxPct', label: 'Property tax (% of price per year)', type: 'percent', default: 1.1, min: 0, max: 10, step: 0.05 },
  { id: 'insurance', label: 'Home insurance (per year)', type: 'money', default: 1500, min: 0, step: 100 },
  { id: 'hoa', label: 'HOA fee (per month)', type: 'money', default: 0, min: 0, step: 10, advanced: true },
];

const blank = (summary) => ({ headline: { label: 'Monthly payment', amount: 0, display: { text: '–' } }, currency: 'USD', gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const price = Math.max(0, num(v.price));
  if (!(price > 0)) return blank('Enter the home price or, for a refinance, the new loan amount.');
  const type = ['purchase', 'cashout', 'irrrl', 'manufactured', 'assumption'].includes(v.loanType) ? v.loanType : 'purchase';
  const isPurchase = type === 'purchase' || type === 'manufactured';
  const later = v.use === 'later';
  const wanted = num(v.downAmt) > 0 ? num(v.downAmt) : price * Math.max(0, num(v.downPct)) / 100;
  const down = isPurchase ? Math.min(price, wanted) : 0;
  const base = price - down;
  if (!(base > 0)) return blank('Your down payment covers the whole price, so there is no loan.');
  const share = price > 0 ? down / price : 0;
  const feeRate = v.exempt ? 0 : fundingFeeRate(type, share, later);
  const fee = base * feeRate;
  const fin = v.financeFee !== false;
  const loan = fin ? base + fee : base;
  const years = Number(v.term) || 30;
  const n = years * 12;
  const i = Math.max(0, num(v.rate)) / 1200;
  const pi = i === 0 ? loan / n : loan * i / (1 - Math.pow(1 + i, -n));
  const tax = (isPurchase ? price : 0) * Math.max(0, num(v.taxPct)) / 100 / 12;
  const ins = Math.max(0, num(v.insurance)) / 12;
  const hoa = Math.max(0, num(v.hoa));
  const total = pi + tax + ins + hoa;
  const rows = []; let bal = loan, totInt = 0;
  for (let y = 1; y <= years; y++) {
    let yi = 0, yp = 0;
    for (let m = 0; m < 12; m++) { const it = bal * i; const pr = Math.min(bal, pi - it); bal = Math.max(0, bal - pr); yi += it; yp += pr; }
    totInt += yi; rows.push([String(y), usd(yi), usd(yp), usd(y === years ? 0 : bal)]);
  }
  const notes = [];
  if (v.exempt) notes.push('You are exempt, so no funding fee is charged. Your lender will confirm the exemption from your Certificate of Eligibility.');
  else if (type === 'purchase' && share < 0.05 && later) notes.push(`Putting at least 5% down would cut the funding fee from 3.3% to 1.5%, a saving of roughly ${usd(base * 0.018, 0)} in fees.`);
  else if (type === 'purchase' && share < 0.05) notes.push('Putting at least 5% down would cut the funding fee from 2.15% to 1.5%.');
  if (!isPurchase) notes.push('For a refinance the main box is the new loan amount; property tax is not included because the home value is not entered.');
  if (fin && fee > 0) notes.push(`The ${usd(fee)} funding fee is added to the loan, so you pay interest on it.`);
  notes.push('VA loans have no monthly mortgage insurance.');
  const pctTxt = `${+(feeRate * 100).toFixed(2)}%`;
  return {
    headline: { label: 'Monthly payment', amount: total },
    currency: 'USD',
    gross: null,
    lines: [
      { id: 'principal_interest', label: 'Principal & interest', amount: pi, kind: 'loan' },
      ...(tax > 0 ? [{ id: 'property_tax', label: 'Property tax', amount: tax, kind: 'tax' }] : []),
      { id: 'home_insurance', label: 'Home insurance', amount: ins, kind: 'other' },
      ...(hoa > 0 ? [{ id: 'hoa', label: 'HOA fee', amount: hoa, kind: 'other' }] : []),
      { id: 'down_payment', label: 'Down payment', amount: down, kind: 'info' },
      { id: 'base_loan', label: 'Loan before funding fee', amount: base, kind: 'info' },
      { id: 'funding_fee', label: `VA funding fee (${pctTxt})`, amount: fee, kind: 'info' },
      { id: 'fee_rate', label: 'Funding fee rate', amount: feeRate * 100, kind: 'info', unit: '%' },
      { id: 'loan', label: fin ? 'Loan amount (with funding fee)' : 'Loan amount', amount: loan, kind: 'info' },
      { id: 'total_payments', label: `Total of ${n} payments`, amount: pi * n, kind: 'info' },
      { id: 'total_interest', label: 'Total interest', amount: totInt, kind: 'info' },
    ],
    summary: `Your VA payment is about ${usd(total, 0)} a month, with ${usd(pi)} principal and interest on a ${usd(loan, 0)} loan that includes a ${pctTxt} funding fee of ${usd(fee, 0)}${fin ? '' : ' paid at closing'}.`,
    notes,
    table: { title: 'Loan schedule by year', columns: ['Year', 'Interest', 'Principal', 'Balance'], rows },
  };
}
