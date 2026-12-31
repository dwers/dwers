// Australia pay calculator 2026-27: annual tax on a salary, spread over pay periods.
// Shared rates and helpers live in australia-income-tax-calculator.js (official ATO figures).
import {
  AU_RATES, CONCESSIONAL_CAP, incomeTax, medicareLevy, mlsRate, helpRepayment, fmtAUD,
} from './australia-income-tax-calculator.js';

const YEAR = '2026-27';
const pct = (x) => `${(x * 100).toFixed(1).replace(/\.0$/, '')}%`;

// Maximum contribution base under Payday Super: concessional cap x 100 / SG rate, rounded down to the nearest $10.
// 2026-27 at 12%: 32,500 x 100 / 12 = 270,833.33 -> $270,830 (ATO).
export function maxContributionBase(sgRate) {
  if (!(sgRate > 0)) return Infinity;
  return Math.floor(CONCESSIONAL_CAP[YEAR] / sgRate / 10) * 10;
}

export const META = {
  id: 'australia-pay-calculator',
  title: 'Australia Pay Calculator 2026-27',
  short: 'Australian take-home pay',
  country: 'AU',
  lang: 'en',
  currency: 'AUD',
  year: '2026-27',
  periods: ['year', 'month', 'fortnight', 'week'],
  description: 'Australian take-home pay for 2026-27: income tax, Medicare levy, HELP repayments, LITO and 12% super, by year, month, fortnight or week.',
  checked: '2026-12-31',
  sources: [
    { label: 'ATO: Tax rates – Australian residents', url: 'https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents' },
    { label: 'ATO: Tax rates – foreign residents', url: 'https://www.ato.gov.au/tax-rates-and-codes/tax-rates-foreign-residents' },
    { label: 'ATO: Schedule 15 – working holiday makers (from 1 July 2026)', url: 'https://www.ato.gov.au/tax-rates-and-codes/schedule-15-tax-table-for-working-holiday-makers' },
    { label: 'ATO: Low income tax offset', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/tax-offsets/low-income-tax-offset' },
    { label: 'ATO: Medicare levy reduction for low-income earners', url: 'https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction/medicare-levy-reduction-for-low-income-earners' },
    { label: 'ATO: Medicare levy surcharge income, thresholds and rates', url: 'https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy-surcharge/medicare-levy-surcharge-income-thresholds-and-rates' },
    { label: 'ATO: Study and training loan repayment thresholds and rates', url: 'https://www.ato.gov.au/tax-rates-and-codes/study-and-training-support-loans-rates-and-repayment-thresholds' },
    { label: 'ATO: Super guarantee rate and maximum contribution base', url: 'https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/super-guarantee' },
    { label: 'ATO: Contributions caps', url: 'https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/contributions-caps' },
    { label: 'ATO: Schedule 1 – Statement of formulas for calculating amounts to be withheld (from 1 July 2026)', url: 'https://www.ato.gov.au/tax-rates-and-codes/payg-withholding-schedule-1-statement-of-formulas-for-calculating-amounts-to-be-withheld/about-this-schedule' },
    { label: 'ATO: Standard deduction for work-related expenses', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/standard-deduction-for-work-related-expenses' },
  ],
  assumptions: [
    'Results show your annual tax for 2026-27 divided evenly over pay periods; the amount your employer withholds each pay (PAYG) is set by ATO tax tables and can differ by a few dollars.',
    'The salary is your only income and you are in the same residency category for the whole year.',
    'When the tax-free threshold is not claimed, the job is treated as a second job: tax is worked out as if your $18,200 tax-free threshold is used by another job, with no tax offset and the full 2% Medicare levy.',
    'Medicare levy uses the single low-income thresholds; the 2026-27 thresholds are not published yet, so the latest official (2025-26) figures are used.',
    'Super guarantee is 12% of your salary including salary-sacrificed amounts, up to the $270,830 maximum contribution base.',
    'Working holiday makers and foreign residents are treated as not paying the Medicare levy and not getting the low income tax offset.',
  ],
  method: [
    'If your salary includes super, your base salary is the package divided by 1.12 (12% super guarantee), with super capped at the maximum contribution base.',
    'Taxable income is base salary minus any extra salary-sacrificed super (and minus the $1,000 standard deduction if you tick that option).',
    'Residents pay 0% to $18,200, 15% to $45,000, 30% to $135,000, 37% to $190,000 and 45% above, less the low income tax offset of up to $700.',
    'Foreign residents pay 30% from the first dollar and working holiday makers 15% on the first $45,000, then resident rates.',
    'The Medicare levy is 2% of taxable income, nil below $28,011 and phased in at 10c per dollar above that.',
    'HELP repayments are 15c per dollar of repayment income above $69,528, 17c above $129,717 (plus $9,028), and 10% of all repayment income above $186,050; salary-sacrificed super counts as repayment income.',
    'Take-home pay is base salary minus salary sacrifice, income tax, Medicare levy, any surcharge and HELP; the yearly amount is divided by 12, 26 or 52 for each pay period.',
  ],
  faq: [
    { q: 'What is the super guarantee rate for 2026-27?', a: '12% of qualifying earnings, paid by your employer on top of your salary unless your pay is quoted as a package including super. From 1 July 2026 employers pay it each payday.' },
    { q: 'How much tax do I pay on $80,000 in 2026-27?', a: 'A resident pays $14,520 income tax and $1,600 Medicare levy, leaving $63,880 a year, before any HELP repayment or the $1,000 standard deduction at tax time.' },
    { q: 'Why is my payslip tax slightly different?', a: 'Employers use ATO withholding formulas that round each pay to whole dollars and spread offsets in an approximate way. Your final tax is settled when you lodge your return.' },
    { q: 'Should I claim the tax-free threshold?', a: 'Claim it from one employer only, usually the one that pays you most. If you claim it twice, too little tax is withheld and you may get a bill at tax time.' },
  ],
  guide: 'This calculator works out what you keep from an Australian salary in the 2026-27 income year, which runs from 1 July 2026 to 30 June 2027. The bottom tax rate fell from 16% to 15% on 1 July 2026, so a resident earning $45,000 or more pays $268 a year less income tax than in 2025-26. Most residents also pay the 2% Medicare levy, and lower earners get the low income tax offset of up to $700.\n\nYour employer must pay super guarantee of 12% on top of your pay. If a job is advertised as a package including super, the cash salary is the package divided by 1.12. From 1 July 2026 Payday Super applies, so super must be paid with each pay rather than quarterly, and super is calculated on qualifying earnings including any salary you sacrifice. Extra salary sacrifice lowers your taxable income, but it still counts towards HELP repayments and the Medicare levy surcharge test, and all employer contributions count towards the $32,500 concessional cap.\n\nIf you have a HELP or other study loan, a compulsory repayment applies once your repayment income passes $69,528. Since 2025-26 it is charged only on the income above that threshold, so the jump at the threshold is gone.\n\nThe figures here are your full-year tax spread evenly over each pay period. Payroll withholding uses ATO formulas that round to whole dollars, so a payslip can differ by a few dollars, and the $1,000 standard deduction for work-related expenses that starts in 2026-27 is applied when you lodge your return, usually as a refund.',
};

export const INPUTS = [
  { id: 'salary', label: 'Annual salary', type: 'money', default: 80000, min: 0, step: 1000, main: true },
  { id: 'includesSuper', label: 'Salary includes super (package)', type: 'checkbox', default: false, help: 'Tick if the amount is a total package that includes the 12% super guarantee.' },
  { id: 'residency', label: 'Residency for tax', type: 'select', default: 'resident', options: [{ value: 'resident', label: 'Australian resident' }, { value: 'foreign', label: 'Foreign resident' }, { value: 'whm', label: 'Working holiday maker' }] },
  { id: 'help', label: 'I have a HELP or other study loan', type: 'checkbox', default: false },
  { id: 'taxFreeThreshold', label: 'Claiming the tax-free threshold from this job', type: 'checkbox', default: true, help: 'Untick for a second job.' },
  { id: 'hospitalCover', label: 'I have private hospital cover', type: 'checkbox', default: false, advanced: true, help: 'Without it, the Medicare levy surcharge is added at tax time above $105,000.' },
  { id: 'sgRate', label: 'Super guarantee rate', type: 'percent', default: 12, min: 0, max: 30, step: 0.5, advanced: true },
  { id: 'salarySacrifice', label: 'Extra salary-sacrificed super', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'Yearly amount on top of the super guarantee.' },
  { id: 'medicareExemption', label: 'Medicare levy exemption', type: 'select', default: 'none', advanced: true, options: [{ value: 'none', label: 'None' }, { value: 'half', label: 'Half exemption' }, { value: 'full', label: 'Full exemption' }] },
  { id: 'standardDeduction', label: 'Include the $1,000 standard deduction (claimed at tax time)', type: 'checkbox', default: false, advanced: true },
];

export function calculate(v) {
  const residency = ['resident', 'foreign', 'whm'].includes(v.residency) ? v.residency : 'resident';
  const resident = residency === 'resident';
  const salary = Math.max(0, Number(v.salary) || 0);
  const sg = Math.max(0, Number(v.sgRate ?? 12) || 0) / 100;
  const mcb = maxContributionBase(sg);

  // Base (cash) salary before salary sacrifice.
  let base = salary;
  if (v.includesSuper) base = salary / (1 + sg) <= mcb ? salary / (1 + sg) : salary - sg * mcb;
  const employerSuper = sg * Math.min(base, mcb);
  const sacrifice = Math.min(Math.max(0, Number(v.salarySacrifice) || 0), base);
  const afterSacrifice = base - sacrifice;
  const stdDed = v.standardDeduction && resident ? Math.min(AU_RATES[YEAR].standardDeduction, afterSacrifice) : 0;
  const ti = afterSacrifice - stdDed;

  const tft = resident ? v.taxFreeThreshold !== false : true;
  const exemption = resident ? (v.medicareExemption || 'none') : 'full';

  function taxes(x) {
    if (resident && !tft) {
      // Second job: tax-free threshold used elsewhere -> resident rates on income shifted by $18,200, no LITO, full levy.
      const t = incomeTax(x + 18200, YEAR, 'resident').gross - incomeTax(18200, YEAR, 'resident').gross;
      const levy = exemption === 'full' ? 0 : (exemption === 'half' ? 0.01 : 0.02) * x;
      return { tax: t, gross: t, lito: 0, levy };
    }
    const t = incomeTax(x, YEAR, residency);
    return { tax: t.net, gross: t.gross, lito: t.lito, levy: medicareLevy({ ti: x, year: YEAR, exemption }) };
  }
  const t = taxes(ti);
  const mlsIncome = ti + sacrifice; // reportable super contributions count for the surcharge test
  const sRate = resident && exemption !== 'full' && !v.hospitalCover ? mlsRate({ mlsIncome, year: YEAR }) : 0;
  const mls = sRate * ti;
  const repaymentIncome = ti + sacrifice;
  const help = v.help ? helpRepayment(repaymentIncome, YEAR) : 0;

  const takeHome = afterSacrifice - t.tax - t.levy - mls - help;
  const marginalRate = Math.max(0, (taxes(ti + 1).tax + taxes(ti + 1).levy) - (t.tax + t.levy));
  const effectiveRate = base > 0 ? (t.tax + t.levy + mls) / base : 0;

  const lines = [
    { id: 'income_tax', label: 'Income tax (after offsets)', amount: t.tax, kind: 'tax' },
    { id: 'medicare', label: 'Medicare levy', amount: t.levy, kind: 'social' },
  ];
  if (mls > 0) lines.push({ id: 'mls', label: `Medicare levy surcharge (${pct(sRate)})`, amount: mls, kind: 'social' });
  if (v.help) lines.push({ id: 'help', label: 'HELP / study loan repayment', amount: help, kind: 'loan' });
  if (sacrifice > 0) lines.push({ id: 'salary_sacrifice', label: 'Salary-sacrificed super', amount: sacrifice, kind: 'pension' });
  lines.push({ id: 'employer_super', label: `Employer super guarantee (${pct(sg)}, paid on top)`, amount: employerSuper, kind: 'info' });
  lines.push({ id: 'taxable_income', label: 'Taxable income', amount: ti, kind: 'info' });
  if (t.lito > 0) lines.push({ id: 'lito', label: 'Low income tax offset (already deducted)', amount: t.lito, kind: 'info' });

  const notes = ['These amounts are your annual tax spread evenly over the year; actual payroll withholding uses ATO tax tables and can differ slightly.'];
  if (resident && !v.standardDeduction && afterSacrifice > 0) {
    const sd = Math.min(AU_RATES[YEAR].standardDeduction, afterSacrifice);
    const t2 = taxes(afterSacrifice - sd);
    const saving = (t.tax + t.levy) - (t2.tax + t2.levy);
    if (saving > 0.5) notes.push(`At tax time the $1,000 standard deduction for work-related expenses would cut your tax by about ${fmtAUD(saving)}, usually paid as a refund.`);
  }
  if (resident && !tft) notes.push('Without the tax-free threshold this job is treated as a second job; your final tax depends on your total income from all jobs.');
  if (residency === 'foreign') notes.push('Foreign residents pay 30% from the first dollar, get no tax-free threshold or tax offset, and do not pay the Medicare levy.');
  if (residency === 'whm') notes.push('Working holiday makers pay 15% on the first $45,000. Your employer must be registered with the ATO to use these rates; otherwise foreign resident rates apply.');
  if (sRate > 0) notes.push('The Medicare levy surcharge is not normally withheld from pay; it is charged when you lodge your return. Private hospital cover avoids it.');
  if (employerSuper + sacrifice > CONCESSIONAL_CAP[YEAR]) notes.push(`Your employer contributions of ${fmtAUD(employerSuper + sacrifice)} are over the ${fmtAUD(CONCESSIONAL_CAP[YEAR])} concessional cap for 2026-27, so extra tax may apply.`);
  if (repaymentIncome + employerSuper > 250000) notes.push('Above $250,000 (income plus concessional super) Division 293 tax of an extra 15% on super contributions may apply; it is not included here.');
  notes.push('Medicare levy low-income thresholds are the latest official (2025-26) figures until the ATO publishes 2026-27 thresholds.');

  let summary = `You keep ${fmtAUD(takeHome)} a year from your salary of ${fmtAUD(base)}; ${pct(effectiveRate)} goes to income tax and Medicare`;
  summary += help > 0 ? ` and ${fmtAUD(help)} goes to your study loan.` : '.';

  return {
    headline: { label: 'Take-home pay', amount: takeHome },
    gross: base,
    lines,
    marginalRate,
    effectiveRate,
    summary,
    notes,
  };
}
