# Verification: waist-to-hip-ratio-calculator

Checked 2026-12-31. Test file: `tests/waist-to-hip-ratio-calculator.test.mjs` (14 cases, all PASS). New engine.

## Sources opened (2026-12-31)
- WHO publication page https://who.int/publications/i/item/9789241501491 : "Waist circumference and waist-hip ratio: report of a WHO expert consultation", consultation Geneva 8–11 December 2008, published 16 May 2011. The page gives no cut-offs; it links the PDF.
- The PDF itself (iris.who.int) could NOT be opened: the fetch failed and the host is not reachable from this environment. A copy on an unrelated CDN was found by search but not used.
- bmi360.net WHR calculator https://bmi360.net/waist-to-hip-ratio-calculator/ : quotes the WHO report, Table A1, p. 27: men "0.90 or more", women "0.85 or more" = "Substantially increased risk of metabolic complications"; worked example 30/40 = 0.75 (below 0.85), 36/40 = 0.90 (at or above).
- MDCalc https://www.mdcalc.com/calc/10658/waist-to-hip-ratio : men ≥0.90, women ≥0.85; WHO waist site midway between the last palpable rib and the top of the iliac crest; hip at the widest part of the buttocks.
- IAN-AF (Portugal) https://ian-af.up.pt/en/node/801 : substantially increased risk = WHR ≥0.85 women, ≥0.9 men.
- Wikipedia Waist–hip ratio https://en.wikipedia.org/wiki/Waist%E2%80%93hip_ratio : WHO 2008 report; words it as "above 0.90 / above 0.85" (the other sources and the report's table wording say "or more").
- NIST Handbook 133 Appendix E https://www.nist.gov/document/2027-hb-133-appendix-e : 1 in = 2.54 cm exactly (only used for range checks).

## Cases
| Case | Expected | From | Engine |
| --- | --- | --- | --- |
| Woman 30 in / 40 in | 0.75, below; waist at cut-off 34 | bmi360 worked example; python | match |
| Woman 36 in / 40 in | 0.90, at/above | bmi360 worked example | match |
| Woman 80 / 100 cm | 0.80, below; cut-off waist 85; 5 below | python Decimal | match |
| Man 94 / 102 | 0.921569, above; 91.8; 2.2 above | python Decimal | match |
| Man 91 / 101 | 0.90099 → 0.90, at cut-off | python Decimal ROUND_HALF_UP | match |
| Woman 84.5 / 100 | 0.845 → 0.85, at cut-off | python Decimal ROUND_HALF_UP | match |
| Woman 84.4 / 100 | 0.844 → 0.84, below | python Decimal | match |
| Man 85 / 100 | 0.85, below the men's 0.90 | python | match |
| Man 102 / 98 | 1.040816, above; 88.2; 13.8 above | python | match |
| cm vs inches | same ratio | arithmetic | match |
Also: cut-off lines 0.90 / 0.85 (MDCalc); "not medical advice" note; blank, 0 or text give "Enter your …"; ratio outside 0.5–1.5 adds a check-the-units note.

## Mismatches and fixes
- First draft rounded with Math.round(ratio × 100), which a later python check showed is fragile at exact halves (python's float round gives 0.84 for 0.845). Classification now rounds half up on the value as shown (with a 1e-9 guard), matching Decimal ROUND_HALF_UP and the displayed 0.85.

## Not verified
- The WHO report PDF was not opened (blocked host). The WHR cut-offs (≥0.90 men, ≥0.85 women) are confirmed by four secondary sources, one of which cites the report's Table A1 page. Whether the report uses "≥" or ">" could not be read from the report itself; three sources say "or more"/"≥".
- The report's waist-circumference cut-offs are not used, because they could not be confirmed from an opened source that attributes them to this WHO report.
