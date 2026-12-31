# Verification: us-capital-gains-tax-calculator (2026 default, 2027)

Checked 2026-12-31. Test file: `tests/us-capital-gains-tax-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- Rev. Proc. 2025-32 s.4.03 https://www.irs.gov/pub/irs-drop/rp-25-32.pdf : 2026 maximum zero rate amounts $49,450 single / $98,900 MFJ / $66,200 HoH; maximum 15% amounts $545,500 / $613,700 / $579,600.
- Rev. Proc. 2026-35 s.3.03 https://www.irs.gov/pub/irs-drop/rp-26-35.pdf : 2027 $51,050 / $102,100 / $68,350 and $563,200 / $633,600 / $598,400.
- IRS Schedule D (Form 1040) 2026 https://www.irs.gov/pub/irs-pdf/f1040sd.pdf : lines 16-22 (loss limit $3,000, $1,500 MFS; use the Qualified Dividends and Capital Gain Tax Worksheet).
- IRS Topic 559 https://www.irs.gov/taxtopics/tc559 : NIIT 3.8% of the lesser of NII or MAGI over $200,000 / $250,000.
- IRS Pub 1040 (2026) Tax Table https://www.irs.gov/pub/irs-pdf/p1040.pdf .
- Independent: PwC Worldwide Tax Summaries, US sample calculation (2026) https://taxsummaries.pwc.com/United-States/Individual/Sample-personal-income-tax-calculation ; AAII Journal, "Managing the Tax Impact of Capital Gains Stacking" (2026 examples) https://www.aaii.com/journal/article/455296-managing-the-tax-impact-of-capital-gains-stacking .

## Cases
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 2026 MFJ other 168,500 + LTCG 3,000 | taxable 139,300; total 19,860; gain tax 450 (PwC) | same |
| 2026 MFJ ordinary taxable 96,000 + LTCG 3,800 | 2,900 at 0%, 900 at 15%, $135 (AAII) | same |
| 2026 MFJ ordinary 80,000 + 18,900 qualified | $0; one more dollar taxed at 15% (AAII) | 0; 0.15 |
| 2026 single other 60,000 + LTCG 20,000 | 5,550 at 0%, 2,167.50; total 7,190.50 (hand, worksheet + Tax Table) | same |
| 2027 single other 600,000 + LTCG 400,000 | 20% on all 400,000 = 80,000; NIIT 15,200 (hand) | same |
| 2027 HoH other 100,000 + LTCG 600,000 | 523,325 at 15%, 76,675 at 20%, NIIT 19,000 (hand) | same |
| 2026 single other 120,000 + STCG 10,000 | 2,364 (hand, ordinary brackets) | same |
| 2026 single other 80,000, STCG -10,000 | -660 (loss limited to 3,000; Tax Table) | same |
| LT 20,000 + ST -5,000 | 15,000 preferential (netting) | same |

## Mismatches and fixes
- One of my hand calculations (tax on 43,900 single by the Tax Table) was first added wrong as 4,023; correct is 5,023, which the engine already gave. Test corrected.

## Not verified
- The text of the Qualified Dividends and Capital Gain Tax Worksheet could not be read: the 2026 Form 1040 instructions (draft) and the 2025 HTML instructions are longer than the fetch tool returns, and Pub 505 (2026) worksheet 2-7 was also cut off. The engine follows the worksheet's standard 25-line structure, and that is confirmed by the PwC and AAII independent examples, but not line by line against the 2026 text.
- 28% collectibles gain, unrecaptured section 1250 gain, the home sale exclusion, capital loss carryovers from earlier years, married filing separately and state tax are not modeled.
- NIIT uses AGI as MAGI and counts other investment income only as entered by the user.
