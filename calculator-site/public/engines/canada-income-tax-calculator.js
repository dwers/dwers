// Canada Income Tax and Take-Home Pay Calculator (2027, with a 2026 option).
// Annual tax LIABILITY on employment income for a single employee (what the T1 return works out),
// not payroll withholding. Pure functions; no imports; runs in browsers and Node 22.
//
// Figures come from official pages opened on 2026-12-30/31:
//  - CRA T4127 Payroll Deductions Formulas, 124th edition (January 1, 2027): Tables 8.1-8.8, BPAF, BPAMB,
//    BC tax reduction, Ontario surtax / health premium / tax reduction formulas.
//  - CRA T4127 122nd edition (January 1, 2026) and 123rd edition (July 1, 2026) for 2026 (full-year annual
//    values: BC lowest rate 5.60% and BC reduction $690, NL BPA $13,094, PEI 20% bracket over $200,000).
//  - CRA indexation page for 2027 (brackets, BPA, Canada employment amount).
//  - ESDC EI premium rate announcements (2026, 2027); ESDC CPP figures for 2026.
//  - Revenu Québec "Principal changes" 2027 and 2026 (Quebec brackets, BPA, QPP, QPIP, deduction for workers);
//    Revenu Québec "Reducing the remuneration subject to source deductions" (6% deduction for workers).
//  - Ontario.ca Low-Income Workers Tax Credit page (LIFT credit, 2022 onward).

const fmt0 = (n) => new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(n);
const r2 = (n) => Math.round(n * 100) / 100;
const pos = (n) => (n > 0 ? n : 0);

// ---------- Federal ----------
const FED = {
  2027: { br: [[0, 0.14], [60044, 0.205], [120088, 0.26], [186157, 0.29], [265203, 0.33]],
          bpaMax: 16879, bpaMin: 15214, bpaLo: 186157, bpaHi: 265203, cea: 1540, rate: 0.14 },
  2026: { br: [[0, 0.14], [58523, 0.205], [117045, 0.26], [181440, 0.29], [258482, 0.33]],
          bpaMax: 16452, bpaMin: 14829, bpaLo: 181440, bpaHi: 258482, cea: 1501, rate: 0.14 },
};
const QC_ABATEMENT = 0.165;

// ---------- CPP / QPP / EI / QPIP ----------
const CPP = {
  2027: { ympe: 76700, ybe: 3500, yampe: 87400, rate2: 0.04, cpp: { total: 0.0575, base: 0.0475 }, qpp: { total: 0.063, base: 0.053 } },
  2026: { ympe: 74600, ybe: 3500, yampe: 85000, rate2: 0.04, cpp: { total: 0.0595, base: 0.0495 }, qpp: { total: 0.063, base: 0.053 } },
};
const EI = { 2027: { mie: 70800, rate: 0.0164, qc: 0.0129 }, 2026: { mie: 68900, rate: 0.0163, qc: 0.0130 } };
const QPIP = { 2027: { mie: 106000, rate: 0.0043 }, 2026: { mie: 103000, rate: 0.0043 } };

// ---------- Provinces and territories (T4127 Tables 8.1 / 8.2) ----------
// br: [threshold, rate]; bpa: basic personal amount ('FED' = same as federal, 'MB' = Manitoba formula)
const PROV = {
  2027: {
    AB: { br: [[0, 0.08], [62424, 0.10], [157344, 0.12], [188813, 0.13], [251750, 0.14], [377625, 0.15]], bpa: 23225 },
    BC: { br: [[0, 0.056], [50363, 0.077], [100728, 0.105], [115648, 0.1229], [140430, 0.147], [190405, 0.168], [265545, 0.205]], bpa: 13216,
          bcRed: { amount: 690, from: 25570, rate: 0.0356 } },
    MB: { br: [[0, 0.108], [47000, 0.1275], [100000, 0.174]], bpa: 'MB' },
    NB: { br: [[0, 0.094], [53693, 0.14], [107388, 0.16], [198902, 0.195]], bpa: 14019 },
    NL: { br: [[0, 0.087], [46152, 0.145], [92303, 0.158], [164792, 0.178], [230710, 0.198], [294734, 0.208], [589469, 0.213], [1178938, 0.218]], bpa: 15495 },
    NS: { br: [[0, 0.0879], [32080, 0.1495], [64160, 0.1667], [100827, 0.175], [162624, 0.21]], bpa: 12350 },
    NT: { br: [[0, 0.059], [54381, 0.086], [108765, 0.122], [176827, 0.1405]], bpa: 18672 },
    NU: { br: [[0, 0.04], [57252, 0.07], [114503, 0.09], [186156, 0.115]], bpa: 20170 },
    ON: { br: [[0, 0.0505], [55023, 0.0915], [110049, 0.1116], [150000, 0.1216], [220000, 0.1316]], bpa: 13261,
          on: { s1: 5940, s2: 7603, red: 306 } },
    PE: { br: [[0, 0.095], [33928, 0.1347], [65820, 0.166], [106890, 0.1762], [142520, 0.19], [200000, 0.20]], bpa: 15000 },
    SK: { br: [[0, 0.105], [55950, 0.125], [159856, 0.145]], bpa: 21411 },
    YT: { br: [[0, 0.064], [60044, 0.09], [120088, 0.109], [186157, 0.128], [500000, 0.15]], bpa: 'FED', cea: 1540 },
    QC: { br: [[0, 0.14], [56055, 0.19], [112105, 0.24], [136410, 0.2575]], bpa: 19549, workers: 1495 },
  },
  2026: {
    AB: { br: [[0, 0.08], [61200, 0.10], [154259, 0.12], [185111, 0.13], [246813, 0.14], [370220, 0.15]], bpa: 22769 },
    BC: { br: [[0, 0.056], [50363, 0.077], [100728, 0.105], [115648, 0.1229], [140430, 0.147], [190405, 0.168], [265545, 0.205]], bpa: 13216,
          bcRed: { amount: 690, from: 25570, rate: 0.0356 } },
    MB: { br: [[0, 0.108], [47000, 0.1275], [100000, 0.174]], bpa: 'MB' },
    NB: { br: [[0, 0.094], [52333, 0.14], [104666, 0.16], [193861, 0.195]], bpa: 13664 },
    NL: { br: [[0, 0.087], [44678, 0.145], [89354, 0.158], [159528, 0.178], [223340, 0.198], [285319, 0.208], [570638, 0.213], [1141275, 0.218]], bpa: 13094 },
    NS: { br: [[0, 0.0879], [30995, 0.1495], [61991, 0.1667], [97417, 0.175], [157124, 0.21]], bpa: 11932 },
    NT: { br: [[0, 0.059], [53003, 0.086], [106009, 0.122], [172346, 0.1405]], bpa: 18198 },
    NU: { br: [[0, 0.04], [55801, 0.07], [111602, 0.09], [181439, 0.115]], bpa: 19659 },
    ON: { br: [[0, 0.0505], [53891, 0.0915], [107785, 0.1116], [150000, 0.1216], [220000, 0.1316]], bpa: 12989,
          on: { s1: 5818, s2: 7446, red: 300 } },
    PE: { br: [[0, 0.095], [33928, 0.1347], [65820, 0.166], [106890, 0.1762], [142520, 0.19], [200000, 0.20]], bpa: 15000 },
    SK: { br: [[0, 0.105], [54532, 0.125], [155805, 0.145]], bpa: 20381 },
    YT: { br: [[0, 0.064], [58523, 0.09], [117045, 0.109], [181440, 0.128], [500000, 0.15]], bpa: 'FED', cea: 1501 },
    QC: { br: [[0, 0.14], [54345, 0.19], [108680, 0.24], [132245, 0.2575]], bpa: 18952, workers: 1450 },
  },
};

export const PROVINCES = [
  ['AB', 'Alberta'], ['BC', 'British Columbia'], ['MB', 'Manitoba'], ['NB', 'New Brunswick'], ['NL', 'Newfoundland and Labrador'],
  ['NT', 'Northwest Territories'], ['NS', 'Nova Scotia'], ['NU', 'Nunavut'], ['ON', 'Ontario'], ['PE', 'Prince Edward Island'],
  ['QC', 'Quebec'], ['SK', 'Saskatchewan'], ['YT', 'Yukon'],
].map(([value, label]) => ({ value, label }));
const PROV_NAME = Object.fromEntries(PROVINCES.map((p) => [p.value, p.label]));
// Provincial low-income reductions that exist on the return but are not modelled here.
const LOW_INCOME_NOT_MODELLED = new Set(['MB', 'NB', 'NL', 'NS', 'PE', 'YT', 'SK', 'NT']);

function bracketTax(income, br) {
  let tax = 0;
  for (let i = 0; i < br.length; i++) {
    const [lo, rate] = br[i];
    const hi = i + 1 < br.length ? br[i + 1][0] : Infinity;
    if (income > lo) tax += (Math.min(income, hi) - lo) * rate;
  }
  return tax;
}
function topRate(income, br) {
  let rate = br[0][1];
  for (const [lo, r] of br) if (income > lo) rate = r;
  return rate;
}
function fedBpa(netIncome, f) {
  if (netIncome <= f.bpaLo) return f.bpaMax;
  if (netIncome >= f.bpaHi) return f.bpaMin;
  return f.bpaMax - (netIncome - f.bpaLo) * ((f.bpaMax - f.bpaMin) / (f.bpaHi - f.bpaLo));
}
function mbBpa(netIncome) {
  if (netIncome <= 200000) return 15780;
  if (netIncome >= 400000) return 0;
  return 15780 - (netIncome - 200000) * (15780 / 200000);
}
function ohp(taxable) {
  const A = taxable;
  if (A <= 20000) return 0;
  if (A <= 36000) return Math.min(300, 0.06 * (A - 20000));
  if (A <= 48000) return Math.min(450, 300 + 0.06 * (A - 36000));
  if (A <= 72000) return Math.min(600, 450 + 0.25 * (A - 48000));
  if (A <= 200000) return Math.min(750, 600 + 0.25 * (A - 72000));
  return Math.min(900, 750 + 0.25 * (A - 200000));
}

// Full computation; returns a detailed breakdown (all annual amounts).
export function computeCanadaTax({ income = 0, province = 'ON', year = 2027, rrsp = 0 } = {}) {
  const y = String(year) === '2026' ? 2026 : 2027;
  const prov = PROV[y][province] ? province : 'ON';
  const gross = pos(Number(income) || 0);
  const rrspDed = Math.min(pos(Number(rrsp) || 0), gross);
  const isQC = prov === 'QC';
  const f = FED[y];
  const c = CPP[y];
  const plan = isQC ? c.qpp : c.cpp;
  const p = PROV[y][prov];

  // CPP/QPP (base + first additional) and CPP2/QPP2
  const cppMain = r2(pos(Math.min(gross, c.ympe) - c.ybe) * plan.total);
  const cpp2 = r2(pos(Math.min(gross, c.yampe) - c.ympe) * c.rate2);
  const cppBase = cppMain * (plan.base / plan.total);              // credit (line 30800)
  const cppEnhanced = cppMain - cppBase + cpp2;                     // deduction (line 22215)
  const ei = r2(Math.min(gross, EI[y].mie) * (isQC ? EI[y].qc : EI[y].rate));
  const qpip = isQC ? r2(Math.min(gross, QPIP[y].mie) * QPIP[y].rate) : 0;

  // Federal
  const fedNet = pos(gross - rrspDed - cppEnhanced);
  const bpaF = fedBpa(fedNet, f);
  const cea = Math.min(gross, f.cea);
  const fedCredits = f.rate * (bpaF + cea + cppBase + ei + qpip);
  const basicFed = pos(bracketTax(fedNet, f.br) - fedCredits);
  const abatement = isQC ? basicFed * QC_ABATEMENT : 0;
  const federalTax = basicFed - abatement;

  // Provincial / territorial
  let provNet = fedNet;
  let provincialTax = 0;
  const detail = { surtax: 0, ontarioReduction: 0, liftCredit: 0, healthPremium: 0, bcReduction: 0, workersDeduction: 0 };
  if (isQC) {
    detail.workersDeduction = Math.min(0.06 * gross, p.workers);
    provNet = pos(gross - rrspDed - cppEnhanced - detail.workersDeduction);
    provincialTax = pos(bracketTax(provNet, p.br) - p.br[0][1] * p.bpa);
  } else {
    const low = p.br[0][1];
    const bpaP = p.bpa === 'FED' ? bpaF : p.bpa === 'MB' ? mbBpa(provNet) : p.bpa;
    const credits = low * (bpaP + cppBase + ei) + (p.cea ? low * Math.min(gross, p.cea) : 0);
    let t = pos(bracketTax(provNet, p.br) - credits);
    if (p.bcRed) {
      detail.bcReduction = Math.min(t, pos(p.bcRed.amount - pos(provNet - p.bcRed.from) * p.bcRed.rate));
      t -= detail.bcReduction;
    }
    if (p.on) {
      const s = p.on;
      detail.surtax = 0.20 * pos(t - s.s1) + 0.36 * pos(t - s.s2);
      t += detail.surtax;
      detail.ontarioReduction = Math.min(t, pos(2 * s.red - t));
      t -= detail.ontarioReduction;
      // Ontario Low-Income Workers Tax Credit (single person): min($875, 5.05% of employment income) less 5% of net income over $32,500
      const lift = pos(Math.min(875, 0.0505 * gross) - 0.05 * pos(provNet - 32500));
      detail.liftCredit = Math.min(t, lift);
      t -= detail.liftCredit;
      detail.healthPremium = ohp(provNet);
      t += detail.healthPremium;
    }
    provincialTax = t;
  }

  const incomeTax = federalTax + provincialTax;
  const payroll = cppMain + cpp2 + ei + qpip;
  return {
    year: y, province: prov, gross, rrsp: rrspDed, isQC,
    federalTax, basicFederalTax: basicFed, quebecAbatement: abatement, provincialTax, incomeTax,
    cpp: cppMain, cpp2, ei, qpip, payroll, cppBase, cppEnhanced,
    federalNetIncome: fedNet, provincialNetIncome: provNet, federalBpa: bpaF, ...detail,
    takeHome: gross - incomeTax - payroll - rrspDed,
  };
}

// ---------- Contract exports ----------
export const META = {
  id: 'canada-income-tax-calculator',
  title: 'Canada Income Tax and Take-Home Pay Calculator 2027',
  short: 'Canada income tax',
  country: 'CA',
  lang: 'en',
  currency: 'CAD',
  year: '2027',
  periods: ['year', 'month', 'biweekly', 'week'],
  description: 'Work out 2027 federal and provincial income tax, CPP, EI and take-home pay for every province and territory, including Quebec QPP and QPIP.',
  checked: '2026-12-31',
  sources: [
    { label: 'CRA: T4127 Payroll Deductions Formulas, 124th edition, effective January 1, 2027', url: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jan/t4127-jan-payroll-deductions-formulas-computer-programs.html' },
    { label: 'CRA: T4127 Payroll Deductions Formulas, 122nd edition, effective January 1, 2026', url: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/payroll-deductions-t4127-payroll-deductions-formulas/t4127-jan-122nd-edition-effective-january-1-2026/t4127-jan-payroll-deductions-formulas-computer-programs.html' },
    { label: 'CRA: T4127 Payroll Deductions Formulas, 123rd edition, effective July 1, 2026', url: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/payroll-deductions-t4127-payroll-deductions-formulas/t4127-jul-123rd-edition-effective-july-1-2026/t4127-jul-payroll-deductions-formulas.html' },
    { label: 'CRA: Indexation adjustment for personal income tax and benefit amounts (2027)', url: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-individuals/adjustment-personal-income-tax-benefit-amounts.html' },
    { label: 'ESDC: 2027 Employment Insurance premium rate', url: 'https://www.canada.ca/en/employment-social-development/news/2026/09/canada-employment-insurance-commission-confirms-2027-employment-insurance-premium-rate.html' },
    { label: 'ESDC: 2026 Employment Insurance premium rate', url: 'https://www.canada.ca/en/employment-social-development/news/2025/09/canada-employment-insurance-commission-sets-the-2026-employment-insurance-premium-rate.html' },
    { label: 'ESDC: CPP maximum amounts and related figures (2026)', url: 'https://www.canada.ca/en/employment-social-development/programs/pensions/pension/statistics/2026-quarterly-july-september.html' },
    { label: 'Revenu Québec: Principal changes for 2027', url: 'https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/' },
    { label: 'Revenu Québec: Principaux changements pour l\'année 2026', url: 'https://www.revenuquebec.ca/fr/entreprises/retenues-a-la-source-et-cotisations-de-lemployeur/employeur-principaux-changements-2027/employeur-principaux-changements-2026/' },
    { label: 'Revenu Québec: Reducing the remuneration subject to source deductions (deduction for workers)', url: 'https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/calculating-source-deductions-and-contributions/source-deductions-of-quebec-income-tax/reducing-the-remuneration-subject-to-source-deductions/' },
    { label: 'Québec Finances: Parameters of the personal income tax system for 2027', url: 'https://cdn-contenu.quebec.ca/cdn-contenu/adm/min/finances/publications-adm/parametres/AUTFR_RegimeImpot2027.pdf' },
    { label: 'Ontario: Low-Income Workers Tax Credit', url: 'https://www.ontario.ca/page/low-income-workers-tax-credit' },
  ],
  assumptions: [
    'You are a single employee resident in the chosen province or territory on December 31, with employment income only.',
    'The result is your annual tax for the year as worked out on your tax return, not the amount your employer withholds from each paycheque, which can differ slightly.',
    'Only the basic personal amount, Canada employment amount, CPP or QPP, EI and QPIP credits are claimed; spouse, dependant, age, disability, tuition, medical and donation credits are not included.',
    'CPP, EI and QPIP are worked out for one job; with two or more employers you may overpay and get the excess back on your return.',
    'Refundable benefits such as the Canada Workers Benefit, GST/HST credit or Quebec solidarity credit are not included.',
    'Low-income tax reductions are included for British Columbia and Ontario (including the Ontario Low-Income Workers Tax Credit); other provinces\' low-income reductions are not, so at low incomes tax there may be slightly lower.',
  ],
  method: [
    'CPP is 5.75% of earnings between $3,500 and $76,700 in 2027 (QPP in Quebec is 6.30%), plus CPP2 or QPP2 of 4% on earnings from $76,700 to $87,400.',
    'EI is 1.64% of earnings up to $70,800 in 2027 (1.29% in Quebec), and Quebec employees also pay QPIP of 0.43% on earnings up to $106,000.',
    'Your RRSP contributions and the enhanced part of your CPP or QPP contributions are deducted from income before tax is worked out.',
    'Federal tax uses the 2027 rates of 14%, 20.5%, 26%, 29% and 33%, minus 14% credits for the basic personal amount ($16,879, falling to $15,214 between $186,157 and $265,203 of net income), the Canada employment amount ($1,540), base CPP or QPP, EI and QPIP.',
    'Quebec residents get the 16.5% Quebec abatement off basic federal tax.',
    'Provincial or territorial tax uses that province\'s brackets minus credits at its lowest rate for its basic personal amount, base CPP and EI; Quebec uses its own brackets (14% to 25.75%), a $19,549 basic amount and a deduction for workers of 6% of pay up to $1,495.',
    'Ontario adds its surtax (20% of Ontario tax over $5,940 plus 36% over $7,603) and the Ontario Health Premium (up to $900), and subtracts its tax reduction and Low-Income Workers Tax Credit; British Columbia subtracts its tax reduction of up to $690.',
    'Take-home pay is your salary minus income tax, CPP or QPP, EI, QPIP and any RRSP contributions you enter.',
  ],
  faq: [
    { q: 'Why is my paycheque deduction different from this result?', a: 'Employers withhold tax using CRA payroll formulas that spread tax evenly over pay periods and leave out some credits, such as the Ontario Low-Income Workers Tax Credit. This calculator shows your tax for the whole year as your return works it out, so any difference comes back as a refund or a balance owing.' },
    { q: 'What changed for 2027?', a: 'Federal brackets and most credits rose by 2.6% for inflation, the base CPP rate fell so employees pay 5.75% instead of 5.95%, EI rose to 1.64%, and British Columbia froze its brackets and credits at 2026 levels. Newfoundland and Labrador raised its basic personal amount to $15,495.' },
    { q: 'What is CPP2?', a: 'CPP2 is a second CPP contribution of 4% on earnings between the first ceiling ($76,700 in 2027) and the second ceiling ($87,400). It is deducted from income rather than claimed as a credit, so it lowers your taxable income.' },
    { q: 'Does an RRSP contribution lower my tax?', a: 'Yes. RRSP contributions within your deduction limit are subtracted from income before tax, so you save tax at your marginal rate. CPP, EI and QPIP are still charged on your full salary.' },
    { q: 'Why do Quebec residents pay less federal tax?', a: 'Quebec runs its own tax system and residents get a 16.5% abatement off basic federal tax, but they pay Quebec income tax, which is higher than other provinces, plus QPP and QPIP.' },
  ],
  guide: 'Canadians pay two layers of income tax on the same income: federal tax to the Canada Revenue Agency and provincial or territorial tax to the place they live on December 31. Both use rising brackets, so only the slice of income inside each bracket is taxed at that bracket\'s rate. Each layer then subtracts non-refundable credits, worth the lowest rate times amounts such as the basic personal amount and your CPP and EI contributions. In 2027 the lowest federal rate is 14% and the basic personal amount is $16,879, shrinking for net incomes above $186,157.\n\nOn top of income tax, employees pay CPP contributions (or QPP in Quebec) and Employment Insurance premiums. Only the base part of CPP earns a tax credit; the enhanced part and the whole of CPP2 are deducted from income instead. Quebec employees pay a lower EI rate because they also pay into the Quebec Parental Insurance Plan.\n\nQuebec works differently from the rest of Canada. Revenu Québec collects provincial tax separately, with its own brackets from 14% to 25.75%, and Quebec residents get a 16.5% reduction in basic federal tax. Ontario adds a surtax on higher provincial tax and a health premium of up to $900, while low-income reductions in Ontario and British Columbia can bring provincial tax to zero for modest earners.\n\nThis calculator works out your tax for the full year as the return does. Your employer\'s withholding follows CRA payroll formulas and can be a little higher or lower, which is settled when you file. Enter RRSP contributions to see how much tax they save.',
};

export const INPUTS = [
  { id: 'income', label: 'Annual employment income', type: 'money', default: 65000, min: 0, step: 1000, main: true },
  { id: 'province', label: 'Province or territory', type: 'select', default: 'ON', options: PROVINCES },
  { id: 'year', label: 'Tax year', type: 'select', default: '2027', options: [{ value: '2027', label: '2027' }, { value: '2026', label: '2026 (for 2026 returns)' }] },
  { id: 'rrsp', label: 'RRSP contributions (annual)', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'Deducted from income for tax, within your RRSP deduction limit.' },
];

function totalDeductions(v, delta) {
  const b = computeCanadaTax({ ...v, income: (Number(v.income) || 0) + delta });
  return { all: b.incomeTax + b.payroll, tax: b.incomeTax };
}

export function calculate(v = {}) {
  const inp = { income: v.income ?? 65000, province: v.province || 'ON', year: v.year || '2027', rrsp: v.rrsp || 0 };
  const b = computeCanadaTax(inp);
  const lines = [
    { id: 'federal_tax', label: b.isQC ? 'Federal income tax (after Quebec abatement)' : 'Federal income tax', amount: r2(b.federalTax), kind: 'tax' },
    { id: 'provincial_tax', label: b.isQC ? 'Quebec income tax' : `${PROV_NAME[b.province]} income tax`, amount: r2(b.provincialTax), kind: 'tax' },
    { id: 'cpp', label: b.isQC ? 'QPP contributions' : 'CPP contributions', amount: b.cpp, kind: 'social' },
    { id: 'cpp2', label: b.isQC ? 'QPP2 (second additional)' : 'CPP2 (second additional)', amount: b.cpp2, kind: 'social' },
    { id: 'ei', label: 'Employment Insurance (EI)', amount: b.ei, kind: 'social' },
  ];
  if (b.isQC) lines.push({ id: 'qpip', label: 'Quebec Parental Insurance Plan (QPIP)', amount: b.qpip, kind: 'social' });
  if (b.rrsp > 0) lines.push({ id: 'rrsp', label: 'RRSP contributions (to your savings)', amount: b.rrsp, kind: 'pension' });
  if (b.healthPremium > 0) lines.push({ id: 'ohp', label: 'of which Ontario Health Premium', amount: r2(b.healthPremium), kind: 'info' });
  lines.push({ id: 'taxable', label: 'Taxable income (federal)', amount: r2(b.federalNetIncome), kind: 'info' });

  const d0 = totalDeductions(inp, 0);
  const d1 = totalDeductions(inp, 100);
  const marginalRate = Math.max(0, (d1.all - d0.all) / 100);
  const marginalTax = Math.max(0, (d1.tax - d0.tax) / 100);
  const effectiveRate = b.gross > 0 ? (b.incomeTax + b.payroll) / b.gross : 0;

  const notes = [
    `This is your annual tax for ${b.year} as worked out on your tax return; payroll withholding from each paycheque can differ slightly.`,
    `Marginal income tax rate (excluding CPP and EI): ${(marginalTax * 100).toFixed(1)}%.`,
  ];
  if (b.isQC) notes.push(`Basic federal tax of ${fmt0(b.basicFederalTax)} is reduced by the 16.5% Quebec abatement (${fmt0(b.quebecAbatement)}).`);
  if (b.province === 'ON' && b.liftCredit > 0) notes.push(`Includes the Ontario Low-Income Workers Tax Credit of ${fmt0(b.liftCredit)}.`);
  if (b.province === 'BC' && b.bcReduction > 0) notes.push(`Includes the BC tax reduction of ${fmt0(b.bcReduction)}.`);
  if (LOW_INCOME_NOT_MODELLED.has(b.province) && b.gross < 50000) notes.push(`${PROV_NAME[b.province]} may give a low-income tax reduction or credit on the return that is not included here, so your tax could be a little lower.`);
  if (b.federalNetIncome > FED[b.year].bpaLo) notes.push(`Above ${fmt0(FED[b.year].bpaLo)} of net income the federal basic personal amount shrinks, reaching ${fmt0(FED[b.year].bpaMin)} at ${fmt0(FED[b.year].bpaHi)}.`);
  if (b.year === 2027) notes.push('2027 figures are from the CRA January 2027 payroll formulas and Revenu Québec; some 2027 measures were announced but not yet law when published.');

  return {
    headline: { label: 'Take-home pay', amount: r2(b.takeHome) },
    gross: b.gross,
    lines,
    marginalRate,
    effectiveRate,
    summary: `You keep ${fmt0(b.takeHome)} a year; ${(effectiveRate * 100).toFixed(1)}% of your income goes to income tax${b.isQC ? ', QPP, EI and QPIP' : ', CPP and EI'}.`,
    notes,
  };
}

// Companion export: "income tax only" view for the same page (no separate page).
export function calculateIncomeTaxOnly(v = {}) {
  const inp = { income: v.income ?? 65000, province: v.province || 'ON', year: v.year || '2027', rrsp: v.rrsp || 0 };
  const b = computeCanadaTax(inp);
  const d0 = totalDeductions(inp, 0);
  const d1 = totalDeductions(inp, 100);
  const marginalRate = Math.max(0, (d1.tax - d0.tax) / 100);
  const effectiveRate = b.gross > 0 ? b.incomeTax / b.gross : 0;
  return {
    headline: { label: 'Total income tax', amount: r2(b.incomeTax) },
    gross: b.gross,
    lines: [
      { id: 'federal_tax', label: b.isQC ? 'Federal income tax (after Quebec abatement)' : 'Federal income tax', amount: r2(b.federalTax), kind: 'tax' },
      { id: 'provincial_tax', label: b.isQC ? 'Quebec income tax' : `${PROV_NAME[b.province]} income tax`, amount: r2(b.provincialTax), kind: 'tax' },
      { id: 'taxable', label: 'Taxable income (federal)', amount: r2(b.federalNetIncome), kind: 'info' },
    ],
    marginalRate,
    effectiveRate,
    summary: `Your ${b.year} income tax is ${fmt0(b.incomeTax)}, an average rate of ${(effectiveRate * 100).toFixed(1)}% and a marginal rate of ${(marginalRate * 100).toFixed(1)}%.`,
    notes: ['Income tax only: CPP or QPP, EI and QPIP are not included in this figure.'],
  };
}
