// US debt-to-income (DTI) ratio calculator: front-end (housing) and back-end (all debts) ratios against the guidelines
// published by the CFPB and the limits in the Fannie Mae Selling Guide. Pure ES module, no imports.

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const pc = (x) => `${(x * 100).toFixed(1)}%`;

export const META = {
  id: 'debt-to-income-ratio-calculator',
  category: 'mortgages-and-loans',
  title: 'Debt-to-Income Ratio Calculator (DTI) for US Loans',
  short: 'Debt-to-income ratio',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out your front-end and back-end debt-to-income ratios and see how they compare with CFPB guidelines and Fannie Mae mortgage limits.',
  checked: '2026-12-31',
  sources: [
    { label: 'CFPB: What is a debt-to-income ratio?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-why-is-the-43-debt-to-income-ratio-important-en-1791/' },
    { label: 'CFPB: Your Money, Your Goals, debt-to-income worksheet (guidelines 15-20%, 28-35%, 36%, 43%)', url: 'https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_debt_income_calc_tool_2018-11_ADA.pdf' },
    { label: 'Fannie Mae Selling Guide B3-6-02: Debt-to-Income Ratios (36%, up to 45%, 50% with DU)', url: 'https://selling-guide.fanniemae.com/sel/b3-6-02/debt-income-ratios' },
  ],
  assumptions: [
    'Income is gross income (before tax and deductions); a yearly figure is divided by 12.',
    'Housing cost for a homeowner or buyer is the full mortgage payment: principal, interest, property tax, homeowners insurance, mortgage insurance and HOA dues. For a renter it is the rent.',
    'Other debts are the monthly payments that lenders count: car and student loans, minimum card payments, personal loans, and support or alimony you pay. Utilities, phone bills, groceries and insurance premiums are not debts.',
    'Lender limits vary by loan program, credit score and savings; the figures shown are published guidelines, not an approval.',
  ],
  method: [
    'Front-end (housing) ratio = monthly housing cost / gross monthly income.',
    'Back-end (total) ratio = (housing cost + all other monthly debt payments) / gross monthly income; this is the DTI most lenders mean.',
    'The CFPB suggests keeping total DTI at 36% or less for homeowners (some lenders go to 43% or higher), a mortgage-only ratio of 28% to 35%, and for renters non-rent debts at 15% to 20% or less.',
    'Fannie Mae allows a total DTI of up to 36% on manually underwritten loans, up to 45% with strong credit and reserves, and up to 50% for loans approved through its Desktop Underwriter system.',
  ],
  faq: [
    { q: 'What is a good debt-to-income ratio?', a: 'Lower is better. The CFPB suggests 36% or less of gross income for all debts including a mortgage. Many lenders accept up to 43%, and Fannie Mae can go to 50% for loans approved through its automated system.' },
    { q: 'Do lenders use gross or take-home pay?', a: 'Gross pay, before tax and other deductions. That is why a DTI that looks fine on paper can still feel tight in your monthly budget.' },
    { q: 'How can I lower my DTI?', a: 'Pay down or pay off debts with the highest monthly payments, avoid new credit before applying, add a co-borrower\'s income, or choose a cheaper home so the housing payment is lower.' },
    { q: 'Is rent counted in DTI?', a: 'For a mortgage application, the new housing payment replaces your rent. For other loans, many lenders include rent as a housing cost. The CFPB renter guideline of 15% to 20% looks at debts other than rent.' },
  ],
  guide: 'Your debt-to-income ratio (DTI) is the share of your gross monthly income that goes on debt payments. Lenders use it, alongside your credit score, to judge whether you can afford a new loan. The CFPB gives a simple example: a $1,500 mortgage payment, a $100 car payment and $400 of other debt payments add up to $2,000 a month, which is 33% of a $6,000 gross monthly income.\n\nMortgage lenders look at two ratios. The front-end ratio counts only housing costs: the full mortgage payment including property tax, insurance and any HOA dues. The back-end ratio adds every other monthly debt payment and is the number most people mean by DTI. A traditional rule of thumb is 28% for housing and 36% in total.\n\nLimits depend on the loan. Fannie Mae, which buys a large share of US mortgages, caps total DTI at 36% for manually underwritten loans, allows up to 45% for borrowers with strong credit scores and reserves, and up to 50% when its Desktop Underwriter system approves the loan. FHA, VA and other programs have their own rules, and individual lenders can be stricter.\n\nUse this calculator before you apply for a mortgage or a large loan. Try lowering a debt or the target housing payment to see how much your ratio improves. A DTI within the guidelines is not a guarantee of approval, and a lower ratio usually means more room in your budget for saving and surprises.',
};

export const INPUTS = [
  { id: 'income', label: 'Gross income (before tax)', type: 'money', default: 6000, min: 0, step: 100, main: true },
  { id: 'incomePeriod', label: 'Income is', type: 'select', default: 'month', options: [{ value: 'month', label: 'Per month' }, { value: 'year', label: 'Per year' }] },
  { id: 'housingType', label: 'Housing', type: 'select', default: 'own', options: [{ value: 'own', label: 'I own or am buying (mortgage payment)' }, { value: 'rent', label: 'I rent' }] },
  { id: 'housing', label: 'Monthly housing cost', type: 'money', default: 1500, min: 0, step: 50, help: 'Mortgage payment with property tax, insurance and HOA dues, or your rent.' },
  { id: 'car', label: 'Car loan or lease payments (monthly)', type: 'money', default: 100, min: 0, step: 25 },
  { id: 'student', label: 'Student loan payments (monthly)', type: 'money', default: 0, min: 0, step: 25 },
  { id: 'cards', label: 'Credit card minimum payments (monthly)', type: 'money', default: 0, min: 0, step: 25 },
  { id: 'other', label: 'Other debt payments (monthly)', type: 'money', default: 400, min: 0, step: 25, help: 'Personal loans, other mortgages, child support or alimony you pay.' },
];

export function rating(backEnd) {
  if (backEnd <= 0.36) return 'Within the 36% guideline the CFPB suggests and Fannie Mae\'s standard limit.';
  if (backEnd <= 0.43) return 'Above 36%: some lenders still accept up to 43%, and Fannie Mae allows up to 45% with strong credit and reserves.';
  if (backEnd <= 0.45) return 'Above 43%: Fannie Mae can allow up to 45% with strong credit scores and reserves, or up to 50% with Desktop Underwriter approval.';
  if (backEnd <= 0.50) return 'Above 45%: at the edge of what Fannie Mae allows (50% maximum with Desktop Underwriter approval); many lenders will say no.';
  return 'Above 50%: higher than Fannie Mae\'s maximum; most mortgage lenders will not approve a loan at this level.';
}

export function calculate(v) {
  const raw = Math.max(0, num(v.income));
  const income = v.incomePeriod === 'year' ? raw / 12 : raw;
  const housing = Math.max(0, num(v.housing));
  const car = Math.max(0, num(v.car)), student = Math.max(0, num(v.student)), cards = Math.max(0, num(v.cards)), other = Math.max(0, num(v.other));
  const nonHousing = car + student + cards + other;
  const total = housing + nonHousing;
  const front = income > 0 ? housing / income : 0;
  const back = income > 0 ? total / income : 0;
  const nonRent = income > 0 ? nonHousing / income : 0;
  const notes = [];
  if (income <= 0) notes.push('Enter your gross income to see your ratios.');
  else {
    notes.push(rating(back));
    if (v.housingType === 'rent') notes.push(`Debts other than rent are ${pc(nonRent)} of your income; the CFPB suggests renters keep these at 15% to 20% or less.`);
    else notes.push(front <= 0.28 ? `Housing is ${pc(front)} of your income, within the traditional 28% guideline.` : front <= 0.35 ? `Housing is ${pc(front)} of your income, inside the 28% to 35% range the CFPB suggests for a mortgage.` : `Housing is ${pc(front)} of your income, above the 28% to 35% range the CFPB suggests for a mortgage.`);
    if (back > 0.36) notes.push(`To get down to 36% you would need to cut ${fmt(total - 0.36 * income)} of monthly payments, or earn ${fmt(total / 0.36 - income)} more a month.`);
  }
  const lines = [
    { id: 'back_end', label: 'Back-end DTI (all debts)', amount: +(back * 100).toFixed(2), kind: 'info', unit: '%' },
    { id: 'front_end', label: 'Front-end DTI (housing)', amount: +(front * 100).toFixed(2), kind: 'info', unit: '%' },
    { id: 'housing', label: v.housingType === 'rent' ? 'Rent' : 'Housing payment', amount: housing, kind: 'other' },
  ];
  if (car) lines.push({ id: 'car', label: 'Car loan or lease', amount: car, kind: 'loan' });
  if (student) lines.push({ id: 'student', label: 'Student loans', amount: student, kind: 'loan' });
  if (cards) lines.push({ id: 'cards', label: 'Credit card minimums', amount: cards, kind: 'loan' });
  if (other) lines.push({ id: 'other', label: 'Other debts', amount: other, kind: 'loan' });
  lines.push({ id: 'total_debt', label: 'Total monthly debt payments', amount: total, kind: 'info' });
  lines.push({ id: 'income_monthly', label: 'Gross monthly income', amount: income, kind: 'info' });
  lines.push({ id: 'left', label: 'Income left after debt payments (before tax)', amount: income - total, kind: 'info' });
  return {
    headline: { label: 'Debt-to-income ratio (all debts)', amount: total, display: { amount: back * 100, unit: '%', digits: 1 } },
    currency: 'USD',
    gross: income > 0 ? income : null,
    lines,
    summary: income > 0
      ? `Your debt payments of ${fmt(total)} a month are ${pc(back)} of your ${fmt(income)} gross monthly income (back-end DTI); housing alone is ${pc(front)} (front-end).`
      : 'Enter your gross income to see your debt-to-income ratio.',
    notes,
    frontEnd: front,
    backEnd: back,
  };
}
