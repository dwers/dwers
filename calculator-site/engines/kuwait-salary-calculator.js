// Kuwait salary calculator: take-home pay in Kuwait for 2027.
// No personal income tax on salaries. Kuwaiti nationals pay PIFSS (Public Institution for Social Security) contributions:
// basic insurance 5% on salary up to KWD 1,500 (minimum KWD 230 in the private and oil sectors), supplementary
// insurance 5% on the next KWD 1,250 (salary between 1,500 and 2,750), pension increase 2.5% on up to KWD 2,750,
// the financial remuneration fund 2.5% on up to KWD 1,500, and (private and oil sectors only) unemployment
// insurance 0.5% on up to KWD 2,750. Expats pay nothing. Optional end-of-service indemnity under
// Articles 51 and 53 of the Private Sector Labour Law No. 6 of 2010. Pure ES module, no imports.

export const PIFSS = {
  basicMin: 230,       // KWD a month, private and oil sectors only
  basicMax: 1500,      // KWD a month
  suppMax: 2750,       // KWD a month (basic + supplementary)
  employee: { basic: 0.05, supp: 0.05, increase: 0.025, remuneration: 0.025, unemployment: 0.005 },
  employer: { basic: 0.10, supp: 0.10, increase: 0.01, remuneration: 0, unemployment: 0.005 },
};

// Article 51 (monthly-paid workers): 15 days' wage for each of the first five years and one month's wage for each
// later year, part years pro rata, capped at 18 months' wage. Daily wage = monthly wage / 26 (Article 67 working days,
// the common practice). Article 53: a worker who resigns an open-ended contract gets nothing under 3 years,
// half from 3 to under 5 years, two thirds from 5 to under 10 years, and the full amount from 10 years.
export function kuwaitIndemnity(monthlyWage, years, resigned) {
  const w = Math.max(0, Number(monthlyWage) || 0);
  const y = Math.max(0, Math.min(Number(years) || 0, 60));
  if (w <= 0 || y <= 0) return { full: 0, amount: 0, share: 0, capped: false };
  const raw = (w / 26) * 15 * Math.min(y, 5) + w * Math.max(0, y - 5);
  const cap = w * 18;
  const full = Math.min(raw, cap);
  let share = 1;
  if (resigned) share = y < 3 ? 0 : y < 5 ? 1 / 2 : y < 10 ? 2 / 3 : 1;
  return { full, amount: full * share, share, capped: raw > cap };
}

const fmt = (n) => new Intl.NumberFormat('en-KW', { style: 'currency', currency: 'KWD', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? 0 : Number(x));
const pct = (x) => `${+(x * 100).toFixed(2)}%`;

export const META = {
  id: 'kuwait-salary-calculator',
  category: 'pay-and-salary',
  title: 'Kuwait Salary Calculator 2027 (Take-Home Pay After PIFSS)',
  short: 'Kuwait take-home pay',
  country: 'KW',
  lang: 'en',
  currency: 'KWD',
  year: '2027',
  periods: ['year', 'month'],
  description: 'Work out Kuwait take-home pay for 2027: no income tax, PIFSS contributions for Kuwaitis, nothing for expats, and an end-of-service indemnity estimate.',
  checked: '2026-12-31',
  sources: [
    { label: 'PIFSS: Brief guide to the Social Insurance Law (2023 edition) – monthly contribution rates, ceilings and the KWD 230 minimum', url: 'https://www.pifss.gov.kw/Lists/BriefLegislationGuideList/Attachments/1/%d8%af%d9%84%d9%8a%d9%84%20%d8%a7%d9%84%d8%aa%d8%a7%d9%94%d9%85%d9%8a%d9%86%d8%a7%d8%aa-%20%d8%b9%d8%b1%d8%a8%d9%8a%2010.pdf' },
    { label: 'PIFSS: Brief legislation guide page', url: 'http://www.pifss.gov.kw/sites/Ar/pages/pensionsocialsecuritysector/brieflegislationguide.aspx' },
    { label: 'ISSA country profile: Kuwait (policies as of 1 January 2024): basic 230–1,500, supplementary 1,501–2,750, remuneration 2.5% to 1,500, unemployment 0.5%; citizens only', url: 'https://www.issa.int/sites/default/files/documents/2025-10/Kuwait_0.pdf' },
    { label: 'Oracle HCM: Social insurance calculation for Kuwait (private 10.5% / 11.5%, government 10% / 11%)', url: 'https://docs.oracle.com/en/cloud/saas/human-resources/faakw/social-insurance-calculation-for-kuwait.html' },
    { label: 'Al Tamimi: Unemployment Insurance Law – 0.5% employee and employer, Kuwaitis in the private and oil sectors, up to KWD 2,750', url: 'https://www.tamimi.com/law-update-articles/introduction-of-unemployment-insurance-law-in-kuwait' },
    { label: 'PwC Worldwide Tax Summaries: Kuwait – no personal income tax on individuals', url: 'https://taxsummaries.pwc.com/kuwait/individual/taxes-on-personal-income' },
    { label: 'PwC Worldwide Tax Summaries: Kuwait other taxes – no social security for expatriates', url: 'https://taxsummaries.pwc.com/Kuwait/Individual/Other-taxes' },
    { label: 'KPMG Kuwait Tax Guide 2026: income earned by employees is not taxable in Kuwait', url: 'https://assets.kpmg.com/content/dam/kpmgsites/kw/pdf/insights/2026/kuwait-tax-guide-2026-web.pdf.coredownload.inline.pdf' },
    { label: 'Teamed: Kuwait end-of-service indemnity (Articles 51 and 53, 18-month cap, resignation shares)', url: 'https://www.teamed.global/gulf-employment-law/kuwait-end-of-service-indemnity' },
    { label: 'Commoner Law: Kuwait indemnity calculator and worked example (KWD 800, 7 years = KWD 3,907.69)', url: 'https://commoner-law.com/kuwait/tools/end-of-service-indemnity-calculator' },
    { label: 'AAP Tax Law: Kuwait indemnity worked example (KWD 600, 7 years, resigned = KWD 1,953.85)', url: 'https://www.aaptaxlaw.com/kuwait/end-of-service-indemnity-calculator.html' },
  ],
  assumptions: [
    'Kuwait does not tax individuals\' employment income, for Kuwaitis or expats.',
    'PIFSS rates and ceilings come from PIFSS\'s own brief guide to the Social Insurance Law (2023 edition); we found no later change in force on 1 January 2027.',
    'The contribution salary is your monthly gross pay unless you enter a different figure. In government it includes the social and children\'s allowances; in the private and oil sectors it is the wage.',
    'In the private and oil sectors the basic insurance is worked out on at least KWD 230 a month. No minimum is shown for government employees.',
    'The financial remuneration fund contribution (2.5% up to KWD 1,500) stops after 18 years of contributions counted from 1 January 2015, so it still applies to everyone in 2027.',
    'Unemployment insurance (0.5%) applies only to Kuwaitis in the private and oil sectors.',
    'GCC nationals working in Kuwait pay their home country\'s scheme rate; enter it under More options. It is applied to the contribution salary without a cap.',
    'The indemnity estimate is for monthly-paid private-sector workers: it uses monthly wage / 26 as the daily wage, the last full wage including regular allowances, and ignores unused leave and any forfeiture for misconduct.',
  ],
  method: [
    'Income tax on salary is zero.',
    'Basic insurance: 5% of the monthly contribution salary up to KWD 1,500 (at least KWD 230 in the private and oil sectors).',
    'Supplementary insurance: 5% of the part between KWD 1,500 and KWD 2,750 (at most KWD 1,250 a month).',
    'Pension increase 2.5% of salary up to KWD 2,750; financial remuneration 2.5% of salary up to KWD 1,500; unemployment 0.5% up to KWD 2,750 (private and oil sectors only).',
    'Employer share: 10% basic, 10% supplementary, 1% pension increase and 0.5% unemployment (private and oil sectors).',
    'Indemnity = monthly wage / 26 x 15 days for each of the first five years + one month\'s wage for each later year, capped at 18 months, times the Article 53 share if you resign.',
  ],
  faq: [
    { q: 'Is there income tax on salaries in Kuwait?', a: 'No. Kuwait has no personal income tax, so employees, Kuwaiti or expat, are not taxed on their pay.' },
    { q: 'How much PIFSS is deducted from a Kuwaiti salary?', a: 'In the private sector, 10.5% of salary up to KWD 1,500 (5% basic, 2.5% pension increase, 2.5% remuneration, 0.5% unemployment), plus 8% of the part between KWD 1,500 and KWD 2,750. Nothing above KWD 2,750.' },
    { q: 'Do expats pay social security in Kuwait?', a: 'No. PIFSS covers Kuwaiti citizens. Expats get an end-of-service indemnity from their employer instead.' },
    { q: 'How is end-of-service indemnity calculated in Kuwait?', a: '15 days\' wage for each of the first five years and one month\'s wage for each year after, up to 18 months\' wage. If you resign an open-ended contract you get none under 3 years, half up to 5, two thirds up to 10, and all of it after 10.' },
    { q: 'Do government employees pay unemployment insurance?', a: 'No. The 0.5% unemployment insurance applies to Kuwaitis in the private and oil sectors only, so government employees pay 0.5% less.' },
  ],
  guide: 'Kuwait has no personal income tax. Income earned by employees is not taxed, whether you are a Kuwaiti national or an expat, so for an expat the take-home pay is the whole gross salary.\n\nKuwaiti nationals pay several contributions to the Public Institution for Social Security (PIFSS), all worked out on the monthly salary. Basic insurance takes 5% of salary up to KWD 1,500; in the private and oil sectors it is never worked out on less than KWD 230. Supplementary insurance takes another 5% of the part between KWD 1,500 and KWD 2,750. On top of that come 2.5% for the pension increase fund (on salary up to KWD 2,750), 2.5% for the financial remuneration fund (on salary up to KWD 1,500) and, for private and oil sector workers only, 0.5% for unemployment insurance (up to KWD 2,750). So a private-sector Kuwaiti pays 10.5% on the first KWD 1,500 and 8% on the next KWD 1,250, and nothing on pay above KWD 2,750. The employer adds 10% basic, 10% supplementary, 1% pension increase and 0.5% unemployment.\n\nIn government, the salary used includes the social and children\'s allowances, so enter that figure under More options if it differs from your gross pay. GCC nationals working in Kuwait pay their home country\'s scheme rate instead.\n\nPrivate-sector employees also earn an end-of-service indemnity under the Labour Law: 15 days\' wage for each of the first five years and a month\'s wage for each year after, capped at 18 months. If you resign an open-ended contract the amount is cut: nothing under three years, half up to five, two thirds up to ten. Enter your monthly wage and years of service to see an estimate.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 18000, min: 0, step: 100, main: true },
  { id: 'nationality', label: 'Nationality', type: 'select', default: 'expat', options: [{ value: 'expat', label: 'Expat / non-GCC' }, { value: 'kuwaiti', label: 'Kuwaiti national' }, { value: 'gcc', label: 'Other GCC national' }] },
  { id: 'sector', label: 'Where you work (Kuwaitis)', type: 'select', default: 'private', options: [{ value: 'private', label: 'Private or oil sector' }, { value: 'government', label: 'Government' }] },
  { id: 'contribSalary', label: 'Contribution salary per month', type: 'money', default: 0, min: 0, step: 50, advanced: true, help: 'The salary PIFSS uses. Leave empty to use gross pay / 12.' },
  { id: 'gccRate', label: 'Home scheme employee rate (GCC nationals)', type: 'percent', default: 0, min: 0, max: 30, step: 0.25, advanced: true, help: 'Only for citizens of other GCC states: the employee rate of your home pension scheme.' },
  { id: 'wage', label: 'Monthly wage (for indemnity)', type: 'money', default: 0, min: 0, step: 50, advanced: true, help: 'Last monthly wage including regular allowances.' },
  { id: 'years', label: 'Years of service (for indemnity)', type: 'number', default: 0, min: 0, max: 60, step: 0.5, advanced: true, blank: true },
  { id: 'leaving', label: 'How the job ends (for indemnity)', type: 'select', default: 'employer', options: [{ value: 'employer', label: 'Employer ends it or contract term ends' }, { value: 'resign', label: 'I resign (open-ended contract)' }], advanced: true },
];

export function calculate(v) {
  const gross = Math.max(0, num(v.salary));
  if (!(gross > 0)) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in KWD to see your take-home pay.', notes: [] };
  }
  const nat = ['kuwaiti', 'gcc'].includes(v.nationality) ? v.nationality : 'expat';
  const gov = v.sector === 'government';
  const entered = num(v.contribSalary) > 0;
  const s = entered ? num(v.contribSalary) : gross / 12;
  const lines = [{ id: 'income_tax', label: 'Income tax (none in Kuwait)', amount: 0, kind: 'tax' }];
  const notes = [];
  let employee = 0, employer = 0, marginal = 0;
  if (nat === 'kuwaiti') {
    const e = PIFSS.employee, r = PIFSS.employer;
    const basicBase = Math.min(gov ? s : Math.max(s, PIFSS.basicMin), PIFSS.basicMax);
    const suppBase = Math.max(0, Math.min(s, PIFSS.suppMax) - PIFSS.basicMax);
    const incBase = Math.min(s, PIFSS.suppMax);
    const remBase = Math.min(s, PIFSS.basicMax);
    const unBase = gov ? 0 : Math.min(s, PIFSS.suppMax);
    const m = {
      basic: basicBase * e.basic, supp: suppBase * e.supp, increase: incBase * e.increase,
      remuneration: remBase * e.remuneration, unemployment: unBase * e.unemployment,
    };
    const er = basicBase * r.basic + suppBase * r.supp + incBase * r.increase + unBase * r.unemployment;
    employee = 12 * (m.basic + m.supp + m.increase + m.remuneration + m.unemployment);
    employer = 12 * er;
    lines.push({ id: 'pifss_basic', label: 'PIFSS basic insurance (5%)', amount: m.basic * 12, kind: 'pension' });
    lines.push({ id: 'pifss_supp', label: 'PIFSS supplementary insurance (5%)', amount: m.supp * 12, kind: 'pension' });
    lines.push({ id: 'pifss_increase', label: 'Pension increase fund (2.5%)', amount: m.increase * 12, kind: 'pension' });
    lines.push({ id: 'pifss_remuneration', label: 'Financial remuneration fund (2.5%)', amount: m.remuneration * 12, kind: 'pension' });
    if (!gov) lines.push({ id: 'unemployment', label: 'Unemployment insurance (0.5%)', amount: m.unemployment * 12, kind: 'social' });
    lines.push({ id: 'contrib_salary', label: 'Contribution salary used (yearly)', amount: s * 12, kind: 'info' });
    lines.push({ id: 'pifss_month', label: 'Monthly PIFSS deduction', amount: employee / 12, kind: 'info' });
    lines.push({ id: 'employer_pifss', label: 'Employer PIFSS share', amount: employer, kind: 'info' });
    if (!entered) {
      if (s < PIFSS.basicMax) marginal = (gov || s >= PIFSS.basicMin ? e.basic : 0) + e.increase + e.remuneration + (gov ? 0 : e.unemployment);
      else if (s < PIFSS.suppMax) marginal = e.supp + e.increase + (gov ? 0 : e.unemployment);
    }
    if (s > PIFSS.suppMax) notes.push(`PIFSS contributions stop at ${fmt(PIFSS.suppMax)} a month of salary.`);
    if (!gov && s < PIFSS.basicMin) notes.push(`Basic insurance is worked out on the ${fmt(PIFSS.basicMin)} monthly minimum for private and oil sector workers.`);
    if (gov) notes.push('For government employees the contribution salary includes the social and children\'s allowances. Enter it under More options if it differs.');
  } else if (nat === 'gcc') {
    const rate = Math.min(Math.max(num(v.gccRate), 0), 30) / 100;
    employee = s * rate * 12;
    lines.push({ id: 'pifss_basic', label: rate > 0 ? `Home-country pension (${pct(rate)})` : 'Home-country pension (enter your rate)', amount: employee, kind: 'pension' });
    marginal = entered ? 0 : rate;
    notes.push('GCC nationals pay their home scheme\'s rate through PIFSS. Enter your home scheme\'s employee rate under More options; its own wage cap is not applied here.');
  } else {
    lines.push({ id: 'pifss_basic', label: 'Social security (none for expats)', amount: 0, kind: 'pension' });
  }
  lines.push({ id: 'employer_cost', label: nat === 'kuwaiti' ? 'Employer cost (salary + employer PIFSS)' : 'Employer cost (salary)', amount: gross + employer, kind: 'info' });
  const wage = num(v.wage), years = num(v.years);
  if (wage > 0 && years > 0) {
    const resigned = v.leaving === 'resign';
    const ind = kuwaitIndemnity(wage, years, resigned);
    lines.push({ id: 'indemnity', label: resigned ? 'End-of-service indemnity estimate (after resignation share)' : 'End-of-service indemnity estimate', amount: ind.amount, kind: 'info' });
    if (resigned && ind.share < 1) notes.push(ind.share === 0 ? 'No indemnity is due if you resign an open-ended contract with under three years of service.' : `On resignation you get ${ind.share === 0.5 ? 'half' : 'two thirds'} of the full indemnity of ${fmt(ind.full)}.`);
    if (ind.capped) notes.push('The indemnity is capped at 18 months\' wage.');
    if (years > 60) notes.push('Years of service are capped at 60.');
  }
  const net = gross - employee;
  return {
    headline: { label: 'Take-home pay', amount: net },
    gross,
    lines,
    marginalRate: marginal,
    effectiveRate: employee / gross,
    summary: employee > 0
      ? `You keep ${fmt(net)} a year (${fmt(net / 12)} a month); there is no income tax and ${fmt(employee)} goes to social security.`
      : `You keep all ${fmt(net)} a year (${fmt(net / 12)} a month): Kuwait has no income tax${nat === 'expat' ? ' and no social security for expats' : ''}.`,
    notes,
  };
}
