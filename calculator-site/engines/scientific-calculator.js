// Scientific calculator: a hand-written recursive-descent parser (never eval or Function) for typed expressions.
// Pure ES module, no imports.

const MAX_LEN = 500;     // characters
const MAX_DEPTH = 100;   // bracket / operator nesting
const MAX_STEPS = 60;    // rows in the worked-steps table

export const META = {
  id: 'scientific-calculator',
  category: 'math',
  title: 'Scientific Calculator (Type Any Expression)',
  short: 'Scientific calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Type an expression with powers, roots, trig, logs and factorials. See the answer, how it was read and each step, in degrees or radians.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Precedence (order of operations, unary minus)', url: 'https://mathworld.wolfram.com/Precedence.html' },
    { label: 'Wolfram MathWorld: Power Tower (powers are grouped from the right)', url: 'https://mathworld.wolfram.com/PowerTower.html' },
    { label: 'Wolfram MathWorld: Factorial', url: 'https://mathworld.wolfram.com/Factorial.html' },
    { label: 'NIST Digital Library of Mathematical Functions §4.17: exact values of trigonometric functions', url: 'https://dlmf.nist.gov/4.17' },
  ],
  assumptions: [
    'Order of operations: brackets, then factorial and percent, then powers, then multiplication and division, then addition and subtraction (MathWorld).',
    'Powers group from the right, so 2^3^2 = 2^9 = 512, and a leading minus applies after the power, so -2^2 = -4.',
    'Multiplication written without a sign (2pi, 3(4+1)) counts the same as ×, worked left to right, so 1/2pi means (1/2) × π. Check the "Expression as read" line.',
    'x% means x divided by 100, so 50% = 0.5 and 200 × 15% = 30.',
    'log is base 10, ln is base e, log2 is base 2. round rounds halves away from zero (2.5 to 3, -2.5 to -3).',
    'Factorial is for whole numbers from 0 to 170; larger factorials are beyond ordinary double-precision numbers.',
    'Results are shown to 12 significant digits. Differences smaller than about 1 part in 10^13 of the numbers being added or subtracted are shown as 0, and sin, cos and tan give exact 0, ±1/2 and ±1 at whole multiples of 30° and 90°.',
  ],
  method: [
    'The expression is split into numbers, names, operators and brackets, and checked for unknown names.',
    'It is read into a tree following the order of operations, and any missing closing brackets at the end are added.',
    'Each operation is worked out in turn, innermost first, and listed as a step.',
    'In degrees mode, trig functions convert 180° to π radians, and inverse trig functions return degrees.',
    'The answer is rounded to 12 significant digits for display, which removes binary floating-point noise such as 0.1 + 0.2 = 0.30000000000000004.',
  ],
  faq: [
    { q: 'Why is -3^2 equal to -9 and not 9?', a: 'By the standard order of operations the power is done before the minus sign, so -3^2 = -(3^2) = -9. Type (-3)^2 to square minus three and get 9.' },
    { q: 'How do I switch between degrees and radians?', a: 'Use the "Angles in" option. It changes how sin, cos and tan read their input and what asin, acos and atan return. Hyperbolic functions (sinh, cosh, tanh) always use plain numbers.' },
    { q: 'What does 2pi or 3(4+1) mean?', a: 'A number written next to a name or bracket is multiplied by it, so 2pi = 2 × π and 3(4+1) = 15. The "Expression as read" line shows the multiplication signs the calculator added.' },
    { q: 'Why does the calculator show 0.3 for 0.1 + 0.2?', a: 'Computers store decimals in binary, so 0.1 + 0.2 is really 0.30000000000000004. The calculator rounds to 12 significant digits, which gives the answer you expect without hiding any real digits.' },
  ],
  guide: 'Type a calculation the way you would write it on paper, for example 2(3+4)^2, sqrt(2)/2 or 5! / (2! 3!). Use + - * / and ^ for powers, ! for factorial and % for percent. You can also type × ÷ and √. Names include pi, e, sqrt, cbrt, abs, sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, ln, log (base 10), log2, exp, round, floor and ceil.\n\nThe calculator follows the usual order of operations: brackets first, then factorial and percent, then powers, then multiplication and division, then addition and subtraction. Powers stack from the top down, so 2^3^2 is 2^9. A minus sign at the front applies after the power, so -2^2 is -4. Write (-2)^2 if you mean the square of minus two.\n\nBefore the answer you see the expression as the calculator read it, with every multiplication sign and grouping bracket shown. If that line is not what you meant, add brackets. The worked steps list each operation in the order it was done.\n\nAngles are in degrees unless you choose radians. In degrees, sin(30) is 0.5 and sin(180) is exactly 0. Answers show 12 significant digits, which hides the tiny rounding errors every computer makes with decimals but keeps every digit that matters.',
};

export const INPUTS = [
  { id: 'expr', label: 'Expression', type: 'text', default: '2(3+4)^2', placeholder: 'e.g. 2(3+4)^2 or sin(30) + sqrt(2)', main: true },
  { id: 'angle', label: 'Angles in', type: 'select', default: 'deg', options: [{ value: 'deg', label: 'Degrees' }, { value: 'rad', label: 'Radians' }] },
];

// ---------- number display ----------
export function fmtNum(x) {
  if (!Number.isFinite(x)) return String(x);
  if (x === 0 || Object.is(x, -0)) return '0';
  const r = Number(x.toPrecision(12));
  if (r === 0) return '0';
  const a = Math.abs(r);
  if (a >= 1e15 || a < 1e-6) {
    const [m, e] = r.toExponential(11).split('e');
    const mm = m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m;
    return `${mm.replace("-", "−")} × 10^${Number(e)}`;
  }
  return String(r).replace('-', '−');
}

// ---------- tokenizer ----------
const FUNCS = {
  sqrt: 'sqrt', cbrt: 'cbrt', abs: 'abs', sin: 'sin', cos: 'cos', tan: 'tan', asin: 'asin', acos: 'acos', atan: 'atan',
  arcsin: 'asin', arccos: 'acos', arctan: 'atan', sinh: 'sinh', cosh: 'cosh', tanh: 'tanh', ln: 'ln', log: 'log', log10: 'log',
  log2: 'log2', exp: 'exp', round: 'round', floor: 'floor', ceil: 'ceil',
};
const CONSTS = { pi: Math.PI, e: Math.E };
const NAMES = [...Object.keys(FUNCS), ...Object.keys(CONSTS)].sort((a, b) => b.length - a.length);

class CalcError extends Error {}
const fail = (m) => { throw new CalcError(m); };

function splitName(word) {
  // Known name as a whole, or a run of known names written together (e.g. "pie" = pi × e).
  const lw = word.toLowerCase();
  if (FUNCS[lw] || lw in CONSTS) return [lw];
  const out = [];
  let i = 0;
  while (i < lw.length) {
    const n = NAMES.find((k) => lw.startsWith(k, i));
    if (!n) fail(`"${word}" is not a name this calculator knows. Try pi, e, sqrt, sin, cos, tan, ln, log and so on.`);
    out.push(n); i += n.length;
  }
  return out;
}

function tokenize(s) {
  const toks = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < s.length && /[0-9]/.test(s[j])) j++;
      if (s[j] === '.') { j++; while (j < s.length && /[0-9]/.test(s[j])) j++; }
      const body = s.slice(i, j);
      if (body === '.' || (body.match(/\./g) || []).length > 1) fail(`"${body}" is not a number.`);
      if (s[j] === '.') fail('A number has more than one decimal point.');
      // exponent: 1.5e3 or 2E-4 (only when digits follow the e)
      let k = j;
      if ((s[k] === 'e' || s[k] === 'E') && (/[0-9]/.test(s[k + 1] || '') || (/[+\-]/.test(s[k + 1] || '') && /[0-9]/.test(s[k + 2] || '')))) {
        k += 2; while (k < s.length && /[0-9]/.test(s[k])) k++;
        j = k;
      }
      const text = s.slice(i, j);
      const v = Number(text);
      if (!Number.isFinite(v)) fail(`${text} is too large a number.`);
      toks.push({ t: 'num', v, text });
      i = j; continue;
    }
    if (/[A-Za-zπ]/.test(ch)) {
      if (ch === 'π') { toks.push({ t: 'name', v: 'pi' }); i++; continue; }
      let j = i;
      while (j < s.length && /[A-Za-z]/.test(s[j])) j++;
      let word = s.slice(i, j);
      // log2 and log10 are names when the 2 or 10 is not followed by another digit (log25 = log(25), log2(8) = 3)
      if (/log$/i.test(word)) {
        const m = /^(10|2)(?![0-9])/.exec(s.slice(j));
        if (m) { word += m[1]; j += m[1].length; }
      }
      for (const n of splitName(word)) toks.push({ t: 'name', v: n });
      i = j; continue;
    }
    const map = { '+': '+', '-': '-', '−': '-', '–': '-', '*': '*', '×': '*', '·': '*', '/': '/', '÷': '/', '^': '^', '(': '(', ')': ')', '[': '(', ']': ')', '!': '!', '%': '%', '√': '√' };
    if (map[ch]) { toks.push({ t: 'op', v: map[ch] }); i++; continue; }
    if (ch === ',') fail('Commas are not used here. Type 1234.5 rather than 1,234.5, and give each function one input.');
    if (ch === '=') fail('Leave out the = sign; just type the expression.');
    fail(`The character "${ch}" is not something this calculator understands.`);
  }
  // ** as power
  const out = [];
  for (let k = 0; k < toks.length; k++) {
    if (toks[k].t === 'op' && toks[k].v === '*' && toks[k + 1] && toks[k + 1].t === 'op' && toks[k + 1].v === '*') { out.push({ t: 'op', v: '^' }); k++; } else out.push(toks[k]);
  }
  return out;
}

// ---------- parser (recursive descent) ----------
// expr    := term (('+'|'-') term)*
// term    := unary (('*'|'/') unary | <implicit ×> unary)*
// unary   := ('-'|'+') unary | power
// power   := postfix ('^' unary)?          (right-associative, exponent may start with a minus)
// postfix := primary ('!'|'%')*
// primary := number | constant | func '(' expr ')' | func postfix | '√' postfix | '(' expr ')'
function parse(tokens) {
  let p = 0, depth = 0, autoClosed = 0;
  const peek = () => tokens[p];
  const isOp = (v) => peek() && peek().t === 'op' && peek().v === v;
  const enter = () => { if (++depth > MAX_DEPTH) fail(`The expression is nested more than ${MAX_DEPTH} levels deep.`); };
  const startsPrimary = (tk) => tk && (tk.t === 'num' || tk.t === 'name' || (tk.t === 'op' && (tk.v === '(' || tk.v === '√')));

  function expr() {
    enter();
    let n = term();
    while (isOp('+') || isOp('-')) { const op = tokens[p++].v; n = { k: 'bin', op, a: n, b: term() }; }
    depth--; return n;
  }
  function term() {
    let n = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) { const op = tokens[p++].v; n = { k: 'bin', op, a: n, b: unary() }; continue; }
      if (startsPrimary(peek())) {
        if (peek().t === 'num' && lastWasNumber(n)) fail(`Two numbers are next to each other near "${peek().text}". Add an operator between them.`);
        n = { k: 'bin', op: '*', a: n, b: unary(), implicit: true }; continue;
      }
      return n;
    }
  }
  function lastWasNumber(n) { while (n.k === 'bin' && n.implicit) n = n.b; return n.k === 'num'; }
  function unary() {
    if (isOp('-')) { p++; enter(); const n = { k: 'neg', a: unary() }; depth--; return n; }
    if (isOp('+')) { p++; return unary(); }
    return power();
  }
  function power() {
    const base = postfix();
    if (isOp('^')) { p++; enter(); const n = { k: 'pow', a: base, b: unary() }; depth--; return n; }
    return base;
  }
  function postfix() {
    let n = primary();
    while (isOp('!') || isOp('%')) { const op = tokens[p++].v; n = { k: op === '!' ? 'fact' : 'pct', a: n }; }
    return n;
  }
  function closeParen() {
    if (isOp(')')) { p++; return; }
    if (p >= tokens.length) { autoClosed++; return; }
    fail('A closing bracket ")" is missing or something unexpected follows.');
  }
  function primary() {
    const tk = peek();
    if (!tk) fail('The expression ends too soon. Something is missing after the last operator.');
    if (tk.t === 'num') { p++; return { k: 'num', v: tk.v, text: tk.text }; }
    if (tk.t === 'name') {
      p++;
      if (tk.v in CONSTS && !FUNCS[tk.v]) return { k: 'const', name: tk.v };
      const fn = FUNCS[tk.v];
      enter();
      let arg;
      if (isOp('(')) { p++; if (isOp(')')) fail(`${tk.v}() needs a number inside the brackets.`); arg = expr(); closeParen(); }
      else if (startsPrimary(peek())) arg = postfix();
      else fail(`${tk.v} needs an input, e.g. ${tk.v}(2).`);
      depth--;
      return { k: 'fn', fn, a: arg };
    }
    if (tk.t === 'op' && tk.v === '√') {
      p++; if (!startsPrimary(peek())) fail('√ needs a number after it, e.g. √2 or √(8+1).');
      enter(); const n = { k: 'fn', fn: 'sqrt', a: postfix() }; depth--; return n;
    }
    if (tk.t === 'op' && tk.v === '(') {
      p++; if (isOp(')')) fail('There is an empty pair of brackets.');
      const n = expr(); closeParen(); return { k: 'group', a: n };
    }
    if (tk.t === 'op' && tk.v === ')') fail('There is a closing bracket ")" without a matching "(".');
    const sym = { '*': '×', '/': '÷', '^': '^', '!': '!', '%': '%' }[tk.v] || tk.v;
    fail(`"${sym}" needs a number before it.`);
  }
  if (!tokens.length) fail('Type an expression, for example 2(3+4)^2.');
  const tree = expr();
  if (p < tokens.length) {
    const tk = tokens[p];
    if (tk.t === 'op' && tk.v === ')') fail('There is a closing bracket ")" without a matching "(".');
    fail('Something unexpected follows the expression.');
  }
  return { tree, autoClosed };
}

// ---------- printing the expression as read ----------
const PREC = { bin: (n) => (n.op === '+' || n.op === '-' ? 1 : 2), neg: () => 3, pow: () => 4, fact: () => 5, pct: () => 5, num: () => 6, const: () => 6, fn: () => 6, group: () => 6 };
const prec = (n) => PREC[n.k](n);
const unwrap = (n) => (n.k === 'group' ? unwrap(n.a) : n);
const FN_SHOW = { log: 'log', ln: 'ln' };
function show(n0) {
  const n = unwrap(n0);
  const wrap = (c, need) => (need ? `(${show(c)})` : show(c));
  switch (n.k) {
    case 'num': return fmtNum(n.v);
    case 'const': return n.name === 'pi' ? 'π' : 'e';
    case 'fn': return `${FN_SHOW[n.fn] || n.fn}(${show(n.a)})`;
    case 'neg': return `−${wrap(n.a, prec(unwrap(n.a)) < 5)}`;
    case 'fact': return `${wrap(n.a, prec(unwrap(n.a)) < 6)}!`;
    case 'pct': return `${wrap(n.a, prec(unwrap(n.a)) < 6)}%`;
    case 'pow': return `${wrap(n.a, prec(unwrap(n.a)) <= 5)}^${wrap(n.b, prec(unwrap(n.b)) < 5)}`;
    case 'bin': {
      const p = prec(n); const sym = { '+': ' + ', '-': ' − ', '*': ' × ', '/': ' ÷ ' }[n.op];
      return `${wrap(n.a, prec(unwrap(n.a)) < p)}${sym}${wrap(n.b, prec(unwrap(n.b)) <= p)}`;
    }
    default: return '?';
  }
}

// ---------- evaluation ----------
const EXACT_DEG = { sin: { 0: 0, 30: 0.5, 90: 1, 150: 0.5, 180: 0, 210: -0.5, 270: -1, 330: -0.5 }, cos: { 0: 1, 60: 0.5, 90: 0, 120: -0.5, 180: -1, 240: -0.5, 270: 0, 300: 0.5 } };
function trig(fn, x, deg) {
  if (deg) {
    const r = ((x % 360) + 360) % 360;
    if (Number.isInteger(r)) {
      if (fn === 'tan') {
        if (r === 90 || r === 270) fail(`tan is undefined at ${fmtNum(x)}° (cos is 0 there).`);
        if (r % 180 === 0) return 0;
        if (r % 180 === 45) return 1;
        if (r % 180 === 135) return -1;
      } else if (r in EXACT_DEG[fn]) return EXACT_DEG[fn][r];
    }
    x = x * Math.PI / 180;
  } else {
    // radians: exact values at whole multiples of π/2 (so sin(pi) = 0)
    const q = x / (Math.PI / 2), k = Math.round(q);
    if (k !== 0 && Math.abs(q - k) <= 8 * Number.EPSILON * Math.abs(k)) {
      const m = ((k % 4) + 4) % 4;
      if (fn === 'sin') return [0, 1, 0, -1][m];
      if (fn === 'cos') return [1, 0, -1, 0][m];
      if (m % 2 === 1) fail('tan is undefined at odd multiples of π/2 (cos is 0 there).');
      return 0;
    }
  }
  return Math[fn](x);
}

function evaluate(tree, deg) {
  const steps = [];
  let stepsCut = false;
  const step = (txt) => { if (steps.length < MAX_STEPS) steps.push(txt); else stepsCut = true; };
  const finite = (v, what) => { if (Number.isNaN(v)) fail(`${what} has no real-number answer.`); if (!Number.isFinite(v)) fail(`${what} is too large to show (over about 1.8 × 10^308).`); return v; };
  function ev(n0) {
    const n = unwrap(n0);
    switch (n.k) {
      case 'num': return n.v;
      case 'const': return CONSTS[n.name];
      case 'neg': { const a = ev(n.a); return a === 0 ? 0 : -a; }
      case 'pct': { const a = ev(n.a); const r = a / 100; step(`${fmtNum(a)}% = ${fmtNum(a)} ÷ 100 = ${fmtNum(r)}`); return r; }
      case 'fact': {
        const a = ev(n.a);
        if (!(a >= 0) || !Number.isInteger(a)) fail(`Factorial needs a whole number 0 or more; got ${fmtNum(a)}.`);
        if (a > 170) fail(`${fmtNum(a)}! is too large to show (170! is the largest).`);
        let r = 1; for (let i = 2; i <= a; i++) r *= i;
        step(`${fmtNum(a)}! = ${a <= 6 ? (a < 2 ? '1' : Array.from({ length: a }, (_, i) => a - i).join(' × ')) : `${a} × ${a - 1} × … × 1`} = ${fmtNum(r)}`);
        return r;
      }
      case 'pow': {
        const a = ev(n.a), b = ev(n.b);
        if (a === 0 && b < 0) fail('0 raised to a negative power means dividing by zero.');
        if (a < 0 && !Number.isInteger(b)) fail(`A negative number to a fractional power (${fmtNum(a)}^${fmtNum(b)}) has no real answer. For a cube root use cbrt().`);
        const r = finite(Math.pow(a, b), `${fmtNum(a)}^${fmtNum(b)}`);
        step(`${fmtNum(a)}^${fmtNum(b)} = ${fmtNum(r)}`); return r;
      }
      case 'bin': {
        const a = ev(n.a), b = ev(n.b);
        let r;
        if (n.op === '+' || n.op === '-') {
          r = n.op === '+' ? a + b : a - b;
          if (Math.abs(r) < 1e-13 * Math.max(Math.abs(a), Math.abs(b))) r = 0; // floating-point noise
        } else if (n.op === '*') r = a * b;
        else { if (b === 0) fail('Dividing by zero has no answer.'); r = a / b; }
        r = finite(r, 'The result');
        step(`${fmtNum(a)} ${{ '+': '+', '-': '−', '*': '×', '/': '÷' }[n.op]} ${fmtNum(b)} = ${fmtNum(r)}`);
        return r;
      }
      case 'fn': {
        const a = ev(n.a); let r;
        const f = n.fn;
        if (f === 'sin' || f === 'cos' || f === 'tan') r = trig(f, a, deg);
        else if (f === 'asin' || f === 'acos') {
          if (a < -1 || a > 1) fail(`${f} needs a number from −1 to 1; got ${fmtNum(a)}.`);
          r = Math[f](a); if (deg) r = r * 180 / Math.PI;
        } else if (f === 'atan') { r = Math.atan(a); if (deg) r = r * 180 / Math.PI; }
        else if (f === 'sqrt') { if (a < 0) fail(`The square root of a negative number (${fmtNum(a)}) is not a real number.`); r = Math.sqrt(a); }
        else if (f === 'cbrt') r = Math.cbrt(a);
        else if (f === 'abs') r = Math.abs(a);
        else if (f === 'ln' || f === 'log' || f === 'log2') {
          if (a <= 0) fail(`${f} needs a number above 0; got ${fmtNum(a)}.`);
          r = f === 'ln' ? Math.log(a) : f === 'log' ? Math.log10(a) : Math.log2(a);
        } else if (f === 'exp') r = Math.exp(a);
        else if (f === 'sinh' || f === 'cosh' || f === 'tanh') r = Math[f](a);
        else if (f === 'round') r = Math.sign(a) * Math.round(Math.abs(a));
        else if (f === 'floor') r = Math.floor(a);
        else if (f === 'ceil') r = Math.ceil(a);
        if (Object.is(r, -0)) r = 0;
        r = finite(r, `${f}(${fmtNum(a)})`);
        const unitIn = deg && (f === 'sin' || f === 'cos' || f === 'tan') ? '°' : '';
        const unitOut = deg && (f === 'asin' || f === 'acos' || f === 'atan') ? '°' : '';
        step(`${FN_SHOW[f] || f}(${fmtNum(a)}${unitIn}) = ${fmtNum(r)}${unitOut}`);
        return r;
      }
      default: fail('Could not read the expression.');
    }
  }
  return { value: ev(tree), steps, stepsCut };
}

export function evaluateExpression(src, angle = 'deg') {
  const s = String(src ?? '').trim();
  if (!s) return { ok: false, error: 'Type an expression, for example 2(3+4)^2.' };
  if (s.length > MAX_LEN) return { ok: false, error: `The expression is longer than ${MAX_LEN} characters. Split it into smaller parts.` };
  try {
    const { tree, autoClosed } = parse(tokenize(s));
    const read = show(tree);
    const { value, steps, stepsCut } = evaluate(tree, angle !== 'rad');
    return { ok: true, value, read, steps, stepsCut, autoClosed };
  } catch (e) {
    if (e instanceof CalcError) return { ok: false, error: e.message };
    if (e instanceof RangeError) return { ok: false, error: 'The expression is too deeply nested to work out.' };
    return { ok: false, error: 'Could not work out that expression.' };
  }
}

export function calculate(v) {
  const angle = v.angle === 'rad' ? 'rad' : 'deg';
  const r = evaluateExpression(v.expr, angle);
  if (!r.ok) {
    return { headline: { label: 'Answer', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: r.error, notes: [] };
  }
  const ans = fmtNum(r.value);
  const notes = [];
  if (r.autoClosed) notes.push(`Added ${r.autoClosed} missing closing bracket${r.autoClosed > 1 ? 's' : ''} at the end.`);
  if (r.stepsCut) notes.push(`Only the first ${MAX_STEPS} steps are listed.`);
  const usesAngles = /\b(a?sin|a?cos|a?tan|arc(sin|cos|tan))\b/i.test(String(v.expr));
  if (usesAngles) notes.push(angle === 'deg' ? 'Angles are in degrees.' : 'Angles are in radians.');
  const full = Number(r.value.toPrecision(15));
  const lines = [
    { id: 'read', label: 'Expression as read', amount: 0, kind: 'info', text: r.read },
    { id: 'answer', label: 'Answer', amount: 0, kind: 'info', text: ans },
  ];
  if (String(full) !== String(Number(r.value.toPrecision(12))) && Math.abs(full) < 1e15 && Math.abs(full) >= 1e-6) lines.push({ id: 'more', label: 'To 15 significant digits', amount: 0, kind: 'info', text: String(full).replace('-', '−') });
  return {
    headline: { label: 'Answer', amount: Number(r.value.toPrecision(12)), display: { text: ans } },
    gross: null,
    lines,
    summary: `${r.read} = ${ans}`,
    notes,
    table: r.steps.length > 1 ? { title: 'Worked steps', columns: ['Step', 'Working'], rows: r.steps.map((s, i) => [String(i + 1), s]) } : undefined,
  };
}
