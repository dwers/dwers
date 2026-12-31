// Tests for engines/prime-number-calculator.js. Run: node tests/prime-number-calculator.test.mjs
// Sources: [MW] MathWorld Prime Number https://mathworld.wolfram.com/PrimeNumber.html (p > 1 with divisors only 1 and p; 1 is
// neither prime nor composite). [WF] Wolfram Functions Prime[1000000] == 15485863
// https://functions.wolfram.com/NumberTheoryFunctions/Prime/03/01/0054 . [OEIS] A006988 https://oeis.org/A006988 :
// 100th prime 541, 10,000th 104729, 1,000,000th 15485863.
// [PY] python3: a bytearray sieve of Eratosthenes to 16,000,000 (script: s=bytearray([1])*(n+1); s[0]=s[1]=0; for i up to sqrt n:
// s[i*i::i]=0) and a Miller–Rabin with bases 2..41 for big numbers; results quoted in each comment.
import assert from 'node:assert/strict';
import { calculate } from '../engines/prime-number-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { text: '' }).text;
const chk = (n) => calculate({ mode: 'check', n });

// PY sieve: 97 is the 25th prime, next 101, previous 89
t('PY 97 is prime, 25th prime, next 101, previous 89', () => {
  const r = chk('97'); assert.equal(r.headline.display.text, 'Yes'); assert.equal(line(r, 'next'), '101'); assert.equal(line(r, 'prev'), '89'); assert.equal(line(r, 'index'), 'The 25th prime');
});
// PY: python3 -c "print(600851475143 % 71, 600851475143//71)" -> 0 8462696833
t('PY 600851475143 = 71 × 8462696833, not prime', () => { const r = chk('600,851,475,143'); assert.equal(r.headline.display.text, 'No'); assert.equal(line(r, 'factor'), '71'); assert.equal(line(r, 'split'), '71 × 8,462,696,833'); });
// MW: 1 is neither prime nor composite; 0 and negatives are not prime; next prime after 1 is 2
t('MW 1, 0 and -7 are not prime', () => {
  assert.equal(chk('1').headline.display.text, 'No'); assert.match(line(chk('1'), 'prime'), /neither/); assert.equal(line(chk('1'), 'next'), '2');
  assert.equal(chk('0').headline.display.text, 'No'); assert.equal(chk('-7').headline.display.text, 'No'); assert.equal(chk('2').headline.display.text, 'Yes');
});
// PY Miller–Rabin: 1000000007 is prime; 2^61-1 is prime
t('PY 1,000,000,007 and 2^61 − 1 are prime', () => { assert.equal(chk('1000000007').headline.display.text, 'Yes'); assert.equal(chk(String(2n ** 61n - 1n)).headline.display.text, 'Yes'); });
// PY: python3 -c "print(1000003*1000033)" -> 1000036000099 (no factor below 10,000; Miller–Rabin shows composite)
t('PY 1000036000099 = 1000003 × 1000033 is composite (no small factor)', () => assert.equal(chk('1000036000099').headline.display.text, 'No'));
// PY Miller–Rabin: next prime after 2^64 is 18446744073709551629; previous below 10^18 is 999999999999999989
t('PY next prime after 2^64 and previous below 10^18', () => {
  assert.equal(line(chk('18446744073709551616'), 'next'), '18,446,744,073,709,551,629');
  assert.equal(line(chk('1e18'), 'prev'), '999,999,999,999,999,989');
});
// PY Miller–Rabin: 2^89 − 1 (27 digits, above the deterministic bound) passes -> probable prime
t('PY very large: 2^89 − 1 is a (probable) prime', () => assert.equal(chk(String(2n ** 89n - 1n)).headline.display.text, 'Yes (probable prime)'));
// PY sieve: 25 primes up to 100, list starts 2, 3, 5 and ends 97
t('PY range 1–100: 25 primes, 2 … 97', () => { const r = calculate({ mode: 'range', from: '1', to: '100' }); assert.equal(r.headline.amount, 25); assert.equal(line(r, 'last'), '97'); assert.ok(line(r, 'list').startsWith('2, 3, 5, 7, 11')); });
// PY sieve: primes in [1000000, 1000100] = [1000003, 1000033, 1000037, 1000039, 1000081, 1000099]
t('PY range 1,000,000–1,000,100: 6 primes', () => { const r = calculate({ mode: 'range', from: '1000100', to: '1000000' }); assert.equal(line(r, 'list'), '1,000,003, 1,000,033, 1,000,037, 1,000,039, 1,000,081, 1,000,099'); });
// PY sieve: pi(10^6) = 78498 (list capped at 500)
t('PY range 1–1,000,000: 78,498 primes, list capped at 500', () => { const r = calculate({ mode: 'range', from: '1', to: '1000000' }); assert.equal(r.headline.amount, 78498); assert.equal(line(r, 'list').split(', ').length, 500); assert.ok(r.notes.length); });
// OEIS/WF: 100th = 541, 10,000th = 104729, 1,000,000th = 15485863; 1st = 2
t('OEIS/WF nth prime: 1st 2, 100th 541, 10,000th 104,729, 1,000,000th 15,485,863', () => {
  assert.equal(calculate({ mode: 'nth', k: '1' }).headline.amount, 2);
  assert.equal(calculate({ mode: 'nth', k: '100' }).headline.amount, 541);
  assert.equal(calculate({ mode: 'nth', k: '10000' }).headline.amount, 104729);
  assert.equal(calculate({ mode: 'nth', k: '1000000' }).headline.amount, 15485863);
});
// PY Miller–Rabin (25 bases) searching up from 10^100: first prime is 10^100 + 267, so it is also the next prime after 10^100 − 1 (100 nines)
t('PY next prime after 10^100 − 1 (100 digits) is 10^100 + 267', () => assert.equal(line(chk('9'.repeat(100)), 'next').replace(/,/g, ''), (10n ** 100n + 267n).toString()));
t('Caps and bad input give messages', () => {
  assert.match(calculate({ mode: 'nth', k: '1000001' }).summary, /at most 1,000,000/);
  assert.match(calculate({ mode: 'nth', k: '0' }).summary, /1 or more/);
  assert.match(calculate({ mode: 'range', from: '1', to: '20000000' }).summary, /at most 10,000,000/);
  assert.match(calculate({ mode: 'range', from: '1', to: '2e12' }).summary, /at most 1,000,000,000,000/);
  assert.match(chk('7.5').summary, /not a whole number/);
  assert.match(chk('1'.repeat(101)).summary, /100 digits/);
  assert.equal(chk('').headline.display.text, '–');
});

console.log(`${pass} passed`);
