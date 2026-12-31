// Present value and future value calculator: lump sum and/or level payments (ordinary annuity or annuity due).
// Pure ES module. Standard time-value-of-money formulas with a rate per period and a number of periods.
const LOCALE = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'EUR', label: 'Euro (€)' },
  { value: 'CAD', label: 'Canadian dollar (C$)' }, { value: 'AUD', label: 'Australian dollar (A$)' },
];
const num = (x, d = 0) => { const n = Number(x); return Number.isFinite(n) ? n : d; };
const money = (x, cur) => new Intl.NumberFormat(LOCALE[cur] || 'en-US', { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);

/** Future value of a lump sum pv plus payments pmt over n periods at rate r per period. */
export function fv({ pv = 0, pmt = 0, rate = 0, n = 0, due = false }) {
  const r = rate / 100; const g = Math.pow(1 + r, n);
  const s = Math.abs(r) < 1e-12 ? n : ((g - 1) / r) * (due ? 1 + r : 1);
  return { lump: pv * g, ann: pmt * s, total: pv * g + pmt * s };
}
/** Present value of a future lump sum fvAmt plus payments pmt over n periods at rate r per period. */
export function pv({ fvAmt = 0, pmt = 0, rate = 0, n = 0, due = false }) {
  const r = rate / 100; const d = Math.pow(1 + r, -n);
  const a = Math.abs(r) < 1e-12 ? n : ((1 - d) / r) * (due ? 1 + r : 1);
  return { lump: fvAmt * d, ann: pmt * a, total: fvAmt * d + pmt * a };
}

export const META = {
  id: 'present-value-future-value-calculator',
  category: 'savings-and-investing',
  title: 'Present Value and Future Value Calculator (Lump Sum and Annuity)',
  short: 'PV / FV',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find the future value of money today or the present value of money later, for a lump sum and/or regular payments (ordinary annuity or annuity due).',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net future value calculator (independent check, results in page text)', url: 'https://www.calculator.net/future-value-calculator.html' },
    { label: 'Calculator.net present value calculator (independent check, results in page text)', url: 'https://www.calculator.net/present-value-calculator.html' },
  ],
  assumptions: [
    'The interest rate is the rate for one period (for example 0.5% a month for 6% a year paid monthly) and stays the same throughout.',
    'Payments are the same every period; an ordinary annuity pays at the end of each period, an annuity due at the start.',
    'No tax, fees or inflation are included.',
  ],
  method: [
    'Future value of a lump sum: FV = PV x (1 + r)^n.',
    'Future value of payments: FV = PMT x ((1 + r)^n - 1) / r, multiplied by (1 + r) for an annuity due.',
    'Present value of a lump sum: PV = FV / (1 + r)^n.',
    'Present value of payments: PV = PMT x (1 - (1 + r)^-n) / r, multiplied by (1 + r) for an annuity due.',
    'When both a lump sum and payments are entered, the two parts are added.',
  ],
  faq: [
    { q: 'What is the difference between present value and future value?', a: 'Future value is what money today grows to at a given rate. Present value works backwards: what a future amount is worth today, given what you could earn in the meantime.' },
    { q: 'What is an annuity due?', a: 'A series of payments made at the start of each period, such as rent. Each payment has one more period to earn interest, so its value is (1 + r) times that of an ordinary annuity.' },
    { q: 'How do I use a yearly rate with monthly periods?', a: 'Divide the yearly rate by 12 and multiply the years by 12. For 6% a year over 5 years paid monthly, enter 0.5% and 60 periods.' },
  ],
  guide: 'Present value and future value are two sides of the time value of money: a sum today can be invested to become a larger sum later, so a sum promised later is worth less today. These formulas sit behind savings plans, loan payments, pension and lottery choices and business investment decisions.\n\nChoose whether you want the future value or the present value. Enter a lump sum, a regular payment, or both, along with the interest rate for one period and the number of periods. Make sure the rate and the periods match: a yearly rate with years, or a monthly rate with months.\n\nFor regular payments, choose whether they come at the end of each period (an ordinary annuity, like most loan repayments and savings plans) or at the start (an annuity due, like rent or many leases). The schedule shows how the balance moves period by period. When finding the present value, it shows what happens if you invest that amount today and take each payment out as it falls due: the balance ends at exactly the lump sum you entered, which is a quick way to see that the answer is right.',
};

export const INPUTS = [
  { id: 'solve', label: 'Find', type: 'select', default: 'fv', options: [{ value: 'fv', label: 'Future value' }, { value: 'pv', label: 'Present value' }] },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES },
  { id: 'amount', label: 'Lump sum', type: 'money', default: 1000, min: 0, step: 100, main: true, help: 'The amount today when finding future value, or the amount needed later when finding present value.' },
  { id: 'payment', label: 'Payment each period', type: 'money', default: 0, min: 0, step: 10, help: 'Optional regular payment (annuity).' },
  { id: 'rate', label: 'Interest rate per period', type: 'percent', default: 6, min: -50, max: 100, step: 0.01 },
  { id: 'periods', label: 'Number of periods', type: 'number', default: 10, min: 0, max: 1200, step: 1 },
  { id: 'timing', label: 'Payments at', type: 'select', default: 'end', options: [{ value: 'end', label: 'End of each period (ordinary annuity)' }, { value: 'start', label: 'Start of each period (annuity due)' }] },
];

export function calculate(v) {
  const cur = LOCALE[v.currency] ? v.currency : 'USD';
  const amount = Math.max(0, num(v.amount)); const pmt = Math.max(0, num(v.payment));
  const rate = Math.max(-99, num(v.rate)); const n = Math.round(Math.max(0, Math.min(1200, num(v.periods)))); const due = v.timing === 'start';
  const r = rate / 100;
  const totalPmt = pmt * n;
  const lines = []; const rows = []; let headline; let summary;
  const step = Math.max(1, Math.ceil(n / 60));
  if (v.solve === 'pv') {
    const res = pv({ fvAmt: amount, pmt, rate, n, due });
    headline = { label: 'Present value', amount: res.total };
    lines.push(
      { id: 'pv_lump', label: 'Present value of the lump sum', amount: res.lump, kind: 'info' },
      { id: 'pv_payments', label: 'Present value of the payments', amount: res.ann, kind: 'info' },
      { id: 'total_payments', label: 'Total of payments', amount: totalPmt, kind: 'info' },
      { id: 'discount', label: 'Interest (discount)', amount: amount + totalPmt - res.total, kind: 'info' },
    );
    // schedule: invest the PV, take each payment out, end with the lump sum
    let b = res.total;
    for (let k = 1; k <= n; k++) {
      let paid = 0; if (due) { b -= pmt; paid = pmt; }
      const int = b * r; b += int; if (!due) { b -= pmt; paid = pmt; }
      if (k % step === 0 || k === n) rows.push([String(k), money(paid, cur), money(int, cur), money(b, cur)]);
    }
    summary = `At ${+rate.toFixed(4)}% per period, ${pmt ? `${money(pmt, cur)} a period for ${n} periods${amount ? ' plus ' : ''}` : ''}${amount ? `${money(amount, cur)} after ${n} periods` : ''} is worth ${money(res.total, cur)} today.`;
  } else {
    const res = fv({ pv: amount, pmt, rate, n, due });
    headline = { label: 'Future value', amount: res.total };
    lines.push(
      { id: 'fv_lump', label: 'Future value of the lump sum', amount: res.lump, kind: 'info' },
      { id: 'fv_payments', label: 'Future value of the payments', amount: res.ann, kind: 'info' },
      { id: 'total_payments', label: 'Total of payments', amount: totalPmt, kind: 'info' },
      { id: 'interest', label: 'Interest earned', amount: res.total - amount - totalPmt, kind: 'info' },
      { id: 'pv_equiv', label: 'Present value of all of it', amount: pv({ fvAmt: res.total, rate, n }).total, kind: 'info' },
    );
    let b = amount;
    for (let k = 1; k <= n; k++) {
      if (due) b += pmt;
      const int = b * r; b += int; if (!due) b += pmt;
      if (k % step === 0 || k === n) rows.push([String(k), money(pmt, cur), money(int, cur), money(b, cur)]);
    }
    summary = `${amount ? money(amount, cur) : ''}${amount && pmt ? ' plus ' : ''}${pmt ? `${money(pmt, cur)} a period` : ''} at ${+rate.toFixed(4)}% per period grows to ${money(res.total, cur)} after ${n} periods.`;
  }
  const notes = [];
  if (step > 1) notes.push(`The schedule shows every ${step}th period; the payment and interest columns are for that period only.`);
  return {
    headline, currency: cur, gross: null, lines, summary, notes,
    table: rows.length ? { title: v.solve === 'pv' ? 'If you invest the present value and take the payments out' : 'Balance by period', columns: ['Period', 'Payment', 'Interest', 'Balance'], rows } : undefined,
  };
}
