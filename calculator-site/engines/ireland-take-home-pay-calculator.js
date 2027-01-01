// Ireland take-home pay calculator for the 2027 tax year (Budget 2027 / Finance Act 2026 figures).
// Income tax (20% / 40% with tax credits), USC, PRSI Class A (4.35% to 30 Sept, 4.5% from 1 Oct 2027, with PRSI credit),
// optional pension contribution with relief at the marginal rate, rent tax credit and MyFutureFund auto-enrolment.
// Pure ES module, no imports.

const fmt = (n) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const pct = (x) => `${(x * 100).toFixed(2).replace(/\.?0+$/, '')}%`;

// ---- 2027 figures (revenue.ie, gov.ie Budget 2027) ----
export const IE_2027 = {
  rates: { standard: 0.20, higher: 0.40 },
  band: { single: 46500, singleParent: 50500, married: 55500, marriedIncreaseMax: 37500 },
  credits: { personal: 2125, married: 4250, employee: 2125, spccc: 1900, homeCarer: 2050, ageSingle: 245, ageMarried: 490, rentSingle: 1150, rentJoint: 2300 },
  exemption65: { single: 18000, married: 36000, child12: 575, child3plus: 830 },
  usc: { exempt: 13000, bands: [[12012, 0.005], [30300, 0.02], [70044, 0.03], [Infinity, 0.08]], reducedLimit: 60000, reduced: [[12012, 0.005], [Infinity, 0.02]] },
  prsi: {
    // Class A employee rate: 4.35% to 30 September 2027, 4.5% from 1 October 2027 (9 of 12 months / 39 of 52 weeks at the lower rate).
    periods: [{ share: 0.75, employee: 0.0435, employerHigh: 0.114, employerLow: 0.0915, classJ: 0.0085 }, { share: 0.25, employee: 0.045, employerHigh: 0.1155, employerLow: 0.093, classJ: 0.01 }],
    exemptWeekly: 352, creditTopWeekly: 424, creditMax: 12, creditStart: 352.01, employerLowWeekly: 600, employerMinWeekly: 38,
  },
  pensionLimit: { u30: 0.15, '30s': 0.20, '40s': 0.25, '50to54': 0.30, '55to59': 0.35, '60to64': 0.40, '65to69': 0.40, '70plus': 0.40 },
  pensionEarningsCap: 115000,
  autoEnrol: { rate: 0.015, cap: 80000 },
};
const R = IE_2027;

const STATUSES = ['single', 'married1', 'married2', 'singleParent'];
const AGES = ['u30', '30s', '40s', '50to54', '55to59', '60to64', '65to69', '70plus'];

export function usc(income, reduced) {
  if (!(income > R.usc.exempt)) return 0;
  const bands = reduced && income <= R.usc.reducedLimit ? R.usc.reduced : R.usc.bands;
  let t = 0, lo = 0;
  for (const [top, rate] of bands) { if (income > lo) t += (Math.min(income, top) - lo) * rate; lo = top; }
  return t;
}

// Weekly PRSI credit: EUR 12 at EUR 352.01, reduced by one-sixth of earnings over EUR 352.01, nil above EUR 424.
export function prsiCreditWeekly(w) {
  const p = R.prsi;
  if (w <= p.exemptWeekly || w > p.creditTopWeekly) return 0;
  return Math.max(0, p.creditMax - Math.max(0, w - p.creditStart) / 6);
}
export function employeePrsi(salary, exempt) {
  const w = salary / 52;
  if (exempt || w <= R.prsi.exemptWeekly) return 0;
  const cr = prsiCreditWeekly(w);
  return 52 * R.prsi.periods.reduce((s, q) => s + q.share * Math.max(0, q.employee * w - cr), 0);
}
function employerPrsi(salary, classJ) {
  const w = salary / 52;
  if (w < R.prsi.employerMinWeekly) return 0;
  return 52 * w * R.prsi.periods.reduce((s, q) => s + q.share * (classJ ? q.classJ : (w > R.prsi.employerLowWeekly ? q.employerHigh : q.employerLow)), 0);
}

// Income tax for one tax unit (a single person, or a jointly assessed couple).
function unitTax({ status, taxable, spouseTaxable, age65, children, homeCarer, rent, ownPay, spousePay }) {
  const married = status === 'married1' || status === 'married2';
  const c = R.credits;
  const total = taxable + (status === 'married2' ? spouseTaxable : 0);
  let band = status === 'single' ? R.band.single : status === 'singleParent' ? R.band.singleParent : R.band.married;
  if (status === 'married2') band += Math.min(R.band.marriedIncreaseMax, Math.max(0, Math.min(taxable, spouseTaxable)));
  const gross = R.rates.standard * Math.min(total, band) + R.rates.higher * Math.max(0, total - band);
  const credits = [];
  credits.push({ id: married ? 'married' : 'personal', label: married ? 'Married or civil partner tax credit' : 'Personal tax credit', amount: married ? c.married : c.personal });
  credits.push({ id: 'employee', label: 'Employee (PAYE) tax credit', amount: Math.min(c.employee, 0.2 * ownPay) });
  if (status === 'married2' && spousePay > 0) credits.push({ id: 'employee_spouse', label: "Spouse's employee tax credit", amount: Math.min(c.employee, 0.2 * spousePay) });
  if (status === 'singleParent') credits.push({ id: 'spccc', label: 'Single person child carer credit', amount: c.spccc });
  if (status === 'married1' && homeCarer) credits.push({ id: 'home_carer', label: 'Home carer tax credit', amount: c.homeCarer });
  if (age65) credits.push({ id: 'age', label: 'Age tax credit', amount: married ? c.ageMarried : c.ageSingle });
  if (rent > 0) credits.push({ id: 'rent', label: 'Rent tax credit', amount: Math.min(0.2 * rent, married ? c.rentJoint : c.rentSingle) });
  const creditTotal = credits.reduce((s, x) => s + x.amount, 0);
  let tax = Math.max(0, gross - creditTotal);
  let marginalRelief = false, exemptAge = false;
  if (age65) {
    const kids = Math.max(0, Math.floor(children));
    const limit = (married ? R.exemption65.married : R.exemption65.single) + R.exemption65.child12 * Math.min(2, kids) + R.exemption65.child3plus * Math.max(0, kids - 2);
    if (total <= limit) { exemptAge = tax > 0; tax = 0; }
    else if (total < 2 * limit) { const mr = R.rates.higher * (total - limit); if (mr < tax) { tax = mr; marginalRelief = true; } }
  }
  return { tax, gross, band, credits, creditTotal, total, marginalRelief, exemptAge };
}

export const META = {
  id: 'ireland-take-home-pay-calculator',
  category: 'pay-and-salary',
  title: 'Ireland Take-Home Pay Calculator 2027',
  short: 'Irish take-home pay',
  country: 'IE',
  lang: 'en',
  currency: 'EUR',
  year: '2027',
  periods: ['year', 'month', 'fortnight', 'week'],
  description: 'Irish take-home pay for 2027 after income tax, USC and PRSI, with Budget 2027 bands and credits, pension relief and the rent tax credit.',
  checked: '2026-12-31',
  sources: [
    { label: 'Revenue: Joint assessment (2027 band EUR 55,500 plus up to EUR 37,500, worked example)', url: 'https://www.revenue.ie/en/life-events-and-personal-circumstances/marital-status/marriage-and-civil-partnerships/joint-assessment.aspx' },
    { label: 'Revenue: Marginal relief (2027 worked example, age 65+)', url: 'https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/marital-and-civil-status/exemption-and-marginal-relief/marginal-relief.aspx' },
    { label: 'Revenue: Employee tax credit (EUR 2,125 for 2027)', url: 'https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/income-and-employment/employee-tax-credit/index.aspx' },
    { label: 'Revenue: Single Person Child Carer Credit', url: 'https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/children/single-person-child-carer-credit/index.aspx' },
    { label: 'Revenue: Rent Tax Credit – how much can you claim (2027)', url: 'https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/land-and-property/rent-credit/how-much-claim.aspx' },
    { label: 'Revenue: Calculating your USC (2027 worked examples)', url: 'https://www.revenue.ie/en/jobs-and-pensions/usc/calculating-usc.aspx' },
    { label: 'Revenue: Reduced rates of USC', url: 'https://www.revenue.ie/en/jobs-and-pensions/usc/reduced-rates.aspx' },
    { label: 'Revenue: Employer Notice 15 December 2026 (2027 PRSI and USC)', url: 'https://www.revenue.ie/en/employing-people/employers-notices/2026/employer-notice.pdf' },
    { label: 'Revenue: Budget 2026 summary (2026 bands, credits, USC; reduced USC for medical card holders in 2026 and 2027)', url: 'https://www.revenue.ie/en/corporate/press-office/budget-information/current-year/budget-summary.pdf' },
    { label: 'Revenue: Tax rates, bands and reliefs (2026 chart)', url: 'https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/tax-relief-charts/index.aspx' },
    { label: 'Revenue: Tax relief limits on pension contributions', url: 'https://www.revenue.ie/en/jobs-and-pensions/pension/relief/tax-relief-limits.aspx' },
    { label: 'Revenue: TDM Part 15-01-26 (age 65+ exemption limits)', url: 'https://www.revenue.ie/en/tax-professionals/tdm/income-tax-capital-gains-tax-corporation-tax/part-15/15-01-26.pdf' },
    { label: 'Department of Finance: Budget 2027 Tax Policy Changes summary', url: 'https://assets.gov.ie/static/documents/3aa2894e/Budget_2027_-_Tax_Policy_Changes_Summary_-_Eng.pdf' },
    { label: 'Department of Social Protection: PRSI advance notice for January 2027 (Class A rates, PRSI credit)', url: 'https://assets.gov.ie/static/documents/7a9ac225/202610019_Advance_notice_for_January_2027_CON_final_obs.docx_FINAL.pdf' },
    { label: 'Department of Social Protection: PRSI 2026 contribution rates and user guide (Class J, PRSI credit)', url: 'https://assets.gov.ie/static/documents/cb168977/PRSI_C20260116_Contribution_Rates_and_User_Guide_-_SW_14_-_English_Version_-_January_2026_.pdf-web.pdf' },
    { label: 'gov.ie: MyFutureFund contribution examples for employees', url: 'https://www.gov.ie/en/department-of-social-protection/publications/myfuturefund-contribution-examples-for-employees/' },
    { label: 'gov.ie: Auto-enrolment – your questions answered', url: 'https://www.gov.ie/en/department-of-social-protection/publications/auto-enrolment-your-questions-answered/' },
  ],
  assumptions: [
    'Tax year 2027 (1 January to 31 December 2027), using the Budget 2027 figures that took effect on 1 January 2027.',
    'The salary is PAYE employment income paid evenly through the year, and it is your only income.',
    'Employee PRSI is Class A: 4.35% until 30 September 2027 and 4.5% from 1 October 2027, so 9 of the 12 months (39 of 52 weeks) use the lower rate; weekly pay is the yearly salary divided by 52.',
    'Married or civil partners are jointly assessed. For two incomes, income tax is worked out for the couple and shared between you in proportion to your taxable incomes; your spouse\'s USC and PRSI are not included.',
    'Pension contributions get income tax relief up to the age-related limit on earnings up to EUR 115,000; they do not reduce USC or PRSI. The spouse is assumed to make no pension contributions.',
    'Auto-enrolment (MyFutureFund) employee contributions are 1.5% of pay up to EUR 80,000 and get no tax relief (the State adds a top-up instead).',
    'The age tax credit and the 65+ exemption limit use your age; for couples they also apply if your spouse is 65 or over, which this calculator does not check separately.',
  ],
  method: [
    'Taxable income is your salary minus pension contributions that qualify for relief (15% to 40% of earnings by age, earnings capped at EUR 115,000).',
    'Income tax is 20% up to the standard rate band (EUR 46,500 single, EUR 50,500 single parent, EUR 55,500 married, plus up to EUR 37,500 more when both spouses earn) and 40% above it.',
    'Tax credits are then taken off: personal EUR 2,125 (married EUR 4,250), employee EUR 2,125, single person child carer EUR 1,900, home carer EUR 2,050, age EUR 245 or EUR 490, and rent 20% of rent up to EUR 1,150 (couples EUR 2,300).',
    'At 65 or over, no income tax is due below EUR 18,000 (couples EUR 36,000, plus EUR 575 for each of the first two children and EUR 830 for each further child), and marginal relief caps tax at 40% of income above that limit.',
    'USC applies to your whole salary once it is over EUR 13,000: 0.5% to EUR 12,012, 2% to EUR 30,300, 3% to EUR 70,044 and 8% above; if you are 70 or over or have a full medical card and earn EUR 60,000 or less, the rate is 2% above EUR 12,012.',
    'Employee PRSI is nil up to EUR 352 a week; above that it is 4.35% (4.5% from October) of all weekly pay, less a PRSI credit of up to EUR 12 a week that tapers to nil at EUR 424.',
    'Take-home pay is salary minus income tax, USC, PRSI and any pension or auto-enrolment contributions.',
  ],
  faq: [
    { q: 'What changed for 2027?', a: 'Budget 2027 raised the 20% band by EUR 2,500 (to EUR 46,500 for a single person), the personal and employee tax credits by EUR 125 each to EUR 2,125, the top of the 2% USC band to EUR 30,300, and the rent tax credit to EUR 1,150. A single person on EUR 50,000 pays about EUR 766 less income tax and USC than in 2026.' },
    { q: 'Why does PRSI go up in October 2027?', a: 'The Social Welfare (Miscellaneous Provisions) Act 2024 set staged PRSI increases. The employee Class A rate is 4.35% from 1 October 2026 and 4.5% from 1 October 2027, so your payslips from October onwards show slightly more PRSI.' },
    { q: 'How does pension tax relief work here?', a: 'Contributions through payroll are taken off your pay before income tax, so you get relief at your highest rate (20% or 40%). USC and PRSI are still charged on the full salary. Relief is limited to 15% to 40% of earnings depending on age, on earnings up to EUR 115,000.' },
    { q: 'Who gets the reduced USC rate?', a: 'People aged 70 or over, and full medical card holders (not a GP visit card), whose total income is EUR 60,000 or less. They pay 0.5% on the first EUR 12,012 and 2% on the rest. Medical card holders under 70 keep this rate until the end of 2027.' },
  ],
  guide: 'This calculator shows what you keep from an Irish salary in the 2027 tax year, which runs from 1 January to 31 December 2027. Three charges come out of your pay: income tax, the Universal Social Charge (USC) and Pay Related Social Insurance (PRSI).\n\nIncome tax is charged at 20% up to your standard rate band and 40% above it. For 2027 the band is EUR 46,500 for a single person, EUR 50,500 for a single parent who claims the single person child carer credit, and EUR 55,500 for a married couple or civil partners, raised by up to EUR 37,500 when both of you earn. Tax credits then reduce the bill euro for euro: most employees get a personal credit and an employee credit of EUR 2,125 each. If you rent privately, the rent tax credit is 20% of your rent up to EUR 1,150.\n\nUSC is charged on your whole income once it passes EUR 13,000, at 0.5%, 2%, 3% and 8% in bands. PRSI for most employees is 4.35% of pay, rising to 4.5% on 1 October 2027, with nothing due if you earn EUR 352 a week or less and a small PRSI credit between EUR 352 and EUR 424 a week.\n\nPension contributions paid through payroll are taken off before income tax, so they cost less than they look, but they do not reduce USC or PRSI. If you are in the MyFutureFund auto-enrolment scheme instead, 1.5% of your pay goes in with no tax relief, and your employer and the State add their own contributions. The figures here are full-year amounts spread evenly; payroll works each pay period using the tax credits and band on your Revenue Payroll Notification, so a single payslip can differ slightly.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 50000, min: 0, step: 500, main: true },
  { id: 'status', label: 'Tax status', type: 'select', default: 'single', options: [
    { value: 'single', label: 'Single' },
    { value: 'married1', label: 'Married or civil partner, one income' },
    { value: 'married2', label: 'Married or civil partner, two incomes' },
    { value: 'singleParent', label: 'Single parent (child carer credit)' },
  ] },
  { id: 'spouseSalary', label: "Spouse or partner's yearly salary", type: 'money', default: 30000, min: 0, step: 500, help: 'Only used for married, two incomes.' },
  { id: 'pension', label: 'Pension contribution', type: 'percent', default: 0, min: 0, max: 100, step: 0.5, help: 'Share of your salary paid into a work or personal pension through payroll.' },
  { id: 'age', label: 'Your age', type: 'select', default: '30s', options: [
    { value: 'u30', label: 'Under 30' }, { value: '30s', label: '30 to 39' }, { value: '40s', label: '40 to 49' }, { value: '50to54', label: '50 to 54' },
    { value: '55to59', label: '55 to 59' }, { value: '60to64', label: '60 to 64' }, { value: '65to69', label: '65 to 69' }, { value: '70plus', label: '70 or over' },
  ] },
  { id: 'medicalCard', label: 'I have a full medical card', type: 'checkbox', default: false, advanced: true, help: 'Reduced USC if your income is EUR 60,000 or less. A GP visit card does not count.' },
  { id: 'rent', label: 'Rent you pay in the year', type: 'money', default: 0, min: 0, step: 100, advanced: true, help: 'For the rent tax credit (private rented home).' },
  { id: 'homeCarer', label: 'Home carer tax credit (spouse cares for a dependant at home)', type: 'checkbox', default: false, advanced: true, help: 'Married, one income only.' },
  { id: 'autoEnrol', label: 'I am in auto-enrolment (MyFutureFund)', type: 'checkbox', default: false, advanced: true, help: '1.5% of pay up to EUR 80,000, no tax relief.' },
  { id: 'statePension', label: 'I get the State Pension (Contributory)', type: 'checkbox', default: false, advanced: true, help: 'No employee PRSI (Class J).' },
  { id: 'children', label: 'Dependent children (65+ exemption limit only)', type: 'number', default: 0, min: 0, max: 20, step: 1, advanced: true },
];

function core(v, salary, contrib) {
  const status = STATUSES.includes(v.status) ? v.status : 'single';
  const age = AGES.includes(v.age) ? v.age : '30s';
  const age65 = age === '65to69' || age === '70plus';
  const limitPct = R.pensionLimit[age];
  const relieved = Math.min(contrib, limitPct * Math.min(salary, R.pensionEarningsCap));
  const taxable = Math.max(0, salary - relieved);
  const spousePay = status === 'married2' ? Math.max(0, num(v.spouseSalary)) : 0;
  const t = unitTax({ status, taxable, spouseTaxable: spousePay, age65, children: num(v.children), homeCarer: !!v.homeCarer, rent: Math.max(0, num(v.rent)), ownPay: salary, spousePay });
  const share = status === 'married2' ? (t.total > 0 ? taxable / t.total : 1) : 1;
  const incomeTax = t.tax * share;
  const uscAmt = usc(salary, age === '70plus' || !!v.medicalCard);
  const prsiExempt = age === '70plus' || !!v.statePension;
  const prsi = employeePrsi(salary, prsiExempt);
  return { status, age, age65, relieved, taxable, spousePay, t, share, incomeTax, usc: uscAmt, prsi, prsiExempt, limitPct };
}

export function calculate(v) {
  const salary = Math.max(0, num(v.salary));
  if (!(salary > 0)) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary to see your take-home pay.', notes: [] };
  }
  const pensionPct = Math.min(100, Math.max(0, num(v.pension))) / 100;
  const contrib = pensionPct * salary;
  const c = core(v, salary, contrib);
  const ae = v.autoEnrol && contrib === 0 ? R.autoEnrol.rate * Math.min(salary, R.autoEnrol.cap) : 0;
  const takeHome = salary - c.incomeTax - c.usc - c.prsi - contrib - ae;

  // Marginal rate on an extra EUR 100 of salary (pension contribution held fixed); for couples the whole joint tax change counts.
  const c2 = core(v, salary + 100, contrib);
  const marginalRate = Math.max(0, ((c2.t.tax - c.t.tax) + (c2.usc - c.usc) + (c2.prsi - c.prsi)) / 100);
  const effectiveRate = (c.incomeTax + c.usc + c.prsi) / salary;

  const lines = [
    { id: 'income_tax', label: c.status === 'married2' ? 'Income tax (your share)' : 'Income tax (after tax credits)', amount: c.incomeTax, kind: 'tax' },
    { id: 'usc', label: 'Universal Social Charge (USC)', amount: c.usc, kind: 'tax' },
    { id: 'prsi', label: 'PRSI (employee, Class A)', amount: c.prsi, kind: 'social' },
  ];
  if (contrib > 0) lines.push({ id: 'pension', label: `Pension contribution (${pct(pensionPct)})`, amount: contrib, kind: 'pension' });
  if (ae > 0) lines.push({ id: 'auto_enrol', label: 'Auto-enrolment (MyFutureFund, 1.5%)', amount: ae, kind: 'pension' });
  lines.push({ id: 'taxable_income', label: 'Taxable income', amount: c.taxable, kind: 'info' });
  lines.push({ id: 'gross_tax', label: c.status === 'married2' ? "Couple's tax before credits" : 'Tax before credits', amount: c.t.gross, kind: 'info' });
  lines.push({ id: 'tax_credits', label: c.status === 'married2' ? "Couple's tax credits" : 'Tax credits', amount: c.t.creditTotal, kind: 'info' });
  if (c.status === 'married2') lines.push({ id: 'joint_tax', label: "Couple's joint income tax", amount: c.t.tax, kind: 'info' });
  if (contrib > 0) lines.push({ id: 'pension_relief', label: 'Income tax saved by pension relief', amount: Math.max(0, core(v, salary, 0).t.tax - c.t.tax), kind: 'info' });
  const classJ = c.prsiExempt;
  const erPrsi = employerPrsi(salary, classJ);
  const erAe = ae > 0 ? ae : 0;
  lines.push({ id: 'employer_prsi', label: classJ ? 'Employer PRSI (Class J, paid on top)' : 'Employer PRSI (paid on top)', amount: erPrsi, kind: 'info' });
  lines.push({ id: 'employer_cost', label: 'Total cost to employer', amount: salary + erPrsi + erAe, kind: 'info' });

  const notes = [];
  notes.push('PRSI rises from 4.35% to 4.5% on 1 October 2027, so payslips from October show a little more PRSI; the yearly figure here blends the two rates.');
  if (contrib > c.relieved + 0.005) notes.push(`Only ${fmt(c.relieved)} of your pension contribution gets tax relief: the limit at your age is ${Math.round(c.limitPct * 100)}% of earnings up to ${fmt(R.pensionEarningsCap)}.`);
  if (v.autoEnrol && contrib > 0) notes.push('Auto-enrolment is left out because you entered a pension contribution; people already paying into a work or private pension through payroll are not auto-enrolled.');
  if (ae > 0) notes.push(`Your employer adds ${fmt(ae)} and the State adds ${fmt(ae / 3)} to your MyFutureFund account. Auto-enrolment covers employees aged 23 to 60 earning EUR 20,000 or more who have no pension through payroll.`);
  if (c.status === 'married2') {
    notes.push(`Income tax is worked out for you both (couple's tax ${fmt(c.t.tax)}) and shared in proportion to your taxable incomes; your spouse keeps their own employee credit, USC and PRSI.`);
    if (!(c.spousePay > 0)) notes.push("Enter your spouse's salary: with no second income the extra band of up to EUR 37,500 does not apply.");
  }
  if (c.status === 'married1' && !v.homeCarer) notes.push('If your spouse cares at home for a child, someone aged 65 or over or a person with a disability, the home carer tax credit of EUR 2,050 may apply.');
  if (v.homeCarer && c.status !== 'married1') notes.push('The home carer tax credit is only applied for married, one income in this calculator.');
  if (c.t.marginalRelief) notes.push('Marginal relief applies: at 65 or over your income tax is capped at 40% of your income above the exemption limit.');
  if (c.t.exemptAge) notes.push('At 65 or over your income is below the exemption limit, so no income tax is due.');
  if ((c.age === '70plus' || v.medicalCard) && salary > R.usc.reducedLimit) notes.push('The reduced USC rate does not apply because your income is over EUR 60,000.');
  else if (c.age === '70plus' || v.medicalCard) notes.push('Reduced USC applies (0.5% on the first EUR 12,012 and 2% on the rest).');
  if (salary <= R.usc.exempt) notes.push('Your income is EUR 13,000 or less, so no USC is due.');
  if (c.prsiExempt) notes.push('No employee PRSI: employees aged 70 or over, or getting the State Pension (Contributory), pay Class J.');
  else if (c.prsi === 0) notes.push('No employee PRSI: your weekly pay is EUR 352 or less.');
  else if (salary / 52 <= R.prsi.creditTopWeekly) notes.push('A weekly PRSI credit of up to EUR 12 reduces your PRSI because you earn under EUR 424 a week.');

  const summary = `You keep ${fmt(takeHome)} a year from ${fmt(salary)} in 2027; ${pct(Math.round(effectiveRate * 1000) / 1000)} of your salary goes to income tax, USC and PRSI.`;
  return { headline: { label: 'Take-home pay', amount: takeHome }, gross: salary, lines, marginalRate, effectiveRate, summary, notes };
}
