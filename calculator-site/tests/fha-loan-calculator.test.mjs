// Tests for engines/fha-loan-calculator.js. Run: node tests/fha-loan-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [ML]  HUD Mortgagee Letter 2023-05 https://archives.hud.gov/news/2024/2023-05hsgml.pdf : UFMIP 175 bps of the base loan; annual MIP
//        tables (>15 years: 50/50/55 bps, 70/70/75 above $726,200; <=15 years: 15/40, and 15/40/65 above $726,200; 11 years when LTV <= 90%).
//        Handbook 4000.1 Update 18 (Aug 2026) lists Appendix 1.0 Mortgage Insurance Premiums dated 03/20/2023, so the table is current.
//  [HUD] HUD Monthly (Periodic) MIP Calculation https://www.hud.gov/hud-partners/housing-premium-calculation?oc=317242 worked example:
//        loan $106,605, 7.5%, P&I $745.40, annual rate 0.005, upfront factor 0.0225 -> year 1 monthly MIP $43.26, year 2 $42.85.
//  [CS]  HUD ML 2026-11 https://www.hud.gov/sites/default/files/hudclips/documents/2026-11hsgml.pdf : 580+ maximum financing,
//        500-579 max 90% LTV, under 500 not eligible. [HUD-DP] https://www.hud.gov/helping-americans/loans : down payment as low as 3.5%.
//  [LIM] HUD No. 26-103 https://hud.gov/news/hud-no-26-103 : 2027 one-unit limits $556,010 / $1,283,100.
//  [PY]  python3 script implementing the ML table and the HUD average-balance method independently (/tmp/fha.py, pasted in verify note):
//        down = max(entered, minimum); base = price - down; loan = base x 1.0175; P&I rounded to the cent;
//        monthly MIP = r2(r2(r2(avg of 12 start-of-month balances x rate) / 1.0175) / 12).
// Tolerance: $0.005 (HUD rounds every step to the cent; the engine does the same).
import assert from 'node:assert/strict';
import { calculate, hudMonthlyMip, annualMip } from '../engines/fha-loan-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ price: 300000, downPct: 3.5, downAmt: 0, credit: '580', rate: 6.25, term: '30', financeUfmip: true, taxPct: 1.1, insurance: 1500, hoa: 0, ...o });
const chk = (r, e) => { for (const [k, id] of [['pi', 'principal_interest'], ['mip1', 'mip'], ['loan', 'loan'], ['uf', 'ufmip'], ['base', 'base_loan'], ['down', 'down_payment'], ['totmip', 'total_mip']]) if (e[k] != null) near(line(r, id), e[k], 0.005, k); if (e.total != null) near(r.headline.amount, e.total, 0.005, 'total'); if (e.bps != null) near(line(r, 'mip_rate'), e.bps / 100, 1e-9, 'mip rate'); };

t('HUD worked example: periodic MIP year 1 $43.26, year 2 $42.85', () => assert.deepEqual(hudMonthlyMip(106605, 7.5, 745.40, 0.005, 0.0225, 2), [43.26, 42.85]));
t('ML table rows: 30y <=$726,200 at 96.5% -> 55 bps term; 90% -> 50 bps 11 y; >$726,200 15y 78-90% -> 40 bps 11 y', () => {
  assert.deepEqual(annualMip(30, 289500, 0.965), { rate: 0.0055, years: null }); assert.deepEqual(annualMip(30, 270000, 0.90), { rate: 0.005, years: 11 });
  assert.deepEqual(annualMip(15, 850000, 0.85), { rate: 0.004, years: 11 }); assert.deepEqual(annualMip(30, 800000, 0.95), { rate: 0.007, years: null });
});
t('PY $300,000, 3.5% down, 6.25%, 30y -> UFMIP $5,066.25, P&I $1,813.70, MIP $131.98, total $2,345.68', () => chk(calc({}),
  { down: 10500, base: 289500, uf: 5066.25, loan: 294566.25, pi: 1813.70, mip1: 131.98, total: 2345.68, bps: 55, totmip: 30993.36 }));
t('PY 10% down -> 50 bps for 11 years, MIP $111.90', () => { const r = calc({ downPct: 10 }); chk(r, { pi: 1691.53, mip1: 111.90, total: 2203.43, bps: 50, totmip: 13678.56 }); assert.equal(r.table.rows[11][3], '$0.00'); });
t('PY 5% down (LTV 95%) -> 50 bps for the term', () => chk(calc({ downPct: 5 }), { pi: 1785.50, mip1: 118.12, bps: 50, totmip: 27738.36 }));
t('PY 15-year, 3.5% down, 5.5% -> 40 bps, P&I $2,406.85, MIP $94.57', () => chk(calc({ term: '15', rate: 5.5 }), { pi: 2406.85, mip1: 94.57, total: 2901.42, bps: 40 }));
t('PY 15-year, 20% down on $400,000 -> 15 bps, MIP $39.23', () => chk(calc({ price: 400000, downPct: 20, term: '15', rate: 6 }), { pi: 2747.60, mip1: 39.23, bps: 15, totmip: 3785.76 }));
t('PY high balance $900,000, 3.5% down, 6.5% -> 75 bps, MIP $540.06, limit note', () => {
  const r = calc({ price: 900000, rate: 6.5 }); chk(r, { base: 868500, pi: 5585.58, mip1: 540.06, total: 7075.64, bps: 75 }); assert.ok(r.notes.some((n) => /\$556,010/.test(n)));
});
t('PY high balance 15-year bands: 25% down 15 bps, 15% down 40 bps', () => {
  chk(calc({ price: 1000000, downPct: 25, term: '15', rate: 6 }), { pi: 6439.68, mip1: 91.95, bps: 15 });
  chk(calc({ price: 1000000, downPct: 15, term: '15', rate: 6 }), { pi: 7298.31, mip1: 277.88, bps: 40 });
});
t('CS score 500-579 raises 3.5% down to 10% -> base $225,000, MIP $93.23', () => {
  const r = calc({ price: 250000, credit: '500', rate: 6 }); chk(r, { down: 25000, base: 225000, pi: 1372.60, mip1: 93.23, bps: 50 }); assert.ok(r.notes.some((n) => /at least 10% down/.test(n)));
});
t('CS score below 500 -> not eligible message', () => { const r = calc({ credit: 'below' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /not eligible/); });
t('PY upfront MIP paid in cash -> loan $289,500, P&I $1,782.50, MIP $131.98', () => chk(calc({ financeUfmip: false }), { loan: 289500, pi: 1782.50, mip1: 131.98, total: 2314.48 }));
t('PY zero rate -> P&I $818.24, MIP $130.66', () => chk(calc({ rate: 0 }), { pi: 818.24, mip1: 130.66 }));
t('LIM base loan above $1,283,100 -> ceiling note', () => assert.ok(calc({ price: 1500000 }).notes.some((n) => /above the 2027 FHA ceiling/.test(n))));
t('Blank and zero inputs do not throw', () => {
  assert.match(calc({ price: '' }).summary, /home price/); assert.match(calc({ downPct: 100 }).summary, /no loan/);
  for (const o of [{ rate: '' }, { downPct: '' }, { taxPct: '' }, { insurance: '' }]) assert.ok(Number.isFinite(calc(o).headline.amount));
});

console.log(`${pass} passed`);
