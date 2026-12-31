// GPA calculator (US 4.0 scale): up to 10 courses, each a letter grade and credit hours. GPA = sum(grade points x
// credits) / sum(credits). A+ counts 4.0 by default (option 4.3). Optional current GPA and credits give a cumulative
// GPA. Blank or half-filled courses are left out. Pure ES module, no imports.

const N = 10;
const LETTERS = [['A+', 4.0], ['A', 4.0], ['A-', 3.7], ['B+', 3.3], ['B', 3.0], ['B-', 2.7], ['C+', 2.3], ['C', 2.0], ['C-', 1.7], ['D+', 1.3], ['D', 1.0], ['D-', 0.7], ['F', 0.0]];
const POINTS = Object.fromEntries(LETTERS);
const GRADE_OPTS = [{ value: '', label: '–' }, ...LETTERS.map(([g]) => ({ value: g, label: g }))];
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s]/g, '');
  return s ? Number(s) : NaN;
};
const nf = (n, d = 2) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const nfx = (n, d = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);
const MAX_CREDITS = 1000;

const dash = (msg) => ({ headline: { label: 'GPA', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'gpa-calculator',
  category: 'everyday',
  title: 'GPA Calculator (4.0 Scale, Semester and Cumulative)',
  short: 'GPA calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out your GPA on the US 4.0 scale from up to 10 courses with letter grades and credit hours, plus your new cumulative GPA.',
  checked: '2026-12-31',
  sources: [
    { label: 'UC Santa Cruz General Catalog: Grade points (A+ 4.0, A 4.0, A- 3.7 ... D- 0.7, F 0)', url: 'https://catalog.ucsc.edu/en/current/general-catalog/undergraduate-information/undergraduate-academic-program/evaluating-academic-performance/grade-points' },
    { label: 'Cornell University Courses of Study: Exams and grading (A+ = 4.3)', url: 'https://catalog.cornell.edu/enrollment-credit-requirements/exams-grading/' },
    { label: 'UNC-Chapel Hill Registrar: How to calculate your grade point average (worked example, 2.635)', url: 'https://registrar.unc.edu/academic-services/grades/how-to-calculate-your-grade-point-average' },
    { label: 'Hobart and William Smith Colleges Registrar: How to calculate GPA (worked example, 3.330)', url: 'https://www.hws.edu/offices/registrar/gpa.aspx' },
    { label: 'City College of New York Registrar: Calculate your GPA (worked example, 3.00)', url: 'https://www.ccny.cuny.edu/registrar/calculate-your-gpa' },
    { label: 'Old Dominion University: Calculating your cumulative GPA (worked example; cumulative = total points / total credits)', url: 'https://www.odu.edu/academics/academic-records/grades/gpa-calculator' },
  ],
  assumptions: [
    'Grade points: A+ 4.0 (or 4.3 if you choose), A 4.0, A- 3.7, B+ 3.3, B 3.0, B- 2.7, C+ 2.3, C 2.0, C- 1.7, D+ 1.3, D 1.0, D- 0.7, F 0. This is the most common US scale; some schools use other values (for example A- 3.75 or 3.67).',
    'A course counts only when it has both a grade and credit hours above zero. Pass/fail and withdrawn courses are not part of a GPA, so leave them out.',
    'Cumulative GPA weights your current GPA by its credits: (current GPA x current credits + new grade points) ÷ (current credits + new credits). It is not an average of term GPAs.',
    'The GPA is shown to 2 decimal places, rounded. Some schools cut off (truncate) the extra digits instead, which can show 0.01 lower.',
    'Unweighted scale only: no extra points for honors, AP or IB classes.',
  ],
  method: [
    'For each course, grade points x credit hours = quality points.',
    'GPA = total quality points ÷ total credit hours of the graded courses.',
    'Cumulative GPA = (current GPA x current credits + this term\'s quality points) ÷ (current credits + this term\'s credits).',
  ],
  faq: [
    { q: 'Is an A+ worth more than an A?', a: 'At most US colleges an A+ counts 4.0, the same as an A. A few, such as Cornell, give it 4.3. Choose the A+ setting your school uses.' },
    { q: 'Why is my cumulative GPA not the average of my semester GPAs?', a: 'Because terms with more credits count for more. A 4.0 over 6 credits and a 3.0 over 18 credits give a cumulative GPA of 3.25, not 3.5.' },
    { q: 'Do pass/fail classes count?', a: 'Usually not. Pass, credit and no-credit grades earn credit toward graduation but no grade points, so they are left out of the GPA. Leave those courses blank here.' },
    { q: 'What GPA is a B average?', a: 'A 3.0. A 3.5 is halfway between B+ and A-, and a 2.0 is a C average, which many colleges set as the minimum to stay in good standing.' },
  ],
  guide: 'Your grade point average is a credit-weighted average of your grades. Each letter grade has a point value, 4.0 for an A down to 0 for an F, with plus and minus grades in between (B+ is 3.3, B- is 2.7). Multiply each course\'s points by its credit hours to get quality points, add them up, and divide by the total credit hours.\n\nFor example, a 4-credit A (16 points), a 3-credit B (9 points) and a 3-credit C+ (6.9 points) give 31.9 points over 10 credits, a GPA of 3.19. A 4-credit course counts a third more than a 3-credit one, so your grade in it moves the GPA more.\n\nTo see your new overall GPA, open More options and enter your current cumulative GPA and the credit hours it covers, from your transcript. The calculator adds this term\'s courses to them. Pass/fail, withdrawn and incomplete courses have no grade points, so leave them out.\n\nSchools differ in a few details. Most count A+ the same as A (4.0), but some give it 4.3. A few use 3.75 or 3.67 for A-, and some truncate the GPA to two decimals rather than rounding. Your registrar\'s figure is the official one; use this calculator to plan and check.',
};

const courseInputs = [];
for (let k = 1; k <= N; k++) {
  courseInputs.push({ id: `grade${k}`, label: `Course ${k} grade`, type: 'select', default: '', options: GRADE_OPTS, ...(k === 1 ? { main: true } : {}) });
  courseInputs.push({ id: `credits${k}`, label: `Course ${k} credit hours`, type: 'number', default: 3, min: 0, max: 100, step: 0.5, blank: true });
}
export const INPUTS = [
  ...courseInputs,
  { id: 'aPlus', label: 'A+ counts as', type: 'select', default: '4.0', options: [{ value: '4.0', label: '4.0 (most schools)' }, { value: '4.3', label: '4.3' }], advanced: true },
  { id: 'curGpa', label: 'Current cumulative GPA (optional)', type: 'number', default: 3.2, min: 0, max: 4.3, step: 0.01, blank: true, advanced: true },
  { id: 'curCredits', label: 'Credit hours so far (optional)', type: 'number', default: 45, min: 0, step: 1, blank: true, advanced: true },
];

export function calculate(v) {
  const aPlus = String(v.aPlus) === '4.3' ? 4.3 : 4.0;
  const top = aPlus;
  const notes = [];
  let qp = 0, cr = 0, used = 0;
  const half = [];
  const rows = [];
  for (let k = 1; k <= N; k++) {
    const g = String(v[`grade${k}`] ?? '').trim().toUpperCase();
    const c = readNum(v[`credits${k}`]);
    const hasG = Object.prototype.hasOwnProperty.call(POINTS, g);
    const hasC = Number.isFinite(c) && c > 0;
    if (hasG && hasC) {
      const cc = Math.min(c, 100);
      if (c > 100) notes.push(`Course ${k}: credit hours capped at 100.`);
      const p = g === 'A+' ? aPlus : POINTS[g];
      qp += p * cc; cr += cc; used++;
      rows.push([`Course ${k}`, g, nfx(cc), nf(p, 1), nf(p * cc, 2)]);
    } else if (hasG || hasC) half.push(k);
  }
  if (half.length) notes.push(`Left out course${half.length > 1 ? 's' : ''} ${half.join(', ')}: ${half.length > 1 ? 'each needs' : 'it needs'} both a grade and credit hours.`);
  if (!used) return { ...dash('Choose a grade and enter the credit hours for at least one course.'), notes };
  const gpa = qp / cr;
  const lines = [
    { id: 'qualityPoints', label: 'Quality points', amount: qp, kind: 'info', unit: 'points' },
    { id: 'credits', label: 'Credit hours counted', amount: cr, kind: 'info', unit: 'credits' },
    { id: 'termGpa', label: 'GPA for these courses', amount: gpa, kind: 'info', text: nf(gpa) },
  ];
  let headAmt = gpa; let headLabel = 'GPA'; let summary = `${used} ${used === 1 ? 'course' : 'courses'} with ${nfx(cr)} credit hours earn ${nfx(qp, 3)} quality points, a GPA of ${nf(gpa)} on a ${top === 4.3 ? '4.0 scale with A+ at 4.3' : '4.0 scale'}.`;

  const curG = readNum(v.curGpa), curC = readNum(v.curCredits);
  const hasCurG = Number.isFinite(curG) && String(v.curGpa).trim() !== '';
  const hasCurC = Number.isFinite(curC) && curC > 0;
  if (hasCurG && hasCurC) {
    if (curG < 0 || curG > top) {
      notes.push(`Current GPA must be between 0 and ${nf(top, 1)}; cumulative GPA not worked out.`);
    } else {
      const cum = (curG * curC + qp) / (curC + cr);
      lines.push({ id: 'cumGpa', label: 'New cumulative GPA', amount: cum, kind: 'info', text: nf(cum) });
      lines.push({ id: 'cumCredits', label: 'Total credit hours', amount: curC + cr, kind: 'info', unit: 'credits' });
      headAmt = cum; headLabel = 'Cumulative GPA';
      summary = `This term's GPA is ${nf(gpa)} over ${nfx(cr)} credit hours. Added to your ${nf(curG)} over ${nfx(curC)} credit hours, your new cumulative GPA is ${nf(cum)}.`;
    }
  } else if (hasCurG || hasCurC) notes.push('For a cumulative GPA, enter both your current GPA and the credit hours it covers.');
  if (curC > MAX_CREDITS) notes.push('That is a very large number of credit hours; check it.');

  return {
    headline: { label: headLabel, amount: headAmt, display: { text: nf(headAmt) } },
    gross: null,
    lines,
    summary,
    notes,
    table: { title: 'Courses counted', columns: ['Course', 'Grade', 'Credits', 'Points', 'Quality points'], rows },
  };
}
