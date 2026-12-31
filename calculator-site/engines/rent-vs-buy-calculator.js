// US rent vs buy calculator: compares the net cost of buying a home (cash paid, minus home equity on sale and investment gains)
// with the net cost of renting (rent paid, minus investment gains on the cash a renter keeps), month by month.

const usd = (x, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x, def = 0) => { const n = Number(x); return Number.isFinite(n) ? n : def; };
const payment = (P, r, n) => (!(n > 0) || !(P > 0)) ? 0 : r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));

export const META = {
  id: 'rent-vs-buy-calculator',
  category: 'mortgages-and-loans',
  title: 'Rent vs Buy Calculator: Is It Cheaper to Rent or Buy?',
  short: 'Rent vs buy',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Compare the true cost of renting and buying a home over the years you plan to stay, including equity, rising rents, home value and lost investment returns.',
  checked: '2026-12-31',
  sources: [
    { label: 'HelpWithMyBank.gov (OCC): PMI removal rules', url: 'https://helpwithmybank.gov/help-topics/mortgages-home-equity/private-mortgage-insurance/pmi-removal.html' },
  ],
  assumptions: [
    'Both households start with the same cash: the down payment plus buying costs. The renter invests it instead.',
    'Each month, whoever pays less for housing invests the difference, so both spend the same amount and the comparison is fair.',
    'Property tax and maintenance are a percentage of the home\'s value, and insurance rises with the home\'s value. Rent rises once a year.',
    'Investment returns compound monthly at the yearly rate you enter, before tax. Mortgage interest and property tax deductions, tax on investment gains and tax on a home sale gain are left out.',
    'PMI is charged when the down payment is under 20% until the scheduled balance reaches 78% of the price or the loan\'s midpoint.',
  ],
  method: [
    'Buying: you pay the down payment and buying costs, then each month principal and interest, PMI, property tax, insurance and maintenance. At the end you sell for the home value minus selling costs and repay the remaining loan.',
    'Renting: you pay rent, rising each year by the rent increase you enter, and invest the down payment and buying costs.',
    'Net cost = everything paid out minus what you have at the end that you did not have at the start (home equity after selling and investment gains).',
    'The break-even year is the first year in which buying leaves you better off than renting.',
  ],
  faq: [
    { q: 'How long do I need to stay to make buying worth it?', a: 'Often five years or more, because buying and selling costs (typically 2% to 5% to buy and 5% to 6% to sell) take years of equity growth to recover. The break-even year here shows it for your numbers.' },
    { q: 'Is renting throwing money away?', a: 'Not necessarily. Much of an early mortgage payment is interest, and owners also pay tax, insurance and maintenance. A renter who invests the down payment and any monthly difference can end up ahead, especially over short stays.' },
    { q: 'What matters most in the result?', a: 'How long you stay, the gap between home price growth and investment returns, and the price-to-rent ratio. Try changing appreciation and investment return to see how sensitive the answer is.' },
  ],
  guide: 'Comparing rent with a mortgage payment alone is misleading. Owners pay property tax, insurance, maintenance and, early in a loan, mostly interest, plus large one-off costs to buy and later to sell. Renters avoid those, but miss out on paying down a loan and on any rise in the home\'s value. The fair comparison looks at your net worth at the end under each choice.\n\nThis calculator gives both households the same starting cash, the down payment plus buying costs, and the same monthly budget. The buyer spends the cash on the home; the renter invests it. Each month, whoever has the lower housing bill invests the difference. At the end the buyer sells, pays selling costs and repays the loan, and we compare what each has left. The net cost of each option is what it cost you after counting those gains, and the break-even year shows how long you need to stay for buying to win.\n\nThe answer depends heavily on assumptions you cannot know for sure: how fast home prices and rents rise and what your investments earn. Try a few combinations. If buying only wins under optimistic appreciation, or only after many years, renting may be the safer choice for now.',
};

export const INPUTS = [
  { id: 'price', label: 'Home price', type: 'money', default: 400000, min: 0, step: 5000, main: true },
  { id: 'rent', label: 'Monthly rent for a similar home', type: 'money', default: 2200, min: 0, step: 50 },
  { id: 'years', label: 'Years you plan to stay', type: 'number', default: 10, min: 1, max: 30, step: 1 },
  { id: 'downPct', label: 'Down payment (% of price)', type: 'percent', default: 20, min: 0, max: 100, step: 1 },
  { id: 'rate', label: 'Mortgage rate (yearly)', type: 'percent', default: 6.5, min: 0, max: 20, step: 0.125 },
  { id: 'term', label: 'Loan term', type: 'select', default: '30', options: [{ value: '30', label: '30 years' }, { value: '20', label: '20 years' }, { value: '15', label: '15 years' }] },
  { id: 'appreciation', label: 'Home value growth (per year)', type: 'percent', default: 3, min: -10, max: 20, step: 0.5 },
  { id: 'rentGrowth', label: 'Rent increase (per year)', type: 'percent', default: 3, min: -10, max: 20, step: 0.5 },
  { id: 'investReturn', label: 'Investment return (per year)', type: 'percent', default: 5, min: -10, max: 20, step: 0.5 },
  { id: 'taxPct', label: 'Property tax (% of value per year)', type: 'percent', default: 1.1, min: 0, max: 10, step: 0.05, advanced: true },
  { id: 'maintPct', label: 'Maintenance (% of value per year)', type: 'percent', default: 1, min: 0, max: 10, step: 0.25, advanced: true },
  { id: 'insurance', label: 'Home insurance (per year)', type: 'money', default: 1500, min: 0, step: 100, advanced: true },
  { id: 'buyCostPct', label: 'Buying costs (% of price)', type: 'percent', default: 3, min: 0, max: 10, step: 0.5, advanced: true },
  { id: 'sellCostPct', label: 'Selling costs (% of sale price)', type: 'percent', default: 6, min: 0, max: 15, step: 0.5, advanced: true },
  { id: 'pmiRate', label: 'PMI rate (% of loan per year)', type: 'percent', default: 0.5, min: 0, max: 5, step: 0.05, advanced: true },
];

/** Year-by-year simulation; returns one entry per year (1..maxYears). */
export function simulate(v, maxYears = 30) {
  const P = Math.max(0, num(v.price));
  const R0 = Math.max(0, num(v.rent));
  const D = P * Math.min(100, Math.max(0, num(v.downPct, 20))) / 100;
  const L = P - D;
  const r = Math.max(0, num(v.rate, 6.5)) / 100 / 12;
  const n = (Number(v.term) || 30) * 12;
  const g = num(v.appreciation, 3) / 100, rg = num(v.rentGrowth, 3) / 100, inv = num(v.investReturn, 5) / 100;
  const tax = Math.max(0, num(v.taxPct, 1.1)) / 100, maint = Math.max(0, num(v.maintPct, 1)) / 100, ins = Math.max(0, num(v.insurance));
  const buyCost = P * Math.max(0, num(v.buyCostPct, 3)) / 100, sell = Math.max(0, num(v.sellCostPct, 6)) / 100;
  const pmiMonthly = P > 0 && L / P > 0.8 + 1e-12 ? L * Math.max(0, num(v.pmiRate, 0.5)) / 100 / 12 : 0;
  const A = payment(L, r, n);
  const j = Math.pow(1 + inv, 1 / 12) - 1;
  const C = D + buyCost;

  let bal = L, portR = C, portB = 0, paidBuy = C, paidRent = 0, contribR = 0, contribB = 0, interestPaid = 0;
  const out = [];
  for (let y = 1; y <= maxYears; y++) {
    const vStart = P * Math.pow(1 + g, y - 1);
    const rent = R0 * Math.pow(1 + rg, y - 1);
    const fixedMonthly = (vStart * (tax + maint) + ins * Math.pow(1 + g, y - 1)) / 12;
    for (let k = 1; k <= 12; k++) {
      const m = (y - 1) * 12 + k;
      let pi = 0, pmi = 0;
      if (bal > 1e-9 && m <= n) {
        if (pmiMonthly > 0 && bal > 0.78 * P + 1e-9 && m <= n / 2) pmi = pmiMonthly;
        const interest = bal * r; pi = Math.min(A, bal + interest); bal -= pi - interest; interestPaid += interest;
      }
      const own = pi + pmi + fixedMonthly;
      portR *= 1 + j; portB *= 1 + j;
      if (own > rent) { portR += own - rent; contribR += own - rent; } else { portB += rent - own; contribB += rent - own; }
      paidBuy += own; paidRent += rent;
    }
    const value = P * Math.pow(1 + g, y);
    const equity = value * (1 - sell) - Math.max(0, bal);
    const nwBuy = equity + portB, nwRent = portR;
    const outlay = paidBuy + contribB; // = C + sum of max(own, rent), same for both households
    out.push({ year: y, value, balance: Math.max(0, bal), equity, nwBuy, nwRent, netBuy: outlay - nwBuy, netRent: outlay - nwRent,
      paidBuy, paidRent, gainsR: portR - C - contribR, gainsB: portB - contribB, interestPaid, rent });
  }
  return { rows: out, C, A, D, L, pmiMonthly };
}

export function calculate(v) {
  const Y = Math.min(30, Math.max(1, Math.round(num(v.years, 10)) || 10));
  const { rows, C, A, pmiMonthly } = simulate(v, 30);
  const e = rows[Y - 1];
  const be = rows.find((x) => x.nwBuy >= x.nwRent);
  const diff = e.netRent - e.netBuy; // positive = buying is cheaper
  const lines = [
    { id: 'net_cost_buy', label: `Net cost of buying (${Y} years)`, amount: e.netBuy, kind: 'info' },
    { id: 'net_cost_rent', label: `Net cost of renting (${Y} years)`, amount: e.netRent, kind: 'info' },
    { id: 'break_even', label: 'Buying breaks even', amount: be ? be.year : 0, unit: be ? (be.year === 1 ? 'year' : 'years') : 'not within 30 years', kind: 'info' },
    { id: 'monthly_pi', label: 'Mortgage payment (P&I, monthly)', amount: A, kind: 'info' },
    { id: 'upfront', label: 'Down payment and buying costs', amount: C, kind: 'info' },
    { id: 'owner_costs', label: 'Total paid as owner (incl. upfront)', amount: e.paidBuy, kind: 'info' },
    { id: 'rent_paid', label: 'Total rent paid', amount: e.paidRent, kind: 'info' },
    { id: 'home_value', label: `Home value after ${Y} years`, amount: e.value, kind: 'info' },
    { id: 'equity', label: 'Equity after selling costs and loan', amount: e.equity, kind: 'info' },
    { id: 'renter_gains', label: 'Renter\'s investment gains', amount: e.gainsR, kind: 'info' },
  ];
  if (e.gainsB > 0.005) lines.push({ id: 'buyer_gains', label: 'Buyer\'s investment gains', amount: e.gainsB, kind: 'info' });
  if (pmiMonthly > 0) lines.push({ id: 'pmi', label: 'PMI (monthly, until 78% of price)', amount: pmiMonthly, kind: 'info' });
  const notes = [];
  if (!(num(v.rent) > 0)) notes.push('Enter the monthly rent for a similar home to compare.');
  notes.push(be ? `Buying comes out ahead from year ${be.year} onwards with these assumptions.` : 'With these assumptions buying does not come out ahead within 30 years.');
  const better = diff >= 0 ? 'Buying' : 'Renting';
  return {
    headline: { label: `${better} saves you`, amount: Math.abs(diff) },
    gross: null,
    lines,
    summary: `Over ${Y} years buying costs you ${usd(e.netBuy)} and renting ${usd(e.netRent)} after equity and investment gains, so ${better.toLowerCase()} is ${usd(Math.abs(diff))} cheaper.`,
    notes,
    table: {
      title: 'Net worth by year: buy vs rent',
      columns: ['Year', 'Home value', 'Loan balance', 'Buyer net worth', 'Renter net worth'],
      rows: rows.slice(0, Math.max(Y, be ? be.year : 0, 1)).slice(0, 30).map((x) => [String(x.year), usd(x.value), usd(x.balance), usd(x.nwBuy), usd(x.nwRent)]),
    },
  };
}
