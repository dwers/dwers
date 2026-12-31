# Verification: resistor-color-code-calculator

Checked 2026-12-31. Test file: `tests/resistor-color-code-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- Wikipedia, Electronic color code https://en.wikipedia.org/wiki/Electronic_color_code : IEC 60062:2016 table of digits, multipliers (pink 10^-3 to white 10^9), tolerances (incl. yellow ±0.02% and grey ±0.01% added in 2016) and TCR (black 250 ... grey 1 ppm/K); example red-violet-green-gold = 2.7 MΩ ±5%.
- TE Connectivity resistor color codes https://www.te.com/en/products/passive-active-electronic-components/resistors/intersection/resistor-color-codes.html : 3/4/5/6-band layouts (6th band = TCR) and worked examples.
- IEC 60062 ed. 6.1 (2019) preview https://assets.vde-verlag.de/iec-normen/preview-pdf/info_iec60062%7Bed6.1%7Db.pdf : first band nearest the end; figure of a resistor with a 6th band for TCR. The colour table itself is not in the preview.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| brown-black-gold, no tol. band | 1 Ω, 0.8-1.2 Ω | same | TE |
| brown-green-red-gold | 1500 Ω ±5%, 1425-1575 | same | TE |
| red-violet-black-orange-silver | 270 kΩ, 243-297 kΩ | same | TE |
| blue-grey-black-green-gold-black | 68 MΩ ±5%, 250 ppm/K | same | TE (colours by table) |
| red-violet-green-gold | 2.7 MΩ ±5% | same | Wikipedia |
| red-red-silver-gold | 0.22 Ω | same | python |
| yellow-violet-pink-brown | 0.047 Ω ±1% | same | python |
| 5-band brown-black-red-brown-brown | 1020 Ω ±1% | same | python |
| 6-band 10 kΩ grey tol., brown TCR | 9999-10001 Ω, 1 Ω/K | same | python |
| white-white-white-gold | 99 GΩ | same | python |
| 4-band ignores band 3 and TCR | 1000 Ω | same | — |
| zero-ohm, wrong colour in a band | 0 Ω with note / message | same | — |

## Mismatches and fixes
One test helper bug (missing-line check), fixed in the test; no engine change.

## Not verified
- The IEC 60062 standard itself is paywalled; the colour table was read from the Wikipedia summary of the 2016 edition and matches TE's examples. TE's 6-band example colours are shown only as an image, so I derived them from the table.
- Military failure-rate bands (MIL-HDBK-199) are not supported.
