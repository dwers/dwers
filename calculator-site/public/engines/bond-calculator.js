// Bond calculator: price from face value, coupon rate, yield to maturity, years and payment frequency, or yield to
// maturity from a price; also current yield and Macaulay and modified duration. Valued on a coupon date (no accrued
// interest). Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const nf = (n, dg = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: dg }).format(Number.isFinite(n) ? n : 0);
const pct = (x, dg = 2) => new Intl.NumberFormat('en-US', { minimumFractionDigits: dg, maximumFractionDigits: dg }).format(Math.abs(x) < 0.5 * Math.pow(10, -dg) ? 0 : x) + '%';
const isBlank = (x) => x === '' || x === null || x === undefined || (typeof x === 'string' && x.trim() === '');
const val = (x) => (isBlank(x) ? null : Number.isFinite(Number(x)) ? Number(x) : NaN);
const FREQS = { 1: 'yearly', 2: 'twice a year', 4: 'quarterly', 12: 'monthly' };
const MAX_YEARS = 100;

export const META = {
  id: 'bond-calculator',
  category: 'savings-and-investing',
  title: 'Bond Calculator: Price, Yield to Maturity and Duration',
  short: 'Bond price and yield',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out a bond\'s price from its yield to maturity, or the yield from its price, plus current yield and Macaulay and modified duration.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Bond Calculator (price = present value of coupons and face value; $1,000, 5% semiannual, 10 years, 6% yield = $925.61)', url: 'https://www.calculator.net/bond-calculator.html' },
    { label: 'FINRA: Understanding bond yield and return (current yield = coupon / market price; $45 on a $1,030 bond = 4.37%; YTM is the discount rate that sets cash flows equal to the price)', url: 'https://www.finra.org/investors/insights/bond-yields-and-returns' },
    { label: 'Microsoft Support: DURATION function (8% coupon, 9% yield, semiannual, 1 Jul 2018 to 1 Jan 2048 = 10.9191453)', url: 'https://support.microsoft.com/en-us/office/duration-function-b254ea57-eadc-4602-a86a-c8e369334038' },
    { label: 'Microsoft Support: MDURATION function (8% coupon, 9% yield, semiannual, 1 Jan 2008 to 1 Jan 2016 = 5.736)', url: 'https://support.microsoft.com/en-us/Excel/functions/mduration-function' },
    { label: 'Google Docs Editors Help: MDURATION (modified duration = Macaulay duration / (1 + yield / frequency))', url: 'https://support.google.com/docs/answer/3093178' },
    { label: 'NYU Stern, Prof. Ian Giddy: Duration (par bond at 7.5%, duration 4.26, modified 4.106; prices 110.94 at 5% and 90.35 at 10%)', url: 'https://pages.stern.nyu.edu/~igiddy/duration.htm' },
  ],
  assumptions: [
    'The bond is valued on a coupon payment date, so there is no accrued interest and the price shown is both the clean and the dirty price.',
    'Years x payments a year is rounded to a whole number of payments; a note says so if it was not whole.',
    'The yield to maturity is quoted the usual way for bonds: the yield per payment period times the number of payments a year (bond-equivalent yield), compounding at the payment frequency.',
    'All coupons are paid in full and on time, and the face value is repaid at maturity.',
    'Durations are in years.',
  ],
  method: [
    'Coupon per payment = face value x coupon rate / payments a year; yield per period r = YTM / payments a year; N = years x payments a year.',
    'Price = sum of coupon / (1 + r) ^ t for t = 1 to N, plus face value / (1 + r) ^ N.',
    'YTM from a price: the yield is found by bisection (price falls as yield rises), to better than 0.0000001%.',
    'Current yield = yearly coupons / price.',
    'Macaulay duration = sum of (t x present value of cash flow t) / price, divided by payments a year; modified duration = Macaulay duration / (1 + YTM / payments a year).',
  ],
  faq: [
    { q: 'Why does a bond\'s price fall when yields rise?', a: 'The coupons and face value are fixed. When new bonds pay more, the only way an old bond can offer the same yield is by costing less. The price moves until its yield to maturity matches the market.' },
    { q: 'What is the difference between current yield and yield to maturity?', a: 'Current yield is just a year\'s coupons divided by today\'s price. Yield to maturity also counts the gain or loss between the price you pay and the face value you get back, spread over the years to maturity, so it is the better measure of total return if you hold to the end.' },
    { q: 'What does duration tell me?', a: 'Modified duration is roughly the percentage the price changes for a 1 percentage point change in yield. A modified duration of 7.4 means the price falls about 7.4% if yields rise by 1 point. Macaulay duration is the average time, in years, until you receive the bond\'s cash, weighted by present value.' },
  ],
  guide: 'A bond pays a fixed coupon, usually once or twice a year, and repays its face value at maturity. Its price is the present value of all those payments, discounted at the yield the market demands, the yield to maturity. A $1,000 bond paying a 5% coupon twice a year for 10 years, when the market yield is 6%, is worth $925.61: less than face value, because its coupon is below the market yield. When the coupon is above the yield the bond trades at a premium, and when they are equal it trades at par.\n\nSwitch the mode to go the other way. Enter the price you would pay and the calculator finds the yield to maturity that makes the present value of the payments equal that price. Yields are quoted as the rate per payment period times the number of payments a year, the convention used for most bonds and by spreadsheet bond functions.\n\nThe current yield is simpler: a year\'s coupons divided by the price. A bond paying $45 a year that costs $1,030 has a current yield of 4.37%. It ignores the loss of the $30 premium at maturity, which the yield to maturity includes.\n\nDuration measures interest-rate risk. Macaulay duration is the weighted average time to receive the cash, in years. Modified duration divides it by one plus the yield per period and gives the approximate percentage price change for a one-point change in yield. Longer bonds and lower coupons mean higher duration. The calculator values the bond on a coupon date, so it does not add accrued interest between payment dates.',
};

export const INPUTS = [
  { id: 'mode', label: 'Work out', type: 'select', default: 'price', options: [{ value: 'price', label: 'Price from the yield' }, { value: 'ytm', label: 'Yield from the price' }] },
  { id: 'face', label: 'Face value', type: 'money', default: 1000, min: 0, step: 100, main: true },
  { id: 'coupon', label: 'Coupon rate (yearly)', type: 'percent', default: 5, min: 0, max: 100, step: 0.125 },
  { id: 'ytm', label: 'Yield to maturity (to find the price)', type: 'percent', default: 6, min: -50, max: 200, step: 0.01 },
  { id: 'price', label: 'Price (to find the yield)', type: 'money', default: 950, min: 0, step: 1 },
  { id: 'years', label: 'Years to maturity', type: 'number', default: 10, min: 0, step: 0.5, required: true },
  { id: 'freq', label: 'Coupons paid', type: 'select', default: '2', options: [{ value: '1', label: 'Once a year' }, { value: '2', label: 'Twice a year' }, { value: '4', label: 'Quarterly' }, { value: '12', label: 'Monthly' }] },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

// price and present-value-weighted time for per-period rate r
function value(F, C, N, r) {
  let pv = 0; let wt = 0; const b = 1 + r;
  for (let t = 1; t <= N; t++) { const cf = C + (t === N ? F : 0); const p = cf / Math.pow(b, t); pv += p; wt += t * p; }
  return { pv, wt };
}

const empty = (label, summary, cur) => ({ headline: { label, amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const mode = v.mode === 'ytm' ? 'ytm' : 'price';
  const hl = mode === 'price' ? 'Bond price' : 'Yield to maturity';
  const F = val(v.face);
  if (F === null) return empty(hl, 'Enter the face value of the bond.', cur);
  if (Number.isNaN(F) || F <= 0) return empty(hl, 'The face value must be more than zero.', cur);
  if (F > 1e15) return empty(hl, 'The face value is too large. Keep it below 1,000,000,000,000,000.', cur);
  let c = val(v.coupon);
  if (c === null || Number.isNaN(c)) c = 0;
  if (c < 0) return empty(hl, 'The coupon rate cannot be negative.', cur);
  if (c > 100) return empty(hl, 'Keep the coupon rate at 100% or less.', cur);
  const years = val(v.years);
  if (years === null) return empty(hl, 'Enter the years to maturity.', cur);
  if (Number.isNaN(years) || years <= 0) return empty(hl, 'The years to maturity must be more than zero.', cur);
  if (years > MAX_YEARS) return empty(hl, `Keep the years to maturity at ${MAX_YEARS} or less.`, cur);
  const f = [1, 2, 4, 12].includes(Number(v.freq)) ? Number(v.freq) : 2;
  const notes = [];
  let N = Math.round(years * f);
  if (Math.abs(years * f - N) > 1e-9) { if (N < 1) N = 1; notes.push(`${nf(years, 4)} years is not a whole number of payments, so ${N} ${N === 1 ? 'payment' : 'payments'} (${nf(N / f, 4)} years) were used.`); }
  const C = F * c / 100 / f;
  let r; let P;
  if (mode === 'price') {
    const y = val(v.ytm);
    if (y === null || Number.isNaN(y)) return empty(hl, 'Enter the yield to maturity to work out the price.', cur);
    if (y / f <= -99) return empty(hl, 'The yield is too low.', cur);
    if (y > 1000) return empty(hl, 'Keep the yield to maturity at 1,000% or less.', cur);
    r = y / 100 / f;
    P = value(F, C, N, r).pv;
  } else {
    P = val(v.price);
    if (P === null) return empty(hl, 'Enter the price to work out the yield to maturity.', cur);
    if (Number.isNaN(P) || P <= 0) return empty(hl, 'The price must be more than zero.', cur);
    let lo = -0.5; let hi = 10; // per period
    if (value(F, C, N, lo).pv < P) return empty(hl, 'That price is too high: it would need a yield far below zero.', cur);
    if (value(F, C, N, hi).pv > P) return empty(hl, 'That price is too low: it would need a yield above 1,000% a period.', cur);
    for (let i = 0; i < 200 && hi - lo > 1e-15; i++) { const m = (lo + hi) / 2; if (value(F, C, N, m).pv > P) lo = m; else hi = m; }
    r = (lo + hi) / 2;
  }
  const ytm = r * f;
  const { pv, wt } = value(F, C, N, r);
  const mac = wt / pv / f;
  const mod = mac / (1 + r);
  const yearly = C * f;
  const cy = P > 0 ? yearly / P : 0;
  const prem = P - F;
  const lines = [
    { id: 'price', label: 'Price', amount: P, kind: 'info' },
    { id: 'pricePct', label: 'Price as a share of face value', amount: P / F * 100, kind: 'info', unit: '%' },
    { id: 'ytm', label: 'Yield to maturity', amount: ytm * 100, kind: 'info', unit: '%' },
    { id: 'current', label: 'Current yield', amount: cy * 100, kind: 'info', unit: '%' },
    { id: 'macaulay', label: 'Macaulay duration', amount: mac, kind: 'info', unit: 'years' },
    { id: 'modified', label: 'Modified duration', amount: mod, kind: 'info', unit: 'years' },
    { id: 'couponPay', label: `Coupon per payment (${N} payments)`, amount: C, kind: 'info' },
    { id: 'coupons', label: 'All coupons to maturity', amount: C * N, kind: 'info' },
    { id: 'premium', label: prem >= 0 ? 'Premium over face value' : 'Discount to face value', amount: Math.abs(prem), kind: 'info' },
  ];
  // yearly cash and present value table
  const nYears = Math.ceil(N / f - 1e-9);
  let table;
  if (nYears <= 60) {
    const rows = [];
    for (let yr = 1; yr <= nYears; yr++) {
      let cash = 0; let p = 0;
      for (let t = (yr - 1) * f + 1; t <= Math.min(N, yr * f); t++) { const cf = C + (t === N ? F : 0); cash += cf; p += cf / Math.pow(1 + r, t); }
      rows.push([String(yr), fmt(cash, cur), fmt(p, cur)]);
    }
    table = { title: `Cash received and its value at a ${pct(ytm * 100)} yield`, columns: ['Year', 'Cash received', 'Present value'], rows };
  }
  const standing = Math.abs(prem) < 1e-9 * F ? 'at par' : prem > 0 ? 'at a premium' : 'at a discount';
  const summary = mode === 'price'
    ? `A ${fmt(F, cur)} bond with a ${pct(c, 3).replace(/0+%$/, '%').replace(/\.%$/, '%')} coupon paid ${FREQS[f]} for ${nf(N / f, 4)} years is worth ${fmt(P, cur)} at a ${pct(ytm * 100)} yield to maturity (${standing}). Current yield ${pct(cy * 100)}, modified duration ${nf(mod, 2)} years.`
    : `Paying ${fmt(P, cur)} for a ${fmt(F, cur)} bond with a ${pct(c, 3).replace(/0+%$/, '%').replace(/\.%$/, '%')} coupon paid ${FREQS[f]} for ${nf(N / f, 4)} years gives a yield to maturity of ${pct(ytm * 100, 3)}. Current yield ${pct(cy * 100)}, modified duration ${nf(mod, 2)} years.`;
  return {
    headline: mode === 'price' ? { label: 'Bond price', amount: P } : { label: 'Yield to maturity', amount: ytm * 100, display: { amount: ytm * 100, unit: '%', digits: 3 } },
    currency: cur,
    gross: null,
    lines,
    summary,
    notes,
    table,
  };
}
