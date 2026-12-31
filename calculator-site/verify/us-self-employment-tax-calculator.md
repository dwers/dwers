# Verification: us-self-employment-tax-calculator (2027 default, 2026)

Checked 2026-12-31. Test file: `tests/us-self-employment-tax-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- IRS Schedule SE (Form 1040) 2026 https://www.irs.gov/pub/irs-pdf/f1040sse.pdf : line 4a x 92.35%; line 4c under $400 no SE tax; line 7 $184,500 (2026); lines 8a-9 wage base less W-2 SS wages; line 10 x 12.4%; line 11 x 2.9%; line 13 x 50%.
- IRS self-employment tax page https://www.irs.gov/node/1305 (15.3% = 12.4% + 2.9%, Additional Medicare 0.9% over $200,000 / $250,000 joint).
- SSA wage base 2026 $184,500, 2027 $192,300 https://www.ssa.gov/OACT/COLA/cbb.html ; IRS Additional Medicare Q&A https://www.irs.gov/ADMTfaqs (SE threshold reduced by wages).
- Rev. Proc. 2025-32 s.4.26 and Rev. Proc. 2026-35 s.3.28 (section 199A thresholds $201,750 / $403,500 for 2026, $208,300 / $416,600 for 2027; phase-in ranges $75,000 / $150,000; 2027 minimum deduction $415 for active QBI of at least $1,030; 2026: $400 / $1,000 per s.2.12).
- Independent: TaxAct, "How to Calculate the Self-Employment Tax" (2026) https://blog.taxact.com/self-employment-tax-rate-2026/ .

## Cases
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 2026 $60,000 | 55,410; 6,870.84; 1,606.89; 8,477.73; deduction ~4,239 (TaxAct) | same; deduction 4,238.87 |
| 2027 $60,000 single | QBI 7,832.23; income tax 3,503; quarterly 2,995.18 (hand: Schedule SE, 199A, Tax Table method) | same |
| 2026 $300,000 | SS 22,878 (TaxAct max); Medicare 8,034.45; Addl 693.45 | same |
| 2026 W-2 150,000 + $100,000 profit | room 34,500 (TaxAct) -> SS 4,278 | same |
| 2027 $200,000 + W-2 150,000 | SS 5,245.20; Medicare 5,356.30; Addl 1,212.30 (hand) | same |
| 2027 MFJ $300,000 | Addl 243.45 ($250,000 threshold) | same |
| $400 profit | 0 (net earnings 369.40 < 400) | 0 |
| 2026 $25,000 | SE 3,532.39; QBI 1,426.76 (taxable-income limit); income tax 573 (hand) | same |
| 2027 $260,000 (199A phase-in, non-SSTB, no W-2 wages paid) | QBI 36,072.46 (hand) | same |

## Mismatches and fixes
- My hand figure for the 199A phase-in case was first rounded too early (36,072.38); recomputed at full precision it is 36,072.46, matching the engine. Test corrected.

## Not verified / simplified
- Section 199A uses a simplified model: business pays no W-2 wages and has no qualified property, QBI = profit minus half SE tax (no SE health insurance or retirement contributions), and the OBBBA minimum deduction is applied after the 20%-of-taxable-income limit and capped at taxable income. The exact ordering of the new minimum deduction against the overall limit is my reading of the statute and was not confirmed on an IRS form (Form 8995 for 2026 was not opened).
- Income tax "on the profit" is the increase over tax on W-2 wages and other income alone; it assumes W-2 withholding covers the tax on those wages.
- Optional methods, church employee income, farm income, and Additional Medicare on W-2 wages (shown only as a note) are not included.
- No independent calculator checked the 2027 income-tax part; it is a hand calculation from IRS figures.
