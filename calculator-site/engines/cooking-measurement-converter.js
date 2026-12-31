// Cooking measurement converter: US cups, metric cups, US tablespoons and teaspoons, ml, US fluid ounces and grams for
// common ingredients (King Arthur Baking ingredient weight chart). US cup = 8 US fl oz = 236.5882365 ml (NIST Handbook 44);
// metric cup = 250 ml. Pure ES module, no imports.

// ---- shared helpers (copied into each converter; engines may not import each other's private code) ----
const SIGS = ['4', '6', '8', '10', '12', '15'];
const SIG_OPTS = SIGS.map((s) => ({ value: s, label: `${s} significant figures` }));
const sigOf = (s) => (SIGS.includes(String(s)) ? Number(s) : 8);
// Read a number box: '' / null / non-numbers give NaN (so "missing" can be told apart from 0).
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s]/g, '');
  return s ? Number(s) : NaN;
};
// Format to `sig` significant figures with no float noise; very large or tiny values in "× 10^n" form.
function fmt(x, sig = 8) {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-6) {
    const [m, e] = x.toExponential(sig - 1).split('e');
    const mm = m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m;
    return `${mm} × 10^${Number(e)}`;
  }
  const r = Number(x.toPrecision(sig));
  const dec = Math.max(0, sig - 1 - Math.floor(Math.log10(Math.abs(r))));
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: Math.min(dec, 20) }).format(r);
}
const missing = (label, summary) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const cap0 = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const US_CUP = 236.5882365; // ml, exact: 1/16 of the 231 cubic inch US gallon
// Millilitres per volume unit.
const VOL = [
  { value: 'cup_us', name: 'US cups', one: 'US cup', sym: 'US cups', ml: US_CUP, frac: true },
  { value: 'cup_metric', name: 'metric cups', one: 'metric cup', sym: 'metric cups', ml: 250, frac: true },
  { value: 'tbsp', name: 'tablespoons (US)', one: 'tablespoon', sym: 'tbsp', ml: US_CUP / 16, frac: true },
  { value: 'tsp', name: 'teaspoons (US)', one: 'teaspoon', sym: 'tsp', ml: US_CUP / 48, frac: true },
  { value: 'ml', name: 'millilitres', one: 'millilitre', sym: 'ml', ml: 1 },
  { value: 'floz', name: 'US fluid ounces', one: 'US fluid ounce', sym: 'US fl oz', ml: US_CUP / 8 },
];
const GRAM = { value: 'g', name: 'grams', one: 'gram', sym: 'g' };
const ALLU = [...VOL, GRAM];
const BYU = Object.fromEntries(ALLU.map((u) => [u.value, u]));
// Grams per US cup, from King Arthur Baking's ingredient weight chart (row volume shown in `ka`).
const ING = [
  { value: 'flour', name: 'All-purpose flour', gpc: 120, ka: '1 cup = 120 g' },
  { value: 'sugar', name: 'Granulated white sugar', gpc: 198, ka: '1 cup = 198 g' },
  { value: 'brown_sugar', name: 'Brown sugar (packed)', gpc: 213, ka: '1 cup = 213 g' },
  { value: 'butter', name: 'Butter', gpc: 226, ka: '8 tablespoons (1/2 cup) = 113 g' },
  { value: 'rice', name: 'Rice (long grain, dry)', gpc: 198, ka: '1/2 cup = 99 g' },
  { value: 'milk', name: 'Milk', gpc: 227, ka: '1 cup = 227 g' },
  { value: 'water', name: 'Water', gpc: 227, ka: '1 cup = 227 g' },
  { value: 'honey', name: 'Honey', gpc: 336, ka: '1 tablespoon = 21 g' },
  { value: 'oats', name: 'Oats (old-fashioned or quick)', gpc: 89, ka: '1 cup = 89 g' },
];
const BYI = Object.fromEntries(ING.map((i) => [i.value, i]));
const SIGC = ['3', '4', '6', '8'];
const FRACS = [[1, 8], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4]];
// Kitchen fraction for cups and spoons, e.g. 2.25 -> "2 1/4", when within 1%.
const kitchen = (x) => {
  if (!(x > 0) || x > 1000) return '';
  const w = Math.floor(x + 1e-9), f = x - w;
  if (Math.abs(f) < 0.01 * Math.max(x, 0.125) || 1 - f < 0.01 * Math.max(x, 0.125)) return '';
  for (const [n, d] of FRACS) if (Math.abs(f - n / d) <= 0.01 * x) return `${w ? `${w} ` : ''}${n}/${d}`;
  return '';
};
const DEF_FROM = 'cup_us', DEF_TO = 'g';

export const META = {
  id: 'cooking-measurement-converter',
  category: 'conversions',
  title: 'Cooking Measurement Converter (Cups, Spoons, ml, Grams)',
  short: 'Cooking converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert cups, tablespoons, teaspoons, ml and fl oz, and cups to grams for flour, sugar, butter, rice, milk, honey, oats and more.',
  checked: '2026-12-31',
  sources: [
    { label: 'King Arthur Baking: Ingredient weight chart (grams per cup or spoon for each ingredient)', url: 'https://kingarthurbaking.com/learn/ingredient-weight-chart' },
    { label: 'NIST Handbook 44 (2026) Appendix C: cup = 8 fl oz, tablespoon = 3 teaspoons, gallon = 231 cubic inches', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
    { label: 'NIST SP 811 Appendix B.8: cup, tablespoon and teaspoon in millilitres', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'USGS Water Science School: Water density (about 1 g per ml)', url: 'https://www.usgs.gov/water-science-school/science/water-density' },
  ],
  assumptions: [
    'A US cup is the customary cup of 8 US fluid ounces, 236.5882365 ml (about 236.6 ml); a metric cup is 250 ml.',
    'Tablespoons and teaspoons are US measures: 1 cup = 16 tablespoons = 48 teaspoons (a US tablespoon is about 14.8 ml, close to the 15 ml metric tablespoon).',
    'Gram weights are King Arthur Baking\'s figures per US cup, with flour spooned into the cup and levelled and brown sugar packed. How you fill the cup changes the weight by 10% or more.',
    'King Arthur counts a cup of water or milk as 8 ounces (227 g). By density a level 236.6 ml cup of water weighs about 236 g, so for liquids the ml figure is the more exact guide.',
  ],
  method: [
    'Volumes are turned into millilitres (US cup 236.5882365 ml, metric cup 250 ml, tablespoon 1/16 US cup, teaspoon 1/48 US cup, US fl oz 1/8 US cup).',
    'For grams, the millilitres are multiplied by the ingredient\'s weight per ml: King Arthur\'s grams per US cup divided by 236.5882365.',
    'Going from grams to a volume does the same steps in reverse.',
  ],
  faq: [
    { q: 'How many grams is 1 cup of flour?', a: 'About 120 g of all-purpose flour per US cup when spooned in and levelled (King Arthur Baking). Scooped straight from the bag it can weigh 140 g or more.' },
    { q: 'Is a US cup the same as a metric cup?', a: 'No. A US cup is about 236.6 ml and a metric cup, used in Australia, New Zealand and Canada, is 250 ml, about 6% more.' },
    { q: 'How many tablespoons are in a cup?', a: '16 US tablespoons, or 48 teaspoons. 1 tablespoon is 3 teaspoons.' },
    { q: 'How much does a stick of butter weigh?', a: 'A US stick is 1/2 cup or 8 tablespoons, 113 g (4 oz).' },
  ],
  guide: 'Type an amount, choose what it is measured in and what you want, and pick the ingredient. Volume to volume, such as cups to tablespoons, works for anything. Volume to grams, or grams to cups, depends on the ingredient, because a cup of honey weighs almost four times as much as a cup of oats.\n\nUS recipes use the customary cup of 8 fluid ounces, about 236.6 ml. Recipes from Australia, New Zealand and Canada often use a 250 ml metric cup, so a metric cup holds about 6% more. One US cup holds 16 tablespoons, and one tablespoon holds 3 teaspoons.\n\nThe gram weights come from King Arthur Baking\'s ingredient weight chart, which bakers widely use. For flour they spoon the flour into the cup and level it off; scooping straight from the bag packs it down and can add 20 g or more per cup. Brown sugar is pressed firmly into the cup. If a recipe gives grams, weigh the ingredient: it is far more reliable than cups.\n\nLiquids are easiest to measure by volume. King Arthur rounds a cup of water or milk to 8 ounces (227 g), while a level US cup of water actually weighs close to 236 g, since water is about 1 g per ml. The table under the answer shows the same amount for every ingredient, so you can scale a whole recipe at once.',
};

export const INPUTS = [
  { id: 'value', label: 'Amount', type: 'number', default: 1, step: 'any', min: 0, main: true, allowZero: true },
  { id: 'from', label: 'From', type: 'select', default: DEF_FROM, options: ALLU.map((u) => ({ value: u.value, label: cap0(u.name) })) },
  { id: 'to', label: 'To', type: 'select', default: DEF_TO, options: ALLU.map((u) => ({ value: u.value, label: cap0(u.name) })) },
  { id: 'ingredient', label: 'Ingredient (for grams)', type: 'select', default: 'flour', options: ING.map((i) => ({ value: i.value, label: i.name })) },
  { id: 'sig', label: 'Precision', type: 'select', default: '4', options: SIGC.map((s) => ({ value: s, label: `${s} significant figures` })), advanced: true },
];

export function calculate(v) {
  const sig = SIGC.includes(String(v.sig)) ? Number(v.sig) : 4;
  const from = BYU[v.from] || BYU[DEF_FROM];
  const to = BYU[v.to] || BYU[DEF_TO];
  const ing = BYI[v.ingredient] || BYI.flour;
  const head = `${cap0(from.name)} to ${to.name}`;
  const x = readNum(v.value);
  if (!Number.isFinite(x)) return missing(head, `Enter the amount in ${from.name} to convert.`);
  if (x < 0) return missing(head, 'Enter an amount of 0 or more.');
  if (x > 1e12) return missing(head, 'Enter an amount up to 1,000,000,000,000.');
  const gPerMl = (i) => i.gpc / US_CUP;
  const ml = from === GRAM ? x / gPerMl(ing) : x * from.ml;
  const conv = (u, i = ing) => (u === from ? x : u === GRAM ? ml * gPerMl(i) : ml / u.ml);
  const show = (n, u) => { const k = u.frac ? kitchen(n) : ''; return `${fmt(n, sig)} ${n === 1 && u !== GRAM ? u.one : u.sym}${k ? ` (about ${k})` : ''}`; };
  const y = conv(to);
  const usesWeight = from === GRAM || to === GRAM;
  const lines = ALLU.filter((u) => u !== from).map((u) => { const n = conv(u); return { id: u.value, label: u === GRAM ? `Grams of ${ing.name.toLowerCase()}` : cap0(u.name), amount: Number(n.toPrecision(12)), kind: 'info', text: show(n, u) }; });
  const rows = ING.map((i) => {
    const mlI = from === GRAM ? x / gPerMl(i) : ml;
    return [i.name, `${fmt(from === GRAM ? x : mlI * gPerMl(i), sig)} g`, `${fmt(mlI / US_CUP, sig)}`, `${fmt(mlI, sig)} ml`];
  });
  const notes = [];
  if (usesWeight) notes.push(`${ing.name}: King Arthur Baking lists ${ing.ka}, so 1 US cup is ${fmt(ing.gpc, 4)} g and 1 metric cup about ${fmt(ing.gpc * 250 / US_CUP, 4)} g.`);
  if (usesWeight && ing.value === 'flour') notes.push('Flour weight assumes it is spooned into the cup and levelled; scooping packs it and adds weight.');
  if (usesWeight && (ing.value === 'water' || ing.value === 'milk')) notes.push('King Arthur rounds a cup of liquid to 8 oz (227 g); a level US cup of water (236.6 ml) weighs about 236 g, since water is about 1 g per ml.');
  if (from.value === 'cup_metric' || to.value === 'cup_metric') notes.push('A metric cup (250 ml) is about 6% bigger than a US cup (236.6 ml).');
  return {
    headline: { label: usesWeight ? `${head} (${ing.name.toLowerCase()})` : head, amount: Number(y.toPrecision(12)), display: { text: show(y, to) } },
    gross: null,
    lines,
    summary: `${fmt(x, sig)} ${x === 1 && from !== GRAM ? from.one : from.sym}${from === GRAM || to === GRAM ? ` of ${ing.name.toLowerCase()}` : ''} = ${show(y, to)}.`,
    notes,
    table: { title: from === GRAM ? `${fmt(x, sig)} g of each ingredient as a volume` : `${fmt(x, sig)} ${x === 1 ? from.one : from.sym} of each ingredient in grams`, columns: ['Ingredient', 'Grams', 'US cups', 'Millilitres'], rows },
  };
}
