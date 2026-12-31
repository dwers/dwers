# Verification note: engines/us-states.js (US state income tax module)

Checked 2026-12-31. Test file: `tests/us-states.test.mjs` — **225 passed, 0 failed** (`node tests/us-states.test.mjs`).
The paycheck, income tax and bonus calculator tests that import this module also pass (16, 20 and 8 cases).

## What the module computes

Annual state income tax for a full-year resident wage earner with no dependents and no other income, for tax years
2026 and 2027, filing single, married filing jointly or head of household. State AGI = wages − pre-tax deductions
(except Pennsylvania, which taxes 401(k) deferrals). The state's standard deduction, personal exemptions and personal
credits are applied, then the state rate schedule. Employee payroll items (SDI, paid leave, transit tax, etc.) are
returned as `lines`. Maryland and Indiana local income tax is returned as a clearly labelled separate line
(Maryland: 3.20%, the rate used by most counties incl. Montgomery, Prince George's, Baltimore City/County; Indiana:
Marion County 2.02% as an example). Other local taxes are left out and named in `notes`.
Extra exports: `SUPPLEMENTAL_RATES` and `supplementalRate({ state, year })` (picked up by the bonus calculator).

## Which states have 2027 data

| 2027 figures used (law enacted or 2027 amounts published) | 2027 not published → 2026 figures with the note "2027 figures not yet published; 2026 rates used." |
|---|---|
| AL, CO (Amendment 87 graduated rates), CT, DE, HI (Act 46 + Act 24), IL ($3,025 exemption), IN (2.90%), IA, KS (Notice 26-11: no cut), KY (SD $3,470), MA (surtax $1,143,700), MI ($6,100), MN, MS (3.75%), MO, MT, NE (draft), NJ, NM, NY (enacted 2027 rate cut), NC (3.49%), PA, VA (SD $9,200 / $18,400) | AZ, AR, CA, DC, GA (2027 cut depends on revenue triggers), ID, LA, ME, MD, ND (uses 2025 brackets), OH, OK, OR, RI, SC, UT, VT, WV, WI |

Payroll items always use the requested year's rate where published (e.g. CA SDI 1.4% in 2027, MD FAMLI from 2027).
For "2027" states with unindexed statutes (AL, CT, DE, NJ, NM, PA, KS deductions) the 2026 law simply continues; no
change for 2027 was found.

## Sources opened (all 2026-12-31 via web fetch; shell network was blocked)

Federal/common: SSA wage base https://www.ssa.gov/oact/cola/cbbdet.html ; IRS 2026 and 2027 inflation adjustments
(federal standard deduction for states that start from federal taxable income).
Per state (the full list with labels is in `STATES_META.sources` and each result's `sources`):
- AL https://www.revenue.alabama.gov/wp-content/uploads/2026/01/25f40abk.pdf ; https://revenue.alabama.gov/wp-content/uploads/2025/01/whbooklet_0125.pdf
- AZ https://azdor.gov/sites/default/files/document/FORMS_INDIVIDUAL_2026_140EZ_f.pdf ; https://azdor.gov/forms/individual-income-tax-highlights
- AR https://www.dfa.arkansas.gov/wp-content/uploads/whformula_2026.pdf ; https://help.nfc.usda.gov/bulletins/2026/1781190112.htm (federal NFC restatement of the revised DFA formula)
- CA https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html ; https://www.ftb.ca.gov/forms/2026/2026-540-taxtable.pdf ; https://www.ftb.ca.gov/forms/2025/2025-540-booklet.pdf ; https://edd.ca.gov/en/Payroll_taxes/Rates_and_withholding
- CO https://tax.colorado.gov/sites/tax/files/documents/Individual_Income_Tax_Guide_January_2026.pdf ; https://tax.colorado.gov/sites/default/files/2026-11/DR_1098_2027.pdf ; https://content.govdelivery.com/accounts/CODLE/bulletins/4331c0f ; https://famli.colorado.gov/individuals-and-families/how-famli-works/premium-and-benefits-calculator
- CT https://portal.ct.gov/-/media/drs/forms/2026/income/ct-1040-tcs_1226.pdf ; https://portal.ct.gov/ctpl/home/how-ct-paid-leave-works/contributions
- DE https://revenue.delaware.gov/software-developer/tax-rate-changes/ ; https://labor.delaware.gov/delaware-paid-leave ; 19 Del. C. 3705
- DC https://otr.cfo.dc.gov/page/dc-individual-and-fiduciary-income-tax-rates ; https://otr.cfo.dc.gov/release/notice-oct-1-2026-tax-changes
- GA https://dor.georgia.gov/taxes/important-tax-updates ; 2026 Employer's Tax Guide (June 2026)
- HI https://files.hawaii.gov/tax/news/announce/ann24-03.pdf ; https://files.hawaii.gov/tax/news/announce/ann26-06.pdf
- ID https://tax.idaho.gov/wp-content/uploads/pubs/EPB00745/EPB00745_07-23-2026.pdf
- IL https://tax.illinois.gov/forms/withholding/currentyear/il-700-t-withholding-guide-tables.html ; Illinois Comptroller 2027 exemption bulletin
- IN https://www.in.gov/dor/resources/tax-rates-and-reports/rates-fees-and-penalties/ ; https://www.in.gov/dor/files/reference/dn01.pdf
- IA https://revenue.iowa.gov/press-release/2025-10-21/idr-announces-2026-individual-income-tax-and-interest-rates ; https://revenue.iowa.gov/media/53/download
- KS https://www.ksrevenue.gov/pdf/ip26.pdf ; https://www.ksrevenue.gov/taxnotices/notice26-11.pdf
- KY https://revenue.ky.gov/Business/Pages/Employer-Payroll-Withholding.aspx ; 2026 and 2027 standard deduction announcements
- LA https://dam.ldr.la.gov/lawspolicies/RIB%2026-005-Updated%20Withholding%20Tables.pdf ; LDR standard deduction FAQ
- ME https://www.maine.gov/revenue/sites/maine.gov.revenue/files/2026-05/ind_tax_rate_sched_2026_rev.pdf ; 36 M.R.S. 5124-C ; Maine PFML employer FAQ
- MD 2026 withholding memo, 2026 Withholding Guide, 2026 MW507 instructions, 2025 legislative tax alert (marylandcomptroller.gov) ; https://paidleave.maryland.gov/employers/make-contributions/
- MA https://www.mass.gov/info-details/massachusetts-tax-rates ; exemptions page ; draft Circular M 1/1/2027 ; PFML contribution page
- MI https://www.michigan.gov/taxes/business-taxes/withholding/calendar-year-tax-information
- MN 2026 inflation-adjusted amounts PDF ; 2027 press release (Dec. 15, 2026) ; DEED Paid Leave bulletin
- MS https://www.dor.ms.gov/general-information
- MO https://dor.mo.gov/forms/4282_2026.pdf ; 2027 withholding formula
- MT https://revenue.mt.gov/news/recent-news/HB-337
- NE draft 2026 tax calculation schedule, draft 2026 Form 1040N, draft 2026 tax tables, draft 2027 Form 1040N-ES (revenue.nebraska.gov)
- NJ https://www.nj.gov/treasury/taxation/pdf/current/njtaxratesch.pdf ; https://www.nj.gov/treasury/taxation/njit13.shtml ; https://www.nj.gov/labor/ea/employer-services/rate-info/index.shtml
- NM NMTRD "PIT rates 2005-2025" (NBER copy of the official PDF)
- NY https://www.nysenate.gov/legislation/laws/TAX/601 ; 2026 IT-201 instructions ; https://www.tax.ny.gov/bus/wt/rate.htm ; NYS-50-T-NYS (1/27) ; DFS PFL 2026 and 2027 decisions ; WCB disability benefits page
- NC https://www.ncdor.gov/taxes-forms/tax-rate-schedules ; 2027 NC-30 ; S.B. 257 (EY summary)
- ND https://www.tax.nd.gov/sites/www/files/documents/forms/individual/2025-iit/tax-tables-2025.pdf ; 2026 withholding booklet
- OH https://codes.ohio.gov/ohio-revised-code/section-5747.02 ; 5747.025 ; 2026 IT 1040 draft booklet
- OK 2026 Form 511 packet (oklahoma.gov)
- OR 2026 and 2027 withholding tables (oregon.gov) ; statewide transit tax page ; OED 2027 rates press release
- PA PA DOR employer withholding ; PA L&I employee UC withholding
- RI ADV 2025-22 ; 2026 withholding booklet ; 2026 legislative summary ; DLT 2026 TDI release ; DLT employer tax unit (2027 TDI)
- SC IL 26-20 ; SCDOR H.4216 page
- UT Utah Code 59-10-104 (eff. 1/1/2026) ; USDA NFC restatement of the 2026 Utah withholding formula
- VT USDA NFC restatement of the 2026 Vermont withholding formula ; Child Care Contribution page
- VA employer withholding instructions ; new tax laws page ; 2026 legislative summary
- WA ESD PFML 2026 and 2027 releases ; WA Cares employer page
- WV https://code.wvlegislature.gov/11-21-4J/
- WI https://www.revenue.wi.gov/Pages/FAQS/pcs-taxrates.aspx ; tax table calculation page ; 2025 Form 1 instructions
- Cross-checks: Tax Foundation 2026 state rates table; EY "2027 state supplemental flat tax and highest income tax withholding rates" (Dec. 17, 2026).

## How it was verified

1. **Official schedule arithmetic** — at least one case for every taxing state (42 jurisdictions) and 4–9 cases each for
   CA, NY, NJ, IL, PA, GA, NC, VA, OH, MA, MD, OR, MN, written out in the test from the official schedule's own figures
   (e.g. NJ "multiply by 5.525% and subtract $1,492.50"; NY statute base amounts; CT Tables A–E; CA bracket bases).
2. **Independent official tax tables at sample incomes** (values printed by the state, not derived by us):
   CA 2026 Form 540 tax table (9 cells: $30k/$50k/$75k × 3 statuses), OK 2026 Form 511 tax table (3 cells),
   ND 2025 tax table (2 cells), NE 2026 draft tax table (2 cells), MO Form 4282 worked example ($9,436 → $263).
3. **Independent top-rate cross-check** — engine marginal rate at very high income vs EY's Dec. 2026 table (33 states)
   and Tax Foundation's 2026 table (8 more, incl. CA 13.3%, NY 10.9%, NJ 10.75%).
4. Payroll items checked against the agency rate notices (CA SDI, NY DBL/PFL, NJ UI/WF/TDI/FLI, WA PFML/WA Cares,
   MA PFML, RI TDI, OR transit/Paid Leave, CO FAMLI, CT, DE, ME, MD, MN paid leave, VT CCC, PA UC).

## Mismatches found and fixed

- **Hawaii**: Tax Foundation lists a $4,400 standard deduction; Hawaii DOTAX Ann. 2024-03 gives **$8,000 / $12,000 / $16,000 for 2026 and 2027** — the official figure is used.
- **Nebraska 2027**: the draft 1040N-ES headings were garbled; schedules were matched by their thresholds (B = head of household, C = joint), consistent with 2026 × 3.3% indexing.
- **Arkansas**: the DFA formula PDF still shows the 3.9% version; H.B. 1001 lowered the top rate to 3.7% retroactive to 1/1/2026, so the revised formula (via the USDA NFC restatement) is used.
- **Georgia** (4.99% under H.B. 463, SD $15,000/$30,000), **Utah** (4.45%), **Ohio** (flat 2.75% over $26,050), **South Carolina** (H.4216 brackets and SCIAD), **Colorado 2027** (Amendment 87), **Hawaii 2027** (Act 24), **Maine 2026 2% surcharge**, **Rhode Island 2027 1% surtax** — all newer than the Tax Foundation Feb. 2026 table; official pages used.
- **Test arithmetic error** (not an engine error): the MO 2027 case first summed the 2%–4.5% band rates as 0.175 instead of 0.195; corrected in the test.

## What could NOT be verified (please treat as approximate)

- **No third-party calculator cross-check**: SmartAsset/ADP-style calculators could not be run (script-based pages, and
  shell network was blocked). The sample-income cross-check against an independent source therefore covers only the
  5 states with official tax tables or worked examples (CA, OK, ND, NE, MO) — fewer than the 10 requested. The other
  states rest on official schedules plus the EY/Tax Foundation top-rate check.
- **Oregon**: official 2026 bracket chart and standard deduction were not found on oregon.gov; brackets ($4,550 / $11,400 / $125,000 single), SD $2,910 and $256 credit are from Tax Foundation; the **head-of-household SD $4,685 is estimated** (2020 HOH/single ratio). Oregon's phase-out of the federal tax subtraction and exemption credit at higher incomes is **not modeled** (tax understated above ~$100k single / $200k joint).
- **Vermont**: brackets are **derived** from the 2026 withholding formula (withholding brackets minus their offset); SD is the 2025 Tax Foundation figure; HOH uses single brackets and an estimated SD.
- **Wisconsin**: sliding-scale SD start points (single/HOH $20,120, joint $29,030) and the HOH maximum ($18,020) are **derived** by indexing the published 2016 formula with the 2026 maximums.
- **Utah**: return phase-out base amounts ($18,696 / $37,392 / $28,044) are **derived** from the 2026 withholding thresholds × 2.
- **Maine**: SD phase-out thresholds ($102,300 / $204,600 / $153,450) are **derived** from 36 M.R.S. 5124-C × Maine's 2026 factor 1.279; the personal exemption phase-out is not modeled.
- **California**: the 2026 exemption-credit phase-out thresholds are estimated (2025 thresholds × 1.034); 2026 thresholds publish in late December.
- **Minnesota**: the SD phase-out rule (lesser of 3% of AGI over $244,400 or 80%) is from the statute pattern, not a 2026 DOR page; the 2026 threshold is also used for 2027.
- **North Dakota**: 2026 indexed return brackets not published; 2025 brackets used.
- **Idaho**: 0% band ($4,811 / $9,622) is the 2025 Tax Foundation figure.
- **Louisiana**: 2026 SD is the withholding-table figure; LDR says the final 2026 amount may differ slightly.
- **Nebraska**: all figures are from forms marked DRAFT.
- **Maryland**: MFJ/HOH SD $6,800 assumed = 2 × the $3,400 withholding figure (2025 law sets 2×).
- **Delaware**: SD $3,250 / $6,500 and $110 personal credit are Tax Foundation figures (DE rate table is official); Delaware Paid Leave 2027 rate (0.8%) is from a carrier summary, not DOL.
- **Kansas, Kentucky, Arkansas**: filing-status details assumed — KS head of household on the single schedule; KY joint return gets one $3,360 deduction; AR HOH gets one $29 credit and the $2,470 deduction. Kansas 2027 deductions assumed unchanged (only the rate notice was opened).
- **Hawaii 2027**: Act 24 changes applied to the Act 46 2027 schedule; the full Act 24 schedule text was not opened.
- **Rhode Island**: SD/exemption phase-out is applied linearly between $261,000 and $290,800; the 2027 surtax uses the unindexed $1 million.
- **Federal tax estimate** used for Alabama's deduction and Oregon's subtraction ignores federal credits.
- **Not modeled anywhere**: dependents, itemized deductions, credits other than personal credits, Missouri's federal tax deduction, NM low/middle-income exemption, Ohio $20 credit and joint filing credit, local taxes other than the MD/IN lines, HI TDI (note only).
- Supplemental rates marked with the EY source in `SUPPLEMENTAL_RATES` were not confirmed on each state's own page.

## Every test case: expected (from the source named in the test comment) vs engine result

| Case | Expected | Engine |
|---|---|---|
| 51 jurisdictions, alphabetical by name |  (check)  |  ok  |
| STATES_META has checked date and sources |  (check)  |  ok  |
| shape: every state returns the interface shape |  (check)  |  ok  |
| no wage tax: AK FL NV NH SD TN TX WY give 0 and no lines |  (check)  |  ok  |
| every taxing state cites sources |  (check)  |  ok  |
| CA 2027 falls back to 2026 with the required note |  (check)  |  ok  |
| NY 2027 uses enacted 2027 rates (year 2027, no fallback note) |  (check)  |  ok  |
| AL single $50k 2026 | 2069.00 | 2069.00 |
| AL MFJ $100k 2027 | 4144.80 | 4144.80 |
| AZ single $50k | 847.50 | 847.50 |
| AZ MFJ $150k | 2945.00 | 2945.00 |
| AR single $50k | 1362.45 | 1362.45 |
| AR single $150k | 5349.71 | 5349.71 |
| CA single $50k | 973.08 | 973.08 |
| CA single $150k | 9560.86 | 9560.86 |
| CA MFJ $150k | 5330.24 | 5330.24 |
| CA HOH $75k | 1054.41 | 1054.41 |
| CA single $75k with $10k pretax (TI 59,100) | 1873.08 | 1873.08 |
| CA single $300k (credit phase-out) | 23606.86 | 23606.86 |
| CA single $2m (12.3% + 1% BHST) | 235400.37 | 235400.37 |
| CA tax table TI 30000 single | 542.00 | 542.30 |
| CA tax table TI 30000 MFJ | 371.00 | 370.88 |
| CA tax table TI 30000 HOH | 371.00 | 370.73 |
| CA tax table TI 50000 single | 1485.00 | 1485.08 |
| CA tax table TI 50000 MFJ | 771.00 | 770.88 |
| CA tax table TI 50000 HOH | 771.00 | 770.73 |
| CA tax table TI 75000 single | 3295.00 | 3295.12 |
| CA tax table TI 75000 MFJ | 1685.00 | 1684.60 |
| CA tax table TI 75000 HOH | 1784.00 | 1784.05 |
| CA SDI 2026 1.3% of $100k (EDD) | 1300.00 | 1300.00 |
| CA SDI 2027 1.4% of $100k (EDD) | 1400.00 | 1400.00 |
| CO single $50k 2026 | 1491.60 | 1491.60 |
| CO single $50k 2027 | 1277.80 | 1277.80 |
| CO MFJ $400k 2027 | 17187.00 | 17187.00 |
| CO FAMLI 2026 0.44% (half of 0.88%) | 220.00 | 220.00 |
| CO FAMLI 2027 0.43% (half of 0.86%) | 215.00 | 215.00 |
| CT single $50k (exemption 0, credit .10) | 1800.00 | 1800.00 |
| CT single $30k (exemption 15,000, credit .15) | 361.25 | 361.25 |
| CT MFJ $150k (Table C add-back $500) | 7250.00 | 7250.00 |
| CT single $300k (add-back 250 + recapture 2,050) | 19750.00 | 19750.00 |
| CT HOH $60k 2027 (credit .10) | 2070.00 | 2070.00 |
| CT Paid Leave 0.5% capped at 2026 SS base $184,500 | 922.50 | 922.50 |
| DE single $50k | 2098.13 | 2098.13 |
| DE MFJ $150k 2027 | 8234.50 | 8234.50 |
| DE Paid Leave employee 0.4% | 200.00 | 200.00 |
| DC single $50k | 1900.00 | 1900.00 |
| DC MFJ $150k | 8600.00 | 8600.00 |
| GA single $50k | 1746.50 | 1746.50 |
| GA MFJ $150k | 5988.00 | 5988.00 |
| GA HOH $80k with $6k pretax | 2944.10 | 2944.10 |
| HI single $50k 2026 | 2024.83 | 2024.83 |
| HI single $50k 2027 (2.5%, 5%) | 1659.81 | 1659.81 |
| HI single $1m 2027 (13% over $500k) | 106375.88 | 106375.88 |
| HI MFJ $150k 2026 | 7792.51 | 7792.51 |
| ID single $50k | 1541.72 | 1541.72 |
| IL single $50k 2026 | 2330.21 | 2330.21 |
| IL MFJ $150k 2027 | 7125.53 | 7125.53 |
| IL single $300k (no exemption over $250k) | 14850.00 | 14850.00 |
| IL single $80k with $8k pretax | 3419.21 | 3419.21 |
| IN single $50k state | 1445.50 | 1445.50 |
| IN Marion county line | 989.80 | 989.80 |
| IN MFJ $100k 2027 | 2842.00 | 2842.00 |
| IA single $50k 2026 | 1248.20 | 1248.20 |
| IA single $50k 2027 | 1229.20 | 1229.20 |
| KS single $50k | 1990.31 | 1990.31 |
| KS MFJ $150k 2027 | 6713.15 | 6713.15 |
| KY $50k 2026 | 1632.40 | 1632.40 |
| KY $50k 2027 | 1628.55 | 1628.55 |
| LA single $50k | 1113.75 | 1113.75 |
| LA MFJ $150k | 3727.50 | 3727.50 |
| ME single $50k | 1697.20 | 1697.20 |
| ME single $150k (SD phase-out) | 9417.74 | 9417.74 |
| ME PFML 0.5% | 250.00 | 250.00 |
| MD single $50k state | 2009.00 | 2009.00 |
| MD single $50k county 3.20% | 1388.80 | 1388.80 |
| MD single $120k (exemption $1,600) | 5447.50 | 5447.50 |
| MD county $120k | 3680.00 | 3680.00 |
| MD MFJ $150k | 6445.50 | 6445.50 |
| MD FAMLI 2027 0.45% | 450.00 | 450.00 |
| MD no FAMLI line in 2026 |  (check)  |  ok  |
| MA single $50k | 2180.00 | 2180.00 |
| MA single $150k | 7180.00 | 7180.00 |
| MA MFJ $150k | 6960.00 | 6960.00 |
| MA single $2m 2027 (surtax over $1,143,700) | 133676.00 | 133676.00 |
| MA PFML 0.46% capped at $184,500 (2026) | 848.70 | 848.70 |
| MA PFML 0.46% capped at $192,300 (2027) | 884.58 | 884.58 |
| MI $50k 2026 | 1874.25 | 1874.25 |
| MI $50k 2027 | 1865.75 | 1865.75 |
| MN single $50k 2026 | 1876.61 | 1876.61 |
| MN single $150k 2027 | 8849.76 | 8849.76 |
| MN MFJ $300k 2026 (SD reduced 3% over $244,400) | 18541.15 | 18541.15 |
| MN HOH $80k 2027 | 3211.07 | 3211.07 |
| MN Paid Leave 0.44% | 440.00 | 440.00 |
| MS single $50k 2026 | 1268.00 | 1268.00 |
| MS single $50k 2027 | 1188.75 | 1188.75 |
| MO single $50k 2026 | 1412.67 | 1412.67 |
| MO single $50k 2027 | 1383.27 | 1383.27 |
| MO Form 4282 worked example | 263.00 |  $9,436 taxable -> $263: 262.86  |
| MT single $50k 2026 | 1593.30 | 1593.30 |
| MT single $100k 2027 | 4048.60 | 4048.60 |
| MT MFJ $150k 2026 | 5753.20 | 5753.20 |
| NE single $50k 2026 | 1395.45 | 1395.46 |
| NE MFJ $100k 2027 | 2566.84 | 2566.84 |
| NE 2026 draft tax table TI 30,000 single $1,065 | 1065.00 | 1064.13 |
| NE 2026 draft tax table TI 45,000 MFJ $1,493 | 1493.00 | 1492.88 |
| NJ single $50k (5.525% - 1,492.50) | 1214.75 | 1214.75 |
| NJ MFJ $150k (5.525% - 2,775) | 5402.00 | 5402.00 |
| NJ single $150k 2027 (6.37% - 2,126.25) | 7365.05 | 7365.05 |
| NJ HOH $60k (Table B 2.45% - 420) | 1025.50 | 1025.50 |
| NJ single $1.2m (10.75% - 32,926.25) | 95966.25 | 95966.25 |
| NJ UI+WF 0.425% to $44,800 | 190.40 | 190.40 |
| NJ TDI 0.19% | 114.00 | 114.00 |
| NJ FLI 0.23% | 138.00 | 138.00 |
| NJ UI 2027 to $46,400 | 197.20 | 197.20 |
| NJ TDI 2027 0.24% to $177,100 | 425.04 | 425.04 |
| NJ FLI 2027 | 425.04 | 425.04 |
| NM single $50k | 1184.30 | 1184.30 |
| NM MFJ $150k | 4961.20 | 4961.20 |
| NY single $50k 2026 | 2103.40 | 2103.40 |
| NY single $50k 2027 | 2061.30 | 2061.30 |
| NY HOH $80k 2026 | 3465.60 | 3465.60 |
| NY MFJ $150k -$5k pretax 2027 (supplemental tax) | 6750.40 | 6750.40 |
| NY single $150k 2026 (supplemental tax) | 8290.90 | 8290.90 |
| NY single $500k 2026 = 6.85% flat | 33702.00 | 33702.10 |
| NY MFJ $400k 2027 (base 1,141 + 3,393 x frac) | 26300.38 | 26300.38 |
| NY PFL 2026 capped $411.91 | 411.91 | 411.91 |
| NY DBL max $31.20 | 31.20 | 31.20 |
| NY PFL 2027 0.452% of $50k | 226.00 | 226.00 |
| NC single $50k 2026 | 1486.27 | 1486.28 |
| NC single $50k 2027 | 1300.03 | 1300.03 |
| NC HOH $80k 2027 | 2124.54 | 2124.54 |
| NC MFJ $150k 2026 | 4967.55 | 4967.55 |
| ND single $100k | 690.79 | 690.79 |
| ND tax table TI 65,025 single $323 | 323.00 | 322.73 |
| ND tax table TI 65,025 HOH $1 | 1.00 | 1.46 |
| OH single $50k | 931.50 | 931.50 |
| OH single $30k | 374.63 | 374.63 |
| OH single $25k (0% band) | 0.0000 | 0.0000 |
| OH single $150k | 3688.38 | 3688.38 |
| OH MFJ $100k | 2261.13 | 2261.13 |
| OK single $50k | 1704.50 | 1704.50 |
| OK tax table 36,950-37,000 single $1,449 | 1449.00 | 1449.13 |
| OK tax table 36,950-37,000 MFJ $1,234 | 1234.00 | 1234.38 |
| OK tax table 36,950-37,000 HOH $1,234 | 1234.00 | 1234.38 |
| OR single $50k | 3211.13 | 3211.13 |
| OR MFJ $150k (subtraction capped $8,500) | 10722.00 | 10722.00 |
| OR transit 0.1% | 50.00 | 50.00 |
| OR Paid Leave 0.6% | 300.00 | 300.00 |
| OR Paid Leave 2027 capped $192,300 | 1153.80 | 1153.80 |
| PA $50k | 1535.00 | 1535.00 |
| PA $50k with $5k 401k (still taxed) | 1535.00 | 1535.00 |
| PA $80k 2027 | 2456.00 | 2456.00 |
| PA UC 0.07% | 35.00 | 35.00 |
| RI single $50k | 1258.13 | 1258.13 |
| RI single $300k (deductions fully phased out) | 14837.52 | 14837.52 |
| RI TDI 2026 1.1% to $100k | 1100.00 | 1100.00 |
| RI TDI 2027 1.2% to $100k | 1200.00 | 1200.00 |
| SC single $50k | 999.21 | 999.21 |
| SC MFJ $150k | 6280.59 | 6280.59 |
| SC single $25k (1.99%) | 199.00 | 199.00 |
| UT single $50k | 1665.95 | 1665.95 |
| UT single $150k (credit gone) | 6675.00 | 6675.00 |
| VT single $50k | 1237.83 | 1237.83 |
| VT Child Care Contribution 0.11% | 55.00 | 55.00 |
| VA single $50k 2026 | 2060.90 | 2060.90 |
| VA single $50k 2027 | 2035.03 | 2035.03 |
| VA MFJ $150k 2027 | 7202.55 | 7202.55 |
| VA HOH $60k 2026 (single SD) | 2635.90 | 2635.90 |
| WV single $50k | 1444.10 | 1444.10 |
| WV MFJ $150k | 5889.30 | 5889.30 |
| WI single $50k | 1576.74 | 1576.74 |
| WI MFJ $150k | 6969.64 | 6969.64 |
| WA no income tax |  (check)  |  ok  |
| WA PFML 2026 1.13% x 71.43% | 807.16 | 807.16 |
| WA Cares 0.58% | 580.00 | 580.00 |
| WA PFML 2027 1.2% x 70.7% to $192,300 | 1631.47 | 1631.47 |
| WA Cares no cap | 1450.00 | 1450.00 |
| EY top rate AR 3.7% | 3.70 | 3.70 |
| EY top rate CO 8.4% | 8.40 | 8.40 |
| EY top rate CT 6.99% | 6.99 | 6.99 |
| EY top rate DE 6.6% | 6.60 | 6.60 |
| EY top rate DC 10.75% | 10.75 | 10.75 |
| EY top rate GA 4.99% | 4.99 | 4.99 |
| EY top rate HI 13% | 13.00 | 13.00 |
| EY top rate ID 5.3% | 5.30 | 5.30 |
| EY top rate IL 4.95% | 4.95 | 4.95 |
| EY top rate IN 2.9% | 2.90 | 2.90 |
| EY top rate IA 3.8% | 3.80 | 3.80 |
| EY top rate KS 5.58% | 5.58 | 5.58 |
| EY top rate KY 3.5% | 3.50 | 3.50 |
| EY top rate ME 9.15% | 9.15 | 9.15 |
| EY top rate MD 6.5% | 6.50 | 6.50 |
| EY top rate MA 9% | 9.00 | 9.00 |
| EY top rate MI 4.25% | 4.25 | 4.25 |
| EY top rate MN 9.85% | 9.85 | 9.85 |
| EY top rate MS 3.75% | 3.75 | 3.75 |
| EY top rate MO 4.7% | 4.70 | 4.70 |
| EY top rate MT 5.4% | 5.40 | 5.40 |
| EY top rate NM 5.9% | 5.90 | 5.90 |
| EY top rate ND 2.5% | 2.50 | 2.50 |
| EY top rate OK 4.5% | 4.50 | 4.50 |
| EY top rate OR 9.9% | 9.90 | 9.90 |
| EY top rate PA 3.07% | 3.07 | 3.07 |
| EY top rate RI 6.99% | 6.99 | 6.99 |
| EY top rate SC 5.21% | 5.21 | 5.21 |
| EY top rate UT 4.45% | 4.45 | 4.45 |
| EY top rate VT 8.75% | 8.75 | 8.75 |
| EY top rate VA 5.75% | 5.75 | 5.75 |
| EY top rate WV 4.58% | 4.58 | 4.58 |
| EY top rate WI 7.65% | 7.65 | 7.65 |
| TF 2026 top rate CA 13.30% | 13.30 | 13.30 |
| TF 2026 top rate NY 10.90% | 10.90 | 10.90 |
| TF 2026 top rate NJ 10.75% | 10.75 | 10.75 |
| TF 2026 top rate NC 3.99% | 3.99 | 3.99 |
| TF 2026 top rate OH 2.75% | 2.75 | 2.75 |
| TF 2026 top rate NE 4.55% | 4.55 | 4.55 |
| TF 2026 top rate LA 3.00% | 3.00 | 3.00 |
| TF 2026 top rate AL 3.15% | 3.15 | 3.15 |
| NY supplemental 11.70% (NYS-50-T-NYS 1/27) | 0.1170 | 0.1170 |
| NC supplemental 2027 3.59% (NC-30) | 0.0359 | 0.0359 |
| OR supplemental 8% | 0.0800 | 0.0800 |
| VA supplemental 5.75% | 0.0575 | 0.0575 |
| MO supplemental 4.7% | 0.0470 | 0.0470 |
| CA bonus rate 10.23% recorded |  (check)  |  ok  |
| No flat rate for TX / CT / AZ |  (check)  |  ok  |
