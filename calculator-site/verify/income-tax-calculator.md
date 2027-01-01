# income-tax-calculator (country picker) — verification, 2027-01-01
This page adds no rates of its own. It passes the salary and the chosen country's options to that country's engine:
us-paycheck, uk-take-home-pay, canada-income-tax, australia-pay, brutto-netto-rechner, india-income-tax, pakistan-income-tax,
uae-salary, saudi-salary, ireland-take-home-pay, new-zealand-pay, south-africa-income-tax. Each of those has its own tests and
verify note against its tax authority. tests/income-tax-calculator.test.mjs checks, for all 12 countries, that the picker gives the
same take-home pay, currency and lines as the country engine for the same inputs, that state/province choices reach the engine,
and that German results use English labels. Not verified separately: nothing beyond the country engines' own notes.
