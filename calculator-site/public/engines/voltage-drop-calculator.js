// Voltage drop calculator: copper or aluminium conductors by AWG/kcmil (with mm²) using the DC resistance at 75 °C
// from NEC (NFPA 70) Chapter 9 Table 8, for DC, single-phase and three-phase circuits. Pure ES module, no imports.

// NEC Chapter 9 Table 8 (2017 text as opened): size, mm², circular mils, DC resistance at 75 °C in ohm per 1,000 ft.
// cuS/alS = stranded; cuSolid/alSolid only exist for 18-8 AWG.
const TABLE8 = [
  ['18', 0.823, 1620, 7.95, 13.1, 7.77, 12.8],
  ['16', 1.31, 2580, 4.99, 8.21, 4.89, 8.05],
  ['14', 2.08, 4110, 3.14, 5.17, 3.07, 5.06],
  ['12', 3.31, 6530, 1.98, 3.25, 1.93, 3.18],
  ['10', 5.261, 10380, 1.24, 2.04, 1.21, 2.00],
  ['8', 8.367, 16510, 0.778, 1.28, 0.764, 1.26],
  ['6', 13.30, 26240, 0.491, 0.808],
  ['4', 21.15, 41740, 0.308, 0.508],
  ['3', 26.67, 52620, 0.245, 0.403],
  ['2', 33.62, 66360, 0.194, 0.319],
  ['1', 42.41, 83690, 0.154, 0.253],
  ['1/0', 53.49, 105600, 0.122, 0.201],
  ['2/0', 67.43, 133100, 0.0967, 0.159],
  ['3/0', 85.01, 167800, 0.0766, 0.126],
  ['4/0', 107.2, 211600, 0.0608, 0.100],
  ['250', 127, 250000, 0.0515, 0.0847],
  ['300', 152, 300000, 0.0429, 0.0707],
  ['350', 177, 350000, 0.0367, 0.0605],
  ['400', 203, 400000, 0.0321, 0.0529],
  ['500', 253, 500000, 0.0258, 0.0424],
  ['600', 304, 600000, 0.0214, 0.0353],
  ['700', 355, 700000, 0.0184, 0.0303],
  ['750', 380, 750000, 0.0171, 0.0282],
  ['800', 405, 800000, 0.0161, 0.0265],
  ['900', 456, 900000, 0.0143, 0.0235],
  ['1000', 507, 1000000, 0.0129, 0.0212],
  ['1250', 633, 1250000, 0.0103, 0.0169],
  ['1500', 760, 1500000, 0.00858, 0.0141],
  ['1750', 887, 1750000, 0.00735, 0.0121],
  ['2000', 1013, 2000000, 0.00643, 0.0106],
].map(([size, mm2, cmil, cuS, alS, cuSolid, alSolid]) => ({ size, mm2, cmil, cuS, alS, cuSolid, alSolid }));
const sizeName = (s) => (/^\d+$/.test(s) && Number(s) >= 250 ? `${s} kcmil` : `${s} AWG`);
const ALPHA = { cu: 0.00323, al: 0.00330 }; // Table 8 Note 2, at 75 °C
const K = { cu: 12.9, al: 21.2 }; // ohm-cmil/ft at 75 °C, used only for a custom mm² size (Mike Holt K values)
const CMIL_PER_MM2 = 1 / (Math.PI / 4 * 0.0254 * 0.0254); // 1 cmil = area of a 0.001 in (0.0254 mm) circle
const FT_PER_M = 1 / 0.3048;

const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const f = (n, d = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);

export const META = {
  id: 'voltage-drop-calculator',
  category: 'science-and-tech',
  title: 'Voltage Drop Calculator (NEC Chapter 9 Table 8, AWG and mm²)',
  short: 'Voltage drop',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Voltage drop and % drop for copper or aluminum wire by AWG, kcmil or mm², DC, single or three phase, using NEC Chapter 9 Table 8 resistance.',
  checked: '2026-12-31',
  sources: [
    { label: 'NFPA 70 (NEC 2017) Chapter 9 Table 8 Conductor Properties, DC resistance at 75 °C, and Note 2 temperature coefficients (course copy)', url: 'https://www.lorisweb.com/CMGT235/DIS26/Chapter%209%20NEC%202017.pdf' },
    { label: 'Chapter 9 Table 8 abbreviated copy (cross-check of the stranded values)', url: 'https://ohiocertificate.com/wp-content/uploads/2022/05/Chapter-9-Table-8-Abreviated.pdf' },
    { label: 'Mike Holt: Voltage drop calculations (formulas, K = 12.9 copper and 21.2 aluminum, worked examples)', url: 'https://www.mikeholt.com/technical-voltage-drop-calculations-part-one.php' },
    { label: 'EE Power: NEC basics, voltage drop in branch circuits and feeders (210.19(A) and 215.2(A)(1) informational notes)', url: 'https://eepower.com/technical-articles/national-electrical-code-basics-computing-voltage-drop-in-branch-circuits-and-feeders-part-1/' },
  ],
  assumptions: [
    'Resistance is the DC resistance at 75 °C from NEC Chapter 9 Table 8 (uncoated copper or aluminum); a different conductor temperature uses Table 8 Note 2: R2 = R1 x [1 + alpha x (T2 - 75)], alpha 0.00323 for copper and 0.00330 for aluminum.',
    'Wire is stranded unless you choose solid; Table 8 lists solid wire only for 18 to 8 AWG, so larger sizes always use the stranded figure.',
    'DC resistance ignores the reactance of AC circuits. For AC conductors larger than about 1/0 AWG, or in steel conduit, the real drop can be higher; NEC Chapter 9 Table 9 gives AC impedance.',
    'A custom size in mm² is estimated with K = 12.9 (copper) or 21.2 (aluminum) ohm-circular mils per foot at 75 °C, and 1 mm² = 1,973.5 circular mils; it is not an IEC 60228 table value.',
    'Three-phase results are line-to-line for a balanced load.',
  ],
  method: [
    'Look up the conductor resistance R per 1,000 ft in NEC Chapter 9 Table 8 for the size and metal chosen.',
    'Single-phase or DC: drop = 2 x R x current x one-way length (ft) / 1,000, because the current goes out and back.',
    'Three-phase: drop = 1.732 x R x current x one-way length (ft) / 1,000.',
    'Percent drop = drop / supply voltage x 100. The NEC informational notes suggest no more than 3% on a branch circuit or feeder and 5% in total.',
  ],
  faq: [
    { q: 'What voltage drop does the NEC allow?', a: 'For most circuits the NEC only recommends limits, in informational notes to 210.19(A) and 215.2(A)(1): about 3% on a branch circuit or feeder and 5% for feeder plus branch circuit together. They are advice, not enforceable rules, though some local codes and energy codes adopt them.' },
    { q: 'What is the voltage drop on 100 ft of 12 AWG copper at 16 A on 120 V?', a: 'Using Table 8 (1.98 ohm per 1,000 ft): 2 x 1.98 x 16 x 100 / 1,000 = 6.34 V, or 5.3%. That is over 3%. 10 AWG brings it to 3.97 V (3.3%) and 8 AWG to 2.49 V (2.1%).' },
    { q: 'Is the length one-way or round trip?', a: 'Enter the one-way distance from the panel to the load. The calculator doubles it for single-phase and DC circuits, and uses 1.732 for three-phase.' },
    { q: 'Why is aluminum wire bigger for the same job?', a: 'Aluminum has about 1.6 times the resistance of copper of the same size, so you usually need one or two sizes larger to keep the same voltage drop.' },
  ],
  guide: 'Every wire has a little resistance, so some of the supply voltage is lost along the run before it reaches the load. Long runs, small wire and high current all make the loss larger. Too much voltage drop makes motors run hot, lights dim and electronics misbehave, and it wastes energy as heat in the wire.\n\nThis calculator uses the DC resistance values in NEC Chapter 9 Table 8, which are given in ohms per 1,000 feet at a conductor temperature of 75 °C. Choose copper or aluminum and the wire size in AWG or kcmil; the metric area in mm² is shown next to each size. For a metric cable size not in the table, choose the custom mm² option and the resistance is estimated from the cross-sectional area.\n\nFor a single-phase or DC circuit the drop is 2 x R x I x L / 1,000, with L the one-way length in feet, because current flows out on one conductor and back on the other. For a balanced three-phase circuit the factor is 1.732 (the square root of 3) instead of 2. Lengths in metres are converted to feet.\n\nThe NEC informational notes recommend sizing conductors so the drop is no more than 3% on a branch circuit or feeder and 5% overall. The result shows the drop in volts and percent, the voltage left at the load, the power lost in the wire and the smallest size of the same metal that would stay within 3%. These are recommendations, not code requirements, and the calculation ignores AC reactance, so check NEC Table 9 for large AC conductors.',
};

export const INPUTS = [
  { id: 'current', label: 'Load current (amps)', type: 'number', default: 20, min: 0, step: 0.1, main: true },
  { id: 'voltage', label: 'Supply voltage (volts)', type: 'number', default: 120, min: 0, step: 1, required: true },
  { id: 'length', label: 'One-way length', type: 'number', default: 100, min: 0, step: 1, required: true },
  { id: 'lengthUnit', label: 'Length is in', type: 'select', default: 'ft', options: [{ value: 'ft', label: 'Feet' }, { value: 'm', label: 'Metres' }] },
  { id: 'system', label: 'Circuit', type: 'select', default: '1ph', options: [{ value: '1ph', label: 'Single-phase (2 wires)' }, { value: 'dc', label: 'DC (2 wires)' }, { value: '3ph', label: 'Three-phase (balanced)' }] },
  { id: 'material', label: 'Conductor', type: 'select', default: 'cu', options: [{ value: 'cu', label: 'Copper' }, { value: 'al', label: 'Aluminum' }] },
  { id: 'size', label: 'Wire size', type: 'select', default: '12', options: [...TABLE8.map((r) => ({ value: r.size, label: `${sizeName(r.size)} (${r.mm2} mm²)` })), { value: 'mm2', label: 'Custom size in mm² (estimate)' }] },
  { id: 'mm2', label: 'Custom size (mm²)', type: 'number', default: 2.5, min: 0, step: 0.5, blank: true },
  { id: 'stranding', label: 'Stranding', type: 'select', default: 'stranded', advanced: true, options: [{ value: 'stranded', label: 'Stranded' }, { value: 'solid', label: 'Solid (18-8 AWG only)' }] },
  { id: 'temp', label: 'Conductor temperature (°C)', type: 'number', default: 75, min: -40, max: 150, step: 1, advanced: true, help: 'Table 8 values are at 75 °C.' },
];

const empty = (summary) => ({ headline: { label: 'Voltage drop', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

const rOf = (row, mat, solid) => (solid && row.cuSolid ? (mat === 'al' ? row.alSolid : row.cuSolid) : (mat === 'al' ? row.alS : row.cuS));

export function calculate(v) {
  const I = num(v.current), V = num(v.voltage), L0 = num(v.length);
  if (!Number.isFinite(I)) return empty('Enter the load current in amps.');
  if (!Number.isFinite(V) || V <= 0) return empty('Enter the supply voltage (more than 0 V).');
  if (!Number.isFinite(L0)) return empty('Enter the one-way length of the run.');
  if (I < 0 || L0 < 0) return empty('Current and length cannot be negative.');
  if (I > 1e6 || L0 > 1e7 || V > 1e7) return empty('Those numbers are too large for a wire run. Check them.');
  const mat = v.material === 'al' ? 'al' : 'cu';
  const sys = ['1ph', 'dc', '3ph'].includes(v.system) ? v.system : '1ph';
  const Lft = v.lengthUnit === 'm' ? L0 * FT_PER_M : L0;
  const tRaw = num(v.temp);
  const T = Number.isFinite(tRaw) ? Math.min(150, Math.max(-40, tRaw)) : 75;
  const notes = [];
  if (Number.isFinite(tRaw) && T !== tRaw) notes.push(`Conductor temperature limited to ${T} °C.`);
  let r75, sizeTxt, row = null;
  if (v.size === 'mm2') {
    const a = num(v.mm2);
    if (!(a > 0)) return empty('Enter the custom wire size in mm².');
    if (a > 5000) return empty('That wire size is over 5,000 mm². Check the number.');
    r75 = K[mat] / (a * CMIL_PER_MM2) * 1000;
    sizeTxt = `${f(a, 3)} mm²`;
    notes.push(`Resistance for ${f(a, 3)} mm² estimated from its area (K = ${K[mat]} ohm-cmil/ft); not an NEC table value.`);
  } else {
    row = TABLE8.find((r) => r.size === v.size) || TABLE8.find((r) => r.size === '12');
    const solid = v.stranding === 'solid';
    if (solid && !row.cuSolid) notes.push('Table 8 lists solid wire only up to 8 AWG, so the stranded value is used.');
    r75 = rOf(row, mat, solid);
    sizeTxt = `${sizeName(row.size)}${solid && row.cuSolid ? ' solid' : ''}`;
  }
  const rPerK = r75 * (1 + ALPHA[mat] * (T - 75));
  const factor = sys === '3ph' ? Math.sqrt(3) : 2;
  const vd = factor * rPerK * I * Lft / 1000;
  const pct = vd / V * 100;
  const wires = sys === '3ph' ? 3 : 2;
  const loss = wires * I * I * rPerK * Lft / 1000;
  // Smallest size of the same metal (stranded, Table 8) within 3%.
  let best = null;
  for (const r of TABLE8) { const rr = (mat === 'al' ? r.alS : r.cuS) * (1 + ALPHA[mat] * (T - 75)); if (factor * rr * I * Lft / 1000 / V * 100 <= 3 + 1e-12) { best = r; break; } }
  const matTxt = mat === 'al' ? 'aluminum' : 'copper';
  if (pct > 5) notes.push('Over 5%: above the NEC informational note for feeder plus branch circuit. Consider a larger wire or a shorter run.');
  else if (pct > 3) notes.push('Over 3%: above the NEC informational note for a single branch circuit or feeder (5% total).');
  else notes.push('Within the 3% the NEC informational notes suggest for a branch circuit or feeder (5% for both together).');
  if (sys !== 'dc' && row && (row.cmil >= 105600)) notes.push('For AC in sizes 1/0 AWG and larger, reactance adds to the drop; NEC Chapter 9 Table 9 gives AC impedance.');
  if (vd >= V) notes.push('The drop is as large as the supply voltage: the load would not run. Check the inputs.');
  const lines = [
    { id: 'drop_v', label: 'Voltage drop', amount: vd, kind: 'info', unit: 'V' },
    { id: 'drop_pct', label: 'Voltage drop', amount: pct, kind: 'info', unit: '%' },
    { id: 'load_v', label: 'Voltage at the load', amount: Math.max(0, V - vd), kind: 'info', unit: 'V' },
    { id: 'r_per_k', label: `Resistance per 1,000 ft at ${f(T, 1)} °C`, amount: rPerK, kind: 'info', unit: 'Ω' },
    { id: 'r_per_km', label: 'Resistance per km', amount: rPerK * FT_PER_M, kind: 'info', unit: 'Ω' },
    { id: 'loss_w', label: 'Power lost in the wire', amount: loss, kind: 'info', unit: 'W' },
    { id: 'length_ft', label: 'One-way length', amount: Lft, kind: 'info', unit: 'ft' },
    { id: 'best', label: 'Smallest size for 3% or less', amount: 0, kind: 'info', text: best ? `${sizeName(best.size)} ${matTxt} (${best.mm2} mm²)` : 'None up to 2000 kcmil' },
  ];
  return {
    headline: { label: 'Voltage drop', amount: vd, display: { amount: vd, unit: 'V', digits: 2 } },
    gross: null,
    lines,
    summary: `${sizeTxt} ${matTxt}, ${f(L0, 1)} ${v.lengthUnit === 'm' ? 'm' : 'ft'} one way, ${f(I, 2)} A on ${f(V, 1)} V ${sys === '3ph' ? 'three-phase' : sys === 'dc' ? 'DC' : 'single-phase'}: drop ${f(vd, 2)} V (${f(pct, 2)}%), leaving ${f(Math.max(0, V - vd), 2)} V at the load.`,
    notes,
  };
}
