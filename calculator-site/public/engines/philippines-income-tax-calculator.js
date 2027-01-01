// Philippines income tax and take-home pay calculator for 2027 (calendar tax year 2027).
// TRAIN law graduated rates for 2023 onwards (RR 11-2018 Annex E / BIR table), SSS 15% schedule from January 2025,
// PhilHealth 5% premium (P10,000 floor, P100,000 ceiling), Pag-IBIG 2% with P10,000 maximum fund salary.
// Sources opened 2026-12-31 / 2027-01-01 (see META.sources). Pure ES module, no imports.

// [lower bound, base tax, rate] – tax = base + rate x (taxable income - lower bound)
export const PH_2027 = {
  brackets: [
    [0, 0, 0], [250000, 0, 0.15], [400000, 22500, 0.20], [800000, 102500, 0.25],
    [2000000, 402500, 0.30], [8000000, 2202500, 0.35],
  ],
  benefitsExempt: 90000,
  sss: { eeRate: 0.05, erRate: 0.10, mscMin: 5000, mscMax: 35000, step: 500, ecLow: 10, ecHigh: 30, ecCut: 15000 },
  philhealth: { rate: 0.05, floor: 10000, ceiling: 100000 },
  pagibig: { eeLow: 0.01, eeHigh: 0.02, er: 0.02, lowCut: 1500, maxFundSalary: 10000 },
};

export function phTableTax(ti) {
  const b = PH_2027.brackets;
  let i = b.length - 1;
  while (i > 0 && ti <= b[i][0]) i--;
  const [lo, base, rate] = b[i];
  return { tax: Math.max(0, base + rate * (ti - lo)), rate };
}

// SSS monthly salary credit: P500 steps, compensation below P5,250 -> P5,000, P34,750 and over -> P35,000.
export function phSssMsc(monthly) {
  const s = PH_2027.sss;
  const msc = s.step * Math.floor((Math.max(0, monthly) + s.step / 2) / s.step);
  return Math.min(s.mscMax, Math.max(s.mscMin, msc));
}

const fmt = (n) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? 0 : Number(x));
const on = (x, d) => (x === undefined || x === null || x === '' ? d : x !== false && x !== 'false');

export const META = {
  id: 'philippines-income-tax-calculator',
  category: 'pay-and-salary',
  title: 'Philippines Income Tax Calculator 2027 (TRAIN Law, SSS, PhilHealth, Pag-IBIG)',
  short: 'Philippine income tax',
  country: 'PH',
  lang: 'en',
  currency: 'PHP',
  year: '2027',
  periods: ['year', 'month', 'semimonthly'],
  description: 'Work out Philippine income tax and take-home pay for 2027: TRAIN law rates, SSS, PhilHealth and Pag-IBIG, the P90,000 13th month exemption and MWE rules.',
  checked: '2026-12-31',
  sources: [
    { label: 'BIR: RR No. 11-2018 (TRAIN withholding rules, Annex E table for 2023 onwards, P90,000 benefits exclusion, MWE exemption)', url: 'https://assets.kpmg.com/content/dam/kpmg/ph/pdf/InTAX/2018/RR%20No.%2011-2018.pdf' },
    { label: 'BIR graduated income tax table effective 1 January 2023 (reproduced in Supreme Court OCA Circular No. 35-2024)', url: 'https://oca.judiciary.gov.ph/wp-content/uploads/2024/02/OCA-Circular-No.-35-2024.pdf' },
    { label: 'BIR press release via PIA: lower income tax rates from 2023', url: 'https://mirror.pia.gov.ph/press-releases/2022/12/28/individual-taxpayers-to-have-lower-income-tax-rates-in-2023' },
    { label: 'SSS: Understanding the SSS contribution table (15%, 5% employee share, MSC up to P35,000)', url: 'https://www.sss.gov.ph/?p=2292' },
    { label: 'SSS: final tranche of rate and MSC increases from January 2025 (MSC P5,000 to P35,000)', url: 'https://www.sss.gov.ph/?p=74788' },
    { label: 'KPMG summary of SSS Circular 2024-006 schedule (ranges and employee amounts)', url: 'https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/01/fa25-026.pdf.coredownload.inline.pdf' },
    { label: 'PhilHealth Circular 2020-0005 (premium schedule, equal sharing, floor and ceiling)', url: 'https://www.philhealth.gov.ph/circulars/2020/TS_circ2020-0005.pdf' },
    { label: 'PhilHealth Advisory 2025-0002 (5% rate, P10,000 floor, P100,000 ceiling)', url: 'https://www.philhealth.gov.ph/advisories/2025/PA2025-0002.pdf' },
    { label: 'Pag-IBIG Fund Circular No. 460 (2% rates, maximum fund salary P10,000 from February 2024)', url: 'https://www.grantthornton.com.ph/contentassets/3696729c37164538add37945681d7d6f/circular-no.-460---guidelines-on-the-pag-ibig-funds-implementation-of-increase-in-the-mfs-effective-february-2024-1.pdf' },
    { label: 'PIA: Pag-IBIG contribution increase effective February 2024', url: 'https://pia.gov.ph/news/2024/02/25/pag-ibig-fund-contribution-rate-increase-effective-february-2024' },
  ],
  assumptions: [
    'Figures are for calendar year 2027. The TRAIN law table for 2023 onwards has no scheduled change, so it is the one in force in 2027.',
    'You are a private-sector employee with compensation income only (no business income) and one employer for the whole year. Government workers pay GSIS instead of SSS, which this calculator does not cover.',
    'When the salary includes a 13th month pay, it is taken as one thirteenth of the yearly salary (after other benefits); the rest is paid evenly over 12 months.',
    '13th month pay and other bonuses and benefits are tax-free up to P90,000 a year in total; only the excess is taxed. De minimis benefits are not included.',
    'SSS, PhilHealth and Pag-IBIG are worked out on the regular monthly pay (not the 13th month or bonuses) and are deducted before tax, as the Tax Code allows.',
    'SSS: 5% employee share of the monthly salary credit (P5,000 to P35,000 in P500 steps); the part above P20,000 goes to the MySSS Pension Booster (MPF) and is still mandatory. No increase is scheduled after the January 2025 final tranche.',
    'PhilHealth: 5% of monthly basic salary, between a P10,000 floor and a P100,000 ceiling, shared equally (2.5% employee). PhilHealth has announced no change for 2026 or 2027, so the 2025 schedule is used.',
    'Pag-IBIG: 2% of monthly pay up to the P10,000 maximum fund salary (P200 a month), or 1% if monthly pay is P1,500 or less. Voluntary extra savings are not included.',
    'A statutory minimum wage earner pays no income tax on the minimum wage and its holiday, overtime, night shift and hazard pay; only bonuses and benefits above P90,000 are taxed.',
  ],
  method: [
    'Monthly pay = (salary - other benefits) / 13 if the salary includes a 13th month pay, otherwise / 12.',
    'SSS = 5% of the monthly salary credit (monthly pay rounded to the nearest P500, at least P5,000 and at most P35,000), times 12.',
    'PhilHealth = 2.5% of monthly pay kept between P10,000 and P100,000, times 12. Pag-IBIG = 2% of monthly pay up to P10,000, times 12.',
    'Taxable income = salary - tax-free 13th month and benefits (up to P90,000) - SSS, PhilHealth and Pag-IBIG.',
    'Tax from the TRAIN table for 2023 onwards: 0% up to P250,000, 15% to P400,000, then P22,500 + 20%, P102,500 + 25% above P800,000, P402,500 + 30% above P2 million and P2,202,500 + 35% above P8 million.',
    'Take-home pay = salary - income tax - SSS - PhilHealth - Pag-IBIG.',
  ],
  faq: [
    { q: 'How much can I earn before paying income tax in the Philippines?', a: 'Taxable income up to P250,000 a year is tax-free. Because SSS, PhilHealth, Pag-IBIG and up to P90,000 of 13th month pay and bonuses are taken off first, a salary of about P295,000 a year, including the 13th month pay, still pays no income tax.' },
    { q: 'Is the 13th month pay taxed?', a: 'Only the part above P90,000. The P90,000 limit covers the 13th month pay and all other bonuses and benefits together, so a big year-end bonus on top of the 13th month can push part of it into tax.' },
    { q: 'What is the most I pay to SSS, PhilHealth and Pag-IBIG?', a: 'SSS tops out at P1,750 a month (5% of the P35,000 maximum salary credit), PhilHealth at P2,500 a month (2.5% of P100,000) and Pag-IBIG at P200 a month, about P53,400 a year in total.' },
    { q: 'Do minimum wage earners pay income tax?', a: 'No tax is due on the statutory minimum wage or on its holiday, overtime, night shift and hazard pay. Bonuses and benefits above P90,000 are still taxable. SSS, PhilHealth and Pag-IBIG are still deducted.' },
    { q: 'Did the tax rates change for 2027?', a: 'No. The TRAIN law cut rates a second time from 1 January 2023, and that table stays in force for 2027 and later years unless a new law changes it.' },
  ],
  guide: 'Employees in the Philippines pay income tax under the graduated table of the TRAIN law (Republic Act 10963). Its second stage took effect on 1 January 2023 and has no end date, so it is the table for 2027. The first P250,000 of taxable income is tax-free, the next slice to P400,000 is taxed at 15%, and the rate rises through 20%, 25% and 30% to 35% on income above P8 million.\n\nTaxable income is smaller than your gross pay. Your share of SSS, PhilHealth and Pag-IBIG contributions is deducted first, and so is up to P90,000 of 13th month pay and other bonuses and benefits. A statutory minimum wage earner pays no income tax on the minimum wage itself.\n\nThe three contributions have their own caps. SSS takes 5% of your monthly salary credit, which runs from P5,000 to P35,000 in P500 steps since the final increase of January 2025. PhilHealth takes 2.5% of your basic monthly salary, counted as at least P10,000 and at most P100,000. Pag-IBIG takes 2% of pay up to P10,000, so at most P200 a month. Your employer pays its own, larger share on top of your salary.\n\nEnter your yearly gross pay including the 13th month pay. If you also get other bonuses, enter them under the options so the P90,000 exemption is applied correctly. Results show the year, the month and the usual semi-monthly payday.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 520000, min: 0, step: 1000, main: true, help: 'All pay for the year, including the 13th month pay and any bonuses.' },
  { id: 'has13th', label: 'Salary includes a 13th month pay', type: 'checkbox', default: true, help: 'Untick if the yearly amount is just 12 monthly salaries.' },
  { id: 'benefits', label: 'Other bonuses and benefits (in the salary)', type: 'money', default: 0, min: 0, step: 1000, advanced: true, help: 'Cash gifts, year-end bonus, productivity pay and similar, other than the 13th month.' },
  { id: 'mwe', label: 'Minimum wage earner', type: 'checkbox', default: false, advanced: true, help: 'Tick if you earn the statutory minimum wage for your region.' },
];

export function calculate(v) {
  const gross = Math.max(0, num(v.salary));
  if (!(gross > 0)) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in pesos to see your tax and take-home pay.', notes: [] };
  }
  const notes = [];
  const has13 = on(v.has13th, true);
  const mwe = on(v.mwe, false);
  let other = Math.max(0, num(v.benefits));
  if (other > gross) { other = gross; notes.push('Other bonuses and benefits were more than the salary, so they were capped at the salary.'); }
  const regular = gross - other;
  const monthly = regular / (has13 ? 13 : 12);
  const thirteenth = has13 ? monthly : 0;
  const benefitsTotal = thirteenth + other;
  const exempt = Math.min(PH_2027.benefitsExempt, benefitsTotal);
  const taxableBenefits = benefitsTotal - exempt;

  const s = PH_2027.sss;
  const msc = phSssMsc(monthly);
  const sss = 12 * s.eeRate * msc;
  const sssEr = 12 * (s.erRate * msc + (msc >= s.ecCut ? s.ecHigh : s.ecLow));
  const ph = PH_2027.philhealth;
  const phBase = Math.min(ph.ceiling, Math.max(ph.floor, monthly));
  const philhealth = 12 * (ph.rate / 2) * phBase;
  const pg = PH_2027.pagibig;
  const pgBase = Math.min(pg.maxFundSalary, monthly);
  const pagibig = 12 * (monthly <= pg.lowCut ? pg.eeLow : pg.eeHigh) * pgBase;
  const pagibigEr = 12 * pg.er * pgBase;
  const social = sss + philhealth + pagibig;

  const ti = mwe ? taxableBenefits : Math.max(0, gross - exempt - social);
  const { tax, rate } = phTableTax(ti);
  const net = gross - tax - social;

  const lines = [
    { id: 'income_tax', label: 'Income tax (withholding)', amount: tax, kind: 'tax' },
    { id: 'sss', label: 'SSS (5% of salary credit)', amount: sss, kind: 'social' },
    { id: 'philhealth', label: 'PhilHealth (2.5%)', amount: philhealth, kind: 'social' },
    { id: 'pagibig', label: 'Pag-IBIG (HDMF)', amount: pagibig, kind: 'social' },
    { id: 'taxable', label: 'Taxable income', amount: ti, kind: 'info' },
    { id: 'exempt_benefits', label: 'Tax-free 13th month and benefits', amount: exempt, kind: 'info' },
    { id: 'monthly_pay', label: 'Regular monthly pay', amount: monthly, kind: 'info' },
    { id: 'employer_cost', label: 'Employer cost (salary + employer SSS, EC, PhilHealth, Pag-IBIG)', amount: gross + sssEr + philhealth + pagibigEr, kind: 'info' },
  ];
  if (mwe) notes.push('As a minimum wage earner you pay no income tax on your minimum wage; only bonuses and benefits above P90,000 would be taxed.');
  else if (tax === 0) notes.push(`You pay no income tax: your taxable income of ${fmt(ti)} is within the P250,000 tax-free band.`);
  if (taxableBenefits > 0) notes.push(`${fmt(taxableBenefits)} of your 13th month pay and bonuses is above the P90,000 limit and is taxed.`);
  if (monthly >= 100000) notes.push('PhilHealth is capped at P2,500 a month because your monthly pay is at or above the P100,000 ceiling.');
  const eff = (tax + social) / gross;
  return {
    headline: { label: 'Take-home pay', amount: net },
    gross,
    lines,
    marginalRate: tax > 0 ? rate : 0,
    effectiveRate: eff,
    summary: `You keep ${fmt(net)} a year (${fmt(net / 12)} a month on average); ${(eff * 100).toFixed(1)}% of your salary goes to income tax, SSS, PhilHealth and Pag-IBIG in 2027.`,
    notes,
  };
}
