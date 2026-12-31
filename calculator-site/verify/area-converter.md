# Verification: area-converter

Checked 2026-12-31. Test file: `tests/area-converter.test.mjs` (17 cases, all PASS). `node tests/check-engine.mjs area-converter`: ok.

## Sources opened (2026-12-31)
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : acre = 43 560 square feet (exactly), 4 046.856 422 4 m²; hectare = 10 000 m² (exactly); square mile 2 589 988.110 336 m² (international foot).
- NIST SP 811 Appendix B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 : square inch 6.4516 E-04 m² (exact), square foot 9.290 304 E-02 m² (exact). (Its acre row, 4.046 873 E+03, is the old US survey acre; this converter uses the international acre.)
- UK Weights and Measures Act 1985 Sch. 1 https://www.legislation.gov.uk/ukpga/1985/72/schedule/1 : acre = 4840 square yards; square mile = 640 acres.
- Wikipedia, Marla (unit) https://en.wikipedia.org/wiki/Marla_(unit) : marla = 30.25 sq yd = 272.25 sq ft (British Raj standard, still used in most of Pakistan); India standardised it to 25 sq yd; 20 marla = 1 kanal. Cites no official document.
- Zameen.com https://www.zameen.com/blog/plot-size-conversions-pakistan.html : 1 marla = 225 sq ft; 1 kanal = 20 marla = 4,500 sq ft = 418.06 sq m = 500 sq yd. Reader comments there disagree on which cities use 225 or 272.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1 m² to sq ft | 10.7639104167 (PY) | 10.76391 sq ft |
| 1 acre to sq ft / m² | 43,560 / 4,046.8564224 (HB44) | same |
| 1 ha to acres | 2.4710538147 (PY) | 2.4710538 acres |
| 1 sq mi to acres | 640 (HB44/UK) | 640 acres |
| 1 kanal to marla | 20 (WIKI) | 20 marla |
| 1 marla to sq ft (standard) | 272.25 (WIKI) | 272.25 sq ft |
| 1 acre to standard marla | 160 (PY 43560/272.25) | 160 marla |
| 1 kanal (225 marla) to sq ft / m² / sq yd | 4,500 / 418.06 / 500 (ZAM); 418.06368 (PY) | 4,500 / 418.06368 / 500 |
| 10^12 m² to sq mi | 386,102.1585 (PY) | 386,102.16 sq mi |
| 1 mm² to sq in | 0.0015500031 (PY) | same |
| 0, blank, marla note, 11 lines | as expected | same |

## Mismatches and fixes
None in numbers. Guide wording about where each marla is used was toned down to what the sources say.

## Not verified
- No official Pakistani government source (e.g. a Board of Revenue or development-authority notification) giving the marla in square feet could be found. FBR valuation SROs opened (S.R.O. 113(I)/2019 Faisalabad, S.R.O. 1727(I)/2024 Rahim Yar Khan) use "per marla" without defining it. The 272.25 and 225 sq ft values come from Wikipedia and Zameen.com and are stated as such in META.sources and META.assumptions.
