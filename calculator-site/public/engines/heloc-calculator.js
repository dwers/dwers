// US HELOC calculator: available credit from a combined loan-to-value limit, interest-only payment during the draw
// period and the principal-and-interest payment during the repayment period.

const usd = (x, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x, def = 0) => { const n = Number(x); return Number.isFinite(n) ? n : def; };
const payment = (P, r, n) => (!(n > 0) || !(P > 0)) ? 0 : r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));

export const META = {
  id: 'heloc-calculator',
  category: 'mortgages-and-loans',
  title: 'HELOC Calculator: Credit Line and Payments',
  short: 'HELOC',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'See how much you can borrow with a home equity line of credit, the interest-only payment during the draw period and the payment once repayment starts.',
  checked: '2026-12-31',
  sources: [
    { label: 'CFPB: What you should know about home equity lines of credit (booklet)', url: 'https://files.consumerfinance.gov/f/documents/cfpb_heloc-booklet-web.pdf_202610.pdf' },
  ],
  assumptions: [
    'The amount you draw is taken at the start and stays outstanding for the whole draw period, with interest-only payments.',
    'After the draw period the balance is repaid in equal monthly principal and interest payments over the repayment period.',
    'The rate stays the same throughout. Most HELOCs have a variable rate (an index plus a margin), so real payments change when rates move.',
    'Closing costs, annual fees and minimum draw rules are not included.',
  ],
  method: [
    'Credit line = home value x maximum combined loan-to-value (CLTV) - mortgage balance.',
    'Draw-period payment (interest only) = amount drawn x yearly rate / 12.',
    'Repayment payment = B x r / (1 - (1 + r)^-n), with r = yearly rate / 12 and n = repayment years x 12.',
    'Total interest = draw-period interest payments + repayment payments - amount drawn.',
  ],
  faq: [
    { q: 'How much can I borrow with a HELOC?', a: 'Lenders usually cap your mortgage plus the HELOC at 80% to 90% of the home\'s value. On a $500,000 home with a $250,000 mortgage, an 85% limit gives $425,000 - $250,000 = $175,000 of credit.' },
    { q: 'Why does my payment jump after the draw period?', a: 'During the draw period many HELOCs only require interest. When repayment starts you also repay principal over 10 to 20 years. $50,000 at 8% costs $333 a month interest-only but $478 a month over a 15-year repayment period.' },
    { q: 'Is a HELOC rate fixed?', a: 'Usually not. Most HELOC rates are variable, tied to an index such as the prime rate plus a margin, so payments change when the index moves. Some lenders let you fix the rate on part of the balance.' },
  ],
  guide: 'A home equity line of credit lets you borrow against the part of your home you own outright. The lender sets a credit limit, usually so that your mortgage and the line together stay below 80% to 90% of the home\'s value, and you draw what you need, when you need it, during the draw period, often 10 years.\n\nDuring the draw period many lines only require interest on what you have borrowed, which keeps payments low. When the draw period ends, you can no longer borrow and the balance is repaid with principal and interest, often over 10 to 20 years, or in some plans as a lump sum. That switch can raise your payment sharply, so it is worth planning for the repayment payment from the start.\n\nThis calculator assumes you draw the amount you enter at the beginning and keep it outstanding until repayment starts, which shows the largest likely interest cost. Because most HELOC rates are variable, try a higher rate as well to see how a rise would affect you, and remember that your home secures the line: falling behind can put it at risk.',
};

export const INPUTS = [
  { id: 'homeValue', label: 'Home value', type: 'money', default: 500000, min: 0, step: 5000, main: true },
  { id: 'mortgage', label: 'Mortgage balance', type: 'money', default: 250000, min: 0, step: 5000 },
  { id: 'cltv', label: 'Lender\'s maximum combined loan-to-value', type: 'select', default: '85', options: [{ value: '80', label: '80%' }, { value: '85', label: '85%' }, { value: '90', label: '90%' }] },
  { id: 'draw', label: 'Amount you plan to draw', type: 'money', default: 50000, min: 0, step: 1000, help: 'Leave empty to use the full credit line.' },
  { id: 'rate', label: 'Interest rate (yearly)', type: 'percent', default: 8, min: 0, max: 25, step: 0.125 },
  { id: 'drawYears', label: 'Draw period (years)', type: 'number', default: 10, min: 0, max: 30, step: 1 },
  { id: 'repayYears', label: 'Repayment period (years)', type: 'number', default: 20, min: 1, max: 30, step: 1 },
];

export function calculate(v) {
  const value = Math.max(0, num(v.homeValue));
  const mortgage = Math.max(0, num(v.mortgage));
  const cltv = (Number(v.cltv) || 85) / 100;
  const line = Math.max(0, value * cltv - mortgage);
  const asked = Math.max(0, num(v.draw));
  const drawn = asked > 0 ? Math.min(asked, line) : line;
  const r = Math.max(0, num(v.rate, 8)) / 100 / 12;
  const dYears = Math.max(0, Math.round(num(v.drawYears, 10)));
  const rYears = Math.max(1, Math.round(num(v.repayYears, 20)) || 20);
  const io = drawn * r;
  const repay = payment(drawn, r, rYears * 12);
  const drawInterest = io * dYears * 12;
  const repayInterest = repay * rYears * 12 - drawn;
  const totalInterest = drawInterest + repayInterest;

  const lines = [
    { id: 'credit_line', label: `Available credit (${Math.round(cltv * 100)}% CLTV)`, amount: line, kind: 'info' },
    { id: 'drawn', label: 'Amount drawn', amount: drawn, kind: 'info' },
    { id: 'draw_payment', label: `Interest-only payment (years 1-${dYears})`, amount: io, kind: 'loan' },
    { id: 'repay_payment', label: `Repayment payment (${rYears} years)`, amount: repay, kind: 'info' },
    { id: 'draw_interest', label: 'Interest during draw period', amount: drawInterest, kind: 'info' },
    { id: 'total_interest', label: 'Total interest', amount: totalInterest, kind: 'info' },
    { id: 'total_paid', label: `Total of ${(dYears + rYears) * 12} payments`, amount: drawn + totalInterest, kind: 'info' },
    { id: 'equity', label: 'Your home equity before the HELOC', amount: Math.max(0, value - mortgage), kind: 'info' },
  ];
  const notes = [];
  if (asked > line) notes.push(`You asked to draw ${usd(asked)}, but at ${Math.round(cltv * 100)}% CLTV the line is only ${usd(line)}, so we used ${usd(line)}.`);
  if (line <= 0) notes.push(`Your mortgage is already at or above ${Math.round(cltv * 100)}% of the home's value, so there is no room for a HELOC at this limit.`);
  if (drawn > 0 && dYears > 0) notes.push(`When the draw period ends your payment rises from ${usd(io)} to ${usd(repay)} a month, unless you have paid down the balance.`);
  if (dYears === 0) lines.splice(2, 1);

  return {
    headline: { label: dYears > 0 ? 'Interest-only payment (draw period)' : 'Monthly repayment', amount: dYears > 0 ? io : repay },
    gross: null,
    lines,
    summary: `You can borrow up to ${usd(line)}. Drawing ${usd(drawn)} at ${num(v.rate, 8)}% costs about ${usd(io)} a month interest-only, then ${usd(repay)} a month for ${rYears} years, ${usd(totalInterest)} of interest in total.`,
    notes,
  };
}
