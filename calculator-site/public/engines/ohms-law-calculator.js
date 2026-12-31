// Ohm's law calculator: from any two of voltage (V), current (I), resistance (R) and power (P), find the other two.
// V = I x R and P = V x I (NIST SP 330: ohm = V/A, volt = W/A). Pure ES module, no imports.

const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const fmt = (n) => {
  if (!Number.isFinite(n)) return '–';
  const a = Math.abs(n);
  if (a !== 0 && (a >= 1e9 || a < 1e-4)) return n.toExponential(4).replace(/\.?0+e/, 'e');
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: 6 }).format(n);
};

const digitsFor = (x) => { const a = Math.abs(x); if (!(a > 0) || a >= 100) return 2; if (a >= 1) return 4; return Math.min(12, 3 - Math.floor(Math.log10(a))); };

const PAIRS = {
  VI: { label: 'Voltage and current', has: ['V', 'I'] },
  VR: { label: 'Voltage and resistance', has: ['V', 'R'] },
  VP: { label: 'Voltage and power', has: ['V', 'P'] },
  IR: { label: 'Current and resistance', has: ['I', 'R'] },
  IP: { label: 'Current and power', has: ['I', 'P'] },
  RP: { label: 'Resistance and power', has: ['R', 'P'] },
};
const I_UNITS = { A: 1, mA: 1e-3, uA: 1e-6 };
const R_UNITS = { ohm: 1, kohm: 1e3, Mohm: 1e6 };
const P_UNITS = { W: 1, mW: 1e-3, kW: 1e3 };
const V_UNITS = { V: 1, mV: 1e-3, kV: 1e3 };
const NAMES = { V: 'Voltage', I: 'Current', R: 'Resistance', P: 'Power' };
const SYM = { V: 'V', I: 'A', R: 'Ω', P: 'W' };

export const META = {
  id: 'ohms-law-calculator',
  category: 'science-and-tech',
  title: "Ohm's Law Calculator: Voltage, Current, Resistance and Power",
  short: "Ohm's law",
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: "Enter any two of voltage, current, resistance and power to find the other two with Ohm's law (V = I x R) and the power law (P = V x I).",
  checked: '2026-12-31',
  sources: [
    { label: 'NIST SP 330 Section 2: SI derived units (ohm = V/A, volt = W/A, watt = J/s)', url: 'https://www.nist.gov/pml/special-publication-330/sp-330-section-2' },
  ],
  assumptions: [
    'The resistance is a plain (ohmic) resistance with direct current, or the RMS values of an AC circuit with a purely resistive load.',
    'Values must be greater than zero; prefixes are converted exactly (1 mA = 0.001 A, 1 kΩ = 1,000 Ω).',
  ],
  method: [
    'Ohm\'s law: voltage = current x resistance (V = I x R).',
    'Power: P = V x I, which also gives P = I² x R and P = V² / R.',
    'From the two values you know, the other two are found by rearranging these, for example I = √(P / R) and V = √(P x R) when you know power and resistance.',
  ],
  faq: [
    { q: 'What current flows through a 220 Ω resistor on 5 V?', a: 'I = V / R = 5 / 220 = 0.0227 A, about 22.7 mA, and the resistor turns 0.114 W into heat.' },
    { q: 'How many amps does a 1,500 W heater draw on 120 V?', a: 'I = P / V = 1,500 / 120 = 12.5 A. On 230 V the same heater draws about 6.5 A.' },
    { q: 'Does Ohm\'s law work for AC?', a: 'Yes for purely resistive loads such as heaters and incandescent lamps, using RMS voltage and current. Motors and electronics also have reactance, so their current and power factor need more than Ohm\'s law.' },
  ],
  guide: "Ohm's law links the three basic quantities of an electric circuit. The voltage across a resistance equals the current through it times the resistance: V = I x R. Power, the rate at which energy is used, is voltage times current: P = V x I. Put the two together and you can find any two of the four values when you know the other two.\n\nChoose which two values you know, type them in and pick their units. Current can be in amps, milliamps or microamps, resistance in ohms, kilohms or megohms, power in watts, milliwatts or kilowatts, and voltage in volts, millivolts or kilovolts. The answer is shown in base units with all four values listed.\n\nA common use is choosing a resistor for an LED or checking whether a resistor's power rating is high enough. A 220 Ω resistor across 5 V passes about 22.7 mA and dissipates about 0.11 W, so a quarter-watt resistor is fine. Another is working out the current a household appliance draws: a 2,000 W kettle on 230 V draws about 8.7 A.\n\nThe formulas hold exactly for resistive loads with direct current, or AC values given as RMS. Motors, transformers and electronic power supplies also have reactance and a power factor, so their real current can be higher than P / V suggests.",
};

export const INPUTS = [
  { id: 'known', label: 'I know', type: 'select', default: 'VR', main: true, options: Object.entries(PAIRS).map(([value, p]) => ({ value, label: p.label })) },
  { id: 'voltage', label: 'Voltage', type: 'number', default: 12, min: 0, step: 0.1, blank: true },
  { id: 'vUnit', label: 'Voltage unit', type: 'select', default: 'V', options: [{ value: 'V', label: 'Volts (V)' }, { value: 'mV', label: 'Millivolts (mV)' }, { value: 'kV', label: 'Kilovolts (kV)' }] },
  { id: 'current', label: 'Current', type: 'number', default: 2, min: 0, step: 0.01, blank: true },
  { id: 'iUnit', label: 'Current unit', type: 'select', default: 'A', options: [{ value: 'A', label: 'Amps (A)' }, { value: 'mA', label: 'Milliamps (mA)' }, { value: 'uA', label: 'Microamps (µA)' }] },
  { id: 'resistance', label: 'Resistance', type: 'number', default: 6, min: 0, step: 0.1, blank: true },
  { id: 'rUnit', label: 'Resistance unit', type: 'select', default: 'ohm', options: [{ value: 'ohm', label: 'Ohms (Ω)' }, { value: 'kohm', label: 'Kilohms (kΩ)' }, { value: 'Mohm', label: 'Megohms (MΩ)' }] },
  { id: 'power', label: 'Power', type: 'number', default: 24, min: 0, step: 0.1, blank: true },
  { id: 'pUnit', label: 'Power unit', type: 'select', default: 'W', options: [{ value: 'W', label: 'Watts (W)' }, { value: 'mW', label: 'Milliwatts (mW)' }, { value: 'kW', label: 'Kilowatts (kW)' }] },
];

const empty = (summary) => ({ headline: { label: 'Result', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const pair = PAIRS[v.known] ? v.known : 'VR';
  const has = PAIRS[pair].has;
  const raw = {
    V: num(v.voltage) * (V_UNITS[v.vUnit] || 1),
    I: num(v.current) * (I_UNITS[v.iUnit] || 1),
    R: num(v.resistance) * (R_UNITS[v.rUnit] || 1),
    P: num(v.power) * (P_UNITS[v.pUnit] || 1),
  };
  for (const k of has) {
    if (!Number.isFinite(raw[k])) return empty(`Enter the ${NAMES[k].toLowerCase()} to work out the other two values.`);
    if (raw[k] <= 0) return empty(`${NAMES[k]} must be greater than zero.`);
    if (raw[k] > 1e15) return empty(`That ${NAMES[k].toLowerCase()} is too large to work with. Check the number.`);
  }
  let { V, I, R, P } = raw;
  switch (pair) {
    case 'VI': R = V / I; P = V * I; break;
    case 'VR': I = V / R; P = V * V / R; break;
    case 'VP': I = P / V; R = V * V / P; break;
    case 'IR': V = I * R; P = I * I * R; break;
    case 'IP': V = P / I; R = P / (I * I); break;
    default: V = Math.sqrt(P * R); I = Math.sqrt(P / R); break; // RP
  }
  const vals = { V, I, R, P };
  if (![V, I, R, P].every((x) => Number.isFinite(x) && x > 0)) return empty('Those values are too extreme to work with. Check the numbers and units.');
  const missing = ['V', 'I', 'R', 'P'].filter((k) => !has.includes(k));
  const lines = ['V', 'I', 'R', 'P'].map((k) => ({ id: k === 'V' ? 'voltage' : k === 'I' ? 'current' : k === 'R' ? 'resistance' : 'power', label: NAMES[k] + (has.includes(k) ? ' (given)' : ''), amount: vals[k], kind: 'info', unit: SYM[k] }));
  if (I < 1) lines.push({ id: 'current_ma', label: 'Current in milliamps', amount: I * 1000, kind: 'info', unit: 'mA' });
  if (R >= 1000) lines.push({ id: 'resistance_k', label: 'Resistance in kilohms', amount: R / 1000, kind: 'info', unit: 'kΩ' });
  const h = missing[0];
  return {
    headline: { label: NAMES[h], amount: vals[h], display: { amount: vals[h], unit: SYM[h], digits: digitsFor(vals[h]) } },
    gross: null,
    lines,
    summary: `With ${fmt(vals[has[0]])} ${SYM[has[0]]} and ${fmt(vals[has[1]])} ${SYM[has[1]]}: ${NAMES[missing[0]].toLowerCase()} is ${fmt(vals[missing[0]])} ${SYM[missing[0]]} and ${NAMES[missing[1]].toLowerCase()} is ${fmt(vals[missing[1]])} ${SYM[missing[1]]}.`,
    notes: [],
  };
}
