# Verification: 401k-calculator

Checked 2026-12-31. Test file: `tests/401k-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- IRS Notice 2026-66 https://www.irs.gov/pub/irs-drop/n-26-66.pdf : 2027 (2026): 402(g) $25,500 ($24,500); 414(v)(2)(B)(i) catch-up $8,500 ($8,000); 414(v)(2)(E) ages 60-63 $11,750 ($11,250); 415(c)(1)(A) $75,000 ($72,000); 401(a)(17) $375,000 ($360,000); 414(v)(7) Roth catch-up wage threshold $155,000 ($150,000).
- IRS IR-2026-136 https://irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500 : $25,500; catch-up $8,500, total $34,000 for 50+; $11,750 at 60-63.
- IRS IR-2025-111 https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500 : 2026 $24,500; catch-up $8,000; 60-63 $11,250.
- Calculator.net 401(k) calculator https://www.calculator.net/401k-calculator.html : page text gives 2026 totals $24,500 / $32,500 / $35,750 and $72,000 overall (agree). Its results need JavaScript and could not be read.
- Calculator.net Investment Calculator (independent growth check): $10,000 + $650/month at month end, 6% compounded annually, 30 years -> $690,868.34; year 1 $18,612.24.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| $60,000, 10% + 50% up to 6%, $10,000, 6%, 30 yrs, no raises | $690,868.34; year 1 $18,612.24 (CNV, since 6,000 + 1,800 = $650/month) | $690,868.34; $18,612 |
| Deferral limits by age | 2027: 25,500 / 34,000 (50) / 37,250 (60-63) / 34,000 (64); 2026: 24,500 / 32,500 / 35,750 (IRS) | same |
| $300,000 at 15%, age 61, 2027 | capped at $37,250; Roth catch-up note with $155,000 (IRS) | same |
| 415(c): $400,000, 10%, 200% match up to 10%, age 40 | match $51,000 cut to $49,500 so 25,500 + 49,500 = $75,000 (IRS limit, hand) | $49,500 |
| Same at 55 | deferral $34,000, match $49,500, total $83,500 (catch-up outside 415(c)) | same |
| 401(a)(17): $500,000, 50% up to 6% | 0.5 x 6% x 375,000 = $11,250 (2027); $10,800 (2026) | same |
| Safe harbor 100% of 3% + 50% of next 2%, $100,000 | 5% -> $4,000; 2% -> $2,000 (hand) | same |
| Raises: $50,000 +3%, 6% + 100% up to 3%, 5%, 3 yrs | contributions 4,500 / 4,635 / 4,774.05 paid monthly, factor 1.0227148 -> $4,602.22 / $9,572.61 / $14,933.73 (hand) | same |
| 0% return, 2026 start | $5,000; today's money / 1.02^2 (hand) | same |
| Catch-up switched off at 55 | $25,500 | same |

## Mismatches and fixes
- My first hand figures for the raises case were wrong (written before computing); recomputed with the stated formula and the engine matched.

## Not verified / assumptions
- Limits after 2027 are held at 2027 amounts (future IRS adjustments unknown); stated on the page.
- The match is figured on the whole year's deferrals (true-up). Plans without a true-up that stop matching once you hit the limit early would pay less.
- No independent 401(k) projection with raises and limits could be read (calculator.net, Bankrate and others need JavaScript); those cases are hand-checked.
