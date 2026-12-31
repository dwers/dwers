// UK take-home pay calculator, tax year 2026/27 (6 April 2026 to 5 April 2027).
// Every rate below was read from official GOV.UK / HMRC / gov.scot pages on 2026-12-31 (see META.sources).
// The helper functions are exported so other UK engines (e.g. salary sacrifice) can reuse them.

export const UK_2026 = {
  personalAllowance: 12570,
  taperThreshold: 100000, // PA falls by £1 for every £2 of adjusted net income above this
  // Bands are on TAXABLE income (after the personal allowance), as HMRC states them.
  ruk: [
    { upTo: 37700, rate: 0.20, name: 'Basic rate 20%' },
    { upTo: 125140, rate: 0.40, name: 'Higher rate 40%' },
    { upTo: Infinity, rate: 0.45, name: 'Additional rate 45%' },
  ],
  scotland: [
    { upTo: 3967, rate: 0.19, name: 'Starter rate 19%' },
    { upTo: 16956, rate: 0.20, name: 'Basic rate 20%' },
    { upTo: 31092, rate: 0.21, name: 'Intermediate rate 21%' },
    { upTo: 62430, rate: 0.42, name: 'Higher rate 42%' },
    { upTo: 125140, rate: 0.45, name: 'Advanced rate 45%' },
    { upTo: Infinity, rate: 0.48, name: 'Top rate 48%' },
  ],
  ni: {
    primaryThreshold: 12570,
    upperEarningsLimit: 50270,
    mainRate: 0.08,
    upperRate: 0.02,
    secondaryThreshold: 5000,
    employerRate: 0.15,
  },
  studentLoan: {
    plan1: { threshold: 26900, rate: 0.09, label: 'Plan 1' },
    plan2: { threshold: 29385, rate: 0.09, label: 'Plan 2' },
    plan4: { threshold: 33795, rate: 0.09, label: 'Plan 4' },
    plan5: { threshold: 25000, rate: 0.09, label: 'Plan 5' },
    postgrad: { threshold: 21000, rate: 0.06, label: 'Postgraduate Loan' },
  },
};

const R = UK_2026;
const pos = (x) => (x > 0 ? x : 0);

export const gbp = (n, decimals = 0) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(n);

/** Personal allowance after the £100,000 taper (adjusted net income). */
export function personalAllowance(adjustedNetIncome) {
  return pos(R.personalAllowance - pos(adjustedNetIncome - R.taperThreshold) / 2);
}

/**
 * Tax on taxable income using the band table for the region.
 * extend: relief-at-source pension contributions (gross) widen every band limit
 * (for Scotland every limit above the starter band), which is how higher-rate relief is given.
 */
export function taxOnTaxable(taxable, region = 'ruk', extend = 0) {
  const bands = region === 'scotland' ? R.scotland : R.ruk;
  let tax = 0;
  let lower = 0;
  const parts = [];
  bands.forEach((b, i) => {
    const widen = region === 'scotland' && i === 0 ? 0 : extend;
    const upper = b.upTo === Infinity ? Infinity : b.upTo + widen;
    const inBand = pos(Math.min(taxable, upper) - lower);
    if (inBand > 0) parts.push({ name: b.name, rate: b.rate, amount: inBand, tax: inBand * b.rate });
    tax += inBand * b.rate;
    lower = upper;
  });
  return { tax, parts };
}

/** Employee Class 1 NI (category A), annual. */
export function employeeNI(niPay) {
  const n = R.ni;
  return n.mainRate * pos(Math.min(niPay, n.upperEarningsLimit) - n.primaryThreshold) + n.upperRate * pos(niPay - n.upperEarningsLimit);
}

/** Employer Class 1 NI (category A), annual. */
export function employerNI(niPay) {
  return R.ni.employerRate * pos(niPay - R.ni.secondaryThreshold);
}

/** Student loan repayments on annual earnings. plan: none|plan1|plan2|plan4|plan5|plan1_2 */
export function studentLoanRepayments(earnings, plan = 'none', postgrad = false) {
  const sl = R.studentLoan;
  let undergrad = 0;
  let threshold = null;
  if (plan === 'plan1_2') threshold = sl.plan1.threshold; // gov.uk: with Plan 1 and Plan 2 you repay 9% over the lower (Plan 1) threshold
  else if (sl[plan] && plan !== 'postgrad') threshold = sl[plan].threshold;
  if (threshold !== null) undergrad = 0.09 * pos(earnings - threshold);
  const pg = postgrad ? sl.postgrad.rate * pos(earnings - sl.postgrad.threshold) : 0;
  return { undergrad, postgrad: pg, total: undergrad + pg };
}

/**
 * Parse an HMRC tax code. Returns null for an empty code, or
 * { kind: 'allowance'|'flat'|'nt', allowance, flatRate, scotland, code, emergency } or { invalid: true }.
 */
export function parseTaxCode(raw, region = 'ruk') {
  if (raw === undefined || raw === null) return null;
  let code = String(raw).toUpperCase().replace(/\s+/g, '');
  if (!code) return null;
  let emergency = false;
  const em = code.match(/^(.*?)(W1|M1|X)$/);
  if (em && em[1] && /\d|BR|NT|D\d/.test(em[1])) { code = em[1]; emergency = true; }
  let scotland = region === 'scotland';
  if (code.startsWith('S')) { scotland = true; code = code.slice(1); }
  else if (code.startsWith('C')) { scotland = false; code = code.slice(1); }
  const out = { code: String(raw).toUpperCase().replace(/\s+/g, ''), scotland, emergency };
  if (code === 'NT') return { ...out, kind: 'nt', allowance: 0, flatRate: 0 };
  if (code === 'BR') return { ...out, kind: 'flat', allowance: 0, flatRate: 0.20 };
  const d = code.match(/^D([0-3])$/);
  if (d) {
    const n = Number(d[1]);
    const rates = scotland ? [0.21, 0.42, 0.45, 0.48] : [0.40, 0.45];
    if (n < rates.length) return { ...out, kind: 'flat', allowance: 0, flatRate: rates[n] };
    return { invalid: true, code: out.code };
  }
  if (code === '0T') return { ...out, kind: 'allowance', allowance: 0 };
  const l = code.match(/^(\d{1,5})[LMNT]$/);
  if (l) return { ...out, kind: 'allowance', allowance: Number(l[1]) * 10 };
  const k = code.match(/^K(\d{1,5})$/);
  if (k) return { ...out, kind: 'allowance', allowance: -Number(k[1]) * 10, isK: true };
  return { invalid: true, code: out.code };
}

/**
 * Full annual take-home calculation. Returns every intermediate figure.
 * o = { salary, region, pensionPct, pensionType: 'sacrifice'|'netpay'|'ras', plan, postgrad, taxCode, overSPA }
 */
export function computeTakeHome(o) {
  const salary = pos(Number(o.salary) || 0);
  const pct = Math.min(100, pos(Number(o.pensionPct) || 0)) / 100;
  const type = o.pensionType || 'netpay';
  const contribution = salary * pct; // gross amount going into the pension pot from the employee
  const notes = [];

  const sacrifice = type === 'sacrifice' ? contribution : 0;
  const netPay = type === 'netpay' ? contribution : 0;
  const rasGross = type === 'ras' ? contribution : 0;

  const cashPay = salary - sacrifice; // pay after salary sacrifice: used for NI, student loan, tax
  const taxablePay = cashPay - netPay;
  const adjustedNetIncome = taxablePay - rasGross;

  const parsed = parseTaxCode(o.taxCode, o.region);
  let region = o.region === 'scotland' ? 'scotland' : 'ruk';
  let allowance;
  let incomeTax;
  let parts = [];
  let codeUsed = null;

  if (parsed && parsed.invalid) {
    notes.push(`Tax code "${parsed.code}" was not recognised, so the standard personal allowance was used.`);
  }
  if (parsed && !parsed.invalid) {
    codeUsed = parsed.code;
    region = parsed.scotland ? 'scotland' : 'ruk';
    if (parsed.emergency) notes.push('Emergency (W1/M1/X) codes are worked out here as if they applied all year.');
    if (parsed.kind === 'nt') {
      allowance = taxablePay; incomeTax = 0;
    } else if (parsed.kind === 'flat') {
      allowance = 0; incomeTax = taxablePay * parsed.flatRate;
      parts = [{ name: `Flat ${Math.round(parsed.flatRate * 100)}% (code ${parsed.code})`, rate: parsed.flatRate, amount: taxablePay, tax: incomeTax }];
    } else {
      allowance = parsed.allowance;
      const taxable = pos(taxablePay - allowance);
      const r = taxOnTaxable(taxable, region, rasGross);
      incomeTax = r.tax; parts = r.parts;
      if (parsed.isK) {
        const cap = 0.5 * taxablePay; // K-code overriding limit: no more than 50% of pay
        if (incomeTax > cap) { incomeTax = cap; notes.push('With a K code, PAYE cannot take more than half your pay in tax, so tax is capped here.'); }
      }
      if (parsed.kind === 'allowance' && !parsed.isK && adjustedNetIncome > R.taperThreshold && allowance > personalAllowance(adjustedNetIncome)) {
        notes.push('Your tax code gives more allowance than you are entitled to above £100,000, so you may owe more tax after the year ends.');
      }
    }
  } else {
    allowance = personalAllowance(adjustedNetIncome);
    const taxable = pos(taxablePay - allowance);
    const r = taxOnTaxable(taxable, region, rasGross);
    incomeTax = r.tax; parts = r.parts;
  }
  const taxableIncome = parsed && !parsed.invalid && parsed.kind === 'flat' ? taxablePay : pos(taxablePay - allowance);

  const ni = o.overSPA ? 0 : employeeNI(cashPay);
  const erNI = employerNI(cashPay);
  const sl = studentLoanRepayments(cashPay, o.plan || 'none', !!o.postgrad);
  const pensionFromPay = sacrifice + netPay + rasGross * 0.8; // relief at source: provider claims 20% basic-rate relief
  const takeHome = salary - incomeTax - ni - sl.total - pensionFromPay;

  if (adjustedNetIncome > R.taperThreshold && !codeUsed) {
    notes.push(`Over £100,000 your personal allowance shrinks by £1 for every £2; at this income it is ${gbp(allowance)}.`);
  }
  const basicLimit = region === 'scotland' ? 16956 : 37700;
  if (rasGross > 0 && pos(taxablePay - allowance) > basicLimit) {
    notes.push('Relief above 20% on relief-at-source contributions is included here, but you usually have to claim it through Self Assessment or by contacting HMRC.');
  }

  return {
    salary, region, contribution, sacrifice, netPay, rasGross, cashPay, taxablePay, adjustedNetIncome,
    allowance, taxableIncome, incomeTax, parts, ni, employerNI: erNI, studentLoan: sl.undergrad, postgradLoan: sl.postgrad,
    pensionFromPay, takeHome, codeUsed, notes,
  };
}

export const META = {
  id: 'uk-take-home-pay-calculator',
  title: 'UK Take-Home Pay Calculator 2026/27',
  short: 'UK take-home pay',
  country: 'UK',
  lang: 'en',
  currency: 'GBP',
  year: '2026/27',
  periods: ['year', 'month', 'week'],
  description: 'Work out your 2026/27 UK take-home pay after income tax, National Insurance, pension and student loan, with Scottish tax bands and tax codes.',
  checked: '2026-12-31',
  sources: [
    { label: 'GOV.UK: Rates and thresholds for employers 2026 to 2027', url: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027' },
    { label: 'GOV.UK: Income Tax rates and Personal Allowances', url: 'https://www.gov.uk/income-tax-rates' },
    { label: 'gov.scot: Scottish Income Tax rates and bands 2026 to 2027', url: 'https://www.gov.scot/publications/scottish-income-tax-rates-and-bands/pages/2026-to-2027/' },
    { label: 'gov.scot: Scottish Income Tax technical factsheet 2026 to 2027', url: 'https://www.gov.scot/publications/scottish-income-tax-technical-factsheet/' },
    { label: 'GOV.UK: Repaying your student loan – what you pay', url: 'https://www.gov.uk/repaying-your-student-loan/what-you-pay' },
    { label: 'GOV.UK: Tax on your private pension – pension tax relief', url: 'https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief' },
    { label: 'GOV.UK: What your tax code means', url: 'https://www.gov.uk/tax-codes/what-your-tax-code-means' },
    { label: 'GOV.UK: K in your tax code', url: 'https://www.gov.uk/tax-codes/k-in-your-tax-code' },
    { label: 'GOV.UK: National Insurance after State Pension age', url: 'https://www.gov.uk/tax-national-insurance-after-state-pension-age/stopping-paying-national-insurance' },
  ],
  assumptions: [
    'Your salary is your only income and is paid evenly through the 2026/27 tax year by one employer.',
    'National Insurance is category A, worked out on annual earnings; payroll works per pay period, so payslips can differ by a few pence or pounds if pay varies.',
    'Without a tax code, the full £12,570 personal allowance is used, reduced over £100,000; payroll tax tables for code 1257L allow £12,579, so payslips can show about £1.80 a year less tax.',
    'Student loan deductions are worked out on annual earnings at 9% (6% for a Postgraduate Loan); payroll rounds each deduction down to whole pounds.',
    'Pension percentage is of your full salary; with relief at source you pay 80% and your provider adds the 20% basic-rate relief.',
    'Benefits in kind, bonuses, Marriage Allowance and other income are not included unless your tax code reflects them.',
  ],
  method: [
    'Salary sacrifice is taken off your pay first, so it lowers income tax, National Insurance and student loan repayments.',
    'Net pay pension contributions are taken off before income tax only.',
    'Your personal allowance is £12,570, reduced by £1 for every £2 of adjusted net income above £100,000 (gone at £125,140).',
    'Income tax in England, Wales and Northern Ireland is 20% on the first £37,700 of taxable income, 40% up to £125,140 and 45% above.',
    'Scottish taxpayers pay 19%, 20%, 21%, 42%, 45% and 48% on taxable income bands ending at £3,967, £16,956, £31,092, £62,430 and £125,140.',
    'Employee National Insurance is 8% on pay between £12,570 and £50,270 and 2% above; none is due over State Pension age.',
    'Student loans take 9% of pay above £26,900 (Plan 1), £29,385 (Plan 2), £33,795 (Plan 4) or £25,000 (Plan 5); a Postgraduate Loan takes 6% above £21,000.',
    'Employer National Insurance of 15% above £5,000 is shown for information; it does not come out of your pay.',
  ],
  faq: [
    { q: 'How much tax do I pay on £30,000 in 2026/27?', a: 'In England, Wales or Northern Ireland, £3,486 income tax and £1,394.40 National Insurance, leaving £25,119.60 a year before any pension or student loan.' },
    { q: 'Why does my personal allowance disappear over £100,000?', a: 'It falls by £1 for every £2 of adjusted net income above £100,000, so it is zero at £125,140. Pension contributions reduce adjusted net income and can win it back.' },
    { q: 'Is income tax different in Scotland?', a: 'Yes. Scottish taxpayers pay income tax on earnings at six rates from 19% to 48%. National Insurance and student loans are the same across the UK.' },
    { q: 'Do I pay National Insurance after State Pension age?', a: 'No employee National Insurance is due once you reach State Pension age, even if you keep working. Your employer still pays its share.' },
    { q: 'What does tax code BR mean?', a: 'BR means all your pay from that job is taxed at 20% with no personal allowance, usually because the allowance is used on another job or pension.' },
  ],
  guide:
    'Your take-home pay is what is left of your salary after income tax, National Insurance, pension contributions and any student loan repayments. For the 2026/27 tax year, which runs from 6 April 2026 to 5 April 2027, the personal allowance stays at £12,570 and the main income tax and National Insurance thresholds remain frozen, so pay rises push more of your income into higher bands.\n\n' +
    'Where you live matters for income tax. If you live in Scotland you pay Scottish income tax, which has six bands: a 19% starter rate, 20% basic, 21% intermediate, 42% higher, 45% advanced and 48% top rate. Everyone else pays 20%, 40% and 45%. National Insurance is UK-wide: employees pay 8% on earnings between £12,570 and £50,270 and 2% above that.\n\n' +
    'How you pay into a pension changes the result. Salary sacrifice reduces your pay before tax and National Insurance, so it usually gives the biggest boost. A net pay arrangement saves income tax only, and relief at source takes 80% of the contribution from your take-home pay while your provider claims the other 20% from HMRC. If you earn over £100,000, contributions also help restore your tapered personal allowance.\n\n' +
    'Student loans are repaid at 9% of earnings above your plan threshold and 6% above £21,000 for a Postgraduate Loan, and both can apply at once. If you enter your tax code from a payslip, the calculator uses it exactly as PAYE would, which helps when you have a second job, benefits in kind or an underpayment being collected.',
};

export const INPUTS = [
  { id: 'salary', label: 'Annual salary', type: 'money', default: 35000, min: 0, step: 500, main: true },
  { id: 'region', label: 'Where you live', type: 'select', default: 'ruk', options: [{ value: 'ruk', label: 'England, Wales or Northern Ireland' }, { value: 'scotland', label: 'Scotland' }] },
  { id: 'pension', label: 'Pension contribution', type: 'percent', default: 5, min: 0, max: 100, step: 0.5, help: 'Your own contribution as a % of salary.' },
  { id: 'pensionType', label: 'Pension type', type: 'select', default: 'netpay', options: [
    { value: 'netpay', label: 'Workplace (net pay)' },
    { value: 'sacrifice', label: 'Salary sacrifice' },
    { value: 'ras', label: 'Relief at source' },
  ], help: 'Check your payslip or ask your employer if unsure.' },
  { id: 'plan', label: 'Student loan', type: 'select', default: 'none', options: [
    { value: 'none', label: 'None' },
    { value: 'plan1', label: 'Plan 1' },
    { value: 'plan2', label: 'Plan 2' },
    { value: 'plan4', label: 'Plan 4 (Scotland)' },
    { value: 'plan5', label: 'Plan 5' },
    { value: 'plan1_2', label: 'Plan 1 and Plan 2' },
  ] },
  { id: 'postgrad', label: 'Postgraduate Loan', type: 'checkbox', default: false },
  { id: 'taxCode', label: 'Tax code', type: 'select', default: '', advanced: true, help: 'From your payslip. Leave on Standard unless your code is different.', options: [
    { value: '', label: 'Standard (1257L, tapered over £100k)' },
    { value: 'L', label: 'Other L code (enter number below)' },
    { value: 'K', label: 'K code (enter number below)' },
    { value: 'BR', label: 'BR (all at 20%)' },
    { value: '0T', label: '0T (no allowance)' },
    { value: 'D0', label: 'D0 (40%; Scotland 21%)' },
    { value: 'D1', label: 'D1 (45%; Scotland 42%)' },
    { value: 'D2', label: 'D2 (Scotland 45%)' },
    { value: 'D3', label: 'D3 (Scotland 48%)' },
    { value: 'NT', label: 'NT (no tax)' },
  ] },
  { id: 'codeNumber', label: 'Tax code number', type: 'number', default: 1257, min: 0, max: 99999, step: 1, advanced: true, help: 'Only for Other L code or K code: e.g. 1100 for 1100L, 100 for K100.' },
  { id: 'overSPA', label: 'Over State Pension age (66+)', type: 'checkbox', default: false, advanced: true, help: 'No employee National Insurance is due.' },
];

/** Builds a tax code string from the select + number inputs; a raw code string (e.g. 'S1257L') is also accepted. */
export function taxCodeFromInputs(taxCode, codeNumber) {
  const c = taxCode === undefined || taxCode === null ? '' : String(taxCode);
  const n = Math.max(0, Math.round(Number(codeNumber) || 0));
  if (c === 'L') return `${n}L`;
  if (c === 'K') return `K${n}`;
  if ((c === 'D2' || c === 'D3')) return `S${c}`;
  return c;
}

export function calculate(v) {
  const taxCode = taxCodeFromInputs(v.taxCode, v.codeNumber);
  const r = computeTakeHome({
    salary: v.salary, region: v.region, pensionPct: v.pension, pensionType: v.pensionType,
    plan: v.plan, postgrad: v.postgrad, taxCode, overSPA: v.overSPA,
  });
  const lines = [
    { id: 'income_tax', label: r.region === 'scotland' ? 'Income tax (Scottish rates)' : 'Income tax', amount: r.incomeTax, kind: 'tax' },
    { id: 'ni', label: 'National Insurance', amount: r.ni, kind: 'social' },
  ];
  if (r.pensionFromPay > 0) {
    const lbl = r.rasGross > 0 ? 'Pension (you pay 80%, relief at source)' : r.sacrifice > 0 ? 'Pension (salary sacrifice)' : 'Pension (net pay)';
    lines.push({ id: 'pension', label: lbl, amount: r.pensionFromPay, kind: 'pension' });
  }
  if (r.studentLoan > 0) lines.push({ id: 'student_loan', label: 'Student loan', amount: r.studentLoan, kind: 'loan' });
  if (r.postgradLoan > 0) lines.push({ id: 'postgrad_loan', label: 'Postgraduate Loan', amount: r.postgradLoan, kind: 'loan' });
  lines.push({ id: 'taxable_income', label: 'Taxable income', amount: r.taxableIncome, kind: 'info' });
  lines.push({ id: 'allowance', label: 'Tax-free allowance', amount: pos(r.allowance), kind: 'info' });
  if (r.contribution > 0) lines.push({ id: 'pension_pot', label: 'Your contribution into the pension pot', amount: r.contribution, kind: 'info' });
  lines.push({ id: 'employer_ni', label: 'Employer National Insurance (not from your pay)', amount: r.employerNI, kind: 'info' });

  // Marginal rate on the next £100 of salary (tax + NI), keeping the same pension % and options.
  const up = computeTakeHome({ salary: r.salary + 100, region: v.region, pensionPct: v.pension, pensionType: v.pensionType, plan: v.plan, postgrad: v.postgrad, taxCode, overSPA: v.overSPA });
  const marginalRate = Math.max(0, (up.incomeTax + up.ni - r.incomeTax - r.ni) / 100);
  const effectiveRate = r.salary > 0 ? (r.incomeTax + r.ni) / r.salary : 0;

  return {
    headline: { label: 'Take-home pay', amount: r.takeHome },
    gross: r.salary,
    lines,
    marginalRate,
    effectiveRate,
    summary: `You keep ${gbp(r.takeHome)} a year (${gbp(r.takeHome / 12)} a month); ${Math.round(effectiveRate * 100)}% of your salary goes on income tax and National Insurance.`,
    notes: r.notes,
  };
}
