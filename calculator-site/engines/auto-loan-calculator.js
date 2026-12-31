// US auto loan calculator: price, trade-in, amount owed on the trade-in, down payment, rebate, sales tax and fees,
// monthly payment, total interest and total cost. Pure ES module, no imports.

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const payment = (P, i, n) => (n <= 0 ? 0 : i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n)));

export const META = {
  id: 'auto-loan-calculator',
  category: 'mortgages-and-loans',
  title: 'Auto Loan Calculator (US) with Trade-In, Tax and Fees',
  short: 'Auto loan',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Car loan monthly payment with trade-in, amount still owed, down payment, rebate, state sales tax and fees, plus total interest and total cost.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Auto Loan Calculator (independent check; explains trade-in and rebate tax rules)', url: 'https://www.calculator.net/auto-loan-calculator.html' },
  ],
  assumptions: [
    'Interest is charged monthly at the yearly rate divided by 12, with equal monthly payments.',
    'Sales tax is worked out on the price less the trade-in value when you choose that option (most states); some states, such as California, tax the full price.',
    'A cash rebate lowers the amount you borrow but not the taxable price, because many states tax the price before rebates.',
    'If you owe more on your trade-in than it is worth, the difference is added to the new loan.',
    'Fees are title, registration, documentation and other dealer fees, entered as one amount.',
  ],
  method: [
    'Sales tax = tax rate x (vehicle price - trade-in value), or x the full price if your state does not credit trade-ins.',
    'Amount financed = price - rebate - down payment - trade-in value + amount still owed on the trade-in, plus tax and fees if you finance them.',
    'Monthly payment = amount financed x r / (1 - (1 + r) to the power of minus the number of months), where r is the yearly rate / 12.',
    'Total cost = price - rebate + sales tax + fees + total interest, the same definition Calculator.net uses.',
  ],
  faq: [
    { q: 'Does a trade-in lower the sales tax?', a: 'In most states, yes: you pay sales tax only on the difference between the new car price and your trade-in. A few states, including California, tax the full price. Pick the option for your state.' },
    { q: 'What happens if I owe more than my trade-in is worth?', a: 'The shortfall, called negative equity, is usually added to the new loan. You then pay interest on it too, which is why the calculator warns you when this happens.' },
    { q: 'Should I roll tax and fees into the loan?', a: 'Financing them lowers what you pay at the dealership but you pay interest on them for the whole loan. Paying them upfront is cheaper overall.' },
  ],
  guide: 'Buying a car with a loan involves more than the sticker price. The amount you borrow is the price, minus any rebate, down payment and trade-in, plus whatever you still owe on the car you are trading in. Sales tax, title and registration fees are added either to what you pay upfront or to the loan.\n\nSales tax rules differ by state. Most states charge tax only on the price after the trade-in, which can save hundreds of dollars, but some charge it on the full price. Rebates are taxable in many states, so this calculator taxes the price before the rebate. Check your state rules or the dealer worksheet if you want an exact match.\n\nThe loan term has a big effect on cost. A 72 or 84 month loan lowers the payment but adds interest and makes it more likely you will owe more than the car is worth for longer. Compare a few terms with the What if tool, and look at total interest as well as the monthly payment. The rate a lender offers depends on your credit score, the age of the car and the term, so get quotes from a bank or credit union before you visit the dealer.\n\nThe result is an estimate for comparison. Your contract will show the exact amount financed, finance charge and APR, which can include fees not entered here.',
};

export const INPUTS = [
  { id: 'price', label: 'Vehicle price', type: 'money', default: 50000, min: 0, step: 500, main: true },
  { id: 'termMonths', label: 'Loan term (months)', type: 'number', default: 60, min: 1, max: 120, step: 12 },
  { id: 'rate', label: 'Interest rate (APR)', type: 'percent', default: 5, min: 0, max: 40, step: 0.05 },
  { id: 'down', label: 'Down payment', type: 'money', default: 10000, min: 0, step: 500 },
  { id: 'tradeIn', label: 'Trade-in value', type: 'money', default: 0, min: 0, step: 500 },
  { id: 'owed', label: 'Amount owed on trade-in', type: 'money', default: 0, min: 0, step: 500 },
  { id: 'salesTax', label: 'Sales tax rate', type: 'percent', default: 7, min: 0, max: 15, step: 0.025 },
  { id: 'fees', label: 'Title, registration and other fees', type: 'money', default: 2600, min: 0, step: 50 },
  { id: 'taxMethod', label: 'Sales tax is charged on', type: 'select', default: 'after_trade', options: [
    { value: 'after_trade', label: 'Price minus trade-in (most states)' },
    { value: 'full', label: 'Full price (e.g. California)' }] },
  { id: 'includeTaxFees', label: 'Add tax and fees to the loan', type: 'checkbox', default: false },
  { id: 'rebate', label: 'Cash rebate or incentive', type: 'money', default: 0, min: 0, step: 250, advanced: true },
];

export function calculate(v) {
  const price = Math.max(0, num(v.price));
  const n = Math.max(0, Math.round(num(v.termMonths)));
  const r = Math.max(0, num(v.rate)) / 100;
  const down = Math.max(0, num(v.down));
  const trade = Math.max(0, num(v.tradeIn));
  const owed = Math.max(0, num(v.owed));
  const rebate = Math.max(0, num(v.rebate));
  const fees = Math.max(0, num(v.fees));
  const taxable = Math.max(0, price - (v.taxMethod === 'full' ? 0 : trade));
  const tax = taxable * Math.max(0, num(v.salesTax)) / 100;
  const inc = !!v.includeTaxFees;
  const rawLoan = price - rebate - down - trade + owed + (inc ? tax + fees : 0);
  const loan = Math.max(0, rawLoan);
  const i = r / 12;
  const pay = payment(loan, i, n);
  const totalPay = pay * n;
  const interest = Math.max(0, totalPay - loan);
  const upfront = down + (inc ? 0 : tax + fees) + (rawLoan < 0 ? rawLoan : 0);
  const totalCost = price - rebate + tax + fees + interest;
  const notes = [];
  if (owed > trade) notes.push(`You owe ${fmt(owed - trade)} more on your trade-in than it is worth; that amount is added to the new loan (it is not counted in the total cost of this car).`);
  if (rawLoan < 0) notes.push('Your down payment and trade-in cover the whole price, so there is nothing to borrow.');
  if (n > 72) notes.push('Loans longer than 72 months cost much more interest and you may owe more than the car is worth for years.');
  if (n === 0) notes.push('Enter a loan term in months to see the payment.');
  return {
    headline: { label: 'Monthly payment', amount: pay },
    currency: 'USD',
    gross: totalCost > 0 ? totalCost : null,
    lines: [
      { id: 'payment', label: 'Monthly payment', amount: pay, kind: 'info' },
      { id: 'loan', label: 'Amount financed', amount: loan, kind: 'info' },
      { id: 'price_net', label: 'Vehicle price after rebate', amount: price - rebate, kind: 'other' },
      { id: 'sales_tax', label: 'Sales tax', amount: tax, kind: 'tax' },
      { id: 'fees', label: 'Fees', amount: fees, kind: 'other' },
      { id: 'interest', label: 'Total interest', amount: interest, kind: 'loan' },
      { id: 'upfront', label: 'Paid upfront', amount: upfront, kind: 'info' },
      { id: 'total_payments', label: `Total of ${n} payments`, amount: totalPay, kind: 'info' },
      { id: 'total_cost', label: 'Total cost (price, tax, fees, interest)', amount: totalCost, kind: 'info' },
    ],
    summary: `You pay ${fmt(pay)} a month for ${n} months on ${fmt(loan)} borrowed, with ${fmt(interest)} of interest; the car costs ${fmt(totalCost)} in total including tax and fees.`,
    notes,
    table: scheduleTable(loan, i, n, pay),
  };
}

function scheduleTable(P, i, n, pay) {
  if (!(n > 0) || !(P > 0)) return undefined;
  const rows = []; let bal = P, yi = 0, yp = 0;
  for (let k = 1; k <= n; k++) {
    const int = bal * i; const prin = Math.min(bal, pay - int); bal = Math.max(0, bal - prin); yi += int; yp += prin;
    if (k % 12 === 0 || k === n) { rows.push([String(Math.ceil(k / 12)), fmt(yi), fmt(yp), fmt(k === n ? 0 : bal)]); yi = 0; yp = 0; }
  }
  return { title: 'Loan schedule by year', columns: ['Year', 'Interest', 'Principal', 'Balance'], rows };
}
