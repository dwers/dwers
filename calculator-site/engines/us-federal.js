// Shared US federal tax data and helpers for tax years 2026 and 2027.
// Pure ES module: no imports, no DOM, no dates. Used by the us-* calculator engines.
// Every figure below was read on 2026-12-31 from the official page named next to it.
//
// filing: 'single' | 'married' (married filing jointly) | 'hoh' (head of household)

export const FEDERAL_CHECKED = '2026-12-31';

export const FEDERAL_SOURCES = {
  rp2026: { label: 'IRS Rev. Proc. 2025-32 (tax year 2026 inflation adjustments)', url: 'https://www.irs.gov/pub/irs-drop/rp-25-32.pdf' },
  ir2026: { label: 'IRS: Tax inflation adjustments for tax year 2026, including amendments from the One, Big, Beautiful Bill', url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill' },
  rp2027: { label: 'IRS Rev. Proc. 2026-35 (tax year 2027 inflation adjustments)', url: 'https://www.irs.gov/pub/irs-drop/rp-26-35.pdf' },
  ir2027: { label: 'IRS IR-2026-133: Tax inflation adjustments for tax year 2027', url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts' },
  ssa: { label: 'SSA: Contribution and benefit base (2026 $184,500; 2027 $192,300)', url: 'https://www.ssa.gov/OACT/COLA/cbb.html' },
  p15t2027: { label: 'IRS Publication 15-T (2027), Federal Income Tax Withholding Methods', url: 'https://www.irs.gov/pub/irs-prior/p15t--2027.pdf' },
  p15t2026: { label: 'IRS Publication 15-T (2026), Federal Income Tax Withholding Methods', url: 'https://www.irs.gov/pub/irs-prior/p15t--2026.pdf' },
  p15: { label: 'IRS Publication 15 (2027), Employer\'s Tax Guide (Social Security, Medicare, supplemental wage rates)', url: 'https://www.irs.gov/publications/p15' },
  obbba: { label: 'IRS: One, Big, Beautiful Bill Act tax deductions for working Americans and seniors', url: 'https://www.irs.gov/newsroom/one-big-beautiful-bill-act-tax-deductions-for-working-americans-and-seniors' },
  sch1a: { label: 'IRS Schedule 1-A (Form 1040), Additional Deductions (phase-out lines)', url: 'https://www.irs.gov/pub/irs-dft/f1040s1a--dft.pdf' },
  otFaq: { label: 'IRS FAQs: Qualified overtime compensation deduction', url: 'https://www.irs.gov/node/154641' },
  addlMedicare: { label: 'IRS: Questions and answers for the Additional Medicare Tax', url: 'https://www.irs.gov/ADMTfaqs' },
  niit: { label: 'IRS Topic 559: Net Investment Income Tax', url: 'https://www.irs.gov/taxtopics/tc559' },
  schSE: { label: 'IRS Schedule SE (Form 1040) 2026', url: 'https://www.irs.gov/pub/irs-pdf/f1040sse.pdf' },
  sch8812: { label: 'IRS Schedule 8812 (Form 1040) 2026, Credits for Qualifying Children and Other Dependents', url: 'https://www.irs.gov/pub/irs-pdf/f1040s8.pdf' },
  ctc: { label: 'IRS: Child Tax Credit and Credit for Other Dependents', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
  p1040: { label: 'IRS Publication 1040 (2026), Tax and Earned Income Credit Tables', url: 'https://www.irs.gov/pub/irs-pdf/p1040.pdf' },
};

// Bracket lists: [lower bound of taxable income, rate]. From Rev. Proc. 2025-32 s.4.01 (2026) and Rev. Proc. 2026-35 s.3.01 (2027).
const BRACKETS = {
  2026: {
    single: [[0, 0.10], [12400, 0.12], [50400, 0.22], [105700, 0.24], [201775, 0.32], [256225, 0.35], [640600, 0.37]],
    married: [[0, 0.10], [24800, 0.12], [100800, 0.22], [211400, 0.24], [403550, 0.32], [512450, 0.35], [768700, 0.37]],
    hoh: [[0, 0.10], [17700, 0.12], [67450, 0.22], [105700, 0.24], [201750, 0.32], [256200, 0.35], [640600, 0.37]],
  },
  2027: {
    single: [[0, 0.10], [12800, 0.12], [52025, 0.22], [109125, 0.24], [208325, 0.32], [264550, 0.35], [661375, 0.37]],
    married: [[0, 0.10], [25600, 0.12], [104050, 0.22], [218250, 0.24], [416650, 0.32], [529100, 0.35], [793650, 0.37]],
    hoh: [[0, 0.10], [18250, 0.12], [69650, 0.22], [109100, 0.24], [208300, 0.32], [264550, 0.35], [661350, 0.37]],
  },
};

// Pub 15-T annual Percentage Method tables for automated payroll (Form W-4 2020 or later), copied row by row.
// Row: [at least (A), tentative amount (C), percentage (D)]; column E equals column A.
const WH = {
  2026: {
    line1g: { married: 12900, other: 8600 },
    standard: {
      married: [[0, 0, 0], [19300, 0, 0.10], [44100, 2480, 0.12], [120100, 11600, 0.22], [230700, 35932, 0.24], [422850, 82048, 0.32], [531750, 116896, 0.35], [788000, 206583.50, 0.37]],
      single: [[0, 0, 0], [7500, 0, 0.10], [19900, 1240, 0.12], [57900, 5800, 0.22], [113200, 17966, 0.24], [209275, 41024, 0.32], [263725, 58448, 0.35], [648100, 192979.25, 0.37]],
      hoh: [[0, 0, 0], [15550, 0, 0.10], [33250, 1770, 0.12], [83000, 7740, 0.22], [121250, 16155, 0.24], [217300, 39207, 0.32], [271750, 56631, 0.35], [656150, 191171, 0.37]],
    },
    checkbox: {
      married: [[0, 0, 0], [16100, 0, 0.10], [28500, 1240, 0.12], [66500, 5800, 0.22], [121800, 17966, 0.24], [217875, 41024, 0.32], [272325, 58448, 0.35], [400450, 103291.75, 0.37]],
      single: [[0, 0, 0], [8050, 0, 0.10], [14250, 620, 0.12], [33250, 2900, 0.22], [60900, 8983, 0.24], [108938, 20512, 0.32], [136163, 29224, 0.35], [328350, 96489.63, 0.37]],
      hoh: [[0, 0, 0], [12075, 0, 0.10], [20925, 885, 0.12], [45800, 3870, 0.22], [64925, 8077.50, 0.24], [112950, 19603.50, 0.32], [140175, 28315.50, 0.35], [332375, 95585.50, 0.37]],
    },
  },
  2027: {
    line1g: { married: 12900, other: 8600 },
    standard: {
      married: [[0, 0, 0], [20300, 0, 0.10], [45900, 2560, 0.12], [124350, 11974, 0.22], [238550, 37098, 0.24], [436950, 84714, 0.32], [549400, 120698, 0.35], [813950, 213290.50, 0.37]],
      single: [[0, 0, 0], [8000, 0, 0.10], [20800, 1280, 0.12], [60025, 5987, 0.22], [117125, 18549, 0.24], [216325, 42357, 0.32], [272550, 60349, 0.35], [669375, 199237.75, 0.37]],
      hoh: [[0, 0, 0], [16325, 0, 0.10], [34575, 1825, 0.12], [85975, 7993, 0.22], [125425, 16672, 0.24], [224625, 40480, 0.32], [280875, 58480, 0.35], [677675, 197360, 0.37]],
    },
    checkbox: {
      married: [[0, 0, 0], [16600, 0, 0.10], [29400, 1280, 0.12], [68625, 5987, 0.22], [125725, 18549, 0.24], [224925, 42357, 0.32], [281150, 60349, 0.35], [413425, 106645.25, 0.37]],
      single: [[0, 0, 0], [8300, 0, 0.10], [14700, 640, 0.12], [34313, 2993.50, 0.22], [62863, 9274.50, 0.24], [112463, 21178.50, 0.32], [140575, 30174.50, 0.35], [338988, 99618.88, 0.37]],
      hoh: [[0, 0, 0], [12463, 0, 0.10], [21588, 912.50, 0.12], [47288, 3996.50, 0.22], [67013, 8336, 0.24], [116613, 20240, 0.32], [144738, 29240, 0.35], [343138, 98680, 0.37]],
    },
  },
};

const YEARS = {
  2026: {
    std: { single: 16100, married: 32200, hoh: 24150 },
    aged: { married: 1650, unmarried: 2050 },          // additional standard deduction per person 65+ (Rev. Proc. 2025-32 s.4.14)
    ssBase: 184500,                                      // SSA
    ltcg: { single: [49450, 545500], married: [98900, 613700], hoh: [66200, 579600] }, // max 0% / max 15% amounts (s.4.03)
    ctc: { perChild: 2200, refundable: 1700 },           // s.4.05 and Schedule 8812 (2026)
    qbi: { threshold: { married: 403500, other: 201750 }, range: { married: 150000, other: 75000 }, minDeduction: 400, minQbi: 1000 },
    seniorBornBefore: 'January 2, 1962',
  },
  2027: {
    std: { single: 16600, married: 33200, hoh: 24925 },
    aged: { married: 1700, unmarried: 2100 },           // Rev. Proc. 2026-35 s.3.15
    ssBase: 192300,                                      // SSA
    ltcg: { single: [51050, 563200], married: [102100, 633600], hoh: [68350, 598400] }, // s.3.03
    ctc: { perChild: 2300, refundable: 1800 },           // s.3.05
    qbi: { threshold: { married: 416600, other: 208300 }, range: { married: 150000, other: 75000 }, minDeduction: 415, minQbi: 1030 },
    seniorBornBefore: 'January 2, 1963',
  },
};

export const RATES = {
  ssRate: 0.062,            // employee share (Pub 15)
  medicareRate: 0.0145,     // employee share (Pub 15)
  addlMedicareRate: 0.009,  // IRS Additional Medicare Tax Q&A
  addlMedicareWithholding: 200000, // employer withholds over $200,000 regardless of filing status
  addlMedicareThreshold: { single: 200000, married: 250000, hoh: 200000 },
  niitRate: 0.038,
  niitThreshold: { single: 200000, married: 250000, hoh: 200000 },
  seFactor: 0.9235, seSsRate: 0.124, seMedicareRate: 0.029, seMinimum: 400, // Schedule SE lines 4a, 4c, 10, 11
  supplementalFlat: 0.22, supplementalOver1M: 0.37, supplementalMillion: 1000000, // Pub 15
  ctcPhaseStart: { married: 400000, other: 200000 }, ctcPhaseRate: 0.05, odcPerDependent: 500, actcEarnedFloor: 2500, actcRate: 0.15, // Schedule 8812
  tipsCap: 25000, overtimeCap: { married: 25000, other: 12500 }, tipsOtPhaseStart: { married: 300000, other: 150000 }, // Schedule 1-A
  seniorAmount: 6000, seniorPhaseStart: { married: 150000, other: 75000 }, seniorPhaseRate: 0.06,
};

export const YEARS_AVAILABLE = [2027, 2026];
export const FILING_OPTIONS = [
  { value: 'single', label: 'Single' },
  { value: 'married', label: 'Married filing jointly' },
  { value: 'hoh', label: 'Head of household' },
];

export function yearData(year) {
  const y = YEARS[Number(year)] ? Number(year) : 2027;
  return { year: y, ...YEARS[y], brackets: BRACKETS[y], withholding: WH[y] };
}

const fs = (filing) => (filing === 'married' || filing === 'hoh' ? filing : 'single');
const mfjOr = (filing, obj) => (filing === 'married' ? obj.married : obj.other);

// Exact rate-schedule tax (Tax Computation Worksheet), full precision.
export function scheduleTax(taxable, year, filing) {
  const b = yearData(year).brackets[fs(filing)];
  const ti = Math.max(0, taxable);
  let tax = 0;
  for (let i = 0; i < b.length; i++) {
    const lo = b[i][0], hi = i + 1 < b.length ? b[i + 1][0] : Infinity;
    if (ti > lo) tax += (Math.min(ti, hi) - lo) * b[i][1];
  }
  return tax;
}

export function bracketRate(taxable, year, filing) {
  const b = yearData(year).brackets[fs(filing)];
  let r = b[0][1];
  for (const [lo, rate] of b) if (taxable > lo) r = rate;
  return r;
}

// IRS Tax Table method (Form 1040 instructions / Pub 1040): below $100,000 the tax is figured on the
// midpoint of the table row ($5/$10 rows under $25, $25 rows under $3,000, $50 rows up to $100,000) and rounded to whole dollars.
export function taxTableTax(taxable, year, filing) {
  const ti = Math.max(0, taxable);
  if (ti >= 100000) return scheduleTax(ti, year, filing);
  let mid;
  if (ti < 5) return 0;
  else if (ti < 15) mid = 10;
  else if (ti < 25) mid = 20;
  else if (ti < 3000) mid = Math.floor(ti / 25) * 25 + 12.5;
  else mid = Math.floor(ti / 50) * 50 + 25;
  return Math.round(scheduleTax(mid, year, filing) + 1e-7);
}

// Tax on ordinary taxable income as figured on Form 1040 line 16 (Tax Table under $100,000, otherwise the worksheet).
export function ordinaryTax(taxable, year, filing, { useTable = true } = {}) {
  return useTable ? taxTableTax(taxable, year, filing) : scheduleTax(taxable, year, filing);
}

export function standardDeduction(year, filing, seniors = 0) {
  const d = yearData(year);
  const f = fs(filing);
  const n = Math.max(0, Math.min(f === 'married' ? 2 : 1, Number(seniors) || 0));
  return d.std[f] + n * (f === 'married' ? d.aged.married : d.aged.unmarried);
}

// --- One, Big, Beautiful Bill deductions (2025-2028), Schedule 1-A phase-outs. magi = AGI for most people. ---
function tipsOtReduce(amount, magi, filing) {
  const excess = magi - mfjOr(filing, RATES.tipsOtPhaseStart);
  if (excess <= 0) return amount;
  return Math.max(0, amount - Math.floor(excess / 1000) * 100); // lines 13-15: divide by $1,000, drop fractions, x $100
}
export function tipsDeduction(tips, magi, filing) {
  return tipsOtReduce(Math.min(Math.max(0, tips || 0), RATES.tipsCap), magi, filing);
}
export function overtimeDeduction(qualifiedOvertime, magi, filing) {
  return tipsOtReduce(Math.min(Math.max(0, qualifiedOvertime || 0), mfjOr(filing, RATES.overtimeCap)), magi, filing);
}
export function seniorDeduction(seniors, magi, filing) {
  const n = Math.max(0, Math.min(filing === 'married' ? 2 : 1, Number(seniors) || 0));
  if (!n) return 0;
  const excess = Math.max(0, magi - mfjOr(filing, RATES.seniorPhaseStart));
  return n * Math.max(0, RATES.seniorAmount - excess * RATES.seniorPhaseRate);
}

// --- Payroll taxes (employee share) ---
export function ficaEmployee(ficaWages, year, { priorWages = 0 } = {}) {
  const base = yearData(year).ssBase;
  const w = Math.max(0, ficaWages);
  const ssRoom = Math.max(0, base - priorWages);
  const ss = Math.min(w, ssRoom) * RATES.ssRate;
  const medicare = w * RATES.medicareRate;
  const over = Math.max(0, priorWages + w - RATES.addlMedicareWithholding) - Math.max(0, priorWages - RATES.addlMedicareWithholding);
  return { ss, medicare, addlMedicare: over * RATES.addlMedicareRate };
}

// Pub 15-T Worksheet 1A (Form W-4 2020 or later). Returns per-period withholding at full precision.
export function withholdingPerPeriod({ periodWages, periods, filing, year, step2 = false, step3 = 0, step4a = 0, step4b = 0, step4c = 0 }) {
  const wh = yearData(year).withholding;
  const f = fs(filing);
  const annual = periodWages * periods + step4a - step4b;                         // lines 1c-1f
  const adj = Math.max(0, annual - (step2 ? 0 : mfjOr(f, wh.line1g)));            // lines 1g-1i
  const table = (step2 ? wh.checkbox : wh.standard)[f];
  let row = table[0];
  for (const r of table) if (adj >= r[0]) row = r;
  const tentative = (row[1] + (adj - row[0]) * row[2]) / periods;                 // lines 2a-2h
  const afterCredits = Math.max(0, tentative - step3 / periods);                  // lines 3a-3c
  return afterCredits + step4c;                                                    // lines 4a-4b
}

// --- Credits ---
export function childTaxCredit({ kids = 0, others = 0, magi, filing, taxBeforeCredits, earnedIncome, year }) {
  const d = yearData(year);
  const base = kids * d.ctc.perChild + others * RATES.odcPerDependent;          // lines 5-8
  const over = Math.max(0, magi - mfjOr(filing, RATES.ctcPhaseStart));
  const reduction = Math.ceil(over / 1000 - 1e-9) * 1000 * RATES.ctcPhaseRate;  // lines 10-11
  const afterPhase = Math.max(0, base - reduction);                               // line 12
  const nonrefundable = Math.min(afterPhase, Math.max(0, taxBeforeCredits));      // lines 13-14 (Credit Limit Worksheet A simplified)
  const left = afterPhase - nonrefundable;                                        // line 16a
  const refundable = Math.min(left, kids * d.ctc.refundable, Math.max(0, earnedIncome - RATES.actcEarnedFloor) * RATES.actcRate); // lines 16b-20, 27
  return { nonrefundable, refundable, total: nonrefundable + refundable, beforeLimit: afterPhase };
}

// --- Self-employment tax, Schedule SE Part I ---
export function seTax({ netProfit, w2SsWages = 0, year }) {
  const d = yearData(year);
  const nese = netProfit > 0 ? netProfit * RATES.seFactor : 0;                    // line 4a
  if (nese < RATES.seMinimum) return { nese, ss: 0, medicare: 0, total: 0, deduction: 0 };
  const room = Math.max(0, d.ssBase - Math.max(0, w2SsWages));                    // lines 7-9
  const ss = Math.min(nese, room) * RATES.seSsRate;                               // line 10
  const medicare = nese * RATES.seMedicareRate;                                   // line 11
  const total = ss + medicare;                                                    // line 12
  return { nese, ss, medicare, total, deduction: total * 0.5 };                   // line 13
}

// Additional Medicare Tax liability (Form 8959 Parts I and II), by filing status.
export function additionalMedicareTax({ medicareWages = 0, seIncome = 0, filing }) {
  const t = RATES.addlMedicareThreshold[fs(filing)];
  const onWages = Math.max(0, medicareWages - t) * RATES.addlMedicareRate;
  const seThreshold = Math.max(0, t - Math.max(0, medicareWages));
  const onSe = Math.max(0, Math.max(0, seIncome) - seThreshold) * RATES.addlMedicareRate;
  return { onWages, onSe, total: onWages + onSe };
}

export function niit({ nii, magi, filing }) {
  return Math.max(0, Math.min(Math.max(0, nii), magi - RATES.niitThreshold[fs(filing)])) * RATES.niitRate;
}

// Qualified Dividends and Capital Gain Tax Worksheet (Form 1040 instructions), lines 1-25.
// taxable = Form 1040 line 15; pref = qualified dividends + net capital gain taxed at 0/15/20%.
export function capitalGainsWorksheet(taxable, pref, year, filing, opts = {}) {
  const [max0, max15] = yearData(year).ltcg[fs(filing)];
  const l1 = Math.max(0, taxable);
  const l4 = Math.max(0, Math.min(pref, l1));
  const l5 = Math.max(0, l1 - l4);
  const l7 = Math.min(l1, max0);
  const l8 = Math.min(l5, l7);
  const l9 = l7 - l8;                       // taxed at 0%
  const l10 = Math.min(l1, l4);
  const l12 = l10 - l9;
  const l14 = Math.min(l1, max15);
  const l15 = l5 + l9;
  const l16 = Math.max(0, l14 - l15);
  const l17 = Math.min(l12, l16);           // taxed at 15%
  const l18 = l17 * 0.15;
  const l20 = l10 - (l9 + l17);             // taxed at 20%
  const l21 = l20 * 0.20;
  const l22 = ordinaryTax(l5, year, filing, opts);
  const l23 = l18 + l21 + l22;
  const l24 = ordinaryTax(l1, year, filing, opts);
  return { tax: Math.min(l23, l24), at0: l9, at15: l17, at20: l20, tax15: l18, tax20: l21, ordinaryPart: l5, ordinaryTaxPart: l22 };
}

// Section 199A deduction for a sole proprietor with no W-2 wages paid and no qualified property (simplified Form 8995/8995-A).
export function qbiDeduction({ qbi, taxableBeforeQbi, netCapitalGain = 0, year, filing, sstb = false }) {
  const d = yearData(year).qbi;
  if (qbi <= 0 || taxableBeforeQbi <= 0) return 0;
  const th = mfjOr(filing, d.threshold), range = mfjOr(filing, d.range);
  const f = Math.min(1, Math.max(0, (taxableBeforeQbi - th) / range));
  let component = 0.2 * qbi;
  if (f > 0) component = sstb ? 0.2 * qbi * (1 - f) * (1 - f) : 0.2 * qbi * (1 - f);
  let ded = Math.min(component, 0.2 * Math.max(0, taxableBeforeQbi - netCapitalGain));
  if (qbi >= d.minQbi) ded = Math.max(ded, d.minDeduction);   // OBBBA minimum deduction for active QBI (2026+)
  return Math.max(0, Math.min(ded, taxableBeforeQbi));
}

export const usd = (n, digits = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
export const pct = (r, digits = 1) => `${(r * 100).toFixed(digits).replace(/\.0+$/, '')}%`;
