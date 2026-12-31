// Final grade calculator: the score needed on a final exam to reach a target course grade, from the current grade and
// the final's weight. Needed = (target − current x (1 − w)) ÷ w, with w the final's weight as a fraction.
// Also a table of the score needed for each US letter grade. Pure ES module.

const SCALE = [[97, 'A+'], [93, 'A'], [90, 'A-'], [87, 'B+'], [83, 'B'], [80, 'B-'], [77, 'C+'], [73, 'C'], [70, 'C-'], [67, 'D+'], [63, 'D'], [60, 'D-']];
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s%]/g, '');
  return s ? Number(s) : NaN;
};
const nf = (n, d = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);
const dash = (msg) => ({ headline: { label: 'Score needed on the final', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes: [] });
export const needed = (cur, target, wPct) => { const w = wPct / 100; return (target - cur * (1 - w)) / w; };

export const META = {
  id: 'final-grade-calculator',
  category: 'everyday',
  title: 'Final Grade Calculator: What Do I Need on My Final?',
  short: 'Final grade calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the score you need on your final exam to reach a target grade, from your current grade and how much the final is worth.',
  checked: '2026-12-31',
  sources: [
    { label: 'CalculatorSoup: Final Grade Calculator (formula and worked examples)', url: 'https://www.calculatorsoup.com/calculators/statistics/final-grade-calculator.php' },
    { label: 'University of Calgary Student Success Centre: How to calculate your grades (final exam worked example)', url: 'https://www.ucalgary.ca/sites/default/files/teams/23/How%20to%20Calculate%20your%20Grades%20Tip%20Sheet.pdf' },
    { label: 'Indiana University High School handbook: Grading scale used for the letter-grade table', url: 'https://handbook.iuhighschool.iu.edu/grades/grades.html' },
  ],
  assumptions: [
    'Your current grade is the weighted grade on everything except the final, and it counts for the rest of the course (100% minus the final\'s weight).',
    'The letter-grade table uses a common US scale (A+ 97, A 93, A- 90, B+ 87 ... D- 60). Your course may use other cut-offs or round grades.',
    'A needed score above 100% means the target cannot be reached without extra credit; 0% or less means you reach it whatever you score.',
  ],
  method: [
    'Write the final\'s weight as a fraction w (for example 40% = 0.4).',
    'Score needed = (target grade − current grade x (1 − w)) ÷ w.',
    'Check: current grade x (1 − w) + score needed x w = target grade.',
  ],
  faq: [
    { q: 'What if my current grade is in points, not a percent?', a: 'Turn it into a percent first: points earned ÷ points possible x 100. If you have 55 out of the 70 points so far, your current grade is 78.57%.' },
    { q: 'Why do I need more than 100%?', a: 'Because the final does not count for enough to lift your grade that far. If your current grade is 70% and the final is worth 20%, even a perfect final gives 70 x 0.8 + 100 x 0.2 = 76%.' },
    { q: 'Can I reach my target with a zero on the final?', a: 'Yes, when your current grade x (1 − the final\'s weight) is already at or above the target. The result then shows that you need 0%.' },
  ],
  guide: 'The final exam is worth a share of your course grade, and everything before it is worth the rest. If the final counts for 40%, your current grade counts for 60%. To reach a target, the two parts must add up to it: current grade x 0.6 + final score x 0.4 = target.\n\nRearranged, the score you need is (target − current grade x (1 − weight)) ÷ weight. With a current grade of 85%, a 40% final and a target of 90%, you need (90 − 85 x 0.6) ÷ 0.4 = 97.5% on the final.\n\nThe table shows the score needed for every letter grade from A+ down to D-, so you can see what is realistic. If a line says more than 100%, that grade is out of reach unless your teacher gives extra credit; if it says 0%, you have that grade already, provided you sit the exam.\n\nYour current grade should be your weighted grade on all work so far, as shown in your gradebook. If you only know your scores and weights, use the grade calculator to find it first. Check your syllabus for how the final is weighted, and whether a minimum score on the final is needed to pass.',
};

export const INPUTS = [
  { id: 'current', label: 'Current grade (%)', type: 'percent', default: 85, min: 0, max: 200, step: 0.1, main: true, allowZero: true },
  { id: 'target', label: 'Grade you want (%)', type: 'percent', default: 90, min: 0, max: 200, step: 0.1, required: true },
  { id: 'weight', label: 'Final exam weight (%)', type: 'percent', default: 30, min: 0, max: 100, step: 1, required: true },
];

export function calculate(v) {
  const C = readNum(v.current), G = readNum(v.target), W = readNum(v.weight);
  if (!Number.isFinite(C) || !Number.isFinite(G) || !Number.isFinite(W)) return dash('Enter your current grade, the grade you want and the final exam\'s weight.');
  if (C < 0 || G < 0) return dash('Grades cannot be negative.');
  if (W <= 0) return dash('The final exam\'s weight must be more than 0%.');
  if (W > 100) return dash('The final exam\'s weight cannot be more than 100%.');
  if (C > 1000 || G > 1000) return dash('Check the grades: they look far too high.');
  const need = needed(C, G, W);
  const notes = [];
  let summary;
  const w = W / 100;
  const best = C * (1 - w) + 100 * w, worst = C * (1 - w);
  if (need > 100) {
    summary = `You would need ${nf(need)}% on the final to reach ${nf(G)}%, which is more than a perfect score. A 100% final would give you ${nf(best)}%.`;
  } else if (need <= 0) {
    summary = `You reach ${nf(G)}% even with 0% on the final: your grade would be at least ${nf(worst)}%.`;
  } else {
    summary = `You need ${nf(need)}% on the final, worth ${nf(W)}% of the course, to move from ${nf(C)}% to ${nf(G)}%.`;
  }
  if (W === 100) notes.push('The final is the whole grade, so your current grade does not count.');
  const shown = Math.max(0, need);
  const rows = SCALE.map(([lo, L]) => { const n = needed(C, lo, W); return [`${L} (${lo}%)`, n > 100 ? `${nf(n)}% (out of reach)` : n <= 0 ? '0% (already reached)' : `${nf(n)}%`]; });
  return {
    headline: { label: 'Score needed on the final', amount: shown, display: { amount: shown, unit: '%', digits: 2 } },
    gross: null,
    lines: [
      { id: 'needed', label: 'Score needed on the final', amount: need, kind: 'info', unit: '%' },
      { id: 'best', label: 'Course grade with 100% on the final', amount: best, kind: 'info', unit: '%' },
      { id: 'worst', label: 'Course grade with 0% on the final', amount: worst, kind: 'info', unit: '%' },
      { id: 'restWeight', label: 'Weight of work so far', amount: 100 - W, kind: 'info', unit: '%' },
    ],
    summary,
    notes,
    table: { title: 'Score needed on the final for each letter grade', columns: ['Course grade', 'Score needed'], rows },
  };
}
