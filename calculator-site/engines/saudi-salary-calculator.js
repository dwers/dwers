// Saudi salary calculator: take-home pay in Saudi Arabia for calendar year 2027.
// No personal income tax on salaries. Saudi nationals pay GOSI annuities (pension) and SANED (unemployment insurance)
// on the contribution wage (basic + housing), SAR 1,500 to SAR 45,000 a month. People first registered on or after
// 3 July 2024 fall under the new Social Insurance Law (Royal Decree M/273), whose annuity rate steps up each July.
// Non-Saudis pay nothing; the employer pays 2% occupational hazards. Pure ES module, no imports.

export const GOSI = {
  wageMin: 1500,           // SAR a month, Saudi contributors (GOSI)
  wageMax: 45000,          // SAR a month (Social Insurance Law Art. 8(2))
  saned: 0.0075,           // each for employee and employer (1.5% split equally)
  hazards: 0.02,           // employer only
  legacyAnnuity: 0.09,     // each, registered before 3 July 2024
  // New-law annuity share each (employee = employer), by contribution month in 2027:
  newAnnuity2027: { janJun: 0.10, julDec: 0.105 }, // 20% total from July 2026, 21% from July 2027
};

const fmt = (n) => new Intl.NumberFormat('en-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? 0 : Number(x));
const pct = (x) => `${+(x * 100).toFixed(2)}%`;

export const META = {
  id: 'saudi-salary-calculator',
  category: 'pay-and-salary',
  title: 'Saudi Salary Calculator 2027 (Take-Home Pay After GOSI)',
  short: 'Saudi take-home pay',
  country: 'SA',
  lang: 'en',
  currency: 'SAR',
  year: '2027',
  periods: ['year', 'month'],
  description: 'Work out Saudi take-home pay for 2027: no income tax on salaries, GOSI pension and SANED for Saudis (old or new law), and the employer cost.',
  checked: '2026-12-31',
  sources: [
    { label: 'Social Insurance Law 1445 (Royal Decree M/273) and its implementing decision: annuity rates 18% rising 1 point a year to 22%, split 50/50; SANED 1.5%; cap SAR 45,000', url: 'https://qanoniah.com/en/File/MO1KpeND47mmRed7VbAa2dZxE-Social-Insurance-Law-1445' },
    { label: 'GOSI: Saudi workers – annuities 9% + 9%, contribution wage basic + housing, SAR 1,500 to SAR 45,000', url: 'https://www.gosi.gov.sa/GOSIOnline/Saudi_Workers&locale=en_US' },
    { label: 'GOSI: Social Insurance Law (1421) – occupational hazards 2% employer, annuities, maximum wage', url: 'https://beta.gosi.gov.sa/en/social-insurance' },
    { label: 'Argaam (citing GOSI): new-law rate rises 0.5% a year from the second to fifth year, for people with no earlier contribution periods', url: 'https://www.argaam.com/en/article/articledetail/id/1824657' },
    { label: 'Oracle Payroll 25B: GOSI new-law annuity rates by date (9%, 9.5% July 2025, 10% July 2026, 10.5% July 2027, 11% July 2028)', url: 'https://docs.oracle.com/en/cloud/saas/readiness/hcm/25b/payr-25b/25B-payroll-wn-f37393.htm' },
    { label: 'Emplotec GOSI calculator (independent check: legacy 9.75% / 11.75%, new law 10.75% / 12.75% from July 2026)', url: 'https://www.emplotec.com/tools/gosi-calculator' },
    { label: 'PwC: GCC social security updates 2026 (legacy 21.5% total, new law 23.5% from 1 July 2026)', url: 'https://www.pwc.com/m1/en/tax/documents/2026/gcc-social-security-employment-updates.pdf' },
    { label: 'PwC Worldwide Tax Summaries: Saudi Arabia – no income tax on earnings derived only from employment', url: 'https://taxsummaries.pwc.com/saudi-arabia/individual/taxes-on-personal-income' },
    { label: 'ZATCA: Income Tax Law scope (companies\' non-Saudi shareholders and non-residents with Saudi-source income)', url: 'https://zatca.gov.sa/en/RulesRegulations/Taxes/Pages/IncomeTaxLaw.aspx' },
  ],
  assumptions: [
    'Salaries from employment in Saudi Arabia are not subject to income tax. ZATCA\'s Income Tax Law pages describe who is taxed (business activity, companies\' foreign shareholders and non-residents) but we found no ZATCA page stating the salary rule in so many words; PwC\'s tax summary states it directly.',
    'The contribution wage is basic pay plus housing allowance. If you leave it empty, your gross pay / 12 is used; most people should enter basic + housing, because transport and other allowances do not count.',
    'New-law contributors (first registered with GOSI on or after 3 July 2024 with no earlier contribution periods) pay 10% annuities for January to June 2027 and 10.5% for July to December 2027; the yearly figure adds the two halves.',
    'Saudis registered before 3 July 2024 keep the 9% annuity rate. SANED is 0.75% for both groups.',
    'The contribution wage is held between SAR 1,500 and SAR 45,000 a month for Saudis and taken as the same every month of the year.',
    'Non-Saudis (including GCC nationals, who stay in their home country\'s scheme) have no GOSI deduction in this calculator; the employer pays 2% occupational hazards, shown as an info line.',
  ],
  method: [
    'Income tax on salary is zero.',
    'Contribution wage (monthly) = basic + housing, held between SAR 1,500 and SAR 45,000 for Saudis.',
    'Saudis registered before 3 July 2024: annuities 9% + SANED 0.75% = 9.75% of the contribution wage each month.',
    'Saudis under the new law: annuities 10% (Jan to Jun 2027) and 10.5% (Jul to Dec 2027), plus SANED 0.75%, so 10.75% then 11.25% of the contribution wage.',
    'Employer cost adds the employer share: the same annuity rate, SANED 0.75% and occupational hazards 2% for Saudis; 2% occupational hazards only for non-Saudis.',
    'Take-home pay = gross salary minus the yearly GOSI employee deductions.',
  ],
  faq: [
    { q: 'Is there income tax on salaries in Saudi Arabia?', a: 'No. Income from employment in Saudi Arabia is not taxed, for Saudis or expats. Saudis pay GOSI social insurance instead; Saudis and GCC nationals in business may owe zakat, and others may owe income tax on business profits.' },
    { q: 'How much GOSI is deducted from a Saudi salary?', a: 'If you were registered before 3 July 2024, 9.75% of basic plus housing (9% pension and 0.75% SANED). If you joined under the new law, 10.75% from July 2026 and 11.25% from July 2027, rising to 11.75% from July 2028.' },
    { q: 'Do expats pay GOSI?', a: 'No employee contribution is taken from non-Saudis. The employer pays 2% of basic plus housing for occupational hazards.' },
    { q: 'What salary is GOSI worked out on?', a: 'Basic wage plus housing allowance, not transport or other allowances. It is capped at SAR 45,000 a month, and for Saudis it cannot be below SAR 1,500.' },
    { q: 'Who is under the new Social Insurance Law?', a: 'Saudis who first register with GOSI on or after 3 July 2024 with no earlier contribution periods. People already insured before then stay on the old rates.' },
  ],
  guide: 'Saudi Arabia does not tax salaries. Expats and Saudis alike keep their gross pay apart from social insurance, so for most expats take-home pay equals gross pay. Income tax and zakat apply to businesses and some investment income, not to wages.\n\nSaudi nationals pay GOSI contributions on their contribution wage, which is basic salary plus housing allowance, between SAR 1,500 and SAR 45,000 a month. Two parts come out of pay: the annuities (pension) branch and SANED unemployment insurance at 0.75%. Saudis already insured before 3 July 2024 pay 9% for annuities, 9.75% in all.\n\nThe new Social Insurance Law applies to Saudis first registered from 3 July 2024. Their annuity rate started at 9% and rises by half a point each July until it reaches 11% in July 2028. For calendar 2027 that means 10% for January to June and 10.5% from July, so the total deduction is 10.75% and then 11.25% of basic plus housing. The employer pays the same annuity rate, 0.75% SANED and 2% occupational hazards.\n\nNon-Saudis have nothing deducted; the employer pays 2% for occupational hazards. GCC nationals working in Saudi Arabia stay in their own country\'s scheme, which this calculator does not cover. Enter basic plus housing under More options if your allowances are not all part of it.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 180000, min: 0, step: 1000, main: true },
  { id: 'nationality', label: 'Nationality', type: 'select', default: 'saudi', options: [{ value: 'saudi', label: 'Saudi national' }, { value: 'nonsaudi', label: 'Non-Saudi (expat)' }] },
  { id: 'joined', label: 'First registered with GOSI', type: 'select', default: 'old', options: [{ value: 'old', label: 'Before 3 July 2024 (old rates)' }, { value: 'new', label: 'On or after 3 July 2024 (new law)' }] },
  { id: 'contribWage', label: 'Basic + housing per month', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'The GOSI contribution wage. Leave empty to use gross pay / 12.' },
];

export function calculate(v) {
  const gross = Math.max(0, num(v.salary));
  if (!(gross > 0)) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in SAR to see your take-home pay.', notes: [] };
  }
  const saudi = v.nationality !== 'nonsaudi';
  const isNew = v.joined === 'new';
  const entered = num(v.contribWage) > 0;
  const wage = entered ? num(v.contribWage) : gross / 12;
  const lines = [{ id: 'income_tax', label: 'Income tax (none on salaries)', amount: 0, kind: 'tax' }];
  const notes = [];
  let employee = 0, employerCost = 0, marginal = 0;
  if (saudi) {
    const base = Math.min(Math.max(wage, GOSI.wageMin), GOSI.wageMax);
    const a1 = isNew ? GOSI.newAnnuity2027.janJun : GOSI.legacyAnnuity;
    const a2 = isNew ? GOSI.newAnnuity2027.julDec : GOSI.legacyAnnuity;
    const annuity = base * 6 * a1 + base * 6 * a2;
    const saned = base * 12 * GOSI.saned;
    employee = annuity + saned;
    const erAnnuity = annuity, erSaned = saned, hazards = base * 12 * GOSI.hazards;
    employerCost = erAnnuity + erSaned + hazards;
    lines.push({ id: 'gosi_annuity', label: isNew ? 'GOSI pension (annuities, 10% then 10.5%)' : 'GOSI pension (annuities, 9%)', amount: annuity, kind: 'pension' });
    lines.push({ id: 'saned', label: 'SANED unemployment insurance (0.75%)', amount: saned, kind: 'social' });
    lines.push({ id: 'contrib_wage', label: 'Contribution wage used (yearly)', amount: base * 12, kind: 'info' });
    lines.push({ id: 'gosi_month_h1', label: `Monthly GOSI deduction, Jan–Jun 2027 (${pct(a1 + GOSI.saned)})`, amount: base * (a1 + GOSI.saned), kind: 'info' });
    if (isNew) lines.push({ id: 'gosi_month_h2', label: `Monthly GOSI deduction, Jul–Dec 2027 (${pct(a2 + GOSI.saned)})`, amount: base * (a2 + GOSI.saned), kind: 'info' });
    lines.push({ id: 'employer_gosi', label: 'Employer GOSI (annuities, SANED, 2% hazards)', amount: employerCost, kind: 'info' });
    marginal = !entered && wage >= GOSI.wageMin && wage < GOSI.wageMax ? (a1 + a2) / 2 + GOSI.saned : 0;
    if (wage > GOSI.wageMax) notes.push(`GOSI contributions stop at the cap of ${fmt(GOSI.wageMax)} a month of basic + housing.`);
    if (wage < GOSI.wageMin) notes.push(`Your contribution wage is below the SAR 1,500 minimum, so GOSI is worked out on ${fmt(GOSI.wageMin)} a month.`);
    if (!entered) notes.push('GOSI is worked out on basic + housing only. Enter that figure under More options if your pay includes other allowances.');
    if (isNew) notes.push('New-law annuity rates rise to 11% each for employee and employer from July 2028.');
  } else {
    const base = Math.min(wage, GOSI.wageMax);
    employerCost = base * 12 * GOSI.hazards;
    lines.push({ id: 'gosi_annuity', label: 'GOSI (no employee contribution for non-Saudis)', amount: 0, kind: 'pension' });
    lines.push({ id: 'employer_gosi', label: 'Employer occupational hazards (2%)', amount: employerCost, kind: 'info' });
    notes.push('GCC nationals pay into their home country\'s scheme at its own rate, which this calculator does not include.');
  }
  lines.push({ id: 'employer_cost', label: 'Employer cost (salary + employer GOSI)', amount: gross + employerCost, kind: 'info' });
  const net = gross - employee;
  return {
    headline: { label: 'Take-home pay', amount: net },
    gross,
    lines,
    marginalRate: marginal,
    effectiveRate: employee / gross,
    summary: saudi
      ? `You keep ${fmt(net)} a year (about ${fmt(net / 12)} a month); there is no income tax and ${fmt(employee)} goes to GOSI.`
      : `You keep all ${fmt(net)} a year (${fmt(net / 12)} a month): no income tax on salaries and no GOSI deduction for non-Saudis.`,
    notes,
  };
}

