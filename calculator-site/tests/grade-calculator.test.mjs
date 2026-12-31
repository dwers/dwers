// Tests for engines/grade-calculator.js. Run: node tests/grade-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [UCAL] University of Calgary tip sheet https://www.ucalgary.ca/sites/default/files/teams/23/How%20to%20Calculate%20your%20Grades%20Tip%20Sheet.pdf :
//         0.80x15 + 0.80x15 + 0.75x20 + 0.80x20 = 12+12+15+16 = 55 of 70 -> 55/70 = 78.571%
//  [IUHS] IU High School grading scale https://handbook.iuhighschool.iu.edu/grades/grades.html :
//         97-100 A+, 93-96 A, 90-92 A-, 87-89 B+, 83-86 B, 80-82 B-, 77-79 C+, 73-76 C, 70-72 C-, 67-69 D+, 63-66 D, 60-62 D-, 0-59 F
//  [PY]   python3 -c "print((92*20+81*50)/70); print((100+90+80+70)/4); print((88*10+0*30+95*60)/100); print((105*20+98*80)/100); print((93.5*25+71.2*25+66*50)/100)"
//         -> 84.142857, 85.0, 65.8, 99.4, 74.175
// Tolerance: 1e-9.
import assert from 'node:assert/strict';
import { calculate } from '../engines/grade-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;
const blank = () => { const o = {}; for (let k = 1; k <= 10; k++) { o[`score${k}`] = ''; o[`weight${k}`] = ''; } return o; };
const g = (list) => { const o = blank(); list.forEach(([s, w], i) => { o[`score${i + 1}`] = s; o[`weight${i + 1}`] = w; }); return calculate(o); };
const c = (name, list, avg, letter) => t(name, () => { const r = g(list); near(r.headline.amount, avg, 1e-9, 'avg'); assert.equal(txt(r, 'letter'), letter); });

c('UCAL worked example -> 78.571%, C+ on IUHS scale', [[80, 15], [80, 15], [75, 20], [80, 20]], 5500 / 70, 'C+');
c('PY categories 92 x 20 + 81 x 50 -> 84.14%, B', [[92, 20], [81, 50]], 84.14285714285714, 'B');
c('PY no weights -> plain average 85, B', [[100, ''], [90, ''], [80, ''], [70, '']], 85, 'B');
c('PY zero score counts: 88/10, 0/30, 95/60 -> 65.8, D', [[88, 10], [0, 30], [95, 60]], 65.8, 'D');
c('PY extra credit 105/20, 98/80 -> 99.4, A+', [[105, 20], [98, 80]], 99.4, 'A+');
c('PY 93.5/25, 71.2/25, 66/50 -> 74.175, C', [[93.5, 25], [71.2, 25], [66, 50]], 74.175, 'C');
t('IUHS boundaries: 97 A+, 96.99 A, 90 A-, 89.6 B+ (no rounding), 60 D-, 59.99 F', () => {
  for (const [s, L] of [[97, 'A+'], [96.99, 'A'], [93, 'A'], [90, 'A-'], [89.6, 'B+'], [87, 'B+'], [80, 'B-'], [70, 'C-'], [60, 'D-'], [59.99, 'F'], [0, 'F']]) assert.equal(txt(g([[s, 1]]), 'letter'), L, `score ${s}`);
});
t('Single zero score shows 0% F (main allows zero)', () => { const r = g([[0, '']]); near(r.headline.amount, 0, 1e-12, 'avg'); assert.equal(txt(r, 'letter'), 'F'); });
t('Weights under 100 give a "so far" note', () => assert.match(g([[80, 30], [90, 40]]).notes.join(' '), /add up to 70/));
t('Score with no weight when others have weights is left out with a note', () => { const r = g([[80, 50], [20, '']]); near(r.headline.amount, 80, 1e-9, 'avg'); assert.match(r.notes.join(' '), /assignment 2/); });
t('All 10 rows, very large weights -> PY mean', () => {
  const list = Array.from({ length: 10 }, (_, i) => [50 + i * 5, 1e9]); // python3 -c "print(sum(50+i*5 for i in range(10))/10)" -> 72.5
  near(g(list).headline.amount, 72.5, 1e-9, 'avg');
});
t('Blank everything -> dash, no throw; negative score refused', () => {
  assert.equal(g([]).headline.display.text, '–');
  const r = g([[-5, 10]]); assert.equal(r.headline.display.text, '–'); assert.ok(r.notes.length);
});

console.log(`${pass} passed`);
