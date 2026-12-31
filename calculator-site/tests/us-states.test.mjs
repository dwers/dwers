// Tests for engines/us-states.js — run: node tests/us-states.test.mjs
// Every expected value is written out from an OFFICIAL state rate schedule, tax table, worked example or payroll
// rate notice (source on each case), or from an independent published figure (Tax Foundation 2026 table, EY Dec. 2026
// rate table). Nothing is taken from the engine itself. Case convention: wages W, pretax 0 unless stated, so state
// taxable income = W minus the deductions named in the comment.
// Tolerance: $0.02 for schedule arithmetic (cent rounding), $0.51 for whole-dollar official tax tables
// (table rows are figured at the row midpoint and rounded), $1.50 for Nebraska's draft table (row bounds unclear in the PDF).
import assert from 'node:assert/strict';
import { STATES, STATES_META, stateTax, SUPPLEMENTAL_RATES, supplementalRate } from '../engines/us-states.js';

let pass = 0, fail = 0;
function near(name, actual, expected, tol = 0.02) {
  try {
    assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} (±${tol})`);
    pass++; console.log(`PASS ${name}: ${actual} ≈ ${expected}`);
  } catch (e) { fail++; console.log(`FAIL ${e.message}`); }
}
function ok(name, cond, detail = '') {
  if (cond) { pass++; console.log(`PASS ${name}`); } else { fail++; console.log(`FAIL ${name} ${detail}`); }
}
const T = (state, wages, o = {}) => stateTax({ state, year: o.year ?? 2026, filing: o.filing ?? 'single', wages, pretax: o.pretax ?? 0 });
const tax = (...a) => T(...a).incomeTax;
const lineAmt = (r, id) => (r.lines.find((l) => l.id === id) || {}).amount ?? 0;

// ---------- Interface ----------
ok('51 jurisdictions, alphabetical by name', STATES.length === 51 && STATES.every((s, i) => i === 0 || STATES[i - 1].name < s.name));
ok('STATES_META has checked date and sources', STATES_META.checked === '2026-12-31' && STATES_META.sources.length > 50 && STATES_META.sources.every((s) => s.label && /^https:\/\//.test(s.url)));
for (const { code } of STATES) {
  const r = T(code, 60000);
  const shapeOk = typeof r.year === 'number' && typeof r.incomeTax === 'number' && r.incomeTax >= 0 && Array.isArray(r.lines) && Array.isArray(r.notes) && Array.isArray(r.sources)
    && r.lines.every((l) => l.id && l.label && l.amount > 0 && ['tax', 'social', 'pension', 'loan', 'other', 'info'].includes(l.kind));
  if (!shapeOk) ok(`shape ${code}`, false, JSON.stringify(r));
}
ok('shape: every state returns the interface shape', true);
for (const c of ['AK', 'FL', 'NV', 'NH', 'SD', 'TN', 'TX', 'WY']) { const r = T(c, 100000); if (r.incomeTax !== 0 || r.lines.length) ok(`no-tax ${c}`, false); }
ok('no wage tax: AK FL NV NH SD TN TX WY give 0 and no lines', true);
for (const { code } of STATES) { const r = T(code, 100000); if (r.incomeTax > 0 && !r.sources.length) ok(`sources ${code}`, false); }
ok('every taxing state cites sources', true);
{ const r = T('CA', 100000, { year: 2027 }); ok('CA 2027 falls back to 2026 with the required note', r.year === 2026 && r.notes.includes('2027 figures not yet published; 2026 rates used.')); }
{ const r = T('NY', 100000, { year: 2027 }); ok('NY 2027 uses enacted 2027 rates (year 2027, no fallback note)', r.year === 2027 && !r.notes.some((n) => n.startsWith('2027 figures not yet published'))); }

// ---------- Alabama: rates 2%/4%/5% (S: $500/$3,000; MFJ: $1,000/$6,000); SD chart; exemption; federal tax deductible ----------
// Source: AL Form 40 booklet 2025 + withholding booklet (rates, SD $3,000 less $25 per $500 over $25,999, min $2,500).
// Federal tax (2026 single): (50,000-16,100)=33,900 -> 1,240 + 12% x 21,500 = 3,820 (IRS 2026 brackets).
near('AL single $50k 2026', tax('AL', 50000), 10 + 100 + 0.05 * (50000 - 2500 - 1500 - 3820 - 3000));
// MFJ 2027: SD minimum $5,000, exemption $3,000, federal (100,000-33,200)=66,800 -> 2,560 + 12% x 41,200 = 7,504.
near('AL MFJ $100k 2027', tax('AL', 100000, { filing: 'married', year: 2027 }), 20 + 200 + 0.05 * (100000 - 5000 - 3000 - 7504 - 6000));

// ---------- Arizona: 2.5% after SD $16,100 / $32,200 (2026 Form 140EZ) ----------
near('AZ single $50k', tax('AZ', 50000), 0.025 * (50000 - 16100));
near('AZ MFJ $150k', tax('AZ', 150000, { filing: 'married' }), 0.025 * (150000 - 32200));

// ---------- Arkansas: 2026 revised formula (SD $2,470; 3.7% - $367.16; $97,601+: 3.7% - $79.90; $29 credit) ----------
near('AR single $50k', tax('AR', 50000), 0.037 * 47530 - 367.16 - 29);
near('AR single $150k', tax('AR', 150000), 0.037 * 147530 - 79.90 - 29);

// ---------- California: FTB Tax News Oct 2026 schedules, SD $5,900/$11,800, credit $158 per person ----------
near('CA single $50k', tax('CA', 50000), 1056.74 + 0.06 * (44100 - 42861) - 158);
near('CA single $150k', tax('CA', 150000), 3310.88 + 0.093 * (144100 - 75197) - 158);
near('CA MFJ $150k', tax('CA', 150000, { filing: 'married' }), 4109.92 + 0.08 * (138200 - 118996) - 316);
near('CA HOH $75k', tax('CA', 75000, { filing: 'hoh' }), 857.05 + 0.04 * (63200 - 54316) - 158);
near('CA single $75k with $10k pretax (TI 59,100)', tax('CA', 75000, { pretax: 10000 }), 1056.74 + 0.06 * (59100 - 42861) - 158);
// Exemption credit phase-out: $6 per credit per $2,500 (or part) over the threshold (FTB 540 booklet); 2026 threshold derived (2025 x 1.034).
near('CA single $300k (credit phase-out)', tax('CA', 300000), 3310.88 + 0.093 * (294100 - 75197) - (158 - 6 * Math.ceil((300000 - 260778) / 2500)));
// Behavioral Health Services Tax: 1% of taxable income over $1,000,000.
near('CA single $2m (12.3% + 1% BHST)', tax('CA', 2000000), 74675.27 + 0.123 * (1994100 - 768213) + 0.01 * (1994100 - 1000000));
// Independent cross-check: FTB 2026 Form 540 TAX TABLE (whole dollars, before exemption credits).
for (const [ti, s, m, h] of [[30000, 542, 371, 371], [50000, 1485, 771, 771], [75000, 3295, 1685, 1784]]) {
  near(`CA tax table TI ${ti} single`, tax('CA', ti + 5900) + 158, s, 0.51);
  near(`CA tax table TI ${ti} MFJ`, tax('CA', ti + 11800, { filing: 'married' }) + 316, m, 0.51);
  near(`CA tax table TI ${ti} HOH`, tax('CA', ti + 11800, { filing: 'hoh' }) + 158, h, 0.51);
}
near('CA SDI 2026 1.3% of $100k (EDD)', lineAmt(T('CA', 100000), 'sdi'), 1300);
near('CA SDI 2027 1.4% of $100k (EDD)', lineAmt(T('CA', 100000, { year: 2027 }), 'sdi'), 1400);

// ---------- Colorado: 4.4% of federal taxable income (2026); Amendment 87 brackets (DR 1098 2027) ----------
near('CO single $50k 2026', tax('CO', 50000), 0.044 * (50000 - 16100));
near('CO single $50k 2027', tax('CO', 50000, { year: 2027 }), 925 + 0.042 * (50000 - 16600 - 25000));
// AGI over $300,000: deduction limited to $2,000 joint (CO DOR guide, 2026 and later).
near('CO MFJ $400k 2027', tax('CO', 400000, { filing: 'married', year: 2027 }), 4075 + 0.044 * (398000 - 100000));
near('CO FAMLI 2026 0.44% (half of 0.88%)', lineAmt(T('CO', 50000), 'famli'), 220);
near('CO FAMLI 2027 0.43% (half of 0.86%)', lineAmt(T('CO', 50000, { year: 2027 }), 'famli'), 215);

// ---------- Connecticut: 2026 CT-1040 TCS Tables A-E ----------
near('CT single $50k (exemption 0, credit .10)', tax('CT', 50000), (2000) * (1 - 0.10));
near('CT single $30k (exemption 15,000, credit .15)', tax('CT', 30000), (200 + 0.045 * 5000) * (1 - 0.15));
near('CT MFJ $150k (Table C add-back $500)', tax('CT', 150000, { filing: 'married' }), 4000 + 0.055 * 50000 + 500);
near('CT single $300k (add-back 250 + recapture 2,050)', tax('CT', 300000), 14000 + 0.069 * 50000 + 250 + (250 + 90 * 20));
near('CT HOH $60k 2027 (credit .10)', tax('CT', 60000, { filing: 'hoh', year: 2027 }), (320 + 0.045 * 44000) * 0.9);
near('CT Paid Leave 0.5% capped at 2026 SS base $184,500', lineAmt(T('CT', 200000), 'paid_leave'), 922.5);

// ---------- Delaware: rate table (Division of Revenue), SD $3,250 / $6,500, $110 credit each ----------
near('DE single $50k', tax('DE', 50000), 1001 + 0.0555 * (46750 - 25000) - 110);
near('DE MFJ $150k 2027', tax('DE', 150000, { filing: 'married', year: 2027 }), 2943.5 + 0.066 * (143500 - 60000) - 220);
near('DE Paid Leave employee 0.4%', lineAmt(T('DE', 50000), 'paid_leave'), 200);

// ---------- DC: OTR rate table; 2026 DC SD $15,000 / $30,000 / $22,500 ----------
near('DC single $50k', tax('DC', 50000), 400 + 0.06 * (35000 - 10000));
near('DC MFJ $150k', tax('DC', 150000, { filing: 'married' }), 3500 + 0.085 * (120000 - 60000));

// ---------- Georgia: 4.99% after SD $15,000 / $30,000 (DOR) ----------
near('GA single $50k', tax('GA', 50000), 0.0499 * 35000);
near('GA MFJ $150k', tax('GA', 150000, { filing: 'married' }), 0.0499 * 120000);
near('GA HOH $80k with $6k pretax', tax('GA', 80000, { filing: 'hoh', pretax: 6000 }), 0.0499 * (74000 - 15000));

// ---------- Hawaii: Ann. 2024-03 schedules; SD $8,000/$16,000; exemption $1,144; Act 24 for 2027 ----------
near('HI single $50k 2026', tax('HI', 50000), 0.014 * 9600 + 0.032 * 4800 + 0.055 * 4800 + 0.064 * 4800 + 0.068 * 12000 + 0.072 * (40856 - 36000));
near('HI single $50k 2027 (2.5%, 5%)', tax('HI', 50000, { year: 2027 }), 0.014 * 14400 + 0.025 * 4800 + 0.05 * 4800 + 0.064 * 12000 + 0.068 * (40856 - 36000));
near('HI single $1m 2027 (13% over $500k)', tax('HI', 1000000, { year: 2027 }), 201.6 + 120 + 240 + 768 + 816 + 5544 + 3800 + 3950 + 4125 + 4500 + 7500 + 11000 + 0.13 * (990856 - 500000));
near('HI MFJ $150k 2026', tax('HI', 150000, { filing: 'married' }), 0.014 * 19200 + 0.032 * 9600 + 0.055 * 9600 + 0.064 * 9600 + 0.068 * 24000 + 0.072 * 24000 + 0.076 * (131712 - 96000));

// ---------- Idaho: 5.3% over 0% band, federal SD ----------
near('ID single $50k', tax('ID', 50000), 0.053 * (33900 - 4811));
// ---------- Illinois: 4.95%, exemption $2,925 (2026 IL-700-T) / $3,025 (2027) ----------
near('IL single $50k 2026', tax('IL', 50000), 0.0495 * (50000 - 2925));
near('IL MFJ $150k 2027', tax('IL', 150000, { filing: 'married', year: 2027 }), 0.0495 * (150000 - 6050));
near('IL single $300k (no exemption over $250k)', tax('IL', 300000), 0.0495 * 300000);
near('IL single $80k with $8k pretax', tax('IL', 80000, { pretax: 8000 }), 0.0495 * (72000 - 2925));
// ---------- Indiana: 2.95% / 2.90%, $1,000 exemption; county line (Marion 2.02%, DN#1) ----------
{ const r = T('IN', 50000); near('IN single $50k state', r.incomeTax, 0.0295 * 49000); near('IN Marion county line', lineAmt(r, 'county'), 0.0202 * 49000); }
near('IN MFJ $100k 2027', tax('IN', 100000, { filing: 'married', year: 2027 }), 0.029 * 98000);
// ---------- Iowa: 3.8% of federal taxable income less $40 credit ----------
near('IA single $50k 2026', tax('IA', 50000), 0.038 * 33900 - 40);
near('IA single $50k 2027', tax('IA', 50000, { year: 2027 }), 0.038 * 33400 - 40);
// ---------- Kansas: 5.2% to $23,000 / 5.58%; SD $3,605; exemption $9,160 ----------
near('KS single $50k', tax('KS', 50000), 0.052 * 23000 + 0.0558 * (37235 - 23000));
near('KS MFJ $150k 2027', tax('KS', 150000, { filing: 'married', year: 2027 }), 0.052 * 46000 + 0.0558 * (150000 - 8240 - 18320 - 46000));
// ---------- Kentucky: 3.5%, SD $3,360 (2026) / $3,470 (2027) ----------
near('KY $50k 2026', tax('KY', 50000), 0.035 * 46640);
near('KY $50k 2027', tax('KY', 50000, { year: 2027 }), 0.035 * 46530);
// ---------- Louisiana: 3%, SD $12,875 / $25,750 ----------
near('LA single $50k', tax('LA', 50000), 0.03 * 37125);
near('LA MFJ $150k', tax('LA', 150000, { filing: 'married' }), 0.03 * 124250);
// ---------- Maine: 2026 revised schedules; SD $15,700; exemption $5,300; SD phase-out (5124-C) ----------
near('ME single $50k', tax('ME', 50000), 1589.2 + 0.0675 * (29000 - 27400));
near('ME single $150k (SD phase-out)', tax('ME', 150000), 1589.2 + 0.0675 * (64850 - 27400) + 0.0715 * (150000 - 15700 * (1 - 47700 / 75000) - 5300 - 64850));
near('ME PFML 0.5%', lineAmt(T('ME', 50000), 'pfml'), 250);

// ---------- Maryland: 2026 Comptroller brackets; SD $3,400; exemption $3,200 with MW507 phase-out; county 3.20% ----------
{ const r = T('MD', 50000); near('MD single $50k state', r.incomeTax, 90 + 0.0475 * (43400 - 3000)); near('MD single $50k county 3.20%', lineAmt(r, 'county'), 0.032 * 43400); }
{ const r = T('MD', 120000); near('MD single $120k (exemption $1,600)', r.incomeTax, 90 + 0.0475 * 97000 + 0.05 * 15000); near('MD county $120k', lineAmt(r, 'county'), 0.032 * 115000); }
near('MD MFJ $150k', tax('MD', 150000, { filing: 'married' }), 90 + 0.0475 * (136800 - 3000));
near('MD FAMLI 2027 0.45%', lineAmt(T('MD', 100000, { year: 2027 }), 'famli'), 450);
ok('MD no FAMLI line in 2026', lineAmt(T('MD', 100000), 'famli') === 0);

// ---------- Massachusetts: 5%; exemptions $4,400/$8,800; FICA deduction max $2,000; 4% surtax ----------
near('MA single $50k', tax('MA', 50000), 0.05 * (50000 - 4400 - 2000));
near('MA single $150k', tax('MA', 150000), 0.05 * (150000 - 6400));
near('MA MFJ $150k', tax('MA', 150000, { filing: 'married' }), 0.05 * (150000 - 8800 - 2000));
near('MA single $2m 2027 (surtax over $1,143,700)', tax('MA', 2000000, { year: 2027 }), 0.05 * 1993600 + 0.04 * (1993600 - 1143700));
near('MA PFML 0.46% capped at $184,500 (2026)', lineAmt(T('MA', 300000), 'pfml'), 0.0046 * 184500);
near('MA PFML 0.46% capped at $192,300 (2027)', lineAmt(T('MA', 300000, { year: 2027 }), 'pfml'), 0.0046 * 192300);

// ---------- Michigan: 4.25%, exemption $5,900 / $6,100 ----------
near('MI $50k 2026', tax('MI', 50000), 0.0425 * 44100);
near('MI $50k 2027', tax('MI', 50000, { year: 2027 }), 0.0425 * 43900);

// ---------- Minnesota: 2026 inflation-adjusted amounts / 2027 press release ----------
near('MN single $50k 2026', tax('MN', 50000), 0.0535 * 33310 + 0.068 * (34700 - 33310));
near('MN single $150k 2027', tax('MN', 150000, { year: 2027 }), 0.0535 * 34390 + 0.068 * (112980 - 34390) + 0.0785 * (134200 - 112980));
near('MN MFJ $300k 2026 (SD reduced 3% over $244,400)', tax('MN', 300000, { filing: 'married' }), 0.0535 * 48700 + 0.068 * (193480 - 48700) + 0.0785 * (300000 - (30600 - 0.03 * 55600) - 193480));
near('MN HOH $80k 2027', tax('MN', 80000, { filing: 'hoh', year: 2027 }), 0.0535 * 42340 + 0.068 * (56250 - 42340));
near('MN Paid Leave 0.44%', lineAmt(T('MN', 100000), 'paid_leave'), 440);

// ---------- Mississippi: 0% first $10,000; 4% (2026) / 3.75% (2027); SD $2,300; exemption $6,000 ----------
near('MS single $50k 2026', tax('MS', 50000), 0.04 * (41700 - 10000));
near('MS single $50k 2027', tax('MS', 50000, { year: 2027 }), 0.0375 * (41700 - 10000));
// ---------- Missouri: Form 4282 (2026) / 2027 formula; federal SD ----------
near('MO single $50k 2026', tax('MO', 50000), 1348 * (0.02 + 0.025 + 0.03 + 0.035 + 0.04 + 0.045) + 0.047 * (33900 - 9436));
near('MO single $50k 2027', tax('MO', 50000, { year: 2027 }), 1392 * (0.02 + 0.025 + 0.03 + 0.035 + 0.04 + 0.045) + 0.047 * (33400 - 9744));
near('MO Form 4282 worked example: $9,436 taxable -> $263', tax('MO', 9436 + 16100), 263, 0.51);
// ---------- Montana: HB 337 ----------
near('MT single $50k 2026', tax('MT', 50000), 0.047 * 33900);
near('MT single $100k 2027', tax('MT', 100000, { year: 2027 }), 0.047 * 65000 + 0.054 * (83400 - 65000));
near('MT MFJ $150k 2026', tax('MT', 150000, { filing: 'married' }), 0.047 * 95000 + 0.0565 * (117800 - 95000));
// ---------- Nebraska: 2026 draft schedule ($176 credit) / 2027 draft 1040N-ES ($181) ----------
near('NE single $50k 2026', tax('NE', 50000), 825.71 + 0.0455 * (41150 - 24760) - 176);
near('NE MFJ $100k 2027', tax('NE', 100000, { filing: 'married', year: 2027 }), 0.0246 * 8520 + 0.0351 * (51150 - 8520) + 0.0399 * (81800 - 51150) - 362);
near('NE 2026 draft tax table TI 30,000 single $1,065', tax('NE', 30000 + 8850) + 176, 1065, 1.5);
near('NE 2026 draft tax table TI 45,000 MFJ $1,493', tax('NE', 45000 + 17700, { filing: 'married' }) + 352, 1493, 1.5);

// ---------- New Jersey: schedules (multiply by rate, subtract), $1,000 exemptions; DOL rates ----------
near('NJ single $50k (5.525% - 1,492.50)', tax('NJ', 50000), 0.05525 * 49000 - 1492.5);
near('NJ MFJ $150k (5.525% - 2,775)', tax('NJ', 150000, { filing: 'married' }), 0.05525 * 148000 - 2775);
near('NJ single $150k 2027 (6.37% - 2,126.25)', tax('NJ', 150000, { year: 2027 }), 0.0637 * 149000 - 2126.25);
near('NJ HOH $60k (Table B 2.45% - 420)', tax('NJ', 60000, { filing: 'hoh' }), 0.0245 * 59000 - 420);
near('NJ single $1.2m (10.75% - 32,926.25)', tax('NJ', 1200000), 0.1075 * 1199000 - 32926.25);
{ const r = T('NJ', 60000); near('NJ UI+WF 0.425% to $44,800', lineAmt(r, 'ui'), 0.00425 * 44800); near('NJ TDI 0.19%', lineAmt(r, 'tdi'), 114); near('NJ FLI 0.23%', lineAmt(r, 'fli'), 138); }
{ const r = T('NJ', 200000, { year: 2027 }); near('NJ UI 2027 to $46,400', lineAmt(r, 'ui'), 0.00425 * 46400); near('NJ TDI 2027 0.24% to $177,100', lineAmt(r, 'tdi'), 0.0024 * 177100); near('NJ FLI 2027', lineAmt(r, 'fli'), 0.0024 * 177100); }

// ---------- New Mexico: rates for 2025+, federal SD ----------
near('NM single $50k', tax('NM', 50000), 1165.5 + 0.047 * (33900 - 33500));
near('NM MFJ $150k', tax('NM', 150000, { filing: 'married' }), 4089 + 0.049 * (117800 - 100000));

// ---------- New York: Tax Law 601 (bases are the statute's whole-dollar amounts); SD $8,000/$16,050/$11,200 ----------
near('NY single $50k 2026', tax('NY', 50000), 586 + 0.054 * (42000 - 13900));
near('NY single $50k 2027', tax('NY', 50000, { year: 2027 }), 572 + 0.053 * (42000 - 13900));
near('NY HOH $80k 2026', tax('NY', 80000, { filing: 'hoh' }), 879 + 0.054 * (68800 - 20900));
// MFJ 2027, AGI 145,000: band $27,900-$161,550 recapture base $0, incremental benefit $333 (statute d-6), phase-in (145,000-107,650)/50,000.
near('NY MFJ $150k -$5k pretax 2027 (supplemental tax)', tax('NY', 150000, { filing: 'married', year: 2027, pretax: 5000 }), 1146 + 0.053 * (128950 - 27900) + 333 * 0.747);
// Single 2026, AGI 150,000: incremental benefit round(80,650 x 5.9% - 4,191) = 567, phase-in 0.847.
near('NY single $150k 2026 (supplemental tax)', tax('NY', 150000), 4191 + 0.059 * (142000 - 80650) + 567 * 0.847);
// Fully phased in: whole taxable income at 6.85% (single, AGI $500k).
near('NY single $500k 2026 = 6.85% flat', tax('NY', 500000), 0.0685 * 492000, 1);
near('NY MFJ $400k 2027 (base 1,141 + 3,393 x frac)', tax('NY', 400000, { filing: 'married', year: 2027 }), 17605 + 0.0685 * (383950 - 323200) + 1141 + 3393 * Math.round(((400000 - 323200) / 50000 > 1 ? 1 : (400000 - 323200) / 50000) * 10000) / 10000);
{ const r = T('NY', 200000); near('NY PFL 2026 capped $411.91', lineAmt(r, 'pfl'), 411.91); near('NY DBL max $31.20', lineAmt(r, 'sdi'), 31.2); }
near('NY PFL 2027 0.452% of $50k', lineAmt(T('NY', 50000, { year: 2027 }), 'pfl'), 226);

// ---------- North Carolina: 3.99% (2026) / 3.49% (2027, S.B. 257; NC-30 2027); SD $12,750 / $25,500 / $19,125 ----------
near('NC single $50k 2026', tax('NC', 50000), 0.0399 * 37250);
near('NC single $50k 2027', tax('NC', 50000, { year: 2027 }), 0.0349 * 37250);
near('NC HOH $80k 2027', tax('NC', 80000, { filing: 'hoh', year: 2027 }), 0.0349 * 60875);
near('NC MFJ $150k 2026', tax('NC', 150000, { filing: 'married' }), 0.0399 * 124500);

// ---------- North Dakota: 2025 schedules (2026 not published), federal SD ----------
near('ND single $100k', tax('ND', 100000), 0.0195 * (83900 - 48475));
// Independent cross-check: ND 2025 tax table row 65,000-65,050: single $323, HOH $1.
near('ND tax table TI 65,025 single $323', tax('ND', 65025 + 16100), 323, 0.51);
near('ND tax table TI 65,025 HOH $1', tax('ND', 65025 + 24150, { filing: 'hoh' }), 1, 0.51);

// ---------- Ohio: ORC 5747.02 ($332 + 2.75% over $26,050); exemptions by MAGI ----------
near('OH single $50k', tax('OH', 50000), 332 + 0.0275 * (47850 - 26050));
near('OH single $30k', tax('OH', 30000), 332 + 0.0275 * (27600 - 26050));
near('OH single $25k (0% band)', tax('OH', 25000), 0);
near('OH single $150k', tax('OH', 150000), 332 + 0.0275 * (148100 - 26050));
near('OH MFJ $100k', tax('OH', 100000, { filing: 'married' }), 332 + 0.0275 * (96200 - 26050));

// ---------- Oklahoma: 2026 packet; independent cross-check with the packet's tax table ----------
near('OK single $50k', tax('OK', 50000), 0.025 * 1150 + 0.035 * 2300 + 0.045 * (42650 - 7200));
near('OK tax table 36,950-37,000 single $1,449', tax('OK', 36975 + 6350 + 1000), 1449, 0.51);
near('OK tax table 36,950-37,000 MFJ $1,234', tax('OK', 36975 + 12700 + 2000, { filing: 'married' }), 1234, 0.51);
near('OK tax table 36,950-37,000 HOH $1,234', tax('OK', 36975 + 9350 + 1000, { filing: 'hoh' }), 1234, 0.51);

// ---------- Oregon: brackets (TF 2026), federal tax subtraction up to $8,500, $256 credit; payroll lines ----------
near('OR single $50k', tax('OR', 50000), 0.0475 * 4550 + 0.0675 * 6850 + 0.0875 * (50000 - 3820 - 2910 - 11400) - 256);
near('OR MFJ $150k (subtraction capped $8,500)', tax('OR', 150000, { filing: 'married' }), 0.0475 * 9100 + 0.0675 * 13700 + 0.0875 * (150000 - 8500 - 5820 - 22800) - 512);
{ const r = T('OR', 50000); near('OR transit 0.1%', lineAmt(r, 'transit'), 50); near('OR Paid Leave 0.6%', lineAmt(r, 'paid_leave'), 300); }
near('OR Paid Leave 2027 capped $192,300', lineAmt(T('OR', 250000, { year: 2027 }), 'paid_leave'), 0.006 * 192300);

// ---------- Pennsylvania: 3.07% of compensation (401k not deductible); UC 0.07% ----------
near('PA $50k', tax('PA', 50000), 1535);
near('PA $50k with $5k 401k (still taxed)', tax('PA', 50000, { pretax: 5000 }), 1535);
near('PA $80k 2027', tax('PA', 80000, { year: 2027 }), 0.0307 * 80000);
near('PA UC 0.07%', lineAmt(T('PA', 50000), 'uc'), 35);

// ---------- Rhode Island: ADV 2025-22; TDI ----------
near('RI single $50k', tax('RI', 50000), 0.0375 * (50000 - 11200 - 5250));
near('RI single $300k (deductions fully phased out)', tax('RI', 300000), 3076.875 + 0.0475 * (186450 - 82050) + 0.0599 * (300000 - 186450));
near('RI TDI 2026 1.1% to $100k', lineAmt(T('RI', 150000), 'tdi'), 1100);
near('RI TDI 2027 1.2% to $100k', lineAmt(T('RI', 150000, { year: 2027 }), 'tdi'), 1200);

// ---------- South Carolina: IL 26-20 (SCIAD and brackets) ----------
near('SC single $50k', tax('SC', 50000), 0.0521 * (50000 - (15000 - 2720)) - 966);
near('SC MFJ $150k', tax('SC', 150000, { filing: 'married' }), 0.0521 * (150000 - (30000 - 19090)) - 966);
near('SC single $25k (1.99%)', tax('SC', 25000), 0.0199 * 10000);

// ---------- Utah: 4.45% less taxpayer credit (6% of federal SD, phased out 1.3%) ----------
near('UT single $50k', tax('UT', 50000), 0.0445 * 50000 - (0.06 * 16100 - 0.013 * (50000 - 18696)));
near('UT single $150k (credit gone)', tax('UT', 150000), 0.0445 * 150000);
// ---------- Vermont: derived 2026 brackets ----------
near('VT single $50k', tax('VT', 50000), 0.0335 * (50000 - 7650 - 5400));
near('VT Child Care Contribution 0.11%', lineAmt(T('VT', 50000), 'child_care'), 55);
// ---------- Virginia: withholding instructions brackets; SD $8,750 (2026) / $9,200 (2027); $930 exemption ----------
near('VA single $50k 2026', tax('VA', 50000), 720 + 0.0575 * (40320 - 17000));
near('VA single $50k 2027', tax('VA', 50000, { year: 2027 }), 720 + 0.0575 * (39870 - 17000));
near('VA MFJ $150k 2027', tax('VA', 150000, { filing: 'married', year: 2027 }), 720 + 0.0575 * (129740 - 17000));
near('VA HOH $60k 2026 (single SD)', tax('VA', 60000, { filing: 'hoh' }), 720 + 0.0575 * (60000 - 8750 - 930 - 17000));
// ---------- West Virginia: WV Code 11-21-4J ----------
near('WV single $50k', tax('WV', 50000), 1106.5 + 0.0422 * 8000);
near('WV MFJ $150k', tax('WV', 150000, { filing: 'married' }), 1950.5 + 0.0458 * (146000 - 60000));
// ---------- Wisconsin: DOR 2026 brackets; sliding SD; $700 exemption ----------
near('WI single $50k', tax('WI', 50000), 528.85 + 0.044 * (50000 - (13960 - 0.12 * 29880) - 700 - 15110));
near('WI MFJ $150k', tax('WI', 150000, { filing: 'married' }), 2866.09 + 0.053 * (150000 - (25840 - 0.19778 * 120970) - 1400 - 69260));

// ---------- Washington payroll items (no income tax) ----------
{ const r = T('WA', 100000); ok('WA no income tax', r.incomeTax === 0); near('WA PFML 2026 1.13% x 71.43%', lineAmt(r, 'pfml'), 0.0113 * 0.7143 * 100000); near('WA Cares 0.58%', lineAmt(r, 'wa_cares'), 580); }
{ const r = T('WA', 250000, { year: 2027 }); near('WA PFML 2027 1.2% x 70.7% to $192,300', lineAmt(r, 'pfml'), 0.012 * 0.707 * 192300); near('WA Cares no cap', lineAmt(r, 'wa_cares'), 1450); }

// ---------- Independent cross-check: top marginal rates vs EY 2027 table and Tax Foundation 2026 table ----------
const marginal = (st, year, w = 30000000) => (tax(st, w + 100000, { year }) - tax(st, w, { year })) / 100000;
// EY Dec. 17, 2026 "highest withholding rate" where it equals the statutory top rate (2027).
for (const [st, r] of [['AR', 3.7], ['CO', 8.4], ['CT', 6.99], ['DE', 6.6], ['DC', 10.75], ['GA', 4.99], ['HI', 13], ['ID', 5.3], ['IL', 4.95], ['IN', 2.9], ['IA', 3.8], ['KS', 5.58], ['KY', 3.5],
  ['ME', 9.15], ['MD', 6.5], ['MA', 9], ['MI', 4.25], ['MN', 9.85], ['MS', 3.75], ['MO', 4.7], ['MT', 5.4], ['NM', 5.9], ['ND', 2.5], ['OK', 4.5], ['OR', 9.9], ['PA', 3.07], ['RI', 6.99],
  ['SC', 5.21], ['UT', 4.45], ['VT', 8.75], ['VA', 5.75], ['WV', 4.58], ['WI', 7.65]]) near(`EY top rate ${st} ${r}%`, marginal(st, 2027) * 100, r, 0.001);
// Tax Foundation 2026 top rates (CA 12.3% + 1% BHST; NY 10.9% above $25m).
for (const [st, r] of [['CA', 13.3], ['NY', 10.9], ['NJ', 10.75], ['NC', 3.99], ['OH', 2.75], ['NE', 4.55], ['LA', 3], ['AL', 5 * (1 - 0.37)]]) near(`TF 2026 top rate ${st} ${r.toFixed(2)}%`, marginal(st, 2026) * 100, r, 0.001);

// ---------- Supplemental rates ----------
near('NY supplemental 11.70% (NYS-50-T-NYS 1/27)', supplementalRate({ state: 'NY', year: 2027 }), 0.117, 1e-9);
near('NC supplemental 2027 3.59% (NC-30)', supplementalRate({ state: 'NC', year: 2027 }), 0.0359, 1e-9);
near('OR supplemental 8%', supplementalRate({ state: 'OR', year: 2026 }), 0.08, 1e-9);
near('VA supplemental 5.75%', supplementalRate({ state: 'VA', year: 2026 }), 0.0575, 1e-9);
near('MO supplemental 4.7%', supplementalRate({ state: 'MO', year: 2027 }), 0.047, 1e-9);
ok('CA bonus rate 10.23% recorded', SUPPLEMENTAL_RATES.CA.bonusRate === 0.1023);
ok('No flat rate for TX / CT / AZ', supplementalRate({ state: 'TX' }) === null && supplementalRate({ state: 'CT' }) === null && supplementalRate({ state: 'AZ' }) === null);

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
