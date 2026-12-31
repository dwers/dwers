// Matrix calculator for 2x2 and 3x3 matrices typed as rows ('1 2; 3 4'): determinant, inverse, transpose, rank, A + B, A − B
// and A × B. All arithmetic is exact with fractions, so integer (or decimal or fraction) entries give exact answers.
// Pure ES module; it reuses the exact number parser from root-calculator.js.
import { parseExact } from './root-calculator.js';

const txt = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text: String(text) });
const DASH = (label, summary) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
// ---- exact fractions {n, d}, BigInt, d > 0 ----
const babs = (a) => (a < 0n ? -a : a);
const gcd = (a, b) => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
const Z = Q(0n);
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
const div = (a, b) => Q(a.n * b.d, a.d * b.n);
const neg = (a) => Q(-a.n, a.d);
const isZ = (a) => a.n === 0n;
const num = (a) => Number(a.n) / Number(a.d);
function fmtF(x) { if (!Number.isFinite(x)) return '–'; if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); if (e >= 15 || e < -6) return x.toExponential(9).replace(/\.?0+e/, 'e'); return String(Number(x.toPrecision(10))); }
// Exact text: whole number or a/b (a decimal only if the fraction is huge).
function qt(a) {
  if (a.d === 1n) return a.n.toString().length > 30 ? fmtF(num(a)) : a.n.toString();
  const s = `${a.n}/${a.d}`; return s.length > 30 ? fmtF(num(a)) : s;
}
const hasFrac = (M) => M.some((r) => r.some((x) => qt(x).includes('/')));
const mText = (M) => `[${M.map((r) => r.map(qt).join(', ')).join('; ')}]`;
const mDec = (M) => `[${M.map((r) => r.map((x) => fmtF(num(x))).join(', ')).join('; ')}]`;
const mTable = (title, M) => ({ title, columns: ['Row', ...M[0].map((_, j) => `Column ${j + 1}`)], rows: M.map((r, i) => [String(i + 1), ...r.map(qt)]) });

// Parse rows separated by ';' or new lines, entries by spaces or commas.
export function parseMatrix(raw, name) {
  const s = String(raw ?? '').trim().replace(/^\[|\]$/g, '').replace(/\]\s*,?\s*\[/g, ';').replace(/[[\]]/g, '');
  if (!s) return { miss: true };
  const rows = s.split(/\s*[;\n]\s*/).filter((r) => r.trim() !== '');
  const M = [];
  for (const r of rows) {
    const toks = r.trim().split(/[\s,]+/).filter(Boolean);
    const row = [];
    for (const tk of toks) { const p = parseExact(tk); if (p.err) return { err: `${name}: “${tk.slice(0, 20)}” is not a number. Type entries like 2, -1.5 or 3/4.` }; row.push(p.v); }
    M.push(row);
  }
  const n = M.length;
  if (n !== 2 && n !== 3) return { err: `${name} must have 2 or 3 rows separated by semicolons, like 1 2; 3 4. It has ${n}.` };
  if (M.some((r) => r.length !== n)) return { err: `${name} must be square (2x2 or 3x3): each of its ${n} rows needs ${n} numbers.` };
  return { v: M };
}
export function det(M) {
  if (M.length === 2) return sub(mul(M[0][0], M[1][1]), mul(M[0][1], M[1][0]));
  const [a, b, c] = M[0];
  return add(sub(mul(a, sub(mul(M[1][1], M[2][2]), mul(M[1][2], M[2][1]))), mul(b, sub(mul(M[1][0], M[2][2]), mul(M[1][2], M[2][0])))), mul(c, sub(mul(M[1][0], M[2][1]), mul(M[1][1], M[2][0]))));
}
const minor = (M, i, j) => M.filter((_, r) => r !== i).map((row) => row.filter((_, c) => c !== j));
export function adjugate(M) {
  const n = M.length;
  if (n === 2) return [[M[1][1], neg(M[0][1])], [neg(M[1][0]), M[0][0]]];
  const C = M.map((row, i) => row.map((_, j) => { const m = det(minor(M, i, j)); return (i + j) % 2 ? neg(m) : m; }));
  return C[0].map((_, j) => C.map((r) => r[j])); // transpose of the cofactor matrix
}
export const transpose = (M) => M[0].map((_, j) => M.map((r) => r[j]));
export const matMul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => add(s, mul(x, B[k][j])), Z)));
// Row echelon form by Gaussian elimination; returns { rank, R }.
export function echelon(M) {
  const R = M.map((r) => r.slice()); const rows = R.length; const cols = R[0].length; let rank = 0;
  for (let c = 0; c < cols && rank < rows; c++) {
    let p = rank; while (p < rows && isZ(R[p][c])) p++;
    if (p === rows) continue;
    [R[rank], R[p]] = [R[p], R[rank]];
    const pv = R[rank][c]; R[rank] = R[rank].map((x) => div(x, pv));
    for (let r = 0; r < rows; r++) if (r !== rank && !isZ(R[r][c])) { const f = R[r][c]; R[r] = R[r].map((x, k) => sub(x, mul(f, R[rank][k]))); }
    rank++;
  }
  return { rank, R };
}

export const META = {
  id: 'matrix-calculator',
  category: 'math',
  title: 'Matrix Calculator (2x2 and 3x3): Determinant, Inverse, Rank, Multiply',
  short: 'Matrices (2x2, 3x3)',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the determinant, inverse (as exact fractions), transpose or rank of a 2x2 or 3x3 matrix, or add, subtract and multiply two matrices.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Determinant (2x2 and 3x3 formulas, det(AB) = det(A)det(B), det(Aᵀ) = det(A))', url: 'https://mathworld.wolfram.com/Determinant.html' },
    { label: 'Wolfram MathWorld: Matrix Inverse (2x2 formula, 3x3 from minors, invertible iff det ≠ 0)', url: 'https://mathworld.wolfram.com/MatrixInverse.html' },
    { label: 'Wolfram MathWorld: Matrix Rank (maximum number of linearly independent rows or columns)', url: 'https://mathworld.wolfram.com/MatrixRank.html' },
  ],
  assumptions: [
    'Type each matrix row by row: numbers separated by spaces or commas, rows separated by semicolons or new lines, e.g. 1 2; 3 4. Brackets are ignored.',
    'Matrices must be square, 2x2 or 3x3; for A + B, A − B and A × B both must be the same size.',
    'Entries can be whole numbers, decimals or fractions such as 3/4. Arithmetic is exact, so answers are exact fractions; decimals are also shown for the inverse.',
  ],
  method: [
    '2x2 determinant: ad − bc. 3x3 determinant: expand along the first row, a(ei − fh) − b(di − fg) + c(dh − eg).',
    'Inverse: A⁻¹ = adj(A) ÷ det(A), where adj(A) is the transposed matrix of cofactors; for 2x2, [a b; c d]⁻¹ = 1/(ad − bc) × [d −b; −c a]. No inverse exists when det(A) = 0.',
    'Transpose: swap rows and columns. A ± B: add or subtract matching entries.',
    'A × B: entry (i, j) is row i of A times column j of B, multiplied entry by entry and added.',
    'Rank: reduce the matrix to row echelon form by Gaussian elimination and count the non-zero rows.',
  ],
  faq: [
    { q: 'When does a matrix have no inverse?', a: 'When its determinant is 0. Such a matrix is called singular: its rows are linearly dependent, so its rank is less than its size, and it squashes space into a line or plane that cannot be undone.' },
    { q: 'Is A × B the same as B × A?', a: 'Usually not. Matrix multiplication is not commutative, so the order matters. Their determinants are equal, though, because det(AB) = det(A) × det(B) = det(BA).' },
    { q: 'How do I type a 3x3 matrix?', a: 'Row by row with semicolons between rows: 2 0 1; 1 3 2; 1 1 1. Commas between numbers and brackets such as [[2,0,1],[1,3,2],[1,1,1]] also work.' },
    { q: 'Why does the inverse have fractions?', a: 'The inverse divides by the determinant. Unless the determinant is 1 or −1, entries of an integer matrix’s inverse are usually fractions, so the calculator keeps them exact (e.g. 3/2) instead of rounding.' },
  ],
  guide: 'A matrix is a rectangular grid of numbers, and 2x2 and 3x3 matrices are the ones met most in algebra, geometry, physics and computer graphics. Type a matrix row by row, separating the numbers with spaces and the rows with semicolons: 1 2; 3 4 is the matrix with first row 1, 2 and second row 3, 4.\n\nThe determinant is a single number that says how the matrix scales area (2x2) or volume (3x3). For [a b; c d] it is ad − bc, so for 1 2; 3 4 it is 1 × 4 − 2 × 3 = −2. For 3x3 matrices the calculator expands along the first row and shows each 2x2 piece. A determinant of 0 means the matrix is singular and has no inverse.\n\nThe inverse undoes the matrix: A × A⁻¹ is the identity matrix. It is found by dividing the adjugate (the transposed matrix of cofactors) by the determinant. Because every step uses exact fractions, the inverse of 1 2; 3 4 comes out as −2, 1; 3/2, −1/2 rather than rounded decimals. The calculator also checks the answer by multiplying it back.\n\nOther operations: the transpose swaps rows and columns; A + B and A − B work entry by entry; A × B multiplies rows of A by columns of B, so the order matters. The rank, found by Gaussian elimination to row echelon form, is the number of independent rows: 2 or 3 for an invertible matrix, less when some rows are combinations of the others.',
};

const OPS = [
  { value: 'det', label: 'Determinant of A' }, { value: 'inv', label: 'Inverse of A' }, { value: 'transpose', label: 'Transpose of A' },
  { value: 'rank', label: 'Rank of A' }, { value: 'add', label: 'A + B' }, { value: 'sub', label: 'A − B' }, { value: 'mul', label: 'A × B' },
];
export const INPUTS = [
  { id: 'op', label: 'What do you want to work out?', type: 'select', default: 'det', options: OPS, main: true },
  { id: 'A', label: 'Matrix A (rows separated by ;)', type: 'text', default: '1 2; 3 4', placeholder: 'e.g. 1 2; 3 4 or 2 0 1; 1 3 2; 1 1 1' },
  { id: 'B', label: 'Matrix B (for A + B, A − B, A × B)', type: 'text', default: '5 6; 7 8', placeholder: 'e.g. 5 6; 7 8' },
];

export function calculate(v) {
  const op = OPS.some((o) => o.value === v.op) ? v.op : 'det';
  const opLabel = OPS.find((o) => o.value === op).label;
  const A = parseMatrix(v.A, 'Matrix A');
  if (A.miss) return DASH(opLabel, 'Enter matrix A row by row, e.g. 1 2; 3 4.');
  if (A.err) return DASH(opLabel, A.err);
  const M = A.v; const n = M.length; const size = `${n}x${n}`;
  if (op === 'det') {
    const d = det(M); const steps = [];
    if (n === 2) steps.push(['Formula', 'det = ad − bc'], ['Work it out', `${qt(M[0][0])} × ${qt(M[1][1])} − ${qt(M[0][1])} × ${qt(M[1][0])} = ${qt(mul(M[0][0], M[1][1]))} − ${qt(mul(M[0][1], M[1][0]))} = ${qt(d)}`]);
    else {
      const parts = [0, 1, 2].map((j) => det(minor(M, 0, j)));
      steps.push(['Expand along row 1', 'det = a(ei − fh) − b(di − fg) + c(dh − eg)']);
      [0, 1, 2].forEach((j) => steps.push([`${j === 1 ? '−' : '+'} entry ${qt(M[0][j])}`, `${qt(M[0][j])} × det${mText(minor(M, 0, j))} = ${qt(M[0][j])} × ${qt(parts[j])} = ${qt(mul(M[0][j], parts[j]))}`]));
      steps.push(['Add up', `${qt(mul(M[0][0], parts[0]))} − ${qt(mul(M[0][1], parts[1]))} + ${qt(mul(M[0][2], parts[2]))} = ${qt(d)}`]);
    }
    return { headline: { label: `det(A), ${size}`, amount: num(d), display: { text: qt(d) } }, gross: null,
      lines: [txt('det', 'Determinant', qt(d).includes('/') ? `${qt(d)} ≈ ${fmtF(num(d))}` : qt(d)), txt('invertible', 'Invertible?', isZ(d) ? 'No (singular: det = 0)' : 'Yes (det ≠ 0)')],
      summary: `The determinant of A = ${mText(M)} is ${qt(d)}${isZ(d) ? ', so A is singular and has no inverse' : ''}.`, notes: [], table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
  }
  if (op === 'inv') {
    const d = det(M);
    if (isZ(d)) return { ...DASH('A⁻¹', `A = ${mText(M)} has determinant 0, so it is singular and has no inverse.`), lines: [txt('det', 'Determinant', '0'), txt('rank', 'Rank', String(echelon(M).rank))] };
    const adj = adjugate(M); const inv = adj.map((r) => r.map((x) => div(x, d)));
    const check = matMul(M, inv); const isId = check.every((r, i) => r.every((x, j) => (i === j ? x.n === 1n && x.d === 1n : isZ(x))));
    const lines = [txt('inv', 'Inverse A⁻¹', mText(inv))];
    if (hasFrac(inv)) lines.push(txt('dec', 'As decimals', mDec(inv)));
    lines.push(txt('det', 'Determinant', qt(d)), txt('adj', 'Adjugate adj(A)', mText(adj)), txt('check', 'Check A × A⁻¹', isId ? 'Identity matrix ✓' : mText(check)));
    return { headline: { label: `A⁻¹, ${size}`, amount: 0, display: { text: mText(inv) } }, gross: null, lines,
      summary: `The inverse of ${mText(M)} is ${mText(inv)} (det = ${qt(d)}, so A⁻¹ = adj(A) ÷ ${qt(d)}).`, notes: [], table: mTable('Inverse A⁻¹', inv) };
  }
  if (op === 'transpose') {
    const T = transpose(M);
    return { headline: { label: `Aᵀ, ${size}`, amount: 0, display: { text: mText(T) } }, gross: null, lines: [txt('t', 'Transpose Aᵀ', mText(T)), txt('sym', 'Symmetric?', mText(T) === mText(M) ? 'Yes (Aᵀ = A)' : 'No')],
      summary: `The transpose of ${mText(M)} is ${mText(T)}: row i becomes column i.`, notes: [], table: mTable('Transpose Aᵀ', T) };
  }
  if (op === 'rank') {
    const { rank, R } = echelon(M);
    return { headline: { label: `rank(A), ${size}`, amount: rank, display: { text: String(rank) } }, gross: null,
      lines: [txt('rank', 'Rank', String(rank)), txt('rref', 'Reduced row echelon form', mText(R)), txt('full', 'Full rank?', rank === n ? `Yes (invertible)` : `No (${n - rank} dependent row${n - rank === 1 ? '' : 's'})`)],
      summary: `A = ${mText(M)} has rank ${rank}${rank === n ? ', full rank, so it is invertible' : `, less than ${n}, so its rows are linearly dependent and det(A) = 0`}.`, notes: [], table: mTable('Reduced row echelon form', R) };
  }
  const B = parseMatrix(v.B, 'Matrix B');
  if (B.miss) return DASH(opLabel, 'Enter matrix B row by row, e.g. 5 6; 7 8.');
  if (B.err) return DASH(opLabel, B.err);
  const N = B.v;
  if (N.length !== n) return DASH(opLabel, `A is ${size} but B is ${N.length}x${N.length}; they must be the same size.`);
  const R = op === 'add' ? M.map((r, i) => r.map((x, j) => add(x, N[i][j]))) : op === 'sub' ? M.map((r, i) => r.map((x, j) => sub(x, N[i][j]))) : matMul(M, N);
  const sym = op === 'add' ? '+' : op === 'sub' ? '−' : '×';
  const lines = [txt('result', `A ${sym} B`, mText(R))];
  const steps = [];
  if (op === 'mul') {
    lines.push(txt('det', 'det(A × B) = det(A) × det(B)', `${qt(det(R))} = ${qt(det(M))} × ${qt(det(N))}`));
    const BA = matMul(N, M); lines.push(txt('ba', 'B × A (order matters)', mText(BA)));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) steps.push([`Row ${i + 1}, column ${j + 1}`, `${M[i].map((x, k) => `${qt(x)} × ${qt(N[k][j])}`).join(' + ')} = ${qt(R[i][j])}`]);
  }
  return { headline: { label: `A ${sym} B, ${size}`, amount: 0, display: { text: mText(R) } }, gross: null, lines,
    summary: `${mText(M)} ${sym} ${mText(N)} = ${mText(R)}.`, notes: [], table: op === 'mul' ? { title: 'Steps', columns: ['Entry', 'Working'], rows: steps } : mTable(`A ${sym} B`, R) };
}
