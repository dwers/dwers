# Verification: wind-chill-calculator

Checked 2026-12-31. Test file: `tests/wind-chill-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NWS wind chill chart page https://www.weather.gov/safety/cold-wind-chill-chart : formula 35.74 + 0.6215T - 35.75V^0.16 + 0.4275TV^0.16; defined only at or below 50 °F and above 3 mph; 0 °F/15 mph = -19 °F, skin can freeze in 30 minutes; wind at 33 ft adjusted to 5 ft.
- NWS cold FAQs https://www.weather.gov/safety/cold-faqs : air must be below freezing for frostbite; sunshine adds 10-18 °F.
- NWS chart PDF (eff. 11/01/01) https://www.ttuhsc.edu/emergency/documents/NWSWindChillChart.pdf : full °F/mph grid (text); the frostbite shading could not be read from text.
- Environment Canada formula (McGill copy) https://jhanley.biostat.mcgill.ca/c609/material/CanadaWindChill.pdf : 13.12 + 0.6215T - 11.37V^0.16 + 0.3965TV^0.16, km/h.
- ECCC fact sheet https://www.canada.ca/content/dam/eccc/migration/main/meteo-weather/80b0f2af-9697-4bee-ab17-d401ebba5b4b/windchill_factsheet_en.pdf : °C chart; risk bands 0 to -9 low, -10 to -27 moderate, -28 to -39 high (10-30 min), -40 to -47 very high (5-10), -48 to -54 severe (2-5), -55 and colder extreme (<2); faster above 50 km/h.
- NOAA JetStream https://noaa.gov/jetstream/global/wind-chill : -58 °F wind chill gives ≤10 min at 5 mph but ≤5 min at 45 mph.

## Cases (expected vs engine, engine rounded to whole degrees for chart cells)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| 0 °F, 15 mph | -19 | -19.40 | NWS |
| -10/30, 30/5, 40/60, -45/60, 20/10, 5/20 (°F/mph) | -39, 25, 25, -98, 9, -15 | same rounded | NWS chart |
| -20/20, -40/10, 0/60, -45/60, -30/40 (°C/km/h) | -30, -51, -9, -71, -48 | same rounded | EC chart |
| exact f(0,15), c(-10,30) | -19.39795, -19.52050 | same | python |
| -10 °C, 5 m/s | -17.44659 | same | python |
| °F vs °C forms | agree within 0.1 °F | yes | — |
| 55 °F, 3 mph, 0 mph, 12 °C | not defined | not defined | NWS range |
| frostbite bands | high / severe / extreme | same | EC |
| 35 °F, 30 mph | no frostbite | same | NWS FAQ |
| blank / negative / impossible | message | same | — |

## Mismatches and fixes
None.

## Not verified
- The NWS chart's 30/10/5-minute frostbite shading is an image and depends on wind as well as wind chill, so I could not reproduce it. The calculator uses the Environment Canada risk bands instead and says so; at -40 °F with 5 mph the EC band (2-5 min) is stricter than NOAA's "10 minutes or less".
