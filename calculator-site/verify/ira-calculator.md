# Verification: ira-calculator

Checked 2026-12-31. Test file: `tests/ira-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- IRS IR-2026-136 (12 Nov 2026) https://irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500 : 2027 IRA limit "remains $7,500"; catch-up "remains $1,100"; deduction phase-outs: single covered $83,000-$93,000; MFJ contributor covered $133,000-$153,000; contributor not covered with covered spouse $250,000-$260,000; MFS $0-$10,000 (not indexed). The 2027 figure is published, so no fallback was needed.
- IRS Publication 590-A https://irs.gov/publications/p590a : deduction limits if covered by a workplace plan; Example 1 (MAGI $126,500 in the 2025 $126,000-$146,000 range -> $6,825 deductible). The worksheet's rounding steps were not in the text I could read, so the engine does NOT compute a reduced deduction; it only says whether the 2027 deduction is full, partial or nil and points to the worksheet.
- IRS RMD FAQs https://www.irs.gov/retirement-plans/retirement-plan-and-ira-required-minimum-distributions-faqs and Federal Register 2024-14542 https://www.federalregister.gov/documents/2024/07/19/2024-14542/required-minimum-distributions : RMD start ages 73 / 75 quoted in the FAQ.
- Calculator.net IRA calculator https://www.calculator.net/ira-calculator.html : default results read from page text ($30,000, $7,500 a year at year end, 6%, age 30 to 65, 25% now / 15% retirement -> traditional IRA $1,066,343, after tax $906,392, regular taxable savings $563,434). Its method (taxable account: after-tax money, returns taxed yearly at the current rate; starting balance also converted after tax) is the one used here.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| CN default | 1,066,343 / 906,392 / 563,434 | CN page | 1,066,343.45 / 906,391.93 / 563,433.80 |
| $10,000 wanted, age 45-65, 7% | capped to 7,500 (x5) then 8,600 (x15) -> 335,108.12 | IRS limits + python3 | 335,108.12 |
| limit line at 30 / 50 | 7,500 / 8,600 | IRS | same |
| zero return, $5,000 + 10 x 7,500 | 80,000; 70,400 after 12%; taxable 60,800 | arithmetic | same |
| cap off $20,000/yr 30y 5%, 30%/20% | IRA 1,328,776.95; taxable 722,717.48; over-limit note | python3 | same |
| $5m, no contributions, 30y 8%, 37% | 50,313,284.45; taxable 13,770,570.92 | python3 | same |
| deduction check single covered | $80,000 full; $90,000 partial ($83,000-$93,000); $95,000 none | IRS ranges | same |
| deduction check MFJ / spouse / MFS | $133,000-$153,000; $250,000-$260,000; MFS $12,000 none | IRS ranges | same |
| blank / bad ages | friendly messages | contract | yes |

## Mismatches and fixes
- None in results. A FAQ sentence on the 10% early-withdrawal tax was removed because I did not open an IRS page stating it for IRAs.

## Not verified
- The reduced (partial) deduction amount is not calculated; Pub 590-A worksheet rounding could not be read.
- Future-year limits are assumed equal to 2027's. The compensation cap and state taxes are not checked.
