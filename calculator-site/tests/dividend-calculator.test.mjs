// Tests for engines/dividend-calculator.js. Run: node tests/dividend-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [FID] Fidelity Learning Center, Dividend yield https://www.fidelity.com/learning-center/trading-investing/dividend-yield :
//        $1 a year on a $25 share = 4%; quarterly $0.75 + $0.75 + $0.77 + $0.77 = $3.04 on $100 = 3.04%; forward $0.77 x 4 = 3.08%.
//  [PY]  Independent closed forms / loops in python3:
//        python3 -c "q=1.03**0.25;re=10000*(q*1.01)**80;out=10000*1.03**20;cash=sum(10000*q**k*0.01 for k in range(1,81));print(re,out,cash,out+cash)"
//          -> 40036.34257837191 18061.11234669415 10948.933000699753 29010.045347393905
//        python3 -c "r=o=5000.0;c=0
//        for y in range(10): a=r*.05*.85;b=o*.05*.85;r+=a+1000;o+=1000;c+=b
//        print(r,o,c)" -> 19727.29511806723 15000.0 4037.5
//        python3 -c "print(10000*1.005**12)" -> 10616.778118644995
// Tolerance: $0.01.
import assert from 'node:assert/strict';
import { calculate } from '../engines/dividend-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ investment: 10000, yield: 4, price: '', dps: '', years: 20, growth: 3, contribution: '', frequency: '4', tax: 0, currency: 'USD', ...o });

t('FID $1 dividend on a $25 share -> 4% yield; $10,000 pays $400 a year, $100 a quarter', () => {
  const r = calc({ yield: '', price: 25, dps: 1 }); near(line(r, 'yield'), 4, 1e-9, 'yield'); near(r.headline.amount, 400, 0.01, 'income'); near(line(r, 'perPayment'), 100, 0.01, 'quarter');
  assert.ok(r.notes.some((n) => /400 shares/.test(n)));
});
t('FID quarterly payments $3.04 on a $100 share -> 3.04%; forward $3.08 -> 3.08%', () => {
  near(line(calc({ price: 100, dps: 3.04 }), 'yield'), 3.04, 1e-9, 'trailing'); near(line(calc({ price: 100, dps: 0.77 * 4 }), 'yield'), 3.08, 1e-9, 'forward');
});
t('PY $10,000, 4% quarterly, 3% growth, 20 years reinvested -> $40,036.34', () => near(line(calc({}), 'valueRe'), 40036.3426, 0.01, 'reinvested'));
t('PY same paid out -> shares $18,061.11 + cash $10,948.93 = $29,010.05', () => {
  const r = calc({}); near(line(r, 'valueOut'), 18061.1123, 0.01, 'shares'); near(line(r, 'cash'), 10948.9330, 0.01, 'cash'); near(line(r, 'totalOut'), 29010.0453, 0.01, 'total');
  assert.equal(r.table.rows.length, 20); assert.equal(r.table.rows[19][2], '$40,036.34');
});
t('PY $5,000, 5% yearly, no growth, $1,000 a year added, 15% tax, 10 years -> $19,727.30 reinvested; $15,000 + $4,037.50 paid out', () => {
  const r = calc({ investment: 5000, yield: 5, growth: 0, contribution: 1000, frequency: '1', tax: 15, years: 10 });
  near(line(r, 'valueRe'), 19727.2951, 0.01, 're'); near(line(r, 'valueOut'), 15000, 0.01, 'out'); near(line(r, 'cash'), 4037.5, 0.01, 'cash'); near(line(r, 'invested'), 15000, 0.01, 'put in');
});
t('PY monthly 6% yield, no growth, 1 year -> $10,616.78', () => near(line(calc({ yield: 6, growth: 0, frequency: '12', years: 1 }), 'valueRe'), 10616.7781, 0.01, 'monthly'));
t('Zero yield: no dividends, both options equal 10,000 x 1.03^20', () => {
  const r = calc({ yield: 0 }); near(r.headline.amount, 0, 1e-9, 'income'); near(line(r, 'valueRe'), line(r, 'valueOut'), 1e-6, 'equal'); near(line(r, 'cash'), 0, 1e-9, 'cash');
});
t('Blank or zero investment and blank years give a dash; years over 60 capped', () => {
  for (const o of [{ investment: '' }, { investment: 0 }, { years: '' }]) assert.equal(calc(o).headline.display.text, '–', JSON.stringify(o));
  const r = calc({ years: 100 }); assert.equal(r.table.rows.length, 60); assert.ok(r.notes.some((n) => /capped/.test(n)));
});
t('Very large $1 billion scales linearly; EUR and INR formatting', () => {
  near(line(calc({ investment: 1e9 }), 'valueRe'), 40036.34257837191 * 1e5, 1, 'large');
  assert.match(calc({ currency: 'EUR' }).summary, /€400\.00/); assert.match(calc({ currency: 'INR' }).summary, /₹400\.00/);
});

console.log(`${pass} passed`);
