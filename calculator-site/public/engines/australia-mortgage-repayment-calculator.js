// Australia home loan repayment calculator: monthly, fortnightly or weekly repayments, principal & interest or an
// interest-only period, total interest and a yearly balance table. Interest compounds at the repayment frequency,
// as the Moneysmart (ASIC) mortgage calculator assumes.

const aud = (x, d = 0) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x, def = 0) => { const n = Number(x); return Number.isFinite(n) ? n : def; };
const payment = (P, r, n) => (!(n > 0) || !(P > 0)) ? 0 : r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));

const FREQ = {
  monthly: { k: 12, name: 'monthly', label: 'Monthly repayment' },
  fortnightly: { k: 26, name: 'fortnightly', label: 'Fortnightly repayment' },
  weekly: { k: 52, name: 'weekly', label: 'Weekly repayment' },
  halfmonthly: { k: 26, name: 'fortnightly', label: 'Fortnightly repayment (half monthly)', half: true },
};

export const META = {
  id: 'australia-mortgage-repayment-calculator',
  category: 'mortgages-and-loans',
  title: 'Australia Mortgage Repayment Calculator',
  short: 'AU home loan repayments',
  country: 'AU',
  lang: 'en',
  currency: 'AUD',
  year: '2027',
  periods: [],
  description: 'Work out monthly, fortnightly or weekly home loan repayments in Australia, with principal and interest or an interest-only period, and total interest.',
  checked: '2026-12-31',
  sources: [
    { label: 'Moneysmart (ASIC): Mortgage calculator and its assumptions', url: 'https://moneysmart.gov.au/home-loans/mortgage-calculator' },
  ],
  assumptions: [
    'The interest rate stays the same for the whole loan.',
    'Interest compounds at the same frequency as your repayments (monthly, fortnightly or weekly), as the Moneysmart calculator assumes. Lenders calculate interest daily, so their figures can differ by a few dollars.',
    'Fees such as establishment, monthly account or offset fees, and lenders mortgage insurance, are not included.',
    'With an interest-only period, principal and interest repayments start afterwards and repay the loan over the rest of the term.',
  ],
  method: [
    'Rate per repayment = yearly rate / number of repayments a year (12 monthly, 26 fortnightly, 52 weekly).',
    'Principal and interest repayment = L x i / (1 - (1 + i)^-n), where n = years of principal and interest repayments x repayments a year.',
    'During an interest-only period the repayment is L x i, so the balance does not fall.',
    'The "half monthly" option pays half of the monthly repayment every fortnight, which adds about one extra monthly repayment a year and finishes the loan early.',
  ],
  faq: [
    { q: 'Are fortnightly repayments cheaper?', a: 'A true fortnightly repayment (the loan spread over 26 repayments a year) saves only a little interest. The big saving comes from paying half your monthly repayment every fortnight: 26 halves add up to 13 monthly repayments a year, which can take years off a 30-year loan.' },
    { q: 'How much is an interest-only repayment?', a: 'It is the loan times the rate divided by the number of repayments a year. On $500,000 at 6.5% that is about $2,708 a month. Your balance does not fall, and repayments jump when the interest-only period ends.' },
    { q: 'What happens after an interest-only period?', a: 'You start repaying principal over the years left in the term, so the repayment is higher than if you had paid principal and interest from the start. On $600,000 at 6% over 30 years with 5 years interest-only, monthly repayments go from $3,000 to about $3,866.' },
  ],
  guide: 'Most Australian home loans are principal and interest: each repayment covers the interest charged since the last one and pays down part of the loan, so the balance reaches zero at the end of the term, usually 30 years. You can usually choose monthly, fortnightly or weekly repayments. Spreading the same yearly amount more often saves only a little interest, but paying half your monthly repayment every fortnight adds the equivalent of a 13th monthly repayment each year and shortens the loan noticeably.\n\nInterest-only loans charge just the interest for a set period, typically up to five years, after which the loan switches to principal and interest over the remaining term. Repayments are lower at first but jump when the interest-only period ends, and you pay more interest overall because the balance stays high for longer. They are common for investors and are assessed more strictly by lenders.\n\nThis calculator follows the approach of the government\'s Moneysmart calculator, with interest compounding at the repayment frequency and a rate that does not change. Real loans charge interest daily and rates move with the cash rate, so use the results to compare options, then check exact figures with your lender, including fees and any lenders mortgage insurance if your deposit is under 20%.',
};

export const INPUTS = [
  { id: 'loan', label: 'Loan amount', type: 'money', default: 600000, min: 0, step: 5000, main: true },
  { id: 'rate', label: 'Interest rate (yearly)', type: 'percent', default: 6, min: 0, max: 20, step: 0.01 },
  { id: 'term', label: 'Loan term (years)', type: 'number', default: 30, min: 1, max: 40, step: 1 },
  { id: 'frequency', label: 'Repayment frequency', type: 'select', default: 'monthly', options: [
    { value: 'monthly', label: 'Monthly' }, { value: 'fortnightly', label: 'Fortnightly' }, { value: 'weekly', label: 'Weekly' },
    { value: 'halfmonthly', label: 'Fortnightly, half the monthly repayment' }] },
  { id: 'type', label: 'Repayment type', type: 'select', default: 'pi', options: [{ value: 'pi', label: 'Principal and interest' }, { value: 'io', label: 'Interest-only period, then principal and interest' }] },
  { id: 'ioYears', label: 'Interest-only period (years)', type: 'number', default: 5, min: 0, max: 15, step: 1, help: 'Used only for the interest-only option.' },
];

export function calculate(v) {
  const L = Math.max(0, num(v.loan));
  const R = Math.max(0, num(v.rate, 6)) / 100;
  const years = Math.min(40, Math.max(1, Math.round(num(v.term, 30)) || 30));
  const f = FREQ[v.frequency] || FREQ.monthly;
  const io = v.type === 'io' ? Math.min(years - 1, Math.max(0, Math.round(num(v.ioYears, 5)))) : 0;
  const i = R / f.k;
  const ioPay = L * i;
  const piYears = years - io;
  const piPay = f.half ? payment(L, R / 12, piYears * 12) / 2 : payment(L, i, piYears * f.k);
  const ioCount = io * f.k;

  let bal = L, totalInterest = 0, count = 0, yi = 0, yp = 0;
  const rows = [];
  const maxCount = years * f.k;
  while (bal > 1e-7 && count < maxCount) {
    const interest = bal * i;
    const pay = count < ioCount ? ioPay : piPay;
    const principal = Math.min(bal, Math.max(0, pay - interest));
    bal -= principal; totalInterest += interest; yi += interest; yp += principal; count++;
    if (count % f.k === 0 || bal <= 1e-7) { rows.push([String(rows.length + 1), aud(yi), aud(yp), aud(Math.max(0, bal))]); yi = 0; yp = 0; }
  }
  const head = io > 0 ? ioPay : piPay;
  const lines = [];
  if (io > 0) lines.push({ id: 'io_repayment', label: `Interest-only repayment (first ${io} years)`, amount: ioPay, kind: 'loan' });
  lines.push({ id: 'pi_repayment', label: io > 0 ? `Principal & interest repayment (after year ${io})` : f.label, amount: piPay, kind: io > 0 ? 'info' : 'loan' });
  lines.push(
    { id: 'total_interest', label: 'Total interest', amount: totalInterest, kind: 'info' },
    { id: 'total_repaid', label: `Total repaid (${count} repayments)`, amount: L + totalInterest, kind: 'info' },
    { id: 'payoff_years', label: 'Loan paid off in', amount: Math.round(count / f.k * 10) / 10, unit: 'years', kind: 'info' },
  );
  const notes = [];
  if (io > 0) notes.push(`After the interest-only period your ${f.name} repayment rises from ${aud(ioPay)} to ${aud(piPay)}, because the full loan is repaid over the remaining ${piYears} years.`);
  if (f.half) notes.push(`Paying half the monthly repayment every fortnight clears the loan in about ${(count / 26).toFixed(1)} years instead of ${years}.`);
  return {
    headline: { label: io > 0 ? `${f.label.replace(' (half monthly)', '')}, interest-only` : f.label, amount: head },
    gross: null,
    lines,
    summary: io > 0
      ? `You repay about ${aud(ioPay)} ${f.name} for ${io} years, then ${aud(piPay)}, and pay ${aud(totalInterest)} in interest on a ${aud(L)} loan.`
      : `You repay about ${aud(piPay)} ${f.name} on a ${aud(L)} loan and pay ${aud(totalInterest)} in interest over ${(count / f.k).toFixed(1).replace(/\.0$/, '')} years.`,
    notes,
    table: { title: 'Loan balance by year', columns: ['Year', 'Interest', 'Principal', 'Balance'], rows },
  };
}
