# Verification: distance-calculator

Checked 2026-12-31. Test file: `tests/distance-calculator.test.mjs` (15 cases, all PASS).

## Sources opened (2026-12-31)
- Vincenty (1975), hosted by NOAA NGS https://www.ngs.noaa.gov/PUBS_LIB/inverse.pdf : inverse formula, equations 13-21; s = bA(σ − Δσ); warns that the formula may not converge for nearly antipodal points.
- NOAA NGS INVERSE documentation https://geodesy.noaa.gov/PC_PROD/Inv_Fwd/readme.htm : Example 1 (Jones to Smith, GRS80/WGS84) S = 191872.1190 m, FAZ 249°03'16.4237", BAZ 67°59'11.1619".
- WGS 84 parameters https://www.unoosa.org/pdf/icg/2012/template/WGS_84.pdf : a = 6378137.0 m, 1/f = 298.257223563.
- IAG Geodesist's Handbook, GRS 80 https://iag.dgfi.tum.de/media/archives/HB2000/part4/grs80_corr.htm : mean radius R1 = (2a+b)/3 = 6 371 008.7714 m, which gives the 6,371.0088 km used for haversine.
- GIS FAQ https://cs.nyu.edu/visual/home/proj/tiger/gisfaq.html : the haversine formula (Sinnott 1984).
- ICSM GDA Technical Manual v2.4 https://icsm.gov.au/sites/default/files/2017-09/gda-v_2.4_0.pdf : Flinders Peak to Buninyong, s = 54,972.271 m, azimuth 306°52'05.37".
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : mile = 1.609344 km, nautical mile = 1,852 m (exact).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| NGS Jones to Smith (Vincenty) | 191872.1190 m; FAZ 249.0545621°; BAZ 67.9864339° | 191872.11903 m; azimuths within 0.0001" |
| Same, typed as DMS with N/W letters | 191,872.119 m | match |
| GDA Flinders Peak to Buninyong | 54,972.271 m; 306°52'05.37" | 54972.27114 m; within 0.005" |
| Haversine London to New York | 5570.229873656523 km (separate Python) | match to 1e-8 km |
| Haversine 1° on the equator; pole to pole | 111.1950802335329; 20015.114442035923 km (Python) | match |
| Vincenty 1° on the equator | a × π/180 = 111319.49079327357 m | match to 1e-6 m |
| Same point | 0 | 0 |
| Nearly antipodal (0,0)-(0.5,179.7) | Vincenty does not settle, haversine shown with a note | as designed |
| 2D (3,4)-(7,1); 3D (1,2,3)-(4,6,15) | 5; 13 (Python math.dist) | match |
| 2D large: (-1.5, 2.25)-(1e9, -3e9) | 3162277662.7772584 | match |
| Errors: empty, latitude 95, longitude 200, N on a longitude, 3 numbers in geo mode, letters in 2D, 70 minutes | friendly messages | as designed |

## Mismatches and fixes
None in the values. The wording of the antipodal note was changed, because the formula can stop before the 200-round cap.

## Not verified
- I could not run the NGS online inverse tool. It is a form that the fetch tool cannot submit. Its printed sample output (Example 1) was used instead, together with the Australian GDA sample. Both are on GRS80, whose flattening differs from WGS-84's by 1.6 × 10^-11. That changes these distances by micrometres, well inside the 1 mm tolerance.
- The London to New York Vincenty result (5,585.234 km) is not checked against a published figure. It is shown only as an example.
