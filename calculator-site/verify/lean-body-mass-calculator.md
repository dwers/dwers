# Verification: lean-body-mass-calculator

Checked 2026-12-31. Test file: `tests/lean-body-mass-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- PMC10993957 Table 2 https://pmc.ncbi.nlm.nih.gov/articles/PMC10993957/table/T2 : Hume (0.32810W + 0.33929H - 29.53; 0.29569W + 0.41813H - 43.29), James (1.10W - 128(W/H)²; 1.07W - 148(W/H)²), Boer (0.407W + 26.7H(m) - 19.2; 0.252W + 47.3H(m) - 48.3).
- Hume 1966, J Clin Pathol (PMC473290) https://pmc.ncbi.nlm.nih.gov/articles/PMC473290 : citation and abstract (coefficients are in the PDF, not the page text).
- Calculator.net https://www.calculator.net/lean-body-mass-calculator.html : same formulas (Hume to four decimals: 29.5336, 43.2933), references (Boer 1984 Am J Physiol; James 1976 DHSS/MRC; Hume 1966), default table.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CN man 5'10", 160 lb | Boer 127.4, James 129.0, Hume 120.4 lb; 80/81/75% lean, 20/19/25% fat (page) | 127.45, 128.98, 120.38; same percentages |
| Woman 165 cm, 60 kg | 44.865 / 44.630 / 43.440 kg (Python) | same |
| Man 180 cm, 80 kg | 61.42 / 62.716 / 57.787 kg (Python) | same |
| Man 175 cm, 150 kg | Boer 88.575; James 70.959, past its peak at 131.6 kg, flagged (Python) | same |
| Metric vs imperial | equal | equal |
| 50 cm, 5 kg | impossible result message | same |
| Blank / zero | dash + message | same |

## Mismatches and fixes
- Calculator.net shows Boer 127.4 lb where the exact formula gives 127.450 lb (it likely rounds a conversion slightly differently); the test allows 0.06 lb for this one value.

## Not verified
- The original Boer (1984) and James (1976) publications were not opened; the coefficients come from the PMC table and Calculator.net, which agree.
