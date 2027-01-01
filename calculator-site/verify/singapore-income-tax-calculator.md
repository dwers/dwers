# Verification: singapore-income-tax-calculator

Checked 2026-12-31 / 2027-01-01. Test file: `tests/singapore-income-tax-calculator.test.mjs` (20 cases, all PASS). Tax: YA 2027 (income year 2026) resident table; CPF: rates from 1 January 2027.

## Sources opened (2026-12-31 / 2027-01-01)
- IRAS individual income tax rates https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/individual-income-tax-rates : resident table "from YA 2024 onwards"; non-resident employment income 15% or resident rates, whichever higher; other income 24%.
- IRAS sample income tax calculations https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/sample-income-tax-calculations : YA 2026 examples ($34,750 -> $366.25; $234,100 -> $27,629; non-resident $21,000 -> $3,150).
- IRAS earned income relief https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-reliefs-rebates-and-deductions/tax-reliefs/earned-income-relief ($1,000 / $6,000 / $8,000 by age at 31 Dec of the income year; capped at earned income).
- IRAS CPF relief for employees https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-reliefs-rebates-and-deductions/tax-reliefs/central-provident-fund(cpf)-relief-for-employees (citizens and SPRs; OW ceiling $8,000 from 1 Jan 2026; annual ceiling $102,000; $80,000 relief cap).
- IRAS personal tax rebate https://www.iras.gov.sg/taxes/individual-income-tax/employees/deductions-for-individuals/personal-reliefs-and-tax-rebates/personal-tax-rebate (only YA 2024 50%/$200 and YA 2025 60%/$200).
- MOF Budget 2026 statement https://isomer-user-content.by.gov.sg/137/9b54e0c5-c8d6-4b71-9e6f-9e057b551f3a/fy2026_budget_statement.pdf and Annex B-1 https://isomer-user-content.by.gov.sg/137/3fec6637-5406-4c1e-a94d-0dd7f6b3557b/fy2026_annexb1.pdf : no personal income tax rebate; next CPF step for senior workers in 2027.
- CPF Board contribution rates from 1 Jan 2027 https://www.cpf.gov.sg/content/dam/web/employer/employer-obligations/documents/jan2027cpfcontributionrates.pdf (Tables 1-3, OW ceiling $8,000, rounding rules); 2027 senior-worker changes https://www.cpf.gov.sg/service/article/what-are-the-changes-to-the-cpf-contribution-rates-for-senior-workers-that-will-take-effect-from-1-january-2027 and https://www.cpf.gov.sg/conrate2023 ; current (2026) rates and rounding https://www.cpf.gov.sg/employer/employer-obligations/how-much-cpf-contributions-to-pay ; OW ceiling https://www.cpf.gov.sg/service/article/what-is-the-ordinary-wage-ow-ceiling ; AW ceiling https://www.cpf.gov.sg/service/article/what-is-the-additional-wage-aw-ceiling .

## Independent computation (python3, /tmp/sg.py)
```
import math
B=[(1000000,199150,.24),(500000,84150,.23),(320000,44550,.22),(280000,36550,.20),(240000,28750,.195),(200000,21150,.19),(160000,13950,.18),(120000,7950,.15),(80000,3350,.115),(40000,550,.07),(30000,200,.035),(20000,0,.02)]
def tt(c):
    for lo,b,r in B:
        if c>lo: return b+r*(c-lo)
    return 0
# CPF 2027 (total, employee) by age band
CIT=[(.37,.20),(.355,.19),(.26,.13),(.165,.075),(.125,.05)]
SPR1=[(.09,.05),(.09,.05),(.085,.05),(.085,.05),(.085,.05)]
SPR2=[(.24,.15),(.185,.125),(.11,.075),(.085,.05),(.085,.05)]
def band(age): return 0 if age<55 else 1 if age<60 else 2 if age<65 else 3 if age<70 else 4
def month(tw,ows,aws,tot,ee):
    er=tot-ee
    if tw<=50: return 0,0
    if tw<=500: return 0, math.floor(er*tw+0.5)
    if tw<=750:
        e=math.floor(ee*3*(tw-500)); T=math.floor(er*tw+ee*3*(tw-500)+0.5); return e,T
    e=math.floor(ee*(ows+aws)+1e-9); T=math.floor(tot*(ows+aws)+0.5); return e,T
def calc(S,age=30,status='cit',bonus=0):
    ow=(S-bonus)/12
    cpf=0;tot=0
    if status in('cit','spr1','spr2'):
        tot_r,ee_r={'cit':CIT,'spr1':SPR1,'spr2':SPR2}[status][band(age)]
        ows=min(ow,8000); awc=max(0,102000-12*ows); aws=min(bonus,awc)
        e,T=month(ow,ows,0,tot_r,ee_r); cpf=11*e; tot=11*T
        e,T=month(ow+bonus,ows,aws,tot_r,ee_r); cpf+=e; tot+=T
    if status=='nonres':
        t=max(.15*S,tt(S)); return dict(tax=round(t,4),cpf=0,net=round(S-t,4))
    eir=min(S,1000 if age<55 else 6000 if age<60 else 8000)
    rel=min(80000,eir+cpf); ci=S-rel; t=tt(ci)
    return dict(tax=round(t,4),cpf=cpf,ercpf=tot-cpf,ci=round(ci,4),net=round(S-t-cpf,4))
for c in [(50000,35),(60000,),(96000,),(120000,30,'cit',24000),(150000,57),(250000,64),(500000,),(1500000,45),(300000,30,'foreign'),(21000,30,'nonres'),(60000,30,'nonres'),(300000,30,'nonres'),(84000,30,'spr1'),(84000,30,'spr2'),(7200,),(8400,),(30000,72)]:
    print(c,calc(*c))
print(tt(34750),tt(234100))
```
Extra one-liner for the very-high non-resident case: `python3 -c "print(max(.15*1500000, 199150+.24*500000))"` -> 319150.0

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| Cumulative tax at each band top | 0 / 200 / 550 / 3,350 / 7,950 / 13,950 / 21,150 / 28,750 / 36,550 / 44,550 / 84,150 / 199,150 (IRAS) | same |
| IRAS examples | $34,750 -> $366.25; $234,100 -> $27,629 | same |
| CPF max employee on OW | $1,600 / $1,520 / $1,040 / $600 / $400; SPR1 $400; SPR2 $1,200 (CPF 2027 PDF) | same |
| CPF low wages | $700 -> $120 (0.6 x 200); $400 -> $0 employee, $68 total | same |
| Non-resident $21,000 | $3,150 (IRAS) | same |
| Citizen 35, $50,000 | CPF 9,996; tax 515.14; net 39,488.86 (PY) | same |
| Citizen 30, $60,000 | CPF 12,000; tax 1,040; net 46,960 (PY) | same |
| Citizen 30, $96,000 | CPF 19,200; tax 3,056 (PY) | same |
| $120,000 with $24,000 bonus | CPF 20,400 (AW capped at $6,000); tax 5,489 (PY) | same |
| Age 57, $150,000 | CPF 18,240; tax 8,814 (PY) | same |
| Age 64, $250,000 | CPF 12,480; tax 26,758.80 (PY) | same |
| Age 72, $30,000 | CPF 1,500; tax 10 (PY) | same |
| $500,000 / $1,500,000 | tax 79,706 / 314,302 (PY) | same |
| Foreigner resident $300,000 | tax 40,350, no CPF (PY) | same |
| Non-resident $300,000 / $1,500,000 | 45,000 (15%) / 319,150 (resident rates) (PY) | same |
| SPR 1st / 2nd year $84,000 | CPF 4,200 / 12,600; tax 3,266 / 2,678 (PY) | same |
| $7,200 ($600 a month) | CPF 720; employer 1,224; tax 0 (PY) | same |
| Blank inputs | friendly message; blank age -> 30 | same |

## Mismatches and fixes
None. (IRAS's own YA 2026 examples use 2025 CPF rates and annual rather than monthly CPF, so only their tax-on-chargeable-income figures are used as test values.)

## Not verified / limits
- YA 2027 taxes 2026 income, while the CPF deduction uses the 2027 rates as the brief asked; for ages 55 to 64 the 2026 CPF rates were lower (18% and 12.5% employee), so CPF relief for YA 2027 itself would be slightly smaller.
- No YA 2027 personal tax rebate exists as of 1 Jan 2027; Budget 2027 (expected February 2027) could add one.
- The $500-$750 graduated formula is confirmed for citizens (Table 1); for first- and second-year PRs the same 3 x employee-rate phase-in is assumed.
- IRAS's online tax calculator could not be read; expected values other than IRAS/CPF table points are python computations.
- Only earned income relief and CPF relief are included; other reliefs and the Parenthood Tax Rebate are not.
