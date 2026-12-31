// US house affordability calculator: the highest home price whose monthly housing cost (principal, interest, property tax,
// insurance, HOA and PMI) fits the 28/36 debt-to-income rule, the FHA 31/43 guideline or a more cautious 25/33 budget.

const usd = (x, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x, def = 0) => { const n = Number(x); return Number.isFinite(n) ? n : def; };
const payFactor = (r, n) => r === 0 ? 1 / n : r / (1 - Math.pow(1 + r, -n)); // payment per dollar borrowed

export const RULES = {
  '28/36': { front: 0.28, back: 0.36, label: 'Conventional 28/36' },
  '31/43': { front: 0.31, back: 0.43, label: 'FHA 31/43' },
  '25/33': { front: 0.25, back: 0.33, label: 'Cautious 25/33' },
};

export const META = {
  id: 'house-affordability-calculator',
  category: 'mortgages-and-loans',
  title: 'House Affordability Calculator: How Much House Can I Afford?',
  short: 'House affordability',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find the home price you can afford from your income, debts and down payment using the 28/36 rule, FHA 31/43 or a more cautious budget.',
  checked: '2026-12-31',
  sources: [
    { label: 'Fannie Mae Selling Guide B3-6-02: Debt-to-income ratios (36% maximum for manually underwritten loans, up to 45% or 50% with DU)', url: 'https://selling-guide.fanniemae.com/sel/b3-6-02/debt-income-ratios' },
    { label: 'CFPB: What is a debt-to-income ratio?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-en-1791/' },
    { label: 'Chase: What is the 28/36 rule? (worked example)', url: 'https://chase.com/personal/mortgage/education/buying-a-home/28-36-rule' },
  ],
  assumptions: [
    'Income is gross (before tax) household income; monthly debts are minimum payments on car, student and personal loans, credit cards and child support, not rent.',
    'Housing cost = principal and interest + property tax + home insurance + HOA + mortgage insurance when the down payment is under 20%.',
    'The 28/36 rule is a traditional lender guideline; Fannie Mae\'s own limit is 36% of income for manually underwritten loans and up to 50% through its automated system, so a lender may approve more. The FHA 31/43 option is a common benchmark for FHA loans; FHA lenders often approve higher ratios.',
    'The cautious 25/33 option is our own budget cushion, not a lender rule.',
  ],
  method: [
    'Monthly income = annual income / 12. Housing limit = the smaller of front-end % x income and back-end % x income minus your monthly debts.',
    'For a home price P with down payment D, housing cost = f x (P - D) + tax% x P / 12 + insurance / 12 + HOA + PMI rate x (P - D) / 12 if D is under 20% of P, where f = r / (1 - (1 + r)^-n).',
    'The affordable price is the P at which that cost equals the housing limit, solved directly (it is a straight line in P).',
  ],
  faq: [
    { q: 'What is the 28/36 rule?', a: 'It says to spend no more than 28% of your gross monthly income on housing (mortgage, tax and insurance) and no more than 36% on all debts including housing. On $6,000 a month that is $1,680 for housing and $2,160 for all debts.' },
    { q: 'Can I get approved for more than this?', a: 'Often yes. Fannie Mae allows a total debt-to-income ratio of up to 50% through its automated underwriting, and FHA loans often go above 43%. But approval is not the same as comfort; the 28/36 and cautious options leave room for savings, repairs and emergencies.' },
    { q: 'How much does my down payment change what I can afford?', a: 'Every dollar of down payment adds a dollar to the price without raising your payment, and reaching 20% removes mortgage insurance. It does not change the income-based payment limit itself.' },
  ],
  guide: 'Lenders judge affordability mainly by your debt-to-income ratio (DTI): your monthly debt payments divided by your gross monthly income. The front-end ratio counts only housing costs (principal, interest, property tax, insurance, HOA dues and mortgage insurance). The back-end ratio adds your other debts such as car loans, student loans and minimum credit card payments.\n\nThe long-standing guideline for conventional loans is 28/36: housing up to 28% of gross income and all debts up to 36%. Fannie Mae\'s maximum for manually underwritten loans is also 36% total, though it allows more with strong credit and reserves or through its automated system. FHA loans use 31/43. This calculator works out the monthly housing cost each rule allows, takes the smaller of the two limits, and finds the home price whose full monthly cost matches it at your rate, term, down payment, tax rate and insurance.\n\nTreat the result as a ceiling, not a target. Closing costs, moving, furniture, maintenance (often 1% of the home\'s value a year) and an emergency fund all come out of the same budget. The cautious 25/33 option shows a price that leaves more breathing room, which many buyers find easier to live with than the maximum a lender will approve.',
};

export const INPUTS = [
  { id: 'income', label: 'Annual household income (before tax)', type: 'money', default: 100000, min: 0, step: 1000, main: true },
  { id: 'debts', label: 'Monthly debt payments', type: 'money', default: 400, min: 0, step: 50, help: 'Car, student and personal loans, minimum credit card payments. Not rent.' },
  { id: 'down', label: 'Down payment', type: 'money', default: 60000, min: 0, step: 1000 },
  { id: 'rate', label: 'Interest rate (yearly)', type: 'percent', default: 6.5, min: 0, max: 20, step: 0.125 },
  { id: 'term', label: 'Loan term', type: 'select', default: '30', options: [{ value: '30', label: '30 years' }, { value: '20', label: '20 years' }, { value: '15', label: '15 years' }] },
  { id: 'rule', label: 'Affordability rule', type: 'select', default: '28/36', options: [
    { value: '28/36', label: 'Conventional 28/36 (standard)' }, { value: '25/33', label: 'Cautious 25/33 (more room in your budget)' }, { value: '31/43', label: 'FHA 31/43' }] },
  { id: 'taxPct', label: 'Property tax (% of price per year)', type: 'percent', default: 1.1, min: 0, max: 10, step: 0.05 },
  { id: 'insurance', label: 'Home insurance (per year)', type: 'money', default: 1500, min: 0, step: 100 },
  { id: 'hoa', label: 'HOA fee (per month)', type: 'money', default: 0, min: 0, step: 10, advanced: true },
  { id: 'pmiRate', label: 'Mortgage insurance rate (% of loan per year)', type: 'percent', default: 0.5, min: 0, max: 5, step: 0.05, advanced: true, help: 'Added when the down payment is under 20%.' },
];

/** Affordable price for a monthly housing budget M. */
export function priceFor({ M, down, r, n, taxPct, insurance, hoa, pmiRate }) {
  const f = payFactor(r, n), t = taxPct / 100 / 12, m = pmiRate / 100 / 12;
  const fixed = insurance / 12 + hoa;
  const noPmi = (M - fixed + f * down) / (f + t);
  if (noPmi <= 0) return { price: Math.max(0, down), pmi: false }; // budget does not cover fixed costs
  if (down >= 0.2 * noPmi - 1e-9) return { price: Math.max(down, noPmi), pmi: false };
  const withPmi = (M - fixed + (f + m) * down) / (f + t + m);
  if (down < 0.2 * withPmi) return { price: Math.max(down, withPmi), pmi: true };
  return { price: down / 0.2, pmi: false }; // between the two: the price at exactly 20% down
}

export function calculate(v) {
  const income = Math.max(0, num(v.income));
  const debts = Math.max(0, num(v.debts));
  const down = Math.max(0, num(v.down));
  const rule = RULES[v.rule] || RULES['28/36'];
  const r = Math.max(0, num(v.rate, 6.5)) / 100 / 12, n = (Number(v.term) || 30) * 12;
  const taxPct = Math.max(0, num(v.taxPct, 1.1)), insurance = Math.max(0, num(v.insurance)), hoa = Math.max(0, num(v.hoa)), pmiRate = Math.max(0, num(v.pmiRate, 0.5));
  const monthly = income / 12;
  const frontLimit = rule.front * monthly;
  const backLimit = rule.back * monthly - debts;
  const M = Math.max(0, Math.min(frontLimit, backLimit));
  const { price, pmi } = priceFor({ M, down, r, n, taxPct, insurance, hoa, pmiRate });
  const loan = Math.max(0, price - down);
  const pi = loan * payFactor(r, n);
  const tax = price * taxPct / 100 / 12;
  const pmiMonthly = pmi ? loan * pmiRate / 100 / 12 : 0;
  const total = pi + tax + insurance / 12 + hoa + pmiMonthly;

  // The other rules, for comparison.
  const alt = Object.entries(RULES).filter(([k]) => RULES[k] !== rule).map(([, ru]) => {
    const MM = Math.max(0, Math.min(ru.front * monthly, ru.back * monthly - debts));
    return { label: ru.label, price: priceFor({ M: MM, down, r, n, taxPct, insurance, hoa, pmiRate }).price };
  });

  const lines = [
    { id: 'principal_interest', label: 'Principal & interest', amount: pi, kind: 'info' },
    { id: 'property_tax', label: 'Property tax (monthly)', amount: tax, kind: 'info' },
    { id: 'home_insurance', label: 'Home insurance (monthly)', amount: insurance / 12, kind: 'info' },
  ];
  if (hoa > 0) lines.push({ id: 'hoa', label: 'HOA (monthly)', amount: hoa, kind: 'info' });
  if (pmi) lines.push({ id: 'pmi', label: 'Mortgage insurance (monthly)', amount: pmiMonthly, kind: 'info' });
  lines.push(
    { id: 'monthly_housing', label: 'Monthly housing cost', amount: total, kind: 'loan' },
    { id: 'loan_amount', label: 'Loan amount', amount: loan, kind: 'info' },
    { id: 'down_payment', label: `Down payment (${price > 0 ? (down / price * 100).toFixed(1).replace(/\.0$/, '') : 0}%)`, amount: down, kind: 'info' },
    { id: 'front_ratio', label: 'Housing / income (front-end)', amount: monthly > 0 ? Math.round(total / monthly * 1000) / 10 : 0, unit: '%', kind: 'info' },
    { id: 'back_ratio', label: 'All debts / income (back-end)', amount: monthly > 0 ? Math.round((total + debts) / monthly * 1000) / 10 : 0, unit: '%', kind: 'info' },
  );
  for (const a of alt) lines.push({ id: `alt_${a.label.split(' ')[0].toLowerCase()}`, label: `With ${a.label}`, amount: a.price, kind: 'info' });

  const notes = [];
  notes.push(backLimit < frontLimit
    ? `Your other debts set the limit: ${Math.round(rule.back * 100)}% of income (${usd(rule.back * monthly)}) minus ${usd(debts)} of debts leaves ${usd(M)} a month for housing.`
    : `The housing limit of ${Math.round(rule.front * 100)}% of your gross monthly income (${usd(frontLimit)}) sets the budget.`);
  if (pmi) notes.push('Your down payment is under 20% of this price, so mortgage insurance is included in the monthly cost.');
  if (M <= 0) notes.push('Your debts already use up the allowed share of your income, so this rule leaves no room for a mortgage.');

  return {
    headline: { label: 'Home price you can afford', amount: price },
    gross: null,
    lines,
    summary: `With ${usd(income)} of income and ${usd(down)} down, the ${rule.label} rule points to a home of about ${usd(price)}, costing ${usd(total)} a month.`,
    notes,
  };
}
