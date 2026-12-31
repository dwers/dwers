// Stair calculator: number of risers and treads, riser height, tread depth, stringer length and stair angle from the
// total rise and total run, checked against the International Residential Code (IRC) R311.7.5 limits
// (riser at most 7 3/4 in / 196 mm, tread at least 10 in / 254 mm). Pure ES module, no imports.

const nf = (n, dg = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: dg }).format(Number.isFinite(n) ? n : 0);
const isBlank = (x) => x === '' || x === null || x === undefined || (typeof x === 'string' && x.trim() === '');
const val = (x) => (isBlank(x) ? null : Number.isFinite(Number(x)) ? Number(x) : NaN);
const MM_PER_IN = 25.4; // NIST Handbook 44 Appendix C: 1 in = 2.54 cm exactly
const MAX_RISERS = 300;
const IRC = { ft: { riser: 7.75, tread: 10, nosingOff: 11, u: 'in' }, m: { riser: 196, tread: 254, nosingOff: 279, u: 'mm' } };

// nearest 1/16 inch as a fraction, for imperial display
function sixteenths(x) {
  let w = Math.floor(x); let s = Math.round((x - w) * 16);
  if (s === 16) { w += 1; s = 0; }
  if (!s) return `${w} in`;
  let n = s; let d = 16; while (n % 2 === 0) { n /= 2; d /= 2; }
  return `${w ? w + ' ' : ''}${n}/${d} in`;
}

export const META = {
  id: 'stair-calculator',
  category: 'home-and-building',
  title: 'Stair Calculator: Risers, Treads and Stringer Length',
  short: 'Stairs',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out the number of steps, riser height, tread depth, stringer length and angle of a staircase, checked against IRC riser and tread limits.',
  checked: '2026-12-31',
  sources: [
    { label: 'City of Boise: Treads and risers handout (IRC R311.7.5.1 riser not more than 7 3/4 in (196 mm); R311.7.5.2 tread not less than 10 in (254 mm); R311.7.5.3 nosing)', url: 'https://www.cityofboise.org/media/14405/437-treads-risers_march-2022.pdf' },
    { label: 'Carpentry Refresher (open textbook): Perform mathematical calculations for stairs (risers = total rise / proposed rise; treads = risers - 1; unit run = total run / treads; stringer length by Pythagoras)', url: 'https://pressbooks.pub/carpentryrefresher/?p=2017' },
    { label: 'The Home Depot: How to measure stair stringers (round the number of risers up; 50 3/4 in rise = 7 risers of 7 1/4 in)', url: 'https://www.homedepot.com/c/ah/how-to-measure-stair-stringers/9ba683603be9fa5395fab90122fef874' },
    { label: 'South Carolina Code of Regulations § 8-1210 on Cornell LII (adopted IRC R311.7.5.1: maximum riser 7 3/4 in)', url: 'https://www.law.cornell.edu/regulations/south-carolina/R-8-1210' },
    { label: 'NIST Handbook 44 (2027), Appendix C (1 inch = 2.54 cm exactly)', url: 'https://www.nist.gov/document/2027-hb-44-appendix-c' },
  ],
  assumptions: [
    'Total rise is measured from the finished floor at the bottom to the finished floor at the top. Total run is the horizontal distance from the face of the bottom riser to the face of the top riser.',
    'The number of risers is the total rise divided by the maximum riser height, rounded up, so no riser is taller than the maximum. All risers are equal.',
    'There is one tread fewer than risers, because the top floor or deck acts as the last step.',
    'The IRC check uses R311.7.5: risers at most 7 3/4 in (196 mm) and treads at least 10 in (254 mm). Local codes, masonry stairs and other building types can differ.',
    'Stringer length is the board length along the pitch: the diagonal of one step (riser and tread) times the number of risers, as in the carpentry textbook method. Add extra for cutting and the bottom and top connections.',
  ],
  method: [
    'Risers = total rise / maximum riser height, rounded up; riser height = total rise / risers.',
    'Treads = risers - 1; tread depth = total run / treads.',
    'Step diagonal = square root of (riser height squared + tread depth squared); stringer length = step diagonal x risers.',
    'Stair angle = arctangent (riser height / tread depth).',
    'Warnings appear when a riser is over 7 3/4 in (196 mm) or a tread is under 10 in (254 mm).',
  ],
  faq: [
    { q: 'What are the IRC stair limits?', a: 'For homes, IRC R311.7.5 allows risers of at most 7 3/4 inches (196 mm) and treads of at least 10 inches (254 mm). Within one flight, the tallest riser may not exceed the shortest by more than 3/8 inch, and the same applies to tread depths. Treads under 11 inches need a nosing of 3/4 to 1 1/4 inches.' },
    { q: 'Why is there one fewer tread than risers?', a: 'You step up a riser onto each tread, and the last riser takes you onto the upper floor or deck itself, which needs no tread of its own. So a stair with 7 risers has 6 treads.' },
    { q: 'What angle should stairs be?', a: 'With the IRC limits the steepest stair is about 37.8 degrees (7 3/4 in riser on a 10 in tread). Many people find 30 to 35 degrees comfortable; a common rule is that one riser plus one tread should add up to about 17 to 18 inches.' },
    { q: 'How do I find the total rise?', a: 'Measure from the finished surface at the bottom to the finished surface at the top. If the floors are not finished yet, add the thickness of the flooring that will go on.' },
  ],
  guide: 'Building stairs starts with two measurements: the total rise, the height from the finished floor below to the finished floor above, and the total run, the horizontal space the stair can take up. The calculator divides the total rise by the tallest riser you allow and rounds up, so every step is the same height and none is too tall. For a deck 50 3/4 inches high with a 7 3/4 inch maximum, that gives 7 risers of 7 1/4 inches.\n\nThe number of treads is one less than the number of risers, because the deck or upper floor is the last step. The tread depth is the total run divided by the number of treads. With 6 treads in 66 inches of run, each tread is 11 inches deep.\n\nThe stringers are the boards that carry the treads. The calculator gives the stringer length along the slope of the stair, the diagonal of one step times the number of risers, and the angle of the stair. Buy boards a little longer than this to allow for cutting and the connections at each end.\n\nFinally, the results are checked against the International Residential Code used across much of the United States. Section R311.7.5 limits risers to 7 3/4 inches (196 mm) and requires treads of at least 10 inches (254 mm). If a riser is too tall or a tread too shallow, a warning tells you to add a riser, lengthen the run or both. Local codes may differ, so check with your building department before you build.',
};

export const INPUTS = [
  { id: 'units', label: 'Measurements in', type: 'select', default: 'm', options: [{ value: 'm', label: 'Millimetres (metric)' }, { value: 'ft', label: 'Inches (feet and inches)' }] },
  { id: 'rise', label: 'Total rise (mm or in)', type: 'number', default: 2600, min: 0, step: 1, main: true },
  { id: 'run', label: 'Total run (mm or in)', type: 'number', default: 3400, min: 0, step: 1, required: true },
  { id: 'maxRiser', label: 'Tallest riser allowed (mm or in)', type: 'number', default: '', min: 0, step: 0.25, blank: true, help: 'Leave empty for the IRC limit: 196 mm or 7.75 in' },
];

const empty = (summary) => ({ headline: { label: 'Number of risers', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const units = v.units === 'ft' ? 'ft' : 'm';
  const lim = IRC[units]; const u = lim.u;
  const show = (x) => { if (units !== 'ft') return `${nf(x, 1)} mm`; const a = `${nf(x, 3)} in`; const b = sixteenths(x); return a === b ? a : `${a} (${b})`; };
  const rise = val(v.rise); const run = val(v.run);
  if (rise === null) return empty('Enter the total rise to work out the stairs.');
  if (run === null) return empty('Enter the total run to work out the treads.');
  if (Number.isNaN(rise) || rise <= 0) return empty('The total rise must be more than zero.');
  if (Number.isNaN(run) || run < 0) return empty('The total run must be zero or more.');
  const notes = [];
  let mx = val(v.maxRiser);
  if (mx === null || Number.isNaN(mx) || mx <= 0) { if (mx !== null && (Number.isNaN(mx) || mx <= 0)) notes.push(`The tallest riser allowed was not a positive number, so the IRC limit of ${nf(lim.riser, 2)} ${u} was used.`); mx = lim.riser; }
  const risers = Math.max(1, Math.ceil(rise / mx - 1e-9));
  if (risers > MAX_RISERS) return empty(`That needs over ${MAX_RISERS} risers. Check the units: measurements are in ${units === 'ft' ? 'inches' : 'millimetres'}.`);
  const riserH = rise / risers;
  const treads = risers - 1;
  const warnings = [];
  if (riserH > lim.riser + 1e-9) warnings.push(`Warning: risers of ${show(riserH)} are taller than the IRC R311.7.5.1 limit of ${units === 'ft' ? '7 3/4 in' : '196 mm'}. Add risers.`);
  const lines = [
    { id: 'risers', label: 'Risers (steps up)', amount: risers, kind: 'info', unit: risers === 1 ? 'riser' : 'risers' },
    { id: 'riser', label: 'Riser height', amount: riserH, kind: 'info', unit: u },
    { id: 'treads', label: 'Treads', amount: treads, kind: 'info', unit: treads === 1 ? 'tread' : 'treads' },
  ];
  if (units === 'ft') lines.splice(2, 0, { id: 'riserFrac', label: 'Riser height (nearest 1/16 in)', amount: 0, kind: 'info', text: sixteenths(riserH) });
  if (treads === 0) {
    notes.unshift('The total rise fits in one riser, so there are no treads: a single step up.');
    return { headline: { label: 'Number of risers', amount: 1, display: { amount: 1, unit: 'riser', digits: 0 } }, gross: null, lines, summary: `A total rise of ${show(rise)} is a single step of ${show(riserH)} with no treads.`, notes: warnings.concat(notes) };
  }
  if (run === 0) return { ...empty('Enter the total run (above zero) to work out the tread depth, stringer and angle.'), lines };
  const tread = run / treads;
  if (tread < lim.tread - 1e-9) warnings.push(`Warning: treads of ${show(tread)} are shallower than the IRC R311.7.5.2 minimum of ${units === 'ft' ? '10 in' : '254 mm'}. Lengthen the run${riserH < lim.riser - 1e-9 ? '' : ' or add risers'}.`);
  else if (tread < lim.nosingOff - 1e-9) notes.push(`Treads under ${units === 'ft' ? '11 in' : '279 mm'} need a nosing of ${units === 'ft' ? '3/4 to 1 1/4 in' : '19 to 32 mm'} (IRC R311.7.5.3).`);
  const diag = Math.hypot(riserH, tread);
  const stringer = diag * risers;
  const straight = Math.hypot(rise, run);
  const angle = Math.atan2(riserH, tread) * 180 / Math.PI;
  lines.push(
    { id: 'tread', label: 'Tread depth', amount: tread, kind: 'info', unit: u },
    ...(units === 'ft' ? [{ id: 'treadFrac', label: 'Tread depth (nearest 1/16 in)', amount: 0, kind: 'info', text: sixteenths(tread) }] : []),
    { id: 'angle', label: 'Stair angle', amount: angle, kind: 'info', unit: '°' },
    { id: 'stringer', label: 'Stringer length (along the pitch)', amount: stringer, kind: 'info', unit: u },
    { id: 'straight', label: 'Straight line, bottom to top', amount: straight, kind: 'info', unit: u },
    { id: 'sum', label: 'Riser + tread', amount: riserH + tread, kind: 'info', unit: u },
  );
  if (units === 'ft') lines.push({ id: 'stringerFt', label: 'Stringer length in feet', amount: stringer / 12, kind: 'info', unit: 'ft' });
  else lines.push({ id: 'stringerIn', label: 'Stringer length in inches', amount: stringer / MM_PER_IN, kind: 'info', unit: 'in' });
  const ok = warnings.length === 0;
  const rows = [];
  if (risers <= 60) for (let i = 1; i <= risers; i++) rows.push([String(i), units === 'ft' ? `${nf(riserH * i, 3)} in` : `${nf(riserH * i, 1)} mm`, i < risers ? (units === 'ft' ? `${nf(tread * i, 3)} in` : `${nf(tread * i, 1)} mm`) : 'top floor']);
  return {
    headline: { label: 'Number of risers', amount: risers, display: { amount: risers, unit: 'risers', digits: 0 } },
    gross: null,
    lines,
    summary: `${risers} risers of ${show(riserH)} and ${treads} ${treads === 1 ? 'tread' : 'treads'} of ${show(tread)}, at ${nf(angle, 1)}° with a stringer about ${show(stringer).replace(/ \(.*\)$/, '')} long. ${ok ? 'This meets the IRC riser and tread limits.' : 'This does not meet the IRC limits; see the warnings.'}`,
    notes: warnings.concat(notes),
    table: rows.length ? { title: 'Height and distance at each step', columns: ['Riser', 'Height above the floor', 'Distance from the first riser'], rows } : undefined,
  };
}
