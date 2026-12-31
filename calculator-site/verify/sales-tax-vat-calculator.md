# Verification: sales-tax-vat-calculator (checked 2026-12-31)

Sources opened (2026-12-31):
- Tax Foundation, State and local sales tax rates midyear 2026 (as of July 1, 2026): https://taxfoundation.org/data/all/state/2026-sales-tax-rates-midyear/
- CRA GST/HST calculator and rates (NS 14% from April 1, 2025): https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate/calculator.html
- Revenu Québec, Calculating the taxes (QST on the price before GST): https://www.revenuquebec.ca/en/businesses/consumption-taxes/gsthst-and-qst/collecting-gst-and-qst/calculating-the-taxes/
- GOV.UK VAT rates (20/5/0): https://www.gov.uk/vat-rates and worked examples: https://www.gov.uk/guidance/rates-of-vat-on-different-goods-and-services
- ATO How GST works (10%): https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/how-gst-works
- UStG §12 (19% / 7%): https://www.gesetze-im-internet.de/ustg_1980/__12.html

| Case | Expected | Engine | Source |
| --- | --- | --- | --- |
| UK £100 at 5% | £5 VAT, £105 | same | GOV.UK worked example |
| UK £20 book at 0% | £0 | same | GOV.UK worked example |
| UK remove 20% from £120 | £100 | same | GOV.UK rate, standard formula |
| AU $110 incl. GST | $10 GST (1/11) | same | ATO rate 10% |
| QC $100 | $5.00 GST + $9.98 QST = $114.98 | same | Revenu Québec rule (both on pre-tax price) |
| ON / NS / BC $100 | $113 / $114 / $112 | same | CRA rate table |
| DE 19% on 100; remove 7% from 107 | 119; 100 | same | UStG §12 |
| CA state, CA + avg local, TX + avg local, OR, NJ | 7.25%, 9.03%, 8.20%, 0%, 6.625% | same | Tax Foundation table |

Notes and limits:
- Tax Foundation rounds some state rates to 2 decimals; engine uses statutory rates MN 6.875, NJ 6.625, MO 4.225, NM 4.875 (table: 6.88, 6.63, 4.23, 4.88).
- US local rates differ by address; the engine offers the state average (Tax Foundation) or a user-entered rate. Not verified per address.
- Item exemptions (groceries, clothing, etc.) are not modelled; stated on the page.
- New Mexico's gross receipts tax is legally on the seller; shown as sales tax for simplicity.
