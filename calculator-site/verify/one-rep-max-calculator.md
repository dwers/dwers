# Verification: one-rep-max-calculator

Checked 2026-12-31. Test file: `tests/one-rep-max-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Mayhew JL et al., JSCR 22(5):1570-1577, 2008, Table 2 https://www.unm.edu/~rrobergs/478PredictionAccuracy.pdf : Brzycki RepWt/(1.0278 - 0.0278 RTF) (= 36/(37 - r)); Lander RepWt/(1.013 - 0.0267123 RTF) (= 100/(101.3 - 2.67123 r)); Lombardi RTF^0.1 x RepWt; Mayhew RepWt/(0.522 + 0.419 e^-0.055 RTF); O'Connor 0.025(RepWt x RTF) + RepWt; Wathen RepWt/(0.488 + 0.538 e^-0.075 RTF). Original references: Brzycki 1993, Lander 1985, Lombardi 1989, Mayhew et al. 1992, O'Connor et al. 1989, Wathen 1994.
- Reynolds, Gordon, Robergs, JSCR 20(3):584-592, 2006, Table 5 https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf : Epley (0.033 x reps x rep wt) + rep wt; Epley B. Poundage chart, 1985.
- Calculator.net https://www.calculator.net/one-rep-max-calculator.html : Epley w(1 + r/30), Brzycki w x 36/(37 - r), Lombardi w x r^0.10 (same forms as the engine).

## Cases (expected from python3, command and outputs in the test file; all seven formulas and the average checked to 0.0001)
| Case | Average expected | Engine |
| --- | --- | --- |
| 100 kg x 5 | 115.490 | same |
| 225 lb x 10 | 294.850 | same |
| 60 kg x 3 | 65.585 | same |
| 500 lb x 8 (very large) | 623.561 | same |
| 135 lb x 15 (high reps, note) | 200.220 | same |
| 80 kg x 2 | 84.857 | same |
| 140 kg x 1 | 140 for all seven | same |
| 90% row of 100 kg x 5 | 103.9 kg | same |
| 0 / blank weight or reps; 31 and 40 reps | friendly message | same |

## Mismatches and fixes
None.

## Judgement calls / not verified
- Names: the brief says "O'Conner" and "Wathan"; the sources spell them O'Connor and Wathen, which the page uses. The line ids keep `oconner` and `wathen`.
- Epley is printed as 0.033 x reps in the 2006 paper; the engine uses reps/30 (as Calculator.net does). The difference is under 0.1%.
- Setting every formula to the weight itself at 1 rep is a convention (Mayhew, Wathen, Lander and O'Connor would otherwise give 1-9% more than the weight lifted).
- No percentage-to-reps chart was added because I did not find an official one to cite.
