# Verification: body-surface-area-calculator

Checked 2026-12-31. Test file: `tests/body-surface-area-calculator.test.mjs` (14 cases, all PASS). Engine started by an earlier helper; reviewed and finished.

## Sources opened (2026-12-31)
- PMC5217729 (Aorta 2016) Table 1 https://pmc.ncbi.nlm.nih.gov/articles/PMC5217729/table/t0001 : Du Bois 71.84 × H^0.725 × W^0.425 (cm²), Gehan 0.0235 × H^0.42246 × W^0.51456, Haycock 0.024265 × W^0.5378 × H^0.3964, Mosteller √(H × W / 3600). (Its Boyd entry is a simplified 0.017827 × W^0.4838 × H^0.3 variant, not used.)
- PubMed 650346 (Haycock 1978 abstract) https://pubmed.ncbi.nlm.nih.gov/650346/ : SA (m²) = W^0.5378 × H^0.3964 × 0.024265.
- Calculator.net BSA https://www.calculator.net/body-surface-area-calculator.html : same Du Bois, Mosteller (0.016667 × W^0.5 × H^0.5), Haycock, Gehan-George; Boyd in kg form 0.0333 × W^(0.6157 − 0.0188 log10 W) × H^0.3.
- e-echocardiography.com https://www.e-echocardiography.com/calculators/miscellaneous/body-surface-area : Boyd in its original gram form 0.0003207 × H^0.3 × Wg^(0.7285 − 0.0188 log Wg).
- Wikipedia Body surface area https://en.wikipedia.org/wiki/Body_surface_area : original citations (Du Bois 1916 Arch Intern Med 17:863; Boyd 1935 monograph; Gehan and George 1970 Cancer Chemother Rep 54:225; Haycock 1978 J Pediatr 93:62; Mosteller 1987 NEJM 317:1098).
- NIST Handbook 133 Appendix E https://www.nist.gov/document/2027-hb-133-appendix-e : 1 in = 2.54 cm exactly; 1 lb = 453.59237 g exactly.

## Cases (expected from python3 of the published formulas; tolerance 0.000002 m²)
| Case | Mosteller | Du Bois | Haycock | Gehan-George | Boyd | Engine |
| --- | --- | --- | --- | --- | --- | --- |
| 80 kg, 180 cm | 2.000000 | 1.996421 | 2.006560 | 2.009483 | 2.007355 | match |
| 70 kg, 170 cm | 1.818119 | 1.809708 | 1.825677 | 1.831289 | 1.834670 | match |
| 3.5 kg, 50 cm | 0.220479 | 0.208616 | 0.224415 | 0.233760 | 0.229883 | match |
| 20 kg, 110 cm | 0.781736 | 0.775022 | 0.783217 | 0.799710 | 0.801749 | match |
| 55 kg, 160 cm | 1.563472 | 1.563174 | 1.565527 | 1.576672 | 1.578460 | match |
| 150 kg, 190 cm | 2.813657 | 2.712074 | 2.874618 | 2.841055 | 2.862987 | match |
| 250 kg, 200 cm | 3.726780 | 3.497338 | 3.861186 | 3.776113 | 3.810811 | match |
| 150 lb, 5 ft 8 in (and 68 total inches) | 1.806752 | 1.808679 | 1.809338 | 1.816850 | 1.815019 | match |
| 100 lb, 5 ft 0 in | 1.385716 | 1.390315 | 1.384428 | 1.398768 | 1.398641 | match |
| 1.8 typed as metres, 80 kg | same as 80 kg 180 cm | | | | | match |
Also: headline uses the chosen formula; "not medical advice" note present; blank, zero or text weight/height give "Enter your …" with display "–".

## Mismatches and fixes
- Boyd was coded in the rounded kilogram form (0.0333 …), which the old assumption called equal to the gram form. It is only close (2.00756 vs 2.00736 m² at 80 kg, 180 cm). Changed to Boyd's original gram form and reworded the assumption and method.
- Guide said Du Bois gives "about 1.99 m²" for 80 kg, 180 cm; it is 1.996, so changed to "about 1.996 m²".

## Not verified
- Boyd's 1935 monograph itself and the Mosteller NEJM letter were not opened; their formulas are taken from the secondary sources above, which agree with each other.
- No independent calculator page gave worked numbers in its text; Python is the independent check.
