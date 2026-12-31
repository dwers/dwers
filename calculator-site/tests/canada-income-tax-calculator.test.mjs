// Tests for engines/canada-income-tax-calculator.js — run: node tests/canada-income-tax-calculator.test.mjs
// Every expected value comes from an official CRA / ESDC / Revenu Québec / Ontario source or from the independent
// CareerBeacon calculator (results read from page text on 2026-12-31). None are taken from the engine.
// Tolerances: official worked examples ±$0.50 (CRA payroll examples round CPP and EI per weekly pay before annualizing);
// independent calculator ±$1.00 per line (it rounds intermediate credits); statutory maximums and hand calculations ±$0.01.
import assert from 'node:assert/strict';
import { computeCanadaTax, calculate, calculateIncomeTaxOnly, META, INPUTS } from '../engines/canada-income-tax-calculator.js';

let pass = 0, fail = 0;
function near(actual, expected, tol, label) {
  try {
    assert.ok(Math.abs(actual - expected) <= tol, `${label}: expected ${expected}, got ${actual.toFixed(2)} (tol ${tol})`);
    pass++; console.log(`PASS ${label}: ${actual.toFixed(2)} vs ${expected}`);
  } catch (e) { fail++; console.log(`FAIL ${e.message}`); }
}
function ok(cond, label) { if (cond) { pass++; console.log(`PASS ${label}`); } else { fail++; console.log(`FAIL ${label}`); } }

// ---------- 1. Official worked examples ----------
// CRA T4032ON Payroll Deductions Tables, effective January 1, 2027, General information, Example 1:
// $1,300 weekly (x52 = $67,600) with $80/week RRSP (x52 = $4,160): federal tax for the year $5,810.65, Ontario $3,210.67 (incl. $600 OHP).
// https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables/t4032on-jan/t4032on-january-general-information.html
{
  const b = computeCanadaTax({ income: 67600, rrsp: 4160, province: 'ON', year: 2027 });
  near(b.federalTax, 5810.65, 0.5, 'T4032ON 2027 Ex1 federal tax');
  near(b.provincialTax, 3210.67, 0.5, 'T4032ON 2027 Ex1 Ontario tax');
  near(b.healthPremium, 600, 0.01, 'T4032ON 2027 Ex1 Ontario Health Premium');
  near(b.ei, 1108.64, 0.01, 'T4032ON 2027 Ex1 EI credit amount');
}
// CRA T4032QC, effective January 1, 2027, Example 1: same pay in Quebec: basic federal tax $5,753.72,
// Quebec abatement $949.36, federal tax payable $4,804.36; EI $872.04, QPIP $290.68.
// https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables/t4032qc-jan/t4032qc-january-general-information.html
{
  const b = computeCanadaTax({ income: 67600, rrsp: 4160, province: 'QC', year: 2027 });
  near(b.basicFederalTax, 5753.72, 0.5, 'T4032QC 2027 Ex1 basic federal tax');
  near(b.quebecAbatement, 949.36, 0.5, 'T4032QC 2027 Ex1 Quebec abatement');
  near(b.federalTax, 4804.36, 0.5, 'T4032QC 2027 Ex1 federal tax payable');
  near(b.ei, 872.04, 0.01, 'T4032QC 2027 Ex1 EI');
  near(b.qpip, 290.68, 0.01, 'T4032QC 2027 Ex1 QPIP');
}

// ---------- 2. Statutory maximums ----------
// 2027: CRA T4127 124th ed. Tables 8.3-8.8 and Revenu Québec Principal changes 2027:
// CPP 4,209.00; CPP2 428.00; EI 1,161.12; QPP 4,611.60; QPP2 428; EI (QC) 913.32; QPIP 455.80.
{
  const on = computeCanadaTax({ income: 150000, province: 'ON', year: 2027 });
  near(on.cpp, 4209, 0.01, '2027 max CPP (T4127 Table 8.3)');
  near(on.cpp2, 428, 0.01, '2027 max CPP2 (T4127 Table 8.6)');
  near(on.ei, 1161.12, 0.01, '2027 max EI (T4127 Table 8.7 / ESDC)');
  const qc = computeCanadaTax({ income: 150000, province: 'QC', year: 2027 });
  near(qc.cpp, 4611.6, 0.01, '2027 max QPP (Revenu Québec)');
  near(qc.cpp2, 428, 0.01, '2027 max QPP2 (Revenu Québec)');
  near(qc.ei, 913.32, 0.01, '2027 max EI Quebec (ESDC)');
  near(qc.qpip, 455.8, 0.01, '2027 max QPIP (Revenu Québec)');
}
// 2026: ESDC CPP figures 2026 (4,230.45 / 416.00), ESDC EI 2026 (1,123.07 / 895.70), Revenu Québec 2026 (QPP 4,479.30, QPIP 442.90).
{
  const on = computeCanadaTax({ income: 150000, province: 'ON', year: 2026 });
  near(on.cpp, 4230.45, 0.01, '2026 max CPP (ESDC)');
  near(on.cpp2, 416, 0.01, '2026 max CPP2 (ESDC)');
  near(on.ei, 1123.07, 0.01, '2026 max EI (ESDC)');
  const qc = computeCanadaTax({ income: 150000, province: 'QC', year: 2026 });
  near(qc.cpp, 4479.3, 0.01, '2026 max QPP (Revenu Québec)');
  near(qc.ei, 895.7, 0.01, '2026 max EI Quebec (ESDC)');
  near(qc.qpip, 442.9, 0.01, '2026 max QPIP (Revenu Québec)');
}

// ---------- 3. Hand calculations from official formulas ----------
// Ontario $40,000, 2027. CPP (40,000-3,500) x 5.75% = 2,098.75 (base 1,733.75, enhanced 365); EI 656; net income 39,635.
// Federal: 39,635 x 14% = 5,548.90 - 14% x (16,879 + 1,540 + 1,733.75 + 656) = 2,913.225 -> 2,635.675 (T4127 Table 8.1/8.2).
// Ontario: 39,635 x 5.05% = 2,001.5675 - 5.05% x (13,261 + 1,733.75 + 656) = 790.362875 -> 1,211.204625; no surtax;
// reduction 2 x 306 = 612 < tax -> 0 (T4127); Low-Income Workers Tax Credit = 875 - 5% x (39,635 - 32,500) = 518.25
// (ontario.ca/page/low-income-workers-tax-credit); OHP = min(450, 300 + 6% x 3,635) = 450 (T4127). Ontario total 1,142.954625.
{
  const b = computeCanadaTax({ income: 40000, province: 'ON', year: 2027 });
  near(b.federalTax, 2635.675, 0.01, 'Hand calc ON $40k 2027 federal');
  near(b.liftCredit, 518.25, 0.01, 'Hand calc ON $40k 2027 Low-Income Workers Tax Credit');
  near(b.provincialTax, 1142.954625, 0.01, 'Hand calc ON $40k 2027 Ontario tax');
}
// Ontario $30,000, 2027: basic Ontario tax after credits 743.53 is wiped out by the $875 credit (limited to tax), leaving
// only the Ontario Health Premium of min(300, 6% x (29,735 - 20,000)) = 300. (CareerBeacon shows $1,043.53 because, like
// payroll withholding, it leaves out this return-only credit: 1,043.53 - 300 = 743.53 confirms the pre-credit figure.)
{
  const b = computeCanadaTax({ income: 30000, province: 'ON', year: 2027 });
  near(b.provincialTax, 300, 0.01, 'Hand calc ON $30k 2027 Ontario tax after LIWTC');
  near(b.provincialTax - b.healthPremium + b.liftCredit, 743.53, 1.0, 'CareerBeacon ON $30k 2027 Ontario tax before LIWTC (1,043.53 - 300 OHP)');
  near(b.federalTax, 1339.14, 1.0, 'CareerBeacon ON $30k 2027 federal');
}

// BC $30,000, 2026 (full-year values from CRA T4127 123rd ed., July 1, 2026: lowest rate 5.60%, basic reduction $690,
// reduced by 3.56% of net income over $25,570). CPP 1,576.75 (base 1,311.75, enhanced 265), EI 489, net 29,735.
// BC tax 29,735 x 5.6% = 1,665.16 - 5.6% x (13,216 + 1,311.75 + 489) = 840.938 -> 824.222; reduction 690 - 4,165 x 3.56% = 541.726 -> 282.496.
{
  const b = computeCanadaTax({ income: 30000, province: 'BC', year: 2026 });
  near(b.bcReduction, 541.726, 0.01, 'Hand calc BC $30k 2026 BC tax reduction');
  near(b.provincialTax, 282.496, 0.01, 'Hand calc BC $30k 2026 BC tax');
}

// ---------- 4. Independent calculator: CareerBeacon 2027 (careerbeacon.com/en/income-tax-calculator/2027/<prov>?salary=<n>) ----------
const CB27 = [
  // [prov, income, federal, provincial, net pay]
  ['ON', 55000, 4580.49, 2512.72, 44043.54], ['ON', 85000, 10075.88, 5270.23, 63951.77], ['ON', 120000, 17231.20, 9134.30, 87836.38], ['ON', 250000, 53028.45, 33908.59, 157264.84],
  ['BC', 30000, 1339.14, 285.29, 26359.82], ['BC', 55000, 4580.49, 2209.75, 44346.51], ['BC', 85000, 10075.88, 4405.24, 64816.76], ['BC', 120000, 17231.20, 7657.61, 89313.07], ['BC', 250000, 53028.45, 27474.29, 163699.14],
  ['AB', 30000, 1339.14, 380.74, 26264.37], ['AB', 55000, 4580.49, 2232.94, 44323.32], ['AB', 85000, 10075.88, 4916.55, 64305.45], ['AB', 120000, 17231.20, 8406.95, 88563.73], ['AB', 250000, 53028.45, 23837.15, 167336.28],
  ['QC', 30000, 1098.33, 1216.74, 25499.43], ['QC', 55000, 3786.45, 4681.74, 42341.31], ['QC', 85000, 8352.54, 10124.93, 60300.11], ['QC', 120000, 14316.68, 17017.94, 82256.66], ['QC', 250000, 44207.38, 50159.48, 149224.42],
  ['NS', 30000, 1339.14, 1374.25, 25270.86], ['NS', 55000, 4580.49, 4789.63, 41766.63], ['NS', 85000, 10075.88, 9418.87, 59803.13], ['NS', 120000, 17231.20, 15386.74, 81583.94], ['NS', 250000, 53028.45, 41155.14, 150018.29],
  ['MB', 250000, 53028.45, 35942.18, 155231.25], ['NL', 55000, 4580.49, 3583.96, 42972.30], ['YT', 120000, 17231.20, 7658.94, 89311.74], ['SK', 85000, 10075.88, 6637.84, 62584.16],
  ['PE', 250000, 53028.45, 39438.38, 151735.05], ['NB', 85000, 10075.88, 7527.27, 61694.73], ['NT', 55000, 4580.49, 1918.51, 44637.75], ['NU', 85000, 10075.88, 3165.20, 66056.80],
];
for (const [p, inc, fed, prov, net] of CB27) {
  const b = computeCanadaTax({ income: inc, province: p, year: 2027 });
  near(b.federalTax, fed, 1.0, `CareerBeacon 2027 ${p} $${inc} federal`);
  near(b.provincialTax, prov, 1.0, `CareerBeacon 2027 ${p} $${inc} provincial`);
  near(b.takeHome, net, 2.0, `CareerBeacon 2027 ${p} $${inc} net pay`);
}
// CareerBeacon 2026 (careerbeacon.com/en/income-tax-calculator/2026/<prov>?salary=<n>)
const CB26 = [
  ['ON', 55000, 4632.08, 2545.43], ['NS', 50000, 3985.14, 4173.70], ['BC', 55000, 4632.08, 2204.29],
  ['QC', 85000, 8493.97, 10290.09], ['NL', 55000, 4632.08, 3870.37], ['PE', 250000, 53523.68, 39444.56],
];
for (const [p, inc, fed, prov] of CB26) {
  const b = computeCanadaTax({ income: inc, province: p, year: 2026 });
  near(b.federalTax, fed, 1.0, `CareerBeacon 2026 ${p} $${inc} federal`);
  near(b.provincialTax, prov, 1.0, `CareerBeacon 2026 ${p} $${inc} provincial`);
}

// ---------- 5. Contract shape ----------
{
  const r = calculate({ income: 85000, province: 'QC', year: '2027', rrsp: 5000 });
  const ded = r.lines.filter((l) => l.kind !== 'info').reduce((s, l) => s + l.amount, 0);
  near(r.headline.amount, r.gross - ded, 0.05, 'Contract: headline = gross - counted lines');
  ok(r.lines.some((l) => l.id === 'qpip') && r.marginalRate > 0 && r.marginalRate < 1 && typeof r.summary === 'string', 'Contract: QC result has QPIP line, marginal rate and summary');
  const t = calculateIncomeTaxOnly({ income: 85000, province: 'ON', year: '2027' });
  near(t.headline.amount, 10075.88 + 5270.23, 2.0, 'Income-tax-only companion: ON $85k total income tax (CareerBeacon fed + prov)');
  const z = calculate({ income: 0, province: 'AB', year: '2027' });
  ok(z.headline.amount === 0 && z.effectiveRate === 0, 'Contract: zero income gives zero');
  ok(META.periods.join() === 'year,month,biweekly,week' && INPUTS.find((i) => i.main).id === 'income' && INPUTS.find((i) => i.id === 'province').options.length === 13, 'Contract: META periods, main input, 13 provinces');
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
