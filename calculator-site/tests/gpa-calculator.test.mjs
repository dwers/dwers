// Tests for engines/gpa-calculator.js. Run: node tests/gpa-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [UNC]  https://registrar.unc.edu/academic-services/grades/how-to-calculate-your-grade-point-average :
//         C+ 3cr, B- 3cr, B 3cr, C- 3cr, A- 1cr, F 1cr, A 3cr -> 44.80 quality points / 17.0 hours = 2.635
//  [HWS]  https://www.hws.edu/offices/registrar/gpa.aspx : B+ 1, B 1, A- 1 (CR course not graded) -> 10.00 / 3.0 = 3.330
//  [CCNY] https://www.ccny.cuny.edu/registrar/calculate-your-gpa : A 9cr, A- 3, B+ 3, B 3, C 3, F 3 -> 72.00 / 24 = 3.00
//  [ODU]  https://www.odu.edu/academics/academic-records/grades/gpa-calculator : A 4, B 3, C 3, D 3, F 2 -> 34 / 15 = 2.26
//         (ODU truncates; the full value is 2.2667)
//  [CB]   https://bigfuture.collegeboard.org/plan-for-college/get-started/how-to-convert-gpa-4.0-scale : three A, one B, one C
//         (equal weight) -> 17.0 / 5 = 3.4
//  [CORNELL] https://catalog.cornell.edu/enrollment-credit-requirements/exams-grading/ : A+ = 4.3
//  [PY]   python3 -c "print((4.3*3+3.7*4+3*3)/10); print((3.2*45 + (4*3+3.3*3+2.7*4))/(45+10)); print((3.9*100+0*3)/103)"
//         -> 3.67, 3.2127272727, 3.7864077670 ; python3 -c "print((0*10+4*3)/13)" -> 0.923076923
// Tolerance: 1e-9 on the unrounded GPA.
import assert from 'node:assert/strict';
import { calculate } from '../engines/gpa-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const blank = () => { const o = { aPlus: '4.0', curGpa: '', curCredits: '' }; for (let k = 1; k <= 10; k++) { o[`grade${k}`] = ''; o[`credits${k}`] = ''; } return o; };
const courses = (list, extra = {}) => { const o = blank(); list.forEach(([g, c], i) => { o[`grade${i + 1}`] = g; o[`credits${i + 1}`] = c; }); return calculate({ ...o, ...extra }); };

t('UNC worked example -> 44.80 / 17 = 2.635', () => {
  const r = courses([['C+', 3], ['B-', 3], ['B', 3], ['C-', 3], ['A-', 1], ['F', 1], ['A', 3]]);
  near(line(r, 'qualityPoints'), 44.8, 1e-9, 'qp'); near(r.headline.amount, 44.8 / 17, 1e-9, 'gpa'); assert.equal(Math.round(r.headline.amount * 1000) / 1000, 2.635);
});
t('HWS worked example (pass/credit course left blank) -> 3.330', () => near(courses([['B+', 1], ['', 1], ['B', 1], ['A-', 1]]).headline.amount, 10 / 3, 1e-9, 'gpa'));
t('CCNY worked example -> 72 / 24 = 3.00', () => near(courses([['A', 9], ['A-', 3], ['B+', 3], ['B', 3], ['C', 3], ['F', 3]]).headline.amount, 3, 1e-9, 'gpa'));
t('ODU worked example -> 34 / 15 = 2.2667 (ODU shows 2.26 truncated)', () => near(courses([['A', 4], ['B', 3], ['C', 3], ['D', 3], ['F', 2]]).headline.amount, 34 / 15, 1e-9, 'gpa'));
t('College Board: three A, one B, one C (equal credits) -> 3.4', () => near(courses([['A', 3], ['A', 3], ['A', 3], ['B', 3], ['C', 3]]).headline.amount, 3.4, 1e-9, 'gpa'));
t('A+ setting: 4.0 by default, 4.3 when chosen (Cornell; PY 3.67)', () => {
  near(courses([['A+', 3], ['A-', 4], ['B', 3]], { aPlus: '4.3' }).headline.amount, 3.67, 1e-9, '4.3');
  near(courses([['A+', 3], ['A', 3]]).headline.amount, 4.0, 1e-9, '4.0');
});
t('Cumulative: 3.2 over 45 + A 3, B+ 3, B- 4 -> 3.21273 (PY)', () => {
  const r = courses([['A', 3], ['B+', 3], ['B-', 4]], { curGpa: 3.2, curCredits: 45 });
  near(r.headline.amount, 3.2127272727272724, 1e-9, 'cum'); assert.equal(r.headline.label, 'Cumulative GPA'); near(line(r, 'cumCredits'), 55, 1e-9, 'credits');
});
t('Cumulative with a zero GPA input works (0 is a value): 0.0 over 10 + A 3 -> 0.923', () => near(courses([['A', 3]], { curGpa: 0, curCredits: 10 }).headline.amount, 12 / 13, 1e-9, 'cum'));
t('Large: 3.9 over 100 credits + F 3 -> 3.78641 (PY)', () => near(courses([['F', 3]], { curGpa: 3.9, curCredits: 100 }).headline.amount, 3.7864077669902914, 1e-9, 'cum'));
t('Waits: no course with both grade and credits -> dash', () => {
  assert.equal(courses([]).headline.display.text, '–');
  const r = courses([['A', ''], ['', 3]]); assert.equal(r.headline.display.text, '–'); assert.ok(r.notes.length);
});
t('Half-filled course is left out with a note', () => { const r = courses([['A', 3], ['B', '']]); near(r.headline.amount, 4, 1e-9, 'gpa'); assert.match(r.notes.join(' '), /course 2/); });
t('Current GPA above the scale is refused with a note; only one of the two boxes gives a note', () => {
  const r = courses([['A', 3]], { curGpa: 5, curCredits: 30 }); assert.equal(r.headline.label, 'GPA'); assert.ok(r.notes.length);
  const r2 = courses([['A', 3]], { curGpa: 3.5 }); assert.match(r2.notes.join(' '), /both/);
});
t('Numbers as strings and 0 credits do not throw', () => { const r = courses([['B', '3'], ['A', '0']]); near(r.headline.amount, 3, 1e-9, 'gpa'); });

console.log(`${pass} passed`);
