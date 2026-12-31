// Grade calculator: weighted average of up to 10 assignments (score % and weight each) and the US letter grade on the
// common 97/93/90 ... 60 percent scale. Weights are relative, so they need not add up to 100. Pure ES module.

const N = 10;
// Lower bound (inclusive) of each letter, percent. IU High School handbook scale (A+ 97-100 ... D- 60-62, F 0-59).
const SCALE = [[97, 'A+'], [93, 'A'], [90, 'A-'], [87, 'B+'], [83, 'B'], [80, 'B-'], [77, 'C+'], [73, 'C'], [70, 'C-'], [67, 'D+'], [63, 'D'], [60, 'D-'], [-Infinity, 'F']];
export const letterFor = (p) => SCALE.find(([lo]) => p >= lo - 1e-9)[1];
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s%]/g, '');
  return s ? Number(s) : NaN;
};
const nf = (n, d = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);
const MAX_SCORE = 1000;

const dash = (msg, notes = []) => ({ headline: { label: 'Weighted grade', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes });

export const META = {
  id: 'grade-calculator',
  category: 'everyday',
  title: 'Grade Calculator: Weighted Average and Letter Grade',
  short: 'Grade calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out your weighted average grade from up to 10 assignments, tests or categories, each with a score and a weight, plus the US letter grade.',
  checked: '2026-12-31',
  sources: [
    { label: 'University of Calgary Student Success Centre: How to calculate your grades (weighted worked example)', url: 'https://www.ucalgary.ca/sites/default/files/teams/23/How%20to%20Calculate%20your%20Grades%20Tip%20Sheet.pdf' },
    { label: 'Indiana University High School handbook: Grading scale (A+ 97-100 ... D- 60-62, F 0-59)', url: 'https://handbook.iuhighschool.iu.edu/grades/grades.html' },
    { label: 'College Board BigFuture: How to convert your GPA to a 4.0 scale (A 90-100, B 80-89, C 70-79)', url: 'https://bigfuture.collegeboard.org/plan-for-college/get-started/how-to-convert-gpa-4.0-scale' },
  ],
  assumptions: [
    'Weighted grade = sum of (score x weight) ÷ sum of weights. Weights are relative, so 15, 15, 20 works the same as 30%, 30%, 40% of a smaller total.',
    'If no weights are entered at all, every score counts equally (a plain average).',
    'Letter grades use a common US scale: A+ 97 and up, A 93, A- 90, B+ 87, B 83, B- 80, C+ 77, C 73, C- 70, D+ 67, D 63, D- 60, below 60 F. Scores are not rounded before the letter is chosen, so 89.6 is a B+. Your teacher or syllabus may use other cut-offs or round.',
    'Scores over 100% (extra credit) are allowed, up to 1,000%.',
  ],
  method: [
    'For each assignment, score % x weight = weighted points.',
    'Weighted grade = total weighted points ÷ total weight.',
    'The letter grade is the highest band whose lower limit the weighted grade reaches.',
  ],
  faq: [
    { q: 'Do my weights have to add up to 100?', a: 'No. If the weights you enter add up to 70 because the final exam is still to come, the result is your grade on the 70% done so far. Use the final grade calculator to see what you need on the rest.' },
    { q: 'How do I enter categories like homework 20%, tests 50%?', a: 'Enter each category as one line: its average score and its weight. A homework average of 92% with weight 20 and a test average of 81% with weight 50 give (92 x 20 + 81 x 50) ÷ 70 = 84.1%.' },
    { q: 'Is 89.5 an A- or a B+?', a: 'It depends on your teacher. On the plain scale used here it is a B+, because 89.5 is below 90. Many teachers round to the nearest whole percent first, which would make it a 90 and an A-.' },
  ],
  guide: 'A weighted average lets some work count more than other work. Multiply each score by its weight, add the results, and divide by the total weight. If two assignments worth 15 each scored 80%, a midterm worth 20 scored 75% and an essay worth 20 scored 80%, the weighted points are 12 + 12 + 15 + 16 = 55 out of the 70 available, a weighted grade of 78.57%.\n\nYou can enter weights as percentages from the syllabus, as points, or as any relative numbers: only their sizes compared with each other matter. If the weights do not reach 100, the result is your grade on the part of the course done so far. If you leave every weight blank, each score counts the same.\n\nThe letter grade uses a common US scale with plus and minus bands: 90 to 92.99 is an A-, 93 to 96.99 an A, 97 and above an A+, and so on down to 60, below which is an F. Schools set their own cut-offs, and many teachers round to a whole number before choosing the letter, so check your syllabus if you are near a boundary.\n\nTo find the score you need on a final exam to reach a target, use the final grade calculator.',
};

const rows = [];
for (let k = 1; k <= N; k++) {
  rows.push({ id: `score${k}`, label: `Assignment ${k} score (%)`, type: 'percent', default: 85, min: 0, max: MAX_SCORE, step: 0.1, ...(k === 1 ? { main: true, allowZero: true } : { blank: true }) });
  rows.push({ id: `weight${k}`, label: `Assignment ${k} weight`, type: 'number', default: 10, min: 0, step: 1, blank: true, help: k === 1 ? 'Percent of the course or points; leave all weights blank for a plain average.' : undefined });
}
export const INPUTS = rows.map((i) => { if (i.help === undefined) delete i.help; return i; });


export function calculate(v) {
  const notes = [];
  const items = [];
  for (let k = 1; k <= N; k++) {
    const s = readNum(v[`score${k}`]);
    const w = readNum(v[`weight${k}`]);
    if (!Number.isFinite(s)) { if (Number.isFinite(w) && w > 0) notes.push(`Assignment ${k} has a weight but no score, so it is left out.`); continue; }
    if (s < 0) { notes.push(`Assignment ${k}: a negative score is not allowed, so it is left out.`); continue; }
    let sc = s;
    if (s > MAX_SCORE) { sc = MAX_SCORE; notes.push(`Assignment ${k}: score capped at ${MAX_SCORE}%.`); }
    items.push({ k, s: sc, w: Number.isFinite(w) ? w : NaN });
  }
  if (!items.length) return dash('Enter at least one score.', notes);
  const anyW = items.some((i) => Number.isFinite(i.w) && i.w > 0);
  let used;
  if (!anyW) {
    used = items.map((i) => ({ ...i, w: 1 }));
    if (items.length > 1) notes.push('No weights entered, so every score counts equally.');
  } else {
    used = items.filter((i) => Number.isFinite(i.w) && i.w > 0);
    const left = items.filter((i) => !(Number.isFinite(i.w) && i.w > 0)).map((i) => i.k);
    if (left.length) notes.push(`Left out assignment${left.length > 1 ? 's' : ''} ${left.join(', ')}: a score needs a weight above 0 when other scores have weights.`);
  }
  const W = used.reduce((a, i) => a + i.w, 0);
  const P = used.reduce((a, i) => a + i.s * i.w, 0);
  const avg = P / W;
  const letter = letterFor(avg);
  if (anyW && Math.abs(W - 100) > 1e-9 && W < 100) notes.push(`Your weights add up to ${nf(W)}, so this is your grade on that part of the course so far.`);
  if (avg > 100) notes.push('Your average is above 100%, which can happen with extra credit.');
  const lines = [
    { id: 'average', label: 'Weighted grade', amount: avg, kind: 'info', unit: '%' },
    { id: 'letter', label: 'Letter grade', amount: 0, kind: 'info', text: letter },
    { id: 'totalWeight', label: anyW ? 'Total weight counted' : 'Scores counted (equal weight)', amount: W, kind: 'info', text: nf(W, 4) },
    { id: 'points', label: 'Weighted points (score x weight ÷ 100)', amount: P / 100, kind: 'info', text: nf(P / 100, 4) },
  ];
  return {
    headline: { label: 'Weighted grade', amount: avg, display: { amount: avg, unit: '%', digits: 2 } },
    gross: null,
    lines,
    summary: `${used.length} ${used.length === 1 ? 'score' : 'scores'} with a total weight of ${nf(W, 4)} give a weighted grade of ${nf(avg)}%, a${/^[AF]/.test(letter) ? 'n' : ''} ${letter}.`,
    notes,
    table: { title: 'Scores counted', columns: ['Assignment', 'Score', 'Weight', 'Weighted points'], rows: used.map((i) => [`Assignment ${i.k}`, `${nf(i.s)}%`, nf(i.w, 4), nf(i.s * i.w / 100, 4)]) },
  };
}
