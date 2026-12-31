// Balance transfer calculator: transfer fee (percentage with a minimum), intro-rate months and the rate after, the monthly
// payment that clears the balance within the intro period, and the cost of transferring compared with staying on the
// current card at the same monthly payment. Monthly interest at the yearly rate / 12. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const isBlank = (x) => x === '' || x === null || x === undefined || (typeof x === 'string' && x.trim() === '');
const val = (x) => (isBlank(x) ? null : Number.isFinite(Number(x)) ? Number(x) : NaN);
const pos = (x) => { const n = val(x); return n === null || Number.isNaN(n) || n < 0 ? 0 : n; };
const MAX_MONTHS = 600;

export function payment(B, i, n) {
  if (!(n > 0) || !(B > 0)) return 0;
  return i === 0 ? B / n : B * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
}

/** Pay balance B at payment p; rateFor(k) = monthly rate in month k, constant from month finalFrom on. */
export function payDown(B, rateFor, p, finalFrom = 1) {
  let bal = B, k = 0, interest = 0;
  const eps = 1e-9 + B * 1e-10;
  while (bal > eps && k < MAX_MONTHS) {
    k++;
    const int = bal * rateFor(k);
    if (k >= finalFrom && int > 0 && int >= p) return { months: k, interest, never: true, left: bal };
    const pay = Math.min(p, bal + int);
    interest += int; bal = bal + int - pay;
    if (bal <= eps) bal = 0;
  }
  return { months: k, interest, never: bal > 0, left: bal };
}

const dur = (m) => {
  const y = Math.floor(m / 12), mo = m % 12; const parts = [];
  if (y) parts.push(`${y} ${y === 1 ? 'year' : 'years'}`);
  if (mo || !y) parts.push(`${mo} ${mo === 1 ? 'month' : 'months'}`);
  return parts.join(' ');
};

export const META = {
  id: 'balance-transfer-calculator',
  category: 'mortgages-and-loans',
  title: 'Balance Transfer Calculator: Fee, 0% Months and Savings',
  short: 'Balance transfer',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'See the transfer fee, the monthly payment that clears a card balance in the 0% intro period, and how much a balance transfer saves over staying put.',
  checked: '2026-12-31',
  sources: [
    { label: 'CFPB: What is a balance transfer? (promotional rate for a limited time; fee is a percentage or a fixed amount, whichever is more)', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-balance-transfer-en-1861/' },
    { label: 'Experian: What is a balance transfer fee? ($5,000 at 3% = $150, 5% = $250; $5,000 at 20% paying $300 takes just under 21 months, about $900 interest)', url: 'https://www.experian.com/blogs/ask-experian/what-is-a-balance-transfer-fee/' },
    { label: 'The Motley Fool: $5,000 in debt, how much to pay monthly with a 0% intro APR card (5% fee; $437, $292, $250 for 12, 18, 21 months)', url: 'https://www.fool.com/money/credit-cards/articles/5000-in-debt-heres-how-much-to-pay-monthly-with-a-0-intro-apr-card' },
  ],
  assumptions: [
    'The transfer fee is added to the new card\'s balance on day one; it is the percentage you enter or the minimum fee, whichever is more.',
    'Interest is worked out monthly at one twelfth of the yearly rate (card issuers use a daily rate, so real figures differ by a little).',
    'You make the same fixed monthly payment on whichever card you use, and make no new purchases. On many cards, new purchases on the transfer card lose the interest-free grace period.',
    'After the intro months the remaining balance is charged the rate after the intro period. Some store-card promotions instead charge deferred interest back to the start if not paid in full; this calculator does not model that.',
    'If you leave the monthly payment blank, the calculator uses the payment that clears the transferred balance within the intro period.',
  ],
  method: [
    'Fee = the larger of balance x fee % and the minimum fee; new balance = balance + fee.',
    'Payment to clear in the intro period = new balance / intro months at 0%, or the level payment B x i / (1 - (1 + i)^-n) if the intro rate is above 0%.',
    'Both cards are then paid month by month at your payment: interest = balance x rate / 12, the rest of the payment reduces the balance.',
    'Saving = interest if you stay - (interest after transferring + fee).',
  ],
  faq: [
    { q: 'Is a 3% balance transfer fee worth it?', a: 'Usually, if you can clear most of the balance in the intro period. On $5,000 a 3% fee is $150, while paying the same balance off at 20% with $300 a month costs about $900 of interest.' },
    { q: 'How much should I pay each month?', a: 'Divide the new balance, including the fee, by the number of 0% months. $5,000 plus a 5% fee is $5,250, so you need $437.50 a month to clear it in 12 months or $250 a month over 21 months.' },
    { q: 'What happens when the 0% period ends?', a: 'Whatever is left starts being charged the card\'s regular rate. The US Consumer Financial Protection Bureau also warns that paying more than 60 days late can let the issuer raise the rate on all balances, including the transfer.' },
    { q: 'Can I keep using the new card?', a: 'It is best not to. On many cards, purchases on the same card get no grace period, so they start charging interest right away until the whole balance, including the transferred amount, is paid off.' },
  ],
  guide: 'A balance transfer moves what you owe on one credit card to another card that charges a low or 0% intro rate for a set number of months. It can save a lot of interest, but it is not free: most cards charge a transfer fee, usually 3% to 5% of the amount moved, with a small minimum, and the low rate ends after the intro period.\n\nEnter your balance, the fee, the length of the intro period and the rates. The calculator adds the fee to the balance and shows the monthly payment you need to clear it all before the intro rate ends. For example, $5,000 with a 5% fee becomes $5,250, which takes $291.67 a month over 18 months.\n\nIt then compares two paths at the same monthly payment: staying on your current card at its rate, or transferring and paying the new card, including the rate that applies once the intro months are over. The difference in interest, minus the fee, is what the transfer saves. If you leave the payment blank, it uses the payment that clears the balance in the intro period.\n\nThe biggest risks are a balance left when the intro period ends, late payments and new spending on the card. Set up a fixed payment that clears the balance in time, and keep the old card for emergencies only, if at all.',
};

export const INPUTS = [
  { id: 'balance', label: 'Balance to transfer', type: 'money', default: 5000, min: 0, step: 100, main: true },
  { id: 'currentRate', label: 'Current card rate (yearly)', type: 'percent', default: 22, min: 0, max: 100, step: 0.1 },
  { id: 'feePct', label: 'Transfer fee', type: 'percent', default: 3, min: 0, max: 20, step: 0.5 },
  { id: 'feeMin', label: 'Minimum transfer fee', type: 'money', default: 5, min: 0, step: 1, advanced: true },
  { id: 'introMonths', label: 'Intro months', type: 'number', default: 18, min: 0, max: 60, step: 1 },
  { id: 'introRate', label: 'Intro rate (yearly)', type: 'percent', default: 0, min: 0, max: 100, step: 0.1, advanced: true },
  { id: 'afterRate', label: 'Rate after the intro period (yearly)', type: 'percent', default: 24, min: 0, max: 100, step: 0.1 },
  { id: 'payment', label: 'Monthly payment you will make', type: 'money', default: 300, min: 0, step: 10, help: 'Leave blank to use the payment that clears it in the intro period.' },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (cur, msg, notes = []) => ({ headline: { label: 'Saving from the transfer', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes });

export function calculate(v) {
  const cur = curOf(v.currency);
  const B = val(v.balance);
  if (B === null || Number.isNaN(B) || B <= 0) return empty(cur, 'Enter the balance you want to transfer.');
  const notes = [];
  const cr = Math.min(pos(v.currentRate), 100) / 100;
  const ar = Math.min(pos(v.afterRate), 100) / 100;
  const ir = Math.min(pos(v.introRate), 100) / 100;
  let m = Math.round(pos(v.introMonths));
  if (m > MAX_MONTHS) { m = MAX_MONTHS; notes.push('Intro months capped at 600.'); }
  const fee = Math.max(B * Math.min(pos(v.feePct), 100) / 100, pos(v.feeMin));
  const NB = B + fee;
  const clearPay = m > 0 ? payment(NB, ir / 12, m) : 0;
  const pIn = val(v.payment);
  let p;
  if (pIn === null || Number.isNaN(pIn) || pIn <= 0) {
    if (m <= 0) return empty(cur, 'Enter the number of intro months or your monthly payment.');
    p = clearPay; notes.push('No monthly payment entered, so the payment that clears the balance in the intro period is used for both cards.');
  } else p = pIn;
  const rateNew = (k) => (k <= m ? ir : ar) / 12;
  const stay = payDown(B, () => cr / 12, p);
  const move = payDown(NB, rateNew, p, m + 1);
  // balance left when the intro period ends
  let bal = NB;
  for (let k = 1; k <= m && bal > 0; k++) { bal = bal * (1 + ir / 12) - p; if (bal < 1e-9 + NB * 1e-10) bal = 0; }
  const leftAtEnd = Math.max(0, bal);
  const tooLow = (r) => `A payment of ${fmt(p, cur)} is too low to clear the balance${r}: it does not cover the interest, or would take over 50 years. Raise the payment.`;
  if (move.never) return empty(cur, tooLow(' on the transfer card after the intro period'), notes);
  const lines = [
    { id: 'fee', label: 'Transfer fee', amount: fee, kind: 'other' },
    { id: 'newBalance', label: 'New card balance (with the fee)', amount: NB, kind: 'info' },
    { id: 'clearPayment', label: `Monthly payment to clear it in ${m} intro months`, amount: clearPay, kind: 'info' },
    { id: 'payment', label: 'Monthly payment used', amount: p, kind: 'info' },
    { id: 'leftAfterIntro', label: 'Balance left when the intro rate ends', amount: leftAtEnd, kind: 'info' },
    { id: 'moveMonths', label: 'Months to pay off after transferring', amount: move.months, kind: 'info', unit: 'months' },
    { id: 'moveInterest', label: 'Interest after transferring', amount: move.interest, kind: 'loan' },
    { id: 'moveCost', label: 'Interest and fee after transferring', amount: move.interest + fee, kind: 'info' },
  ];
  if (stay.never) {
    notes.push(`At ${fmt(p, cur)} a month the current card would never be paid off, because the payment does not cover its interest.`);
    return {
      headline: { label: 'Cost of the transfer (interest and fee)', amount: move.interest + fee },
      currency: cur, gross: null, lines,
      summary: `Transferring costs ${fmt(fee, cur)} in fees and ${fmt(move.interest, cur)} in interest and clears the debt in ${dur(move.months)}; at this payment the current card would never be paid off.`,
      notes,
    };
  }
  const saving = stay.interest - (move.interest + fee);
  lines.push(
    { id: 'stayMonths', label: 'Months to pay off if you stay', amount: stay.months, kind: 'info', unit: 'months' },
    { id: 'stayInterest', label: 'Interest if you stay', amount: stay.interest, kind: 'info' },
    { id: 'saving', label: saving >= 0 ? 'Saving from the transfer' : 'Extra cost of the transfer', amount: Math.abs(saving), kind: 'info' },
  );
  if (leftAtEnd > 0) notes.push(`${fmt(leftAtEnd, cur)} is still owed when the intro rate ends and is then charged ${+(ar * 100).toFixed(2)}%. Pay ${fmt(clearPay, cur)} a month to clear it in time.`);
  if (p < clearPay - 1e-9 && leftAtEnd === 0) notes.push('Check the payment: it is below the payment that clears the balance in the intro period.');
  return {
    headline: { label: saving >= 0 ? 'Saving from the transfer' : 'Extra cost of the transfer', amount: Math.abs(saving) },
    currency: cur, gross: null, lines,
    summary: saving >= 0
      ? `Paying ${fmt(p, cur)} a month, the transfer costs ${fmt(fee, cur)} in fees and ${fmt(move.interest, cur)} in interest against ${fmt(stay.interest, cur)} of interest if you stay, a saving of ${fmt(saving, cur)}${m > 0 ? `. To clear it in the ${m} intro months, pay ${fmt(clearPay, cur)} a month` : ''}.`
      : `Paying ${fmt(p, cur)} a month, the transfer costs ${fmt(-saving, cur)} more than staying (fee ${fmt(fee, cur)}, interest ${fmt(move.interest, cur)}, against ${fmt(stay.interest, cur)} of interest if you stay).`,
    notes,
  };
}
