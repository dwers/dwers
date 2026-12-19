{
/* ========== basics ========== */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const pad = n => String(n).padStart(2, '0');
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dtstr = d => dstr(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
const parse = s => { const [a, b = '00:00'] = String(s).split('T'); const [y, m, d] = a.split('-').map(Number); const [h, mi] = b.split(':').map(Number); return new Date(y, m - 1, d, h || 0, mi || 0); };
const sod = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addM = (d, n) => { const x = new Date(d); const day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; };
const round2 = n => Math.round(n * 100) / 100;
const I = window.ic;
const COLORS = ['#7c3aed', '#0e9f6e', '#e8590c', '#1c7ed6', '#d6336c', '#0c8599', '#ae3ec9', '#f08c00', '#5c7cfa', '#2b8a3e'];
const colorOf = s => COLORS[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
const initials = n => String(n).trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';

/* ========== text ========== */
const t = (s, v) => { let r = (state?.set?.lang === 'ur' && window.UR?.[s]) || s; if (v) for (const k in v) r = r.split('{' + k + '}').join(v[k]); return r; };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const CUR = { PKR: 'Rs ', USD: '$', GBP: '£', EUR: '€', CAD: 'C$', AUD: 'A$', INR: '₹', AED: 'AED ', SAR: 'SAR ' };

/* ========== categories ========== */
const CATS = {
  in: [
    { id: 'salary', name: 'Salary', ic: 'cash', c: '#0e9f6e', subs: ['Monthly salary', 'Bonus'] },
    { id: 'overtime', name: 'Overtime', ic: 'clock', c: '#2b8a3e', subs: ['Weekday', 'Weekend'] },
    { id: 'sales', name: 'Business sales', ic: 'store', c: '#0c8599', subs: ['Counter', 'Online'] },
    { id: 'profit', name: 'Profit share', ic: 'brief', c: '#1c7ed6', subs: ['Salary from business', 'Profit share', 'Owner drawing'] },
    { id: 'gift', name: 'Gift', ic: 'gift', c: '#d6336c', subs: [] },
    { id: 'refund', name: 'Refund', ic: 'rotate', c: '#5c7cfa', subs: [] },
    { id: 'loanin', name: 'Loan taken', ic: 'take', c: '#e8590c', subs: [] },
    { id: 'loanback', name: 'Loan returned to me', ic: 'down', c: '#0e9f6e', subs: [] },
    { id: 'other_in', name: 'Other', ic: 'tag', c: '#868e96', subs: [] }
  ],
  out: [
    { id: 'food', name: 'Food', ic: 'food', c: '#f08c00', subs: ['Groceries', 'Restaurants', 'Snacks'] },
    { id: 'rent', name: 'Rent', ic: 'home', c: '#7c3aed', subs: [] },
    { id: 'bills', name: 'Bills', ic: 'bolt', c: '#1c7ed6', subs: ['Electric', 'Gas', 'Water', 'Internet', 'Phone'] },
    { id: 'taxes', name: 'Taxes', ic: 'bank', c: '#495057', subs: ['Income tax', 'Property tax', 'Sales tax'] },
    { id: 'transport', name: 'Transport', ic: 'car', c: '#0c8599', subs: ['Fuel', 'Ride', 'Bus or train'] },
    { id: 'shopping', name: 'Shopping', ic: 'bag', c: '#d6336c', subs: ['Clothes', 'Home', 'Electronics'] },
    { id: 'health', name: 'Health', ic: 'heart', c: '#e03131', subs: ['Doctor', 'Medicine'] },
    { id: 'edu', name: 'Education', ic: 'book', c: '#5c7cfa', subs: ['School fees', 'Books', 'Courses'] },
    { id: 'loanout', name: 'Loan given', ic: 'give', c: '#e8590c', subs: [] },
    { id: 'loanrepay', name: 'Loan repaid by me', ic: 'up', c: '#ae3ec9', subs: [] },
    { id: 'wages', name: 'Staff wages', ic: 'users', c: '#2b8a3e', subs: [] },
    { id: 'stock', name: 'Stock or supplies', ic: 'box', c: '#a0522d', subs: [] },
    { id: 'draw', name: 'Owner drawing', ic: 'swap', c: '#1c7ed6', subs: [] },
    { id: 'other_out', name: 'Other', ic: 'tag', c: '#868e96', subs: [] }
  ]
};
const cats = tp => [...CATS[tp], ...(state.custom?.[tp] || [])];
const catOf = id => [...cats('in'), ...cats('out')].find(c => c.id === id) || { id, name: 'Other', ic: 'tag', c: '#868e96', subs: [] };
const RELS = { family: ['Father', 'Mother', 'Brother', 'Sister', 'Son', 'Daughter', 'Husband', 'Wife', 'Uncle', 'Aunt', 'Cousin', 'Grandparent', 'In-law', 'Other family'] };
const RELTYPES = ['Friend', 'Family', 'Employee', 'Customer', 'Supplier', 'Other'];
const WAYS = ['Cash', 'Bank', 'Card', 'Other'];
const REPEATS = ['none', 'daily', 'weekly', 'monthly', 'yearly'];
const PLANS = [
  { id: 'free', name: 'Free', m: 0, biz: 1, feats: ['1 personal + 1 business', 'Entries, loans and shared loans', 'Reports and this month\'s PDF', 'Dark mode, app lock, backup', 'Shows ads'] },
  { id: 'premium', name: 'Premium', m: 4.99, biz: 1, feats: ['No ads', 'PDF and Excel for any period', 'Receipt photos and budgets', 'Unlimited repeating entries'] },
  { id: 'pro', name: 'Business Pro', m: 19.99, biz: 5, feats: ['Everything in Premium', 'Up to 5 businesses', 'Business groups and combined view', 'Audit trail, 2 staff logins'] },
  { id: 'unl', name: 'Business Unlimited', m: 34.99, biz: 999, feats: ['Everything in Business Pro', 'Unlimited businesses', 'Unlimited staff and roles', 'Priority support'] }
];
const planOf = () => PLANS.find(p => p.id === state.set.plan) || PLANS[0];

/* ========== state ========== */
const KEY = 'hisaab-demo-v1';
let state = null;
const ui = { view: 'home', pid: null, rtab: 'statement', per: 'month', off: 0, from: '', to: '', q: '', ft: 'all', fc: '', calOff: 0, calSel: null, pq: '', locked: false, pin: '' };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast(t('Could not save on this device. Storage may be full.')); } };
const load = () => { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } };

/* ========== seed ========== */
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function seed() {
  const r = rng(42), now = new Date(), today = sod(now);
  const at = (daysAgo, h = 10, m = 0) => { const d = addD(today, -daysAgo); d.setHours(h, m); return dtstr(d); };
  const between = (a, b) => Math.round((a + r() * (b - a)) / 50) * 50;
  const s = {
    v: 1, signedIn: false,
    set: { cur: 'PKR', lang: 'en', df: 'dmy', week: 1, theme: 'system', pin: '', plan: 'free', hide: false },
    accs: [{ id: 'p', name: 'Personal', kind: 'personal' }, { id: 'b1', name: 'City Mobiles', kind: 'business' }],
    groups: [], cur: 'p', custom: { in: [], out: [] }, ents: [], people: [], loans: [], msgs: [],
    budgets: { p: { food: 30000, transport: 20000, shopping: 15000, bills: 25000 }, b1: { stock: 420000 } }
  };
  const E = (acc, tp, amt, cat, sub, title, when, extra = {}) => { s.ents.push({ id: uid(), acc, t: tp, amt, cat, sub, title, det: '', at: when, way: extra.way || 'Cash', pid: extra.pid || '', rep: extra.rep || 'none', ...extra }); };
  const m0 = new Date(today.getFullYear(), today.getMonth() - 3, 1);
  const tmpl = (acc, tp, amt, cat, sub, title, day, rep, way) => { const d = new Date(m0.getFullYear(), m0.getMonth(), day, 9, 30); E(acc, tp, amt, cat, sub, title, dtstr(d), { rep, way, nx: dtstr(addM(d, 1)) }); };
  E('p', 'in', 120000, 'other_in', '', 'Opening balance', dtstr(new Date(m0.getFullYear(), m0.getMonth(), 1, 8, 0)), { way: 'Bank' });
  E('b1', 'in', 350000, 'other_in', '', 'Opening balance', dtstr(new Date(m0.getFullYear(), m0.getMonth(), 1, 8, 0)), { way: 'Bank' });
  tmpl('p', 'in', 185000, 'salary', 'Monthly salary', 'Salary', 1, 'monthly', 'Bank');
  tmpl('p', 'out', 45000, 'rent', '', 'House rent', 5, 'monthly', 'Bank');
  tmpl('p', 'out', 3500, 'bills', 'Internet', 'Internet bill', 10, 'monthly', 'Bank');
  tmpl('p', 'out', 12000, 'edu', 'School fees', 'School fees', 8, 'monthly', 'Bank');
  tmpl('b1', 'out', 60000, 'rent', '', 'Shop rent', 3, 'monthly', 'Bank');
  tmpl('b1', 'out', 32000, 'wages', '', 'Bilal salary', 1, 'monthly', 'Cash');
  const start = Math.round((today - m0) / 864e5);
  for (let i = start; i >= 0; i--) {
    const d = addD(today, -i), dom = d.getDate(), dow = d.getDay();
    const w = (h, m) => at(i, h, m);
    if (i % 5 === 0) E('p', 'out', between(2500, 6500), 'food', 'Groceries', r() > .5 ? 'Groceries' : 'Weekly shopping', w(18, 20));
    if (i % 9 === 3) E('p', 'out', between(1500, 4200), 'food', 'Restaurants', r() > .5 ? 'Dinner out' : 'Lunch with team', w(20, 45));
    if (i % 7 === 2) E('p', 'out', between(3500, 6000), 'transport', 'Fuel', 'Petrol', w(8, 15));
    if (i % 11 === 6) E('p', 'out', between(450, 1400), 'transport', 'Ride', 'Ride home', w(22, 10));
    if (dom === 16) E('p', 'out', between(7000, 13000), 'bills', 'Electric', 'Electric bill', w(11, 0), { way: 'Bank' });
    if (dom === 17) E('p', 'out', between(1500, 3000), 'bills', 'Gas', 'Gas bill', w(11, 30), { way: 'Bank' });
    if (dom === 12 || dom === 26) E('p', 'in', between(6000, 11000), 'overtime', dow === 0 || dow === 6 ? 'Weekend' : 'Weekday', 'Overtime pay', w(17, 0), { way: 'Bank' });
    if (i % 17 === 8) E('p', 'out', between(3000, 12000), 'shopping', r() > .5 ? 'Clothes' : 'Home', r() > .5 ? 'New clothes' : 'Home things', w(16, 40), { way: 'Card' });
    if (i === 44) E('p', 'out', 4200, 'health', 'Doctor', 'Doctor visit', w(12, 0));
    if (i === 52) E('p', 'out', 8500, 'taxes', 'Income tax', 'Advance income tax', w(13, 0), { way: 'Bank' });
    if (i === 23) E('p', 'in', 10000, 'gift', '', 'Eid gift from uncle', w(15, 0));
    if (dow !== 0) {
      E('b1', 'in', between(8000, 26000), 'sales', 'Counter', r() > .4 ? 'Counter sales' : 'Phone sale', w(19, 30));
      if (r() > .45) E('b1', 'in', between(2000, 9000), 'sales', 'Online', 'Accessories order', w(14, 10), { way: 'Bank' });
    }
    if (i % 7 === 4) E('b1', 'out', between(55000, 115000), 'stock', '', 'Phones from supplier', w(11, 15), { way: 'Bank' });
    if (dom === 14) E('b1', 'out', between(18000, 25000), 'bills', 'Electric', 'Shop electric bill', w(12, 0), { way: 'Bank' });
  }
  const P = (id, name, handle, type, rel, extra = {}) => s.people.push({ id, name, handle, type, rel, onApp: !!handle, ...extra });
  P('ali', 'Ali Raza', 'ali.raza', 'Friend', '');
  P('sara', 'Sara Khan', 'sara.k', 'Family', 'Sister');
  P('usman', 'Usman Tariq', 'usman.t', 'Family', 'Cousin');
  P('hamza', 'Hamza Sheikh', 'hamza.s', 'Friend', '');
  P('bilal', 'Bilal Ahmed', 'bilal.a', 'Employee', '');
  P('ayesha', 'Ayesha Malik', '', 'Customer', '', { phone: '' });
  const L = (id, pid, acc, dir, amt, atS, dueS, st, by, extra = {}) => { s.loans.push({ id, pid, acc, dir, amt, at: atS, due: dueS, st, by, paid: 0, way: 'Cash', note: '', extra: 0, ...extra }); };
  const M = (pid, by, k, when, extra = {}) => s.msgs.push({ id: uid(), pid, by, k, at: when, ...extra });
  const dd = n => dstr(addD(today, n));
  // Ali: given, part paid, asking more time
  L('l1', 'ali', 'p', 'given', 30000, at(20, 13, 5), dd(4), 'active', 'me', { paid: 10000, note: 'For his bike repair', way: 'Bank' });
  M('ali', 'me', 'loan', at(20, 13, 5), { loan: 'l1' });
  M('ali', 'sys', 'sys', at(20, 13, 40), { txt: '{n} accepted the loan.', n: 'Ali Raza' });
  M('ali', 'me', 'remind', at(8, 10, 0), { loan: 'l1', txt: 'Friendly reminder about the loan.' });
  M('ali', 'them', 'pay', at(6, 18, 30), { loan: 'l1', amt: 10000, st: 'ok' });
  M('ali', 'them', 'text', at(6, 18, 31), { txt: 'Sent 10,000. I will send the rest soon.' });
  M('ali', 'them', 'ext', at(1, 21, 15), { loan: 'l1', due: dd(14), reason: 'My salary is late this month.', st: 'wait' });
  E('p', 'out', 30000, 'loanout', '', 'Loan to Ali Raza', at(20, 13, 40), { pid: 'ali', loan: 'l1', way: 'Bank' });
  E('p', 'in', 10000, 'loanback', '', 'Ali Raza paid back', at(6, 18, 30), { pid: 'ali', loan: 'l1', way: 'Bank' });
  // Sara: I took, now overdue
  L('l2', 'sara', 'p', 'taken', 8000, at(40, 11, 0), dd(-3), 'active', 'them', { note: 'For the fridge repair' });
  M('sara', 'them', 'loan', at(40, 11, 0), { loan: 'l2' });
  M('sara', 'sys', 'sys', at(40, 11, 20), { txt: 'You accepted the loan.' });
  M('sara', 'them', 'remind', at(2, 9, 0), { loan: 'l2', txt: 'Hi, just a reminder about the 8,000.' });
  E('p', 'in', 8000, 'loanin', '', 'Loan from Sara Khan', at(40, 11, 20), { pid: 'sara', loan: 'l2' });
  // Usman: waiting for my answer
  L('l3', 'usman', 'p', 'taken', 15000, at(1, 16, 0), dd(30), 'waiting', 'them', { note: 'For your car insurance', way: 'Bank' });
  M('usman', 'them', 'loan', at(1, 16, 0), { loan: 'l3' });
  M('usman', 'them', 'text', at(1, 16, 1), { txt: 'Sent to your bank. Please accept so we both have the record.' });
  // Hamza: I gave, waiting for his answer
  const twoH = new Date(now.getTime() - 2 * 36e5);
  L('l4', 'hamza', 'p', 'given', 5000, dtstr(twoH), dd(10), 'waiting', 'me', { note: 'Movie tickets and dinner' });
  M('hamza', 'me', 'loan', dtstr(twoH), { loan: 'l4' });
  // Bilal: salary advance from the shop
  const nextFirst = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  L('l5', 'bilal', 'b1', 'given', 10000, at(12, 10, 0), dstr(nextFirst), 'active', 'me', { note: 'Salary advance' });
  M('bilal', 'me', 'loan', at(12, 10, 0), { loan: 'l5' });
  M('bilal', 'sys', 'sys', at(12, 10, 5), { txt: '{n} accepted the loan.', n: 'Bilal Ahmed' });
  M('bilal', 'me', 'text', at(12, 10, 6), { txt: 'I will cut it from your next salary.' });
  E('b1', 'out', 10000, 'loanout', '', 'Advance to Bilal Ahmed', at(12, 10, 5), { pid: 'bilal', loan: 'l5' });
  // Ayesha: closed, not on app
  L('l6', 'ayesha', 'p', 'given', 2000, at(50, 12, 0), dd(-30), 'closed', 'me', { paid: 2000 });
  M('ayesha', 'me', 'loan', at(50, 12, 0), { loan: 'l6' });
  M('ayesha', 'them', 'pay', at(32, 15, 0), { loan: 'l6', amt: 2000, st: 'ok' });
  M('ayesha', 'sys', 'sys', at(32, 15, 0), { txt: 'Fully returned. This loan is closed.' });
  E('p', 'out', 2000, 'loanout', '', 'Loan to Ayesha Malik', at(50, 12, 0), { pid: 'ayesha', loan: 'l6' });
  E('p', 'in', 2000, 'loanback', '', 'Ayesha Malik paid back', at(32, 15, 0), { pid: 'ayesha', loan: 'l6' });
  return s;
}

/* repeating entries: add what is due up to now */
function nextDate(s, rep) { const d = parse(s); if (rep === 'daily') return dtstr(addD(d, 1)); if (rep === 'weekly') return dtstr(addD(d, 7)); if (rep === 'yearly') return dtstr(addM(d, 12)); return dtstr(addM(d, 1)); }
function runRepeats() {
  const now = new Date(); let n = 0;
  for (const e of [...state.ents]) {
    if (!e.rep || e.rep === 'none') continue;
    if (!e.nx) e.nx = nextDate(e.at, e.rep);
    let guard = 0;
    while (parse(e.nx) <= now && guard++ < 400) {
      state.ents.push({ ...e, id: uid(), at: e.nx, rep: 'none', nx: undefined, from: e.id, rcpt: '' }); n++;
      e.nx = nextDate(e.nx, e.rep);
    }
  }
  return n;
}

/* ========== money & dates ========== */
const fmtN = n => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(n);
const fm = (n, o = {}) => { if (state.set.hide && !o.show) return '••••'; const sign = o.sign ? (n > 0 ? '+' : n < 0 ? '−' : '') : (n < 0 ? '−' : ''); return sign + (CUR[state.set.cur] || '') + fmtN(Math.abs(n)); };
const fmtD = s => { const d = typeof s === 'string' ? parse(s) : s; const D = pad(d.getDate()), M = pad(d.getMonth() + 1), Y = d.getFullYear(); return state.set.df === 'mdy' ? `${M}/${D}/${Y}` : state.set.df === 'ymd' ? `${Y}-${M}-${D}` : `${D}/${M}/${Y}`; };
const fmtT = s => { const d = typeof s === 'string' ? parse(s) : s; let h = d.getHours(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${pad(d.getMinutes())} ${ap}`; };
const nice = s => { const d = parse(s); return `${d.getDate()} ${t(MONTHS[d.getMonth()])}`; };
const dayName = s => { const d = sod(parse(s)), td = sod(new Date()); const diff = Math.round((td - d) / 864e5); if (diff === 0) return t('Today'); if (diff === 1) return t('Yesterday'); if (diff === -1) return t('Tomorrow'); return `${t(DAYS[d.getDay()])}, ${nice(s)}${d.getFullYear() !== td.getFullYear() ? ' ' + d.getFullYear() : ''}`; };
const ago = s => { const d = parse(s), td = sod(new Date()); return sod(d).getTime() === td.getTime() ? fmtT(s) : Math.round((td - sod(d)) / 864e5) === 1 ? t('Yesterday') : fmtD(s); };

const acc = id => state.accs.find(a => a.id === id);
const grp = id => state.groups.find(g => g.id === id);
const curIds = () => grp(state.cur) ? grp(state.cur).accs : [state.cur];
const curName = () => grp(state.cur)?.name || acc(state.cur)?.name || '';
const isGroup = () => !!grp(state.cur);
const entsIn = ids => state.ents.filter(e => ids.includes(e.acc));
const sum = (list, tp) => list.reduce((a, e) => a + (e.t === tp ? e.amt : 0), 0);
const net = list => sum(list, 'in') - sum(list, 'out');
const inRange = (list, a, b) => list.filter(e => { const d = parse(e.at); return d >= a && d < b; });
const monthStart = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), 1);
const byDate = (a, b) => parse(b.at) - parse(a.at);
const person = id => state.people.find(p => p.id === id);
const loan = id => state.loans.find(l => l.id === id);
const left = l => round2(l.amt + (l.extra || 0) - (l.paid || 0));
const overdue = l => l.st === 'active' && parse(l.due) < sod(new Date());

function periodRange() {
  const now = new Date(), o = ui.off;
  if (ui.per === 'day') { const a = addD(sod(now), o); return [a, addD(a, 1), dayName(dtstr(a))]; }
  if (ui.per === 'week') { const td = sod(now); const back = (td.getDay() - state.set.week + 7) % 7; const a = addD(td, -back + o * 7); const b = addD(a, 7); return [a, b, `${nice(dtstr(a))} – ${nice(dtstr(addD(b, -1)))}`]; }
  if (ui.per === 'month') { const a = new Date(now.getFullYear(), now.getMonth() + o, 1); return [a, new Date(a.getFullYear(), a.getMonth() + 1, 1), `${t(MONTHS[a.getMonth()])} ${a.getFullYear()}`]; }
  if (ui.per === 'year') { const y = now.getFullYear() + o; return [new Date(y, 0, 1), new Date(y + 1, 0, 1), String(y)]; }
  if (ui.per === 'custom') { const a = ui.from ? parse(ui.from) : monthStart(); const b = ui.to ? addD(parse(ui.to), 1) : addD(sod(now), 1); return [a, b, `${fmtD(a)} – ${fmtD(addD(b, -1))}`]; }
  return [new Date(2000, 0, 1), new Date(2100, 0, 1), t('All time')];
}
function statement(ids, filt = true) {
  const [a, b, label] = periodRange();
  const all = entsIn(ids).slice().sort((x, y) => parse(x.at) - parse(y.at));
  const before = all.filter(e => parse(e.at) < a);
  const opening = net(before);
  let rows = all.filter(e => { const d = parse(e.at); return d >= a && d < b; });
  const tin = sum(rows, 'in'), tout = sum(rows, 'out');
  let run = opening; rows = rows.map(e => { run += e.t === 'in' ? e.amt : -e.amt; return { e, run }; });
  if (filt) {
    const q = ui.q.trim().toLowerCase();
    rows = rows.filter(({ e }) => (ui.ft === 'all' || e.t === ui.ft) && (!ui.fc || e.cat === ui.fc) && (!q || [e.title, e.det, String(e.amt), person(e.pid)?.name, t(catOf(e.cat).name), e.sub].join(' ').toLowerCase().includes(q)));
  }
  const inP = all.filter(e => { const d = parse(e.at); return d >= a && d < b; });
  const loans = { given: sum(inP.filter(e => e.cat === 'loanout'), 'out'), back: sum(inP.filter(e => e.cat === 'loanback'), 'in'), taken: sum(inP.filter(e => e.cat === 'loanin'), 'in'), repaid: sum(inP.filter(e => e.cat === 'loanrepay'), 'out') };
  const open = state.loans.filter(l => ids.includes(l.acc) && l.st === 'active');
  loans.openGiven = open.filter(l => l.dir === 'given').reduce((s, l) => s + left(l), 0);
  loans.openTaken = open.filter(l => l.dir === 'taken').reduce((s, l) => s + left(l), 0);
  return { a, b, label, opening, tin, tout, closing: opening + tin - tout, rows, loans };
}

/* people balances: positive = they owe me */
function pBalance(pid) {
  let n = 0;
  for (const l of state.loans) if (l.pid === pid && l.st === 'active') n += l.dir === 'given' ? left(l) : -left(l);
  return round2(n);
}
const needsMe = pid => state.msgs.some(m => m.pid === pid && ((m.k === 'loan' && m.by === 'them' && loan(m.loan)?.st === 'waiting') || (m.k === 'ext' && m.by === 'them' && m.st === 'wait') || (m.k === 'pay' && m.by === 'them' && m.st === 'wait')));
const lastMsg = pid => state.msgs.filter(m => m.pid === pid).sort(byDate)[0];

/* ========== UI helpers ========== */
let toastTimer;
function toast(msg, undo) {
  const el = $('#toast'); el.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button data-a="undo">${t('Undo')}</button>` : ''}`;
  el.classList.add('show'); toast.undo = undo; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), undo ? 6000 : 3200);
}
const S = {}; // current sheet state
function sheet(html, cls = '') { const el = $('#sheet'); el.innerHTML = `<div class="bk" data-a="close"></div><div class="pnl ${cls}" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`; el.classList.add('open'); setTimeout(() => el.querySelector('input:not([type=file]):not([type=hidden]),select,textarea,button:not([data-a=close])')?.focus({ preventScroll: true }), 30); }
function closeSheet() { $('#sheet').classList.remove('open'); $('#sheet').innerHTML = ''; for (const k in S) delete S[k]; }
const shd = title => `<div class="shd"><h2>${title}</h2><button class="iconbtn" data-a="close" aria-label="${t('Close')}">${I('x')}</button></div>`;
const catIcon = (c, size = '') => `<span class="ci ${size}" style="background:${c.c}22;color:${c.c}">${I(c.ic)}</span>`;
const av = (p, sz = 46) => `<span class="av" style="background:${colorOf(p.id)};width:${sz}px;height:${sz}px;font-size:${Math.round(sz * .37)}px">${esc(initials(p.name))}</span>`;
const adSlot = () => state.set.plan === 'free' ? `<div class="ad" aria-label="${t('Ad space')}"><span class="ph"></span><div><b>${t('Ad')}</b>${t('Banner ad space. Shown only on the Free plan.')}</div></div>` : '';
const relLabel = p => p.type === 'Family' && p.rel ? t(p.rel) : t(p.type);
function setTheme() { const th = state?.set?.theme; document.documentElement.style.colorScheme = th === 'light' || th === 'dark' ? th : ''; }
function setLang() { const ur = state?.set?.lang === 'ur'; document.documentElement.lang = ur ? 'ur' : 'en'; document.documentElement.dir = ur ? 'rtl' : 'ltr'; }

/* ========== entry row ========== */
function entryRow(e, showRun) {
  const c = catOf(e.cat), p = person(e.pid);
  const meta = [e.sub ? t(e.sub) : t(c.name), p ? p.name : '', fmtT(e.at), isGroup() ? acc(e.acc)?.name : ''].filter(Boolean).map(esc).join(' · ');
  return `<button class="rowi" data-a="entry" data-id="${e.id}">${catIcon(c)}<div class="tx"><b>${esc(e.title || t(c.name))}${e.rep && e.rep !== 'none' ? ' ' + I('repeat', 'small') : ''}</b><span>${meta}</span></div><div class="amt num ${e.t}">${fm(e.t === 'in' ? e.amt : -e.amt, { sign: true })}${showRun != null ? `<small>${fm(showRun)}</small>` : ''}</div></button>`;
}
function groupedRows(list) {
  let last = '', h = '';
  for (const e of list) { const d = e.at.slice(0, 10); if (d !== last) { h += `<div class="daylabel">${esc(dayName(e.at))}</div>`; last = d; } h += entryRow(e); }
  return h || `<div class="empty">${t('No entries yet.')}</div>`;
}

/* ========== views ========== */
function vHome() {
  const ids = curIds(), all = entsIn(ids), ms = monthStart(), now = new Date();
  const month = inRange(all, ms, addD(sod(now), 1));
  const bal = net(all), g = isGroup(), a = acc(state.cur);
  const week = []; for (let i = 6; i >= 0; i--) { const d = addD(sod(now), -i); const list = inRange(all, d, addD(d, 1)); week.push({ d, i: sum(list, 'in'), o: sum(list, 'out') }); }
  const mx = Math.max(1, ...week.map(w => Math.max(w.i, w.o)));
  const recent = all.slice().sort(byDate).slice(0, 8);
  const alerts = budgetAlerts(ids);
  const up = upcoming(ids, 7);
  const quick = g ? [] : [['in', 'down', 'Money in'], ['out', 'up', 'Money out'], ['give', 'give', 'Give loan'], ['take', 'take', 'Take loan'], a?.kind === 'business' ? ['profit', 'swap', 'Take profit'] : ['transfer', 'swap', 'Transfer']];
  let h = `<div class="wrap">
  <div class="top">${accBtn()}<div class="grow"></div><button class="iconbtn" data-a="nav" data-v="reports" aria-label="${t('Search')}">${I('search')}</button><button class="iconbtn" data-a="cal" aria-label="${t('Calendar')}">${I('cal')}</button></div>
  <div class="grid2"><div>
  <div class="balance"><div class="lbl">${g ? t('Combined balance') : t('Total balance')}<button data-a="hide" aria-label="${t('Hide amounts')}">${I(state.set.hide ? 'eyeoff' : 'eye')}</button></div>
  <div class="big num">${fm(bal)}</div>
  <div class="row"><div class="pill"><span class="ic i">${I('down')}</span><div><small>${t('In this month')}</small><b class="num">${fm(sum(month, 'in'))}</b></div></div>
  <div class="pill"><span class="ic o">${I('up')}</span><div><small>${t('Out this month')}</small><b class="num">${fm(sum(month, 'out'))}</b></div></div></div></div>
  ${alerts.map(x => `<div class="alert ${x.p >= 100 ? 'red' : ''}">${I('target')}<span>${esc(x.txt)}</span><button data-a="rtab" data-v="budgets">${t('View')}</button></div>`).join('')}
  ${quick.length ? `<div class="quick">${quick.map(([k, icn, l]) => `<button data-a="quick" data-v="${k}"><span class="ic">${I(icn)}</span>${t(l)}</button>`).join('')}</div>` : ''}
  ${g ? groupCard(ids) : ''}
  <div class="sec card"><div class="hd"><h2>${t('This week')}</h2><div class="legend"><span><i style="background:var(--in)"></i>${t('In')}</span><span><i style="background:var(--out)"></i>${t('Out')}</span></div></div>
  <div class="week">${week.map((w, i) => `<div class="col ${i === 6 ? 'today' : ''}" title="${esc(nice(dtstr(w.d)))}: +${fmtN(w.i)} / −${fmtN(w.o)}"><div class="bars"><span class="b bi" style="height:${w.i / mx * 100}%"></span><span class="b bo" style="height:${w.o / mx * 100}%"></span></div><span class="d">${t(DAYS[w.d.getDay()])}</span></div>`).join('')}</div></div>
  </div><div>
  <div class="sec"><div class="hd"><h2>${t('Coming up')}</h2><button class="link" data-a="cal">${t('Calendar')}</button></div><div class="card rows">${up.length ? up.map(upRow).join('') : `<div class="empty">${t('Nothing due in the next 7 days.')}</div>`}</div></div>
  <div class="sec"><div class="hd"><h2>${t('Recent')}</h2><button class="link" data-a="nav" data-v="reports">${t('See all')}</button></div><div class="card rows">${groupedRows(recent)}</div></div>
  ${adSlot()}
  </div></div></div>`;
  return h;
}
function accBtn() { const g = isGroup(); const nm = curName(); return `<button class="accbtn" data-a="accounts"><span class="dot" style="background:${g ? '#1c7ed6' : acc(state.cur)?.kind === 'business' ? '#e8590c' : 'var(--brand2)'}">${I(g ? 'layers' : acc(state.cur)?.kind === 'business' ? 'store' : 'user')}</span><span class="nm">${esc(nm === 'Personal' ? t('Personal') : nm)}</span>${I('chev')}</button>`; }
function groupCard(ids) {
  const ms = monthStart(), end = addD(sod(new Date()), 1);
  const rows = ids.map(id => { const l = inRange(entsIn([id]), ms, end); return { a: acc(id), p: net(l), i: sum(l, 'in'), o: sum(l, 'out') }; }).filter(r => r.a);
  const mx = Math.max(1, ...rows.map(r => Math.abs(r.p))); const tot = rows.reduce((s, r) => s + r.p, 0);
  const best = rows.slice().sort((a, b) => b.p - a.p)[0], worst = rows.slice().sort((a, b) => a.p - b.p)[0];
  return `<div class="sec card"><div class="hd"><h2>${t('Profit this month')}</h2><b class="num ${tot >= 0 ? 'in' : 'out'}">${fm(tot, { sign: true })}</b></div>
  ${rows.map(r => `<div class="bizrow"><b>${esc(r.a.name)}</b><b class="num ${r.p >= 0 ? 'in' : 'out'}">${fm(r.p, { sign: true })}</b><span class="tr"><i style="width:${Math.abs(r.p) / mx * 100}%;${r.p < 0 ? 'background:var(--out)' : ''}"></i></span><small class="mute">${t('In')} ${fm(r.i)} · ${t('Out')} ${fm(r.o)}</small></div>`).join('')}
  ${rows.length > 1 ? `<p class="small mute">${t('Best: {b}. Lowest: {w}.', { b: esc(best.a.name), w: esc(worst.a.name) })}</p>` : ''}</div>`;
}
function budgetAlerts(ids) {
  const out = []; const ms = monthStart(), end = addD(sod(new Date()), 1);
  for (const id of ids) { const b = state.budgets[id] || {}; for (const c in b) { const spent = sum(inRange(entsIn([id]), ms, end).filter(e => e.cat === c), 'out'); const p = spent / b[c] * 100; if (p >= 80) out.push({ p, txt: p >= 100 ? t('{c} budget is over by {a}.', { c: t(catOf(c).name), a: fm(spent - b[c]) }) : t('{c} budget is {p}% used.', { c: t(catOf(c).name), p: Math.round(p) }) }); } }
  return out.slice(0, 2);
}
function upcoming(ids, days) {
  const now = sod(new Date()), end = addD(now, days + 1), out = [];
  for (const e of state.ents) if (ids.includes(e.acc) && e.rep && e.rep !== 'none' && e.nx) { let d = e.nx, g = 0; while (parse(d) < end && g++ < 40) { if (parse(d) >= now) out.push({ k: 'rep', at: d, e }); d = nextDate(d, e.rep); } }
  for (const l of state.loans) if (ids.includes(l.acc) && l.st === 'active' && (parse(l.due) < end)) out.push({ k: 'loan', at: l.due, l });
  return out.sort((a, b) => parse(a.at) - parse(b.at));
}
function upRow(u) {
  if (u.k === 'rep') { const c = catOf(u.e.cat); return `<button class="rowi" data-a="entry" data-id="${u.e.id}">${catIcon(c)}<div class="tx"><b>${esc(u.e.title)}</b><span>${esc(dayName(u.at))} · ${t('Repeats')} ${t(u.e.rep)}</span></div><div class="amt num ${u.e.t}">${fm(u.e.t === 'in' ? u.e.amt : -u.e.amt, { sign: true })}</div></button>`; }
  const l = u.l, p = person(l.pid), od = overdue(l);
  return `<button class="rowi" data-a="chat" data-id="${l.pid}">${av(p, 42)}<div class="tx"><b>${esc(l.dir === 'given' ? t('{n} returns money', { n: p.name }) : t('You return money to {n}', { n: p.name }))}</b><span class="${od ? 'out' : ''}">${od ? t('Overdue since {d}', { d: nice(l.due) }) : esc(dayName(l.due))}</span></div><div class="amt num ${l.dir === 'given' ? 'in' : 'out'}">${fm(left(l))}</div></button>`;
}

/* people list */
function peopleList() {
  const q = ui.pq.trim().toLowerCase();
  const list = state.people.filter(p => !q || (p.name + ' ' + p.handle).toLowerCase().includes(q)).map(p => ({ p, m: lastMsg(p.id) })).sort((a, b) => (b.m ? parse(b.m.at) : 0) - (a.m ? parse(a.m.at) : 0));
  const need = state.people.filter(p => needsMe(p.id)).length;
  return `${need ? `<div class="reqbar">${I('bell')}${t('{n} waiting for your answer', { n: need })}</div>` : ''}` + (list.map(({ p, m }) => {
    const b = pBalance(p.id), w = needsMe(p.id), wt = state.loans.some(l => l.pid === p.id && l.st === 'waiting' && l.by === 'me');
    const chip = w ? `<span class="chip wait">${t('Needs answer')}</span>` : wt ? `<span class="chip wait">${t('Waiting')}</span>` : b > 0 ? `<span class="chip in">${t('Owes you')} ${fm(b)}</span>` : b < 0 ? `<span class="chip out">${t('You owe')} ${fm(-b)}</span>` : `<span class="chip">${t('Settled')}</span>`;
    return `<button class="person ${ui.pid === p.id && (ui.view === 'chat') ? 'on' : ''}" data-a="chat" data-id="${p.id}">${av(p)}<div class="tx"><div class="l1"><b>${esc(p.name)}</b><small>${m ? esc(ago(m.at)) : ''}</small></div><div class="l2"><span>${esc(m ? preview(m) : relLabel(p))}</span>${chip}</div></div></button>`;
  }).join('') || `<div class="empty">${t('No people found.')}</div>`);
}
function preview(m) {
  const l = loan(m.loan);
  if (m.k === 'loan') return (m.by === 'me' ? t('You') + ': ' : '') + (l.dir === 'given' ? t('Loan given') : t('Loan taken')) + ' ' + fm(l.amt);
  if (m.k === 'pay') return t('Paid back') + ' ' + fm(m.amt);
  if (m.k === 'ext') return t('Asked for more time');
  if (m.k === 'remind') return t('Reminder');
  if (m.k === 'sys') return t(m.txt, { n: m.n || '' });
  return (m.by === 'me' ? t('You') + ': ' : '') + m.txt;
}
function sideHtml() {
  return `<div class="ph"><div class="brandrow">${logo()}<span>Dwers</span><span class="tagd">${t('Demo')}</span></div>${accBtn()}<div style="display:flex;gap:8px"><label class="search" style="flex:1">${I('search')}<input id="pq" placeholder="${t('Search people')}" value="${esc(ui.pq)}" aria-label="${t('Search people')}"></label><button class="iconbtn" data-a="addperson" aria-label="${t('Add person')}" style="background:var(--surf2)">${I('plus')}</button></div></div><div class="list" id="plist">${peopleList()}${state.set.plan === 'free' ? `<div style="padding:0 14px 14px">${adSlot()}</div>` : ''}</div>`;
}
function vPeople() {
  return `<div class="wrap" style="padding-inline:0"><div style="padding:0 16px"><div class="top"><h1>${t('People')}</h1><div class="grow"></div><button class="btn sm pri" data-a="addperson">${I('plus')}${t('Add')}</button></div><label class="search">${I('search')}<input id="pq" placeholder="${t('Search people')}" value="${esc(ui.pq)}" aria-label="${t('Search people')}"></label></div><div id="plist" style="margin-top:8px">${peopleList()}</div><div style="padding:0 16px">${adSlot()}</div></div>`;
}

/* chat */
function vChat() {
  const p = person(ui.pid); if (!p) return `<div class="wrap"><div class="empty" style="padding-top:30vh">${I('chat')}<p>${t('Pick someone to see your loans and payments with them.')}</p></div></div>`;
  const b = pBalance(p.id);
  const msgs = state.msgs.filter(m => m.pid === p.id).sort((a, b) => parse(a.at) - parse(b.at));
  let last = '', body = '';
  for (const m of msgs) { const d = m.at.slice(0, 10); if (d !== last) { body += `<div class="msg sys"><span>${esc(dayName(m.at))}</span></div>`; last = d; } body += msgHtml(m, p); }
  const active = state.loans.filter(l => l.pid === p.id && l.st === 'active');
  const lent = active.some(l => l.dir === 'given'), owe = active.some(l => l.dir === 'taken');
  const sumTxt = b > 0 ? `${t('{n} owes you', { n: esc(p.name.split(' ')[0]) })} <b class="num in">${fm(b)}</b>` : b < 0 ? `${t('You owe {n}', { n: esc(p.name.split(' ')[0]) })} <b class="num out">${fm(-b)}</b>` : `<span class="mute">${t('All settled')}</span>`;
  return `<div class="chat">
  <div class="chead"><button class="iconbtn only-narrow" data-a="nav" data-v="people" aria-label="${t('Back')}">${I('back', 'flip')}</button>${av(p, 40)}<div class="tx"><b>${esc(p.name)}</b><span>${p.handle ? '@' + esc(p.handle) + ' · ' : t('Not on the app') + ' · '}${esc(relLabel(p))}</span></div><button class="iconbtn" data-a="pstatement" aria-label="${t('Statement PDF')}" title="${t('Statement PDF')}">${I('dl')}</button><button class="iconbtn" data-a="pinfo" aria-label="${t('Details')}">${I('more')}</button></div>
  <div class="csum">${I('coin')}<span class="grow">${sumTxt}</span>${!p.onApp ? `<button class="btn sm" data-a="invite">${t('Invite')}</button>` : ''}</div>
  <div class="cbody" id="cbody">${body || `<div class="msg sys"><span>${t('No records with {n} yet. Give or take a loan to start.', { n: esc(p.name) })}</span></div>`}</div>
  <div class="cfoot"><div class="cacts"><button class="btn sm" data-a="loan" data-v="given">${I('give')}${t('Give loan')}</button><button class="btn sm" data-a="loan" data-v="taken">${I('take')}${t('Take loan')}</button>${lent ? `<button class="btn sm" data-a="remindall">${I('bell')}${t('Remind')}</button>` : ''}${owe ? `<button class="btn sm" data-a="payfirst">${I('up')}${t('Pay back')}</button>` : ''}<button class="btn sm" data-a="pstatement">${I('dl')}${t('Statement')}</button></div>
  <form class="ccomp" data-f="note"><input name="txt" placeholder="${t('Write a note')}" aria-label="${t('Write a note')}" autocomplete="off"><button class="send" aria-label="${t('Send')}">${I('send', 'flip')}</button></form></div></div>`;
}
function msgHtml(m, p) {
  const side = m.by === 'me' ? 'me' : m.by === 'them' ? 'them' : 'sys';
  const first = p.name.split(' ')[0];
  if (m.k === 'sys') return `<div class="msg sys"><span>${esc(t(m.txt, { n: m.n || '' }))}</span></div>`;
  const time = `<div class="t">${fmtT(m.at)}</div>`;
  if (m.k === 'text') return `<div class="msg ${side}"><div class="bub">${esc(m.txt)}${time}</div></div>`;
  const l = loan(m.loan);
  if (m.k === 'remind') return `<div class="msg ${side}"><div class="bub">${I('bell', 'small')} <b>${t('Reminder')}</b><br>${esc(m.txt || '')}${l ? `<br><span class="mute small">${t('{a} due {d}', { a: fm(left(l)), d: nice(l.due) })}</span>` : ''}${time}</div></div>`;
  if (m.k === 'pay') {
    const meLender = l.dir === 'given';
    let acts = '';
    if (m.st === 'wait' && m.by === 'me') acts = `<div class="demo">${t('Demo: answer as {n}', { n: esc(first) })}<div class="acts"><button class="btn sm ok" data-a="d_payok" data-id="${m.id}">${I('check')}${t('Confirm received')}</button></div></div>`;
    if (m.st === 'wait' && m.by === 'them') acts = `<div class="acts"><button class="btn sm ok" data-a="payok" data-id="${m.id}">${I('check')}${t('Confirm received')}</button></div>`;
    return `<div class="msg ${side}"><div class="bub lcard"><div class="lh">${I(meLender ? 'down' : 'up', 'small')}${meLender ? t('{n} paid you back', { n: esc(first) }) : t('You paid back')}</div><div class="la num ${meLender ? 'in' : 'out'}">${fm(m.amt)}</div><div class="ld">${m.st === 'wait' ? `<span class="chip wait">${t('Waiting for confirmation')}</span>` : `<span class="chip in">${t('Confirmed')}</span>`}</div>${acts}<div class="t" style="padding:0 12px 8px">${fmtT(m.at)}</div></div></div>`;
  }
  if (m.k === 'ext') {
    let acts = '';
    if (m.st === 'wait' && m.by === 'them') acts = `<div class="acts"><button class="btn sm ok" data-a="extok" data-id="${m.id}">${t('Accept new date')}</button><button class="btn sm no" data-a="extno" data-id="${m.id}">${t('Reject')}</button></div>`;
    if (m.st === 'wait' && m.by === 'me') acts = `<div class="demo">${t('Demo: answer as {n}', { n: esc(first) })}<div class="acts"><button class="btn sm ok" data-a="d_extok" data-id="${m.id}">${t('Accept')}</button><button class="btn sm no" data-a="d_extno" data-id="${m.id}">${t('Reject')}</button></div></div>`;
    const stc = m.st === 'wait' ? `<span class="chip wait">${t('Waiting')}</span>` : m.st === 'ok' ? `<span class="chip in">${t('New date accepted')}</span>` : `<span class="chip out">${t('Rejected')}</span>`;
    return `<div class="msg ${side}"><div class="bub lcard"><div class="lh">${I('clock', 'small')}${t('Asked for more time')}</div><div class="ld" style="padding-top:6px"><div><span>${t('New return date')}</span><b>${esc(fmtD(m.due))}</b></div>${m.reason ? `<div><span>${t('Reason')}</span><span>${esc(m.reason)}</span></div>` : ''}${m.no ? `<div><span>${t('Answer')}</span><span>${esc(m.no)}</span></div>` : ''}<div style="margin-top:6px">${stc}</div></div>${acts}<div class="t" style="padding:0 12px 8px">${fmtT(m.at)}</div></div></div>`;
  }
  if (m.k === 'loan') {
    const given = l.dir === 'given';
    const title = given ? (m.by === 'me' ? t('You gave a loan') : t('{n} says you gave a loan', { n: esc(first) })) : (m.by === 'me' ? t('You took a loan') : t('{n} gave you a loan', { n: esc(first) }));
    const st = { waiting: `<span class="chip wait">${t('Waiting')}</span>`, active: overdue(l) ? `<span class="chip out">${t('Overdue')}</span>` : `<span class="chip brand">${t('Accepted')}</span>`, rejected: `<span class="chip out">${t('Rejected')}</span>`, closed: `<span class="chip in">${t('Closed')}</span>` }[l.st];
    const total = l.amt + (l.extra || 0), pct = Math.min(100, (l.paid || 0) / total * 100);
    let acts = '';
    if (l.st === 'waiting' && l.by === 'them') acts = `<div class="acts"><button class="btn sm ok" data-a="lok" data-id="${l.id}">${I('check')}${t('Accept')}</button><button class="btn sm no" data-a="lno" data-id="${l.id}">${I('x')}${t('Reject')}</button></div>`;
    if (l.st === 'waiting' && l.by === 'me') acts = `<div class="demo">${t('Demo: answer as {n}', { n: esc(first) })}<div class="acts"><button class="btn sm ok" data-a="d_lok" data-id="${l.id}">${t('Accept')}</button><button class="btn sm no" data-a="d_lno" data-id="${l.id}">${t('Reject')}</button></div></div>`;
    if (l.st === 'active' && given) acts = `<div class="acts"><button class="btn sm" data-a="recv" data-id="${l.id}">${I('down')}${t('Got money back')}</button><button class="btn sm" data-a="remind" data-id="${l.id}">${I('bell')}${t('Remind')}</button></div>`;
    if (l.st === 'active' && !given) acts = `<div class="acts"><button class="btn sm" data-a="payall" data-id="${l.id}">${t('Return all')}</button><button class="btn sm" data-a="paypart" data-id="${l.id}">${t('Return part')}</button><button class="btn sm" data-a="ext" data-id="${l.id}">${I('clock')}${t('More time')}</button></div>`;
    return `<div class="msg ${side}"><div class="bub lcard"><div class="lh">${I(given ? 'give' : 'take', 'small')}${title}</div><div class="la num ${given ? 'out' : 'in'}">${fm(l.amt)}</div>
    <div class="ld"><div><span>${t('Return by')}</span><b>${esc(fmtD(l.due))}</b></div>${l.extra ? `<div><span>${t('Agreed extra amount')}</span><span>${fm(l.extra)}</span></div>` : ''}${l.paid ? `<div><span>${t('Returned')}</span><span>${fm(l.paid)} / ${fm(total)}</span></div>` : ''}${l.note ? `<div><span>${t('Note')}</span><span>${esc(l.note)}</span></div>` : ''}${l.reason ? `<div><span>${t('Reason')}</span><span>${esc(l.reason)}</span></div>` : ''}<div style="margin-top:6px">${st}</div></div>
    ${l.paid && l.st !== 'waiting' ? `<div class="prog"><i style="width:${pct}%"></i></div>` : ''}${acts}<div class="t" style="padding:0 12px 8px">${fmtT(m.at)}</div></div></div>`;
  }
  return '';
}

/* reports */
function vReports() {
  const tabs = [['statement', 'Statement'], ['charts', 'Charts'], ['budgets', 'Budgets'], ['calendar', 'Calendar']];
  return `<div class="wrap"><div class="top"><h1>${t('Reports')}</h1><div class="grow"></div>${accBtn()}</div>
  <div class="seg" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${ui.rtab === k}" class="${ui.rtab === k ? 'on' : ''}" data-a="rtab" data-v="${k}">${t(l)}</button>`).join('')}</div>
  <div id="rbody">${({ statement: rStatement, charts: rCharts, budgets: rBudgets, calendar: rCal })[ui.rtab]()}</div>${adSlot()}</div>`;
}
function periodBar() {
  const pers = [['all', 'All'], ['year', 'Year'], ['month', 'Month'], ['week', 'Week'], ['day', 'Day'], ['custom', 'Custom']];
  const [, , label] = periodRange();
  return `<div class="seg" style="margin-top:12px">${pers.map(([k, l]) => `<button class="${ui.per === k ? 'on' : ''}" data-a="per" data-v="${k}">${t(l)}</button>`).join('')}</div>
  ${ui.per === 'custom' ? `<div class="two" style="margin-top:12px"><div class="fld" style="margin:0"><label for="cf">${t('From')}</label><input type="date" id="cf" value="${esc(ui.from || dstr(monthStart()))}"></div><div class="fld" style="margin:0"><label for="ct">${t('To')}</label><input type="date" id="ct" value="${esc(ui.to || dstr(new Date()))}"></div></div>` :
    ui.per === 'all' ? '' : `<div class="period"><button class="iconbtn" data-a="poff" data-v="-1" aria-label="${t('Previous')}">${I('back', 'flip')}</button><span class="lab">${esc(label)}</span><button class="iconbtn" data-a="poff" data-v="1" aria-label="${t('Next')}">${I('right', 'flip')}</button></div>`}`;
}
function rStatement() {
  const st = statement(curIds());
  const catsUsed = [...new Set(entsIn(curIds()).map(e => e.cat))];
  return `${periodBar()}
  <div class="stats" style="margin-top:12px"><div class="stat"><small>${t('Opening balance')}</small><b class="num">${fm(st.opening)}</b></div><div class="stat"><small>${t('Money in')}</small><b class="num in">${fm(st.tin)}</b></div><div class="stat"><small>${t('Money out')}</small><b class="num out">${fm(st.tout)}</b></div><div class="stat"><small>${t('Closing balance')}</small><b class="num">${fm(st.closing)}</b></div></div>
  <div class="loanrow"><span class="chip">${t('Loans given')} ${fm(st.loans.given)}</span><span class="chip">${t('Returned to you')} ${fm(st.loans.back)}</span><span class="chip">${t('Loans taken')} ${fm(st.loans.taken)}</span><span class="chip">${t('Repaid by you')} ${fm(st.loans.repaid)}</span><span class="chip in">${t('Still owed to you')} ${fm(st.loans.openGiven)}</span><span class="chip out">${t('You still owe')} ${fm(st.loans.openTaken)}</span></div>
  <div class="filters"><label class="search">${I('search')}<input id="rq" placeholder="${t('Search title, amount, person')}" value="${esc(ui.q)}" aria-label="${t('Search')}"></label>
  <select id="rft" aria-label="${t('Type')}"><option value="all">${t('In and out')}</option><option value="in" ${ui.ft === 'in' ? 'selected' : ''}>${t('Money in')}</option><option value="out" ${ui.ft === 'out' ? 'selected' : ''}>${t('Money out')}</option></select>
  <select id="rfc" aria-label="${t('Category')}"><option value="">${t('All categories')}</option>${catsUsed.map(c => `<option value="${esc(c)}" ${ui.fc === c ? 'selected' : ''}>${esc(t(catOf(c).name))}</option>`).join('')}</select></div>
  <div class="dl"><button class="btn sm pri" data-a="pdf">${I('dl')}${t('Download PDF')}</button><button class="btn sm" data-a="csv">${I('dl')}${t('Download Excel (CSV)')}</button></div>
  <div id="stlist">${stList(st)}</div>`;
}
function stList(st) {
  if (!st.rows.length) return `<div class="empty">${t('No entries in this period.')}</div>`;
  const rows = st.rows.slice().reverse();
  let last = '', h = '';
  for (const { e, run } of rows) { const d = e.at.slice(0, 10); if (d !== last) { h += `<div class="daylabel">${esc(dayName(e.at))}</div>`; last = d; } h += entryRow(e, run); }
  return `<p class="small mute" style="margin:14px 4px 0">${t('{n} entries. The small number under each amount is the running balance.', { n: st.rows.length })}</p><div class="card rows" style="margin-top:8px">${h}</div>`;
}
function rCharts() {
  const ids = curIds(), st = statement(ids, false), list = st.rows.map(r => r.e);
  const bycat = {}; for (const e of list) if (e.t === 'out') bycat[e.cat] = (bycat[e.cat] || 0) + e.amt;
  const cs = Object.entries(bycat).sort((a, b) => b[1] - a[1]); const tot = cs.reduce((s, c) => s + c[1], 0) || 1;
  const inc = {}; for (const e of list) if (e.t === 'in') inc[e.cat] = (inc[e.cat] || 0) + e.amt;
  const is = Object.entries(inc).sort((a, b) => b[1] - a[1]); const itot = is.reduce((s, c) => s + c[1], 0) || 1;
  const months = []; const now = new Date(); for (let i = 5; i >= 0; i--) { const a = new Date(now.getFullYear(), now.getMonth() - i, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 1); const l = inRange(entsIn(ids), a, b); months.push({ a, i: sum(l, 'in'), o: sum(l, 'out') }); }
  const mx = Math.max(1, ...months.map(m => Math.max(m.i, m.o)));
  // compare this vs previous period
  const prevOff = ui.off; ui.off -= 1; const prev = ui.per === 'all' || ui.per === 'custom' ? null : statement(ids, false); ui.off = prevOff;
  const cmp = [];
  if (prev) { const pc = {}; for (const r of prev.rows) if (r.e.t === 'out') pc[r.e.cat] = (pc[r.e.cat] || 0) + r.e.amt; for (const [c, v] of cs.slice(0, 5)) { if (pc[c]) { const d = Math.round((v - pc[c]) / pc[c] * 100); if (d) cmp.push({ c, d }); } } }
  const pts = balanceSeries(ids);
  return `${periodBar()}
  <div class="sec card"><div class="hd"><h2>${t('Spending by category')}</h2><b class="num out">${fm(tot === 1 && !cs.length ? 0 : tot)}</b></div>${cs.length ? cs.map(([c, v]) => { const k = catOf(c); return `<div class="hbar"><div class="nm"><span style="color:${k.c}">${I(k.ic)}</span><span>${esc(t(k.name))}</span></div><div class="tr"><i style="width:${v / tot * 100}%;background:${k.c}"></i></div><div class="v num">${fm(v)} <small class="mute">${Math.round(v / tot * 100)}%</small></div></div>`; }).join('') : `<div class="empty">${t('No spending in this period.')}</div>`}</div>
  ${prev && cmp.length ? `<div class="sec card"><div class="hd"><h2>${t('Compared with the last period')}</h2></div><div class="cmp">${cmp.map(x => `<div><span class="${x.d > 0 ? 'out' : 'in'}">${I(x.d > 0 ? 'up' : 'down')}</span>${esc(t(x.d > 0 ? '{c} up {p}%' : '{c} down {p}%', { c: t(catOf(x.c).name), p: Math.abs(x.d) }))}</div>`).join('')}</div></div>` : ''}
  <div class="sec card"><div class="hd"><h2>${t('Money coming in')}</h2><b class="num in">${fm(is.length ? itot : 0)}</b></div>${is.length ? is.map(([c, v]) => { const k = catOf(c); return `<div class="hbar"><div class="nm"><span style="color:${k.c}">${I(k.ic)}</span><span>${esc(t(k.name))}</span></div><div class="tr"><i style="width:${v / itot * 100}%;background:${k.c}"></i></div><div class="v num">${fm(v)}</div></div>`; }).join('') : `<div class="empty">${t('No money in this period.')}</div>`}</div>
  <div class="sec card"><div class="hd"><h2>${t('In and out, last 6 months')}</h2><div class="legend"><span><i style="background:var(--in)"></i>${t('In')}</span><span><i style="background:var(--out)"></i>${t('Out')}</span></div></div>
  <div class="mbars">${months.map(m => `<div class="col"><div class="bars"><span class="b bi" style="height:${m.i / mx * 100}%" title="${fmtN(m.i)}"></span><span class="b bo" style="height:${m.o / mx * 100}%" title="${fmtN(m.o)}"></span></div><small>${t(MONTHS[m.a.getMonth()])}</small></div>`).join('')}</div></div>
  <div class="sec card"><div class="hd"><h2>${t('Balance over time')}</h2><span class="small mute">${t('Last 90 days')}</span></div>${lineSvg(pts)}<div class="legend" style="justify-content:space-between"><span>${esc(nice(dtstr(pts[0].d)))}</span><span>${esc(t('Today'))}: ${fm(pts[pts.length - 1].v)}</span></div></div>`;
}
function balanceSeries(ids) {
  const all = entsIn(ids), out = [], today = sod(new Date());
  for (let i = 90; i >= 0; i -= 3) { const d = addD(today, -i + 1); out.push({ d: addD(d, -1), v: net(all.filter(e => parse(e.at) < d)) }); }
  return out;
}
function lineSvg(pts) {
  const W = 600, H = 150, vs = pts.map(p => p.v), mn = Math.min(...vs), mx = Math.max(...vs), rg = mx - mn || 1;
  const xy = pts.map((p, i) => [i / (pts.length - 1) * W, H - 10 - (p.v - mn) / rg * (H - 20)]);
  const d = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return `<svg class="line" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${t('Balance over time')}"><path d="${d} L${W} ${H} L0 ${H} Z" fill="var(--brand2)" opacity=".12"/><path d="${d}" fill="none" stroke="var(--brand2)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`;
}
function rBudgets() {
  if (isGroup()) return `<div class="empty">${t('Budgets are set per account. Pick one account to see its budgets.')}</div>`;
  const id = state.cur, b = state.budgets[id] || {}, ms = monthStart(), list = inRange(entsIn([id]), ms, addD(sod(new Date()), 1));
  const rows = Object.entries(b).map(([c, lim]) => { const sp = sum(list.filter(e => e.cat === c), 'out'); const p = sp / lim * 100; const k = catOf(c);
    return `<div class="budget"><div class="l1"><div style="display:flex;gap:10px;align-items:center"><span style="color:${k.c}">${I(k.ic)}</span><b>${esc(t(k.name))}</b></div><button class="link" data-a="budget" data-v="${esc(c)}">${t('Edit')}</button></div><div class="tr"><i class="${p >= 100 ? 'x' : p >= 80 ? 'w' : ''}" style="width:${Math.min(100, p)}%"></i></div><div class="small" style="display:flex;justify-content:space-between"><span class="num">${fm(sp)} ${t('of')} ${fm(lim)}</span><span class="${p >= 100 ? 'out' : p >= 80 ? '' : 'mute'}" style="${p >= 80 && p < 100 ? 'color:var(--warn)' : ''}">${p >= 100 ? t('Over by {a}', { a: fm(sp - lim) }) : t('{a} left', { a: fm(lim - sp) })}</span></div></div>`; }).join('');
  return `<div class="sec"><div class="hd"><h2>${t('Monthly budgets')} <span class="tagd">${t('Premium')}</span></h2><button class="btn sm pri" data-a="budget">${I('plus')}${t('Add budget')}</button></div><p class="note" style="margin:0 0 6px">${t('You get a warning at 80% and when a budget runs out.')}</p><div class="card">${rows || `<div class="empty">${t('No budgets yet.')}</div>`}</div></div>`;
}
function calItems(ids, a, b) {
  const items = [];
  for (const e of state.ents) if (ids.includes(e.acc) && e.rep && e.rep !== 'none') { let d = e.at, g = 0; while (parse(d) < b && g++ < 400) { if (parse(d) >= a) items.push({ at: d.slice(0, 10), k: 'rep', e }); d = nextDate(d, e.rep); } }
  for (const l of state.loans) if (ids.includes(l.acc) && (l.st === 'active' || l.st === 'waiting')) { const d = parse(l.due); if (d >= a && d < b) items.push({ at: l.due.slice(0, 10), k: 'loan', l }); }
  return items;
}
function rCal() {
  const now = new Date(), m = new Date(now.getFullYear(), now.getMonth() + ui.calOff, 1), mEnd = new Date(m.getFullYear(), m.getMonth() + 1, 1);
  const items = calItems(curIds(), m, mEnd), by = {}; for (const it of items) (by[it.at] = by[it.at] || []).push(it);
  const lead = (m.getDay() - state.set.week + 7) % 7, days = Math.round((mEnd - m) / 864e5);
  const sel = ui.calSel || dstr(now);
  let cells = ''; for (let i = 0; i < 7; i++) cells += `<span class="wd">${t(DAYS[(state.set.week + i) % 7])}</span>`;
  for (let i = 0; i < lead; i++) cells += '<span></span>';
  for (let d = 1; d <= days; d++) { const ds = dstr(new Date(m.getFullYear(), m.getMonth(), d)); const its = by[ds] || []; cells += `<button class="${ds === dstr(now) ? 'td' : ''} ${ds === sel ? 'sel' : ''}" data-a="calday" data-v="${ds}" aria-label="${esc(fmtD(ds))}${its.length ? ', ' + its.length + ' ' + t('items') : ''}">${d}<span class="dots">${its.slice(0, 3).map(it => `<i style="background:${it.k === 'loan' ? 'var(--acc)' : it.e.t === 'in' ? 'var(--in)' : 'var(--out)'}"></i>`).join('')}</span></button>`; }
  const selItems = (calItems(curIds(), parse(sel), addD(parse(sel), 1)));
  return `<div class="sec card"><div class="period" style="margin-top:0"><button class="iconbtn" data-a="calm" data-v="-1" aria-label="${t('Previous')}">${I('back', 'flip')}</button><span class="lab">${t(MONTHS[m.getMonth()])} ${m.getFullYear()}</span><button class="iconbtn" data-a="calm" data-v="1" aria-label="${t('Next')}">${I('right', 'flip')}</button></div><div class="cal">${cells}</div>
  <div class="legend" style="margin-top:10px"><span><i style="background:var(--out)"></i>${t('Bills and payments')}</span><span><i style="background:var(--in)"></i>${t('Money in')}</span><span><i style="background:var(--acc)"></i>${t('Loan due')}</span></div></div>
  <div class="sec"><div class="hd"><h2>${esc(dayName(sel))}</h2></div><div class="card rows">${selItems.length ? selItems.map(it => it.k === 'rep' ? upRow({ k: 'rep', at: sel, e: it.e }) : upRow({ k: 'loan', at: it.l.due, l: it.l })).join('') : `<div class="empty">${t('Nothing on this day.')}</div>`}</div></div>`;
}

/* settings */
function vSettings() {
  const s = state.set, pl = planOf();
  const opt = (arr, v) => arr.map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${esc(l)}</option>`).join('');
  const it = (icn, title, sub, right = I('right', 'flip'), a = '', v = '') => `<${a ? 'button' : 'div'} class="it" ${a ? `data-a="${a}" data-v="${v}"` : ''}><span class="ic">${I(icn)}</span><span class="tx">${title}${sub ? `<small>${sub}</small>` : ''}</span>${right}</${a ? 'button' : 'div'}>`;
  return `<div class="wrap"><div class="top"><h1>${t('Settings')}</h1></div>
  <div class="card prof"><span class="av" style="background:var(--brand2);width:56px;height:56px">${I('user')}</span><div style="flex:1"><h2>${t('You')}</h2><span class="mute small">@you · ${t('Demo sign-in')}</span></div><span class="chip brand">${esc(t(pl.name))}</span></div>
  <div class="sgroup"><h3>${t('Plan and accounts')}</h3><div class="set">
  ${it('star', t('Your plan'), t('{p}. See Premium and business plans.', { p: t(pl.name) }), I('right', 'flip'), 'nav', 'plans')}
  ${it('layers', t('Accounts and groups'), t('{n} accounts, {g} groups', { n: state.accs.length, g: state.groups.length }), I('right', 'flip'), 'accounts')}
  ${it('laptop', t('Use on your computer'), t('Scan a code, like linking a web app'), I('right', 'flip'), 'link')}
  </div></div>
  <div class="sgroup"><h3>${t('Preferences')}</h3><div class="set">
  ${it('coin', t('Currency'), '', `<select data-s="cur" aria-label="${t('Currency')}">${opt(Object.keys(CUR).map(k => [k, k]), s.cur)}</select>`)}
  ${it('globe', t('Language'), t('Urdu is a demo translation'), `<select data-s="lang" aria-label="${t('Language')}">${opt([['en', 'English'], ['ur', 'اردو']], s.lang)}</select>`)}
  ${it('cal', t('Date format'), fmtD(new Date()), `<select data-s="df" aria-label="${t('Date format')}">${opt([['dmy', 'DD/MM/YYYY'], ['mdy', 'MM/DD/YYYY'], ['ymd', 'YYYY-MM-DD']], s.df)}</select>`)}
  ${it('cal', t('Week starts on'), '', `<select data-s="week" aria-label="${t('Week starts on')}">${opt([['1', t('Monday')], ['0', t('Sunday')], ['6', t('Saturday')]], String(s.week))}</select>`)}
  ${it('moon', t('Theme'), '', `<select data-s="theme" aria-label="${t('Theme')}">${opt([['system', t('Follow phone')], ['light', t('Light')], ['dark', t('Dark')]], s.theme)}</select>`)}
  </div></div>
  <div class="sgroup"><h3>${t('Privacy and security')}</h3><div class="set">
  ${it('lock', t('App lock PIN'), s.pin ? t('On. The app asks for your PIN when it opens.') : t('Off'), I('right', 'flip'), 'pin')}
  ${s.pin ? it('lock', t('Lock now'), '', I('right', 'flip'), 'locknow') : ''}
  ${it('eyeoff', t('Hide amounts'), t('Shows •••• instead of numbers'), `<label class="sw"><input type="checkbox" data-s="hide" ${s.hide ? 'checked' : ''} aria-label="${t('Hide amounts')}"><span></span></label>`)}
  </div></div>
  <div class="sgroup"><h3>${t('Data')}</h3><div class="set">
  ${it('tag', t('Categories'), t('Add your own categories and subcategories'), I('right', 'flip'), 'cats')}
  ${it('dl', t('Export all data'), t('All entries as a CSV file for Excel'), I('right', 'flip'), 'exportall')}
  ${it('rotate', t('Reset demo data'), t('Puts the sample data back'), I('right', 'flip'), 'reset')}
  </div></div>
  <div class="sgroup"><h3>${t('About')}</h3><div class="set">
  ${it('help', t('This is a demo'), t('Data is saved only in this browser on this device. Sign-in, Google Drive backup, other people\'s replies and payments are pretend for now.'), '')}
  ${it('logout', t('Sign out'), '', I('right', 'flip'), 'signout')}
  </div></div>${adSlot()}</div>`;
}
function vPlans() {
  const yr = !!ui.yearly;
  return `<div class="wrap"><div class="top"><button class="iconbtn" data-a="nav" data-v="settings" aria-label="${t('Back')}">${I('back', 'flip')}</button><h1>${t('Plans')}</h1></div>
  <div class="seg" style="max-width:320px;margin-bottom:16px"><button class="${!yr ? 'on' : ''}" data-a="yr" data-v="0">${t('Monthly')}</button><button class="${yr ? 'on' : ''}" data-a="yr" data-v="1">${t('Yearly (2 months free)')}</button></div>
  <div class="plans">${PLANS.map(p => `<div class="plan ${p.id === state.set.plan ? 'cur' : ''} ${p.id === 'premium' ? 'hi' : ''}"><h2>${esc(t(p.name))}</h2><div class="pr num">${p.m ? '$' + (yr ? (p.m * 10).toFixed(2) : p.m.toFixed(2)) : '$0'}<small> ${p.m ? (yr ? t('/ year') : t('/ month')) : t('with ads')}</small></div><ul>${p.feats.map(f => `<li>${esc(t(f))}</li>`).join('')}</ul>${p.id === state.set.plan ? `<button class="btn full" disabled>${t('Current plan')}</button>` : `<button class="btn full ${p.id === 'premium' ? 'acc' : 'pri'}" data-a="plan" data-v="${p.id}">${p.m ? t('Try this plan (demo)') : t('Switch to Free')}</button>`}</div>`).join('')}</div>
  <p class="note" style="margin-top:16px">${t('Demo only: switching plans here costs nothing and takes no payment. Prices are the suggested prices from your plan.')}</p></div>`;
}
function vCats() {
  const list = tp => cats(tp).map(c => `<div class="rowi">${catIcon(c)}<div class="tx"><b>${esc(t(c.name))}</b><span>${c.subs.length ? c.subs.map(x => esc(t(x))).join(', ') : t('No subcategories')}</span></div><button class="btn sm" data-a="addsub" data-v="${tp}:${esc(c.id)}">${I('plus')}${t('Sub')}</button></div>`).join('');
  return `<div class="wrap"><div class="top"><button class="iconbtn" data-a="nav" data-v="settings" aria-label="${t('Back')}">${I('back', 'flip')}</button><h1>${t('Categories')}</h1><div class="grow"></div><button class="btn sm pri" data-a="addcat">${I('plus')}${t('Add')}</button></div>
  <div class="sec"><div class="hd"><h2 class="in">${t('Money in')}</h2></div><div class="card rows">${list('in')}</div></div>
  <div class="sec"><div class="hd"><h2 class="out">${t('Money out')}</h2></div><div class="card rows">${list('out')}</div></div></div>`;
}

/* ========== sheets ========== */
function catGrid() {
  const list = cats(S.t); if (!list.some(c => c.id === S.cat)) { S.cat = list[0].id; S.sub = ''; }
  const c = catOf(S.cat);
  return `<div class="catgrid" role="radiogroup" aria-label="${t('Category')}">${list.filter(x => !['loanin', 'loanback', 'loanout', 'loanrepay'].includes(x.id) || x.id === S.cat).map(x => `<button type="button" role="radio" aria-checked="${x.id === S.cat}" class="${x.id === S.cat ? 'on' : ''}" data-a="scat" data-v="${esc(x.id)}">${catIcon(x)}${esc(t(x.name))}</button>`).join('')}</div>
  ${c.subs.length ? `<div class="fld" style="margin-top:12px"><span class="lb">${t('Subcategory')}</span><div class="chips">${c.subs.map(s => `<button type="button" class="${S.sub === s ? 'on' : ''}" data-a="ssub" data-v="${esc(s)}">${esc(t(s))}</button>`).join('')}</div></div>` : ''}`;
}
function entrySheet(tp, e) {
  for (const k in S) delete S[k];
  S.t = e ? e.t : tp; S.cat = e ? e.cat : (tp === 'in' ? 'salary' : 'food'); S.sub = e ? e.sub : ''; S.rcpt = e?.rcpt || ''; S.edit = e?.id || '';
  if (e) S.cat = e.cat;
  const accs = state.accs; const accSel = e ? e.acc : (isGroup() ? grp(state.cur).accs[0] : state.cur);
  sheet(`${shd(e ? t('Edit entry') : t('Add entry'))}<form data-f="entry">
  <div class="seg io" style="margin-bottom:14px"><button type="button" class="in ${S.t === 'in' ? 'on' : ''}" data-a="stype" data-v="in">${I('down')} ${t('Money in')}</button><button type="button" class="out ${S.t === 'out' ? 'on' : ''}" data-a="stype" data-v="out">${I('up')} ${t('Money out')}</button></div>
  <div class="fld"><label for="f_amt">${t('Amount')} (${esc(state.set.cur)})</label><input id="f_amt" name="amt" class="amtin" inputmode="decimal" autocomplete="off" required placeholder="0" value="${e ? e.amt : ''}"><span class="note" id="calc" style="margin:0;text-align:center">${t('You can type sums like 120+45')}</span></div>
  <div class="fld"><span class="lb">${t('Category')}</span><div id="catwrap">${catGrid()}</div></div>
  <div class="fld"><label for="f_title">${t('Title')}</label><input id="f_title" name="title" maxlength="60" placeholder="${t('For example: Lunch, Electric bill')}" value="${esc(e?.title || '')}"></div>
  <div class="fld"><label for="f_det">${t('Details (optional)')}</label><textarea id="f_det" name="det" maxlength="500">${esc(e?.det || '')}</textarea></div>
  <div class="two"><div class="fld"><label for="f_at">${t('Date and time')}</label><input id="f_at" type="datetime-local" name="at" value="${esc(e ? e.at : dtstr(new Date()))}"></div>
  <div class="fld"><label for="f_way">${t('Paid by')}</label><select id="f_way" name="way">${WAYS.map(w => `<option value="${w}" ${(e?.way || 'Cash') === w ? 'selected' : ''}>${t(w)}</option>`).join('')}</select></div></div>
  <div class="two"><div class="fld"><label for="f_rep">${t('Repeat')}</label><select id="f_rep" name="rep">${REPEATS.map(r => `<option value="${r}" ${(e?.rep || 'none') === r ? 'selected' : ''}>${t(r === 'none' ? 'Does not repeat' : r)}</option>`).join('')}</select></div>
  <div class="fld"><label for="f_pid">${t('Person (optional)')}</label><select id="f_pid" name="pid"><option value="">${t('Nobody')}</option>${state.people.map(p => `<option value="${p.id}" ${e?.pid === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div></div>
  ${accs.length > 1 ? `<div class="fld"><label for="f_acc">${t('Account')}</label><select id="f_acc" name="acc">${accs.map(a => `<option value="${a.id}" ${a.id === accSel ? 'selected' : ''}>${esc(a.name === 'Personal' ? t('Personal') : a.name)}</option>`).join('')}</select></div>` : `<input type="hidden" name="acc" value="${accSel}">`}
  <div class="fld"><span class="lb">${t('Receipt photo (optional)')} <span class="tagd">${t('Premium')}</span></span><div class="rcpt" id="rcptw">${rcptHtml()}</div></div>
  <button class="btn acc full" style="min-height:52px">${I('check')}${t('Save')}</button></form>`);
}
const rcptHtml = () => `${S.rcpt ? `<img src="${S.rcpt}" alt="${t('Receipt')}"><button type="button" class="btn sm" data-a="rmrcpt">${t('Remove')}</button>` : ''}<span class="btn sm filebtn">${I('cam')}${S.rcpt ? t('Change') : t('Add photo')}<input type="file" accept="image/*" id="f_rcpt" aria-label="${t('Receipt photo')}"></span>`;
function parseAmt(s) { s = String(s || '').replace(/,/g, '').trim(); if (!s) return NaN; if (!/^[\d+\-*/().\s]+$/.test(s)) return NaN; try { const v = Function('"use strict";return (' + s + ')')(); return Number.isFinite(v) ? round2(v) : NaN; } catch (e) { return NaN; } }

function entryDetail(id) {
  const e = state.ents.find(x => x.id === id); if (!e) return;
  const c = catOf(e.cat), p = person(e.pid);
  sheet(`${shd(esc(e.title || t(c.name)))}<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">${catIcon(c)}<b class="num ${e.t}" style="font-size:30px">${fm(e.t === 'in' ? e.amt : -e.amt, { sign: true })}</b></div>
  <div class="detail"><div><span>${t('Type')}</span><span>${e.t === 'in' ? t('Money in') : t('Money out')}</span></div><div><span>${t('Category')}</span><span>${esc(t(c.name))}${e.sub ? ' › ' + esc(t(e.sub)) : ''}</span></div><div><span>${t('Date and time')}</span><span>${esc(fmtD(e.at))} ${fmtT(e.at)}</span></div><div><span>${t('Account')}</span><span>${esc(acc(e.acc)?.name === 'Personal' ? t('Personal') : acc(e.acc)?.name || '')}</span></div><div><span>${t('Paid by')}</span><span>${t(e.way || 'Cash')}</span></div>${p ? `<div><span>${t('Person')}</span><span>${esc(p.name)}</span></div>` : ''}${e.rep && e.rep !== 'none' ? `<div><span>${t('Repeat')}</span><span>${t(e.rep)} · ${t('next')} ${esc(fmtD(e.nx))}</span></div>` : ''}${e.det ? `<div><span>${t('Details')}</span><span>${esc(e.det)}</span></div>` : ''}${e.loan ? `<div><span>${t('Linked to')}</span><span>${t('Loan record')}</span></div>` : ''}</div>
  ${e.rcpt ? `<img src="${e.rcpt}" alt="${t('Receipt')}" style="max-width:100%;border-radius:14px;margin-top:14px">` : ''}
  ${e.loan ? `<p class="note" style="margin-top:14px">${t('This entry belongs to a loan record. Change it in the chat with this person.')}</p>` : ''}<div class="btns">${e.loan ? `<button class="btn pri" data-a="chat" data-id="${e.pid}">${I('chat')}${t('Open chat')}</button>` : `<button class="btn" data-a="editent" data-id="${e.id}">${I('edit')}${t('Edit')}</button><button class="btn" data-a="dupent" data-id="${e.id}">${I('copy')}${t('Duplicate')}</button><button class="btn no" data-a="delent" data-id="${e.id}">${I('trash')}${t('Delete')}</button>`}</div>`);
}

function loanSheet(dir, pid) {
  for (const k in S) delete S[k]; S.dir = dir;
  const due = dstr(addD(new Date(), 30));
  sheet(`${shd(dir === 'given' ? t('Give a loan') : t('Record a loan you took'))}<form data-f="loan">
  ${pid ? `<input type="hidden" name="pid" value="${pid}">` : `<div class="fld"><label for="l_pid">${t('Person')}</label><select id="l_pid" name="pid" required>${state.people.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>`}
  <div class="fld"><label for="l_amt">${t('Amount')} (${esc(state.set.cur)})</label><input id="l_amt" name="amt" class="amtin" inputmode="decimal" required placeholder="0" autocomplete="off"></div>
  <div class="two"><div class="fld"><label for="l_at">${dir === 'given' ? t('Date given') : t('Date taken')}</label><input id="l_at" type="date" name="at" value="${dstr(new Date())}"></div><div class="fld"><label for="l_due">${t('Return by')}</label><input id="l_due" type="date" name="due" value="${due}" required></div></div>
  <div class="two"><div class="fld"><label for="l_way">${t('Handed over by')}</label><select id="l_way" name="way">${['Cash', 'Bank'].map(w => `<option>${t(w)}</option>`).join('')}</select></div><div class="fld"><label for="l_ex">${t('Agreed extra amount (optional)')}</label><input id="l_ex" name="extra" inputmode="decimal" placeholder="0"></div></div>
  <div class="fld"><label for="l_note">${t('Note')}</label><input id="l_note" name="note" maxlength="80" placeholder="${t('What is it for?')}"></div>
  ${state.accs.length > 1 ? `<div class="fld"><label for="l_acc">${t('Account')}</label><select id="l_acc" name="acc">${state.accs.map(a => `<option value="${a.id}" ${a.id === (isGroup() ? 'p' : state.cur) ? 'selected' : ''}>${esc(a.name === 'Personal' ? t('Personal') : a.name)}</option>`).join('')}</select></div>` : '<input type="hidden" name="acc" value="p">'}
  <p class="note">${t('They get a request to accept. Until they accept, it shows as waiting. Reminders go out 3 days and 1 day before the return date. The app only keeps the record: no money moves through it.')}</p>
  <button class="btn acc full" style="min-height:52px">${I('send', 'flip')}${t('Send request')}</button></form>`);
}
function paySheet(id, mode) {
  const l = loan(id); for (const k in S) delete S[k]; S.loan = id; S.mode = mode;
  const p = person(l.pid), rem = left(l);
  const title = l.dir === 'given' ? t('Money back from {n}', { n: esc(p.name) }) : mode === 'all' ? t('Return all to {n}', { n: esc(p.name) }) : t('Return part to {n}', { n: esc(p.name) });
  sheet(`${shd(title)}<form data-f="pay"><p class="mute" style="margin-top:0">${t('Still to return: {a}', { a: fm(rem) })}</p>
  <div class="fld"><label for="p_amt">${t('Amount')} (${esc(state.set.cur)})</label><input id="p_amt" name="amt" class="amtin" inputmode="decimal" required value="${mode === 'all' ? rem : ''}" placeholder="0" ${mode === 'all' ? 'readonly' : ''} autocomplete="off"></div>
  ${l.dir === 'taken' ? `<p class="note">${t('{n} gets asked to confirm they got it.', { n: esc(p.name.split(' ')[0]) })}</p>` : ''}
  <button class="btn acc full" style="min-height:52px">${I('check')}${l.dir === 'given' ? t('Save payment') : t('Send')}</button></form>`);
}
function extSheet(id) {
  const l = loan(id); for (const k in S) delete S[k]; S.loan = id;
  sheet(`${shd(t('Ask for more time'))}<form data-f="ext"><p class="mute" style="margin-top:0">${t('Now due {d}.', { d: esc(fmtD(l.due)) })}</p>
  <div class="fld"><label for="x_due">${t('New return date')}</label><input id="x_due" type="date" name="due" required value="${dstr(addD(parse(l.due) < new Date() ? new Date() : parse(l.due), 14))}"></div>
  <div class="fld"><label for="x_r">${t('Reason')}</label><input id="x_r" name="reason" maxlength="120" required placeholder="${t('For example: salary comes on the 5th')}"></div>
  <button class="btn acc full" style="min-height:52px">${I('send', 'flip')}${t('Send request')}</button></form>`);
}
function reasonSheet(kind, id) {
  for (const k in S) delete S[k]; S.kind = kind; S.id = id;
  sheet(`${shd(t('Reject with a reason'))}<form data-f="reason"><div class="fld"><label for="r_r">${t('Reason')}</label><input id="r_r" name="reason" maxlength="140" required placeholder="${t('For example: the amount is different')}"></div>
  <p class="note">${t('They see your reason in the chat.')}</p><button class="btn no full" style="min-height:52px">${t('Reject')}</button></form>`);
}
function personSheet() {
  for (const k in S) delete S[k]; S.mode = 'app'; S.found = null; S.type = 'Friend';
  sheet(`${shd(t('Add a person'))}<div id="psw">${personForm()}</div>`);
}
function personForm() {
  const tp = S.type;
  return `<div class="seg" style="margin-bottom:14px"><button type="button" class="${S.mode === 'app' ? 'on' : ''}" data-a="pmode" data-v="app">${t('On the app')}</button><button type="button" class="${S.mode === 'off' ? 'on' : ''}" data-a="pmode" data-v="off">${t('Not on the app')}</button></div>
  <form data-f="person">${S.mode === 'app' ? `<div class="fld"><label for="pp_u">${t('Username')}</label><div style="display:flex;gap:8px"><input id="pp_u" name="handle" placeholder="@username" autocomplete="off" value="${esc(S.handle || '')}" style="flex:1"><button type="button" class="btn" data-a="pfind">${t('Find')}</button></div></div>
  ${S.found ? `<div class="card" style="display:flex;gap:12px;align-items:center;margin-bottom:14px">${av({ id: S.found, name: S.fname })}<div style="flex:1"><b>${esc(S.fname)}</b><div class="small mute">@${esc(S.found)} · ${t('Found (demo)')}</div></div>${I('check', 'in')}</div><input type="hidden" name="name" value="${esc(S.fname)}">` : `<p class="note">${t('Type their username and press Find. In this demo any username is found.')}</p>`}` :
    `<div class="fld"><label for="pp_n">${t('Name')}</label><input id="pp_n" name="name" required maxlength="40" value="${esc(S.fname || '')}"></div><div class="fld"><label for="pp_ph">${t('Phone (optional)')}</label><input id="pp_ph" name="phone" type="tel" inputmode="tel" maxlength="20"></div><p class="note">${t('You can keep their record and send them a statement plus an invite on WhatsApp.')}</p>`}
  <div class="fld"><label for="pp_t">${t('Relationship')}</label><select id="pp_t" name="type" data-a2="ptype">${RELTYPES.map(r => `<option value="${r}" ${tp === r ? 'selected' : ''}>${t(r)}</option>`).join('')}</select></div>
  ${tp === 'Family' ? `<div class="fld"><label for="pp_r">${t('Family relation')}</label><select id="pp_r" name="rel">${RELS.family.map(r => `<option value="${r}">${t(r)}</option>`).join('')}</select></div>` : ''}
  <button class="btn acc full" style="min-height:52px" ${S.mode === 'app' && !S.found ? 'disabled' : ''}>${I('plus')}${t('Add person')}</button></form>`;
}
function accountsSheet() {
  const row = a => { const b = net(entsIn([a.id])); return `<button class="rowi" data-a="setacc" data-v="${a.id}"><span class="ci" style="background:${a.kind === 'business' ? '#e8590c22' : 'var(--surf2)'};color:${a.kind === 'business' ? '#e8590c' : 'var(--brand2)'}">${I(a.kind === 'business' ? 'store' : 'user')}</span><div class="tx"><b>${esc(a.name === 'Personal' ? t('Personal') : a.name)}</b><span>${a.kind === 'business' ? t('Business') : t('Personal account')}</span></div><div class="amt num">${fm(b)}</div>${state.cur === a.id ? I('check', 'in') : ''}</button>`; };
  const grow = g => `<button class="rowi" data-a="setacc" data-v="${g.id}"><span class="ci" style="background:#1c7ed622;color:#1c7ed6">${I('layers')}</span><div class="tx"><b>${esc(g.name)}</b><span>${g.accs.map(id => esc(acc(id)?.name || '')).join(' + ')}</span></div><div class="amt num">${fm(net(entsIn(g.accs)))}</div>${state.cur === g.id ? I('check', 'in') : ''}</button>`;
  const pl = planOf(), biz = state.accs.filter(a => a.kind === 'business').length;
  sheet(`${shd(t('Accounts'))}<div class="card rows">${state.accs.map(row).join('')}</div>
  ${state.groups.length ? `<h3 style="margin:16px 4px 8px">${t('Business groups')}</h3><div class="card rows">${state.groups.map(grow).join('')}</div>` : ''}
  <div class="btns"><button class="btn" data-a="addbiz">${I('store')}${t('Add business')}</button><button class="btn" data-a="addgroup">${I('layers')}${t('Make a group')}</button></div>
  ${acc(state.cur)?.kind === 'business' ? `<div class="btns" style="margin-top:8px"><button class="btn pri" data-a="quick" data-v="profit">${I('swap')}${t('Move profit or salary to Personal')}</button></div>` : ''}
  ${pl.biz > 1 && biz < 2 ? `<div class="btns" style="margin-top:8px"><button class="btn ghost" data-a="samplebiz">${I('star')}${t('Add a sample second shop to try groups')}</button></div>` : ''}
  <p class="note" style="margin-top:12px">${t('Your plan ({p}) allows {n} business account(s).', { p: t(pl.name), n: pl.biz > 100 ? t('unlimited') : pl.biz })}</p>`);
}
function upgradeSheet(msg) { sheet(`${shd(t('Upgrade needed'))}<p>${esc(msg)}</p><div class="btns"><button class="btn" data-a="close">${t('Not now')}</button><button class="btn acc" data-a="nav" data-v="plans">${t('See plans')}</button></div>`); }
function transferSheet(kind) {
  for (const k in S) delete S[k]; S.kind = kind;
  const from = kind === 'profit' ? state.cur : 'p';
  const opts = sel => state.accs.map(a => `<option value="${a.id}" ${a.id === sel ? 'selected' : ''}>${esc(a.name === 'Personal' ? t('Personal') : a.name)}</option>`).join('');
  if (state.accs.length < 2) { sheet(`${shd(t('Transfer'))}<p>${t('Add a business account first to move money between accounts.')}</p><div class="btns"><button class="btn pri" data-a="accounts">${t('Accounts')}</button></div>`); return; }
  sheet(`${shd(kind === 'profit' ? t('Take profit or salary') : t('Move money between accounts'))}<form data-f="transfer">
  <div class="two"><div class="fld"><label for="t_from">${t('From')}</label><select id="t_from" name="from">${opts(from)}</select></div><div class="fld"><label for="t_to">${t('To')}</label><select id="t_to" name="to">${opts(kind === 'profit' ? 'p' : state.accs.find(a => a.id !== 'p')?.id)}</select></div></div>
  <div class="fld"><label for="t_amt">${t('Amount')}</label><input id="t_amt" name="amt" class="amtin" inputmode="decimal" required placeholder="0" autocomplete="off"></div>
  <div class="fld"><label for="t_kind">${t('Type')}</label><select id="t_kind" name="type">${['Salary from business', 'Profit share', 'Owner drawing', 'Other'].map(x => `<option value="${x}">${t(x)}</option>`).join('')}</select></div>
  <p class="note">${t('Saved as money out in one account and money in on the other. Deleting one removes both.')}</p>
  <button class="btn acc full" style="min-height:52px">${I('swap')}${t('Move money')}</button></form>`);
}
function budgetSheet(cat) {
  const b = state.budgets[state.cur] || {};
  sheet(`${shd(cat ? t('Edit budget') : t('Add budget'))}<form data-f="budget"><div class="fld"><label for="b_c">${t('Category')}</label><select id="b_c" name="cat" ${cat ? 'disabled' : ''}>${cats('out').filter(c => !['loanout', 'loanrepay', 'draw'].includes(c.id)).map(c => `<option value="${esc(c.id)}" ${c.id === cat ? 'selected' : ''}>${esc(t(c.name))}</option>`).join('')}</select>${cat ? `<input type="hidden" name="cat" value="${esc(cat)}">` : ''}</div>
  <div class="fld"><label for="b_a">${t('Monthly limit')} (${esc(state.set.cur)})</label><input id="b_a" name="amt" class="amtin" inputmode="decimal" required value="${cat ? b[cat] : ''}" autocomplete="off"></div>
  <div class="btns">${cat ? `<button type="button" class="btn no" data-a="delbudget" data-v="${esc(cat)}">${t('Remove')}</button>` : ''}<button class="btn acc">${t('Save')}</button></div></form>`);
}
function pinSheet() {
  sheet(`${shd(t('App lock PIN'))}<form data-f="pin"><div class="fld"><label for="pin1">${t('New 4-digit PIN')}</label><input id="pin1" name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required class="amtin" style="letter-spacing:.5em"></div>
  <p class="note">${t('Demo only. The real app also offers fingerprint and Face ID.')}</p><div class="btns">${state.set.pin ? `<button type="button" class="btn no" data-a="pinoff">${t('Turn off')}</button>` : ''}<button class="btn acc">${t('Save PIN')}</button></div></form>`);
}
function catSheet(tp = 'out') {
  for (const k in S) delete S[k]; S.ct = tp;
  sheet(`${shd(t('New category'))}<form data-f="cat"><div class="seg io" style="margin-bottom:14px"><button type="button" class="in ${tp === 'in' ? 'on' : ''}" data-a="ctype" data-v="in">${t('Money in')}</button><button type="button" class="out ${tp === 'out' ? 'on' : ''}" data-a="ctype" data-v="out">${t('Money out')}</button></div>
  <div class="fld"><label for="c_n">${t('Name')}</label><input id="c_n" name="name" required maxlength="30"></div><div class="fld"><label for="c_s">${t('Subcategories (optional, separate with commas)')}</label><input id="c_s" name="subs" maxlength="120"></div><button class="btn acc full">${t('Save')}</button></form>`);
}
function qrSvg(seedStr = 'dwers') {
  const r = rng([...seedStr].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)), N = 25; let cells = '';
  const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#1d1224"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#1d1224"/>`;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) continue; if (r() > .52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
  return `<svg viewBox="-1 -1 27 27" role="img" aria-label="${t('Sample code')}"><rect x="-1" y="-1" width="27" height="27" fill="#fff"/><g fill="#1d1224">${cells}</g>${finder(0, 0)}${finder(18, 0)}${finder(0, 18)}</svg>`;
}
function linkSheet() {
  sheet(`${shd(t('Use on your computer'))}<div class="qrbox" style="margin:0 auto;box-shadow:var(--shadow)">${qrSvg('link' + Date.now())}<ol><li>${t('On your computer, open the app\'s web address.')}</li><li>${t('It shows a code like this one.')}</li><li>${t('Here, tap Scan code and point your phone at it.')}</li></ol></div>
  <div class="btns"><button class="btn pri" data-a="scan">${I('qr')}${t('Scan code (demo)')}</button></div><p class="note" style="margin-top:12px">${t('Demo only: the camera is not used and no computer is linked. This web version already opens on a computer; you see the two-pane layout on a wide screen.')}</p>`);
}

/* ========== actions on loans ========== */
const addMsg = (pid, by, k, extra = {}) => { const m = { id: uid(), pid, by, k, at: dtstr(new Date()), ...extra }; state.msgs.push(m); return m; };
const addEnt = (acc_, tp, amt, cat, title, extra = {}) => { const e = { id: uid(), acc: acc_, t: tp, amt, cat, sub: '', title, det: '', at: dtstr(new Date()), way: 'Cash', pid: '', rep: 'none', ...extra }; state.ents.push(e); return e; };
function activateLoan(l) {
  const p = person(l.pid); l.st = 'active';
  if (l.dir === 'given') addEnt(l.acc, 'out', l.amt, 'loanout', `Loan to ${p.name}`, { pid: p.id, loan: l.id, way: l.way });
  else addEnt(l.acc, 'in', l.amt, 'loanin', `Loan from ${p.name}`, { pid: p.id, loan: l.id, way: l.way });
}
function applyPay(l, amt) {
  const p = person(l.pid); l.paid = round2((l.paid || 0) + amt);
  if (l.dir === 'given') addEnt(l.acc, 'in', amt, 'loanback', `${p.name} paid back`, { pid: p.id, loan: l.id });
  else addEnt(l.acc, 'out', amt, 'loanrepay', `Paid back ${p.name}`, { pid: p.id, loan: l.id });
  if (left(l) <= 0) { l.st = 'closed'; addMsg(l.pid, 'sys', 'sys', { txt: 'Fully returned. This loan is closed.' }); }
}
function budgetCheck(e) {
  const lim = state.budgets[e.acc]?.[e.cat]; if (!lim || e.t !== 'out') return;
  const sp = sum(inRange(entsIn([e.acc]), monthStart(), addD(sod(new Date()), 1)).filter(x => x.cat === e.cat), 'out');
  const before = sp - e.amt;
  if (sp >= lim && before < lim) toast(t('{c} budget is used up for this month.', { c: t(catOf(e.cat).name) }));
  else if (sp >= lim * .8 && before < lim * .8) toast(t('{c} budget is {p}% used.', { c: t(catOf(e.cat).name), p: Math.round(sp / lim * 100) }));
}

/* ========== downloads ========== */
function saveFile(name, data, previewHtml) {
  try {
    const type = name.endsWith('.pdf') ? 'application/pdf' : 'text/csv;charset=utf-8';
    const url = URL.createObjectURL(new Blob([data], { type }));
    const a = document.createElement('a'); a.href = url; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast(t('Saved {f}', { f: name }));
  } catch (e) { fallback(name, data, previewHtml); }
}
function fallback(name, data, previewHtml) {
  const isCsv = name.endsWith('.csv');
  sheet(`${shd(esc(name))}<p class="note" style="margin-top:0">${t('This device could not save the file. You can copy the data instead.')}</p>${isCsv ? `<textarea id="fbtxt" readonly style="width:100%;min-height:200px;border-radius:12px;border:1.5px solid var(--line);background:var(--surf);padding:10px;font:13px ui-monospace,monospace">${esc(data)}</textarea><div class="btns"><button class="btn pri" data-a="copyfb">${I('copy')}${t('Copy')}</button></div>` : previewHtml || ''}`);
}
const csvCell = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function entriesCsv(rows) {
  const head = ['Date', 'Time', 'Account', 'Type', 'Category', 'Subcategory', 'Title', 'Details', 'Person', 'Paid by', 'Money in', 'Money out', 'Balance'];
  return '\ufeff' + [head, ...rows.map(({ e, run }) => [fmtD(e.at), fmtT(e.at), acc(e.acc)?.name, e.t === 'in' ? 'Money in' : 'Money out', catOf(e.cat).name, e.sub, e.title, e.det, person(e.pid)?.name || '', e.way, e.t === 'in' ? e.amt : '', e.t === 'out' ? e.amt : '', run ?? ''])].map(r => r.map(csvCell).join(',')).join('\r\n');
}
const pdfMoney = n => (n < 0 ? '-' : '') + state.set.cur + ' ' + fmtN(Math.abs(n));
function statementPdf() {
  const ids = curIds(), st = statement(ids);
  const name = curName();
  const pdf = MiniPDF.build({
    brand: 'DWERS  -  DEMO', title: `${name} statement`, subtitle: `${st.label}   |   Made ${fmtD(new Date())} ${fmtT(new Date())}`,
    meta: [['Account', isGroup() ? `${name} (${grp(state.cur).accs.map(i => acc(i)?.name).join(' + ')})` : name], ['Period', `${fmtD(st.a)} to ${fmtD(addD(st.b, -1))}`], ['Filters', ui.q || ui.ft !== 'all' || ui.fc ? [ui.ft !== 'all' ? (ui.ft === 'in' ? 'Money in' : 'Money out') : '', ui.fc ? catOf(ui.fc).name : '', ui.q ? `"${ui.q}"` : ''].filter(Boolean).join(', ') : 'None']],
    summary: [['Opening balance', pdfMoney(st.opening)], ['Money in', pdfMoney(st.tin), '#12803e'], ['Money out', pdfMoney(st.tout), '#b8173f'], ['Closing balance', pdfMoney(st.closing)]],
    notes: [`Loans in period: given ${fmtN(st.loans.given)}, returned to you ${fmtN(st.loans.back)}, taken ${fmtN(st.loans.taken)}, repaid by you ${fmtN(st.loans.repaid)}. Still owed to you ${fmtN(st.loans.openGiven)}; you still owe ${fmtN(st.loans.openTaken)}.`],
    columns: [{ h: 'Date', w: 62 }, { h: 'Title', w: 130 }, { h: 'Category', w: 92 }, { h: 'In', w: 70, align: 'r' }, { h: 'Out', w: 70, align: 'r' }, { h: 'Balance', w: 82, align: 'r' }],
    rows: st.rows.map(({ e, run }) => Object.assign([fmtD(e.at), e.title, catOf(e.cat).name + (e.sub ? ' / ' + e.sub : ''), e.t === 'in' ? fmtN(e.amt) : '', e.t === 'out' ? fmtN(e.amt) : '', fmtN(run)], { colors: [, , , '#12803e', '#b8173f'] })),
    footer: 'Made with the Dwers demo. This is a record only, not a bank statement.'
  });
  saveFile(`${name.replace(/[^\w ]+/g, '').trim() || 'statement'} statement ${dstr(st.a)}.pdf`, pdf, previewTable(st));
}
function previewTable(st) {
  return `<div class="stats"><div class="stat"><small>${t('Opening balance')}</small><b>${fm(st.opening)}</b></div><div class="stat"><small>${t('Money in')}</small><b class="in">${fm(st.tin)}</b></div><div class="stat"><small>${t('Money out')}</small><b class="out">${fm(st.tout)}</b></div><div class="stat"><small>${t('Closing balance')}</small><b>${fm(st.closing)}</b></div></div>`;
}
function personPdf(pid) {
  const p = person(pid), loans = state.loans.filter(l => l.pid === pid);
  const ents = state.ents.filter(e => e.pid === pid).sort((a, b) => parse(a.at) - parse(b.at));
  const given = loans.filter(l => l.dir === 'given' && l.st !== 'waiting' && l.st !== 'rejected').reduce((s, l) => s + l.amt, 0);
  const taken = loans.filter(l => l.dir === 'taken' && l.st !== 'waiting' && l.st !== 'rejected').reduce((s, l) => s + l.amt, 0);
  const ret = loans.reduce((s, l) => s + (l.paid || 0), 0), b = pBalance(pid);
  const pdf = MiniPDF.build({
    brand: 'DWERS  -  DEMO', title: `Statement with ${p.name}`, subtitle: `${p.handle ? '@' + p.handle + '   |   ' : ''}${p.type}${p.rel ? ' (' + p.rel + ')' : ''}   |   Made ${fmtD(new Date())}`,
    summary: [['Total given', pdfMoney(given)], ['Total taken', pdfMoney(taken)], ['Total returned', pdfMoney(ret)], [b >= 0 ? 'They still owe you' : 'You still owe', pdfMoney(Math.abs(b)), b >= 0 ? '#12803e' : '#b8173f']],
    notes: loans.map(l => `${l.dir === 'given' ? 'Loan given' : 'Loan taken'} ${fmtN(l.amt)} on ${fmtD(l.at)}, return by ${fmtD(l.due)}. Status: ${l.st === 'active' ? (overdue(l) ? 'overdue' : 'open') : l.st}. Returned ${fmtN(l.paid || 0)}.${l.note ? ' Note: ' + l.note : ''}`),
    columns: [{ h: 'Date', w: 70 }, { h: 'What happened', w: 210 }, { h: 'To you', w: 80, align: 'r' }, { h: 'From you', w: 80, align: 'r' }],
    rows: ents.map(e => Object.assign([fmtD(e.at), e.title, e.t === 'in' ? fmtN(e.amt) : '', e.t === 'out' ? fmtN(e.amt) : ''], { colors: [, , '#12803e', '#b8173f'] })),
    emptyText: 'No money has moved yet.', footer: 'A shared record both people can see. It is not proof in law.'
  });
  saveFile(`${p.name} statement.pdf`, pdf, `<p>${t('Still owed')}: <b>${fm(Math.abs(b))}</b></p>`);
}

/* ========== render ========== */
const logo = () => `<svg class="logo" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" fill="#e84430"/><rect x="128" y="270" width="64" height="114" rx="32" fill="#fff"/><rect x="224" y="144" width="64" height="240" rx="32" fill="#ffc531"/><rect x="320" y="208" width="64" height="176" rx="32" fill="#fff"/></svg>`;
let lastKey = '';
function render() {
  setLang(); setTheme();
  const app = $('#app');
  if (!state.signedIn) { app.innerHTML = ''; $('#gate').innerHTML = gateHtml(); $('#gate').hidden = false; return; }
  $('#gate').hidden = true; $('#gate').innerHTML = '';
  if (ui.locked && state.set.pin) { $('#lock').hidden = false; $('#lock').innerHTML = lockHtml(); return; }
  $('#lock').hidden = true;
  const wide = matchMedia('(min-width:900px)').matches;
  if (wide && ui.view === 'people') { ui.view = 'chat'; if (!ui.pid) ui.pid = state.people.map(p => ({ p, m: lastMsg(p.id) })).sort((a, b) => (b.m ? parse(b.m.at) : 0) - (a.m ? parse(a.m.at) : 0))[0]?.p.id || null; }
  if (!$('#main')) app.innerHTML = `<nav class="rail" id="rail"></nav><aside class="side" id="side"></aside><main id="main"></main><nav class="tabs" id="tabs"></nav>`;
  const v = ui.view;
  const nav = [['home', 'home', 'Home'], ['people', 'chat', 'People'], ['add', 'plus', 'Add'], ['reports', 'chart', 'Reports'], ['settings', 'gear', 'Settings']];
  const on = k => k === v || (k === 'people' && v === 'chat') || (k === 'settings' && (v === 'plans' || v === 'cats'));
  $('#rail').innerHTML = `${logo()}${nav.map(([k, icn, l]) => k === 'add' ? `<button class="fab" data-a="add" aria-label="${t('Add entry')}">${I('plus')}</button>` : `<button class="${on(k) ? 'on' : ''}" data-a="nav" data-v="${k}" aria-label="${t(l)}">${I(icn)}<span>${t(l)}</span></button>`).join('')}`;
  $('#tabs').innerHTML = nav.map(([k, icn, l]) => k === 'add' ? `<button class="fab" data-a="add" aria-label="${t('Add entry')}">${I('plus')}</button>` : `<button class="${on(k) ? 'on' : ''}" data-a="nav" data-v="${k}">${I(icn)}<span>${t(l)}</span></button>`).join('');
  if (wide) { const keep = document.activeElement?.id === 'pq'; const side = $('#side'); const st = side.querySelector('.list')?.scrollTop || 0; side.innerHTML = sideHtml(); side.querySelector('.list').scrollTop = st; if (keep) { const i = $('#pq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } else $('#side').innerHTML = '';
  app.classList.toggle('chatmode', v === 'chat');
  const main = $('#main'); const key = v + (ui.pid || '') + ui.rtab; const top = main.scrollTop;
  main.innerHTML = ({ home: vHome, people: vPeople, chat: vChat, reports: vReports, settings: vSettings, plans: vPlans, cats: vCats })[v]?.() || vHome();
  main.style.overflowY = v === 'chat' ? 'hidden' : 'auto';
  if (key === lastKey) main.scrollTop = top; else main.scrollTop = 0;
  if (v === 'chat') { const cb = $('#cbody'); if (cb) cb.scrollTop = cb.scrollHeight; }
  lastKey = key;
}
function gateHtml() {
  return `<div class="gin"><div><div class="brandrow">${logo()}<span>Dwers</span><span class="demotag">${t('Demo')}</span></div>
  <h1>${t('Your money book, and loans with friends kept straight.')}</h1><p>${t('Note money in and out, keep personal and business apart, and keep one shared loan record that both people agree on.')}</p>
  <button class="gbtn" data-a="signin">${googleG()}${t('Continue with Google')}</button><button class="gbtn ap" data-a="signin"><svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" aria-hidden="true"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1ZM13.9 4.9c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5Z"/></svg>${t('Sign in with Apple')}</button>
  <p class="tiny">${t('Demo sign-in: no account is made and nothing leaves this browser. The real app uses one tap with Google and saves your records in your own Google Drive.')}</p></div>
  <div class="only-wide"><div class="qrbox">${qrSvg('gate')}<h2>${t('Use it on your computer')}</h2><ol><li>${t('Open the app on your phone.')}</li><li>${t('Go to Settings, then Use on your computer.')}</li><li>${t('Point your phone at this code.')}</li></ol><button class="btn pri full" data-a="signin">${t('Skip and open the demo')}</button></div></div>
  <div class="only-narrow"><div class="phone"><div class="scr"><div class="mini"><small>${t('Total balance')}</small><b>Rs 248,300</b></div><div class="r"><i style="background:#0e9f6e"></i>${t('Ali owes you')} Rs 20,000</div><div class="r"><i style="background:#e84430"></i>${t('Usman sent a loan request')}</div><div class="r"><i style="background:#f08c00"></i>${t('Food budget 84% used')}</div></div></div></div></div>`;
}
const googleG = () => `<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3A12 12 0 1 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 1 0 44 24c0-1.2-.1-2.3-.4-3.5Z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7Z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44Z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5Z"/></svg>`;
function lockHtml() { return `${logo()}<h2 style="color:#fff">${t('Enter your PIN')}</h2><div class="dots" id="pdots">${[0, 1, 2, 3].map(i => `<i class="${ui.pin.length > i ? 'f' : ''}"></i>`).join('')}</div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button data-a="key" data-v="${k}" aria-label="${k === '⌫' ? t('Delete') : k}">${k}</button>`).join('')}</div><p class="small" style="opacity:.75;text-align:center;max-width:34ch">${t('Demo PIN. If you forget it, clear this site\'s data in your browser to start again.')}</p>`; }

/* ========== events ========== */
function go(view, extra = {}) { Object.assign(ui, { view }, extra); closeSheet(); render(); }
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, v = b.dataset.v, id = b.dataset.id;
  const L = id ? loan(id) : null;
  switch (a) {
    case 'close': closeSheet(); break;
    case 'undo': toast.undo?.(); $('#toast').classList.remove('show'); break;
    case 'signin': state.signedIn = true; save(); ui.view = 'home'; render(); toast(t('Signed in to the demo. Sample data is loaded.')); break;
    case 'nav': go(v, v === 'people' ? { pid: matchMedia('(min-width:900px)').matches ? ui.pid : null } : {}); break;
    case 'add': entrySheet('out'); break;
    case 'quick':
      if (v === 'in' || v === 'out') entrySheet(v);
      else if (v === 'give' || v === 'take') loanSheet(v === 'give' ? 'given' : 'taken');
      else transferSheet(v); break;
    case 'cal': ui.rtab = 'calendar'; go('reports'); break;
    case 'rtab': ui.rtab = v; go('reports'); break;
    case 'hide': state.set.hide = !state.set.hide; save(); render(); break;
    case 'accounts': accountsSheet(); break;
    case 'setacc': state.cur = v; save(); closeSheet(); render(); break;
    case 'chat': closeSheet(); ui.pid = id; ui.view = 'chat'; render(); break;
    case 'entry': entryDetail(id); break;
    case 'editent': entrySheet(null, state.ents.find(e => e.id === id)); break;
    case 'dupent': { const e = state.ents.find(x => x.id === id); const n = { ...e, id: uid(), at: dtstr(new Date()), rep: 'none', nx: undefined, rcpt: e.rcpt }; state.ents.push(n); save(); closeSheet(); render(); toast(t('Copied as a new entry for now.')); break; }
    case 'delent': {
      const e = state.ents.find(x => x.id === id); const removed = state.ents.filter(x => x.id === id || (e.link && x.link === e.link));
      state.ents = state.ents.filter(x => !removed.includes(x)); save(); closeSheet(); render();
      toast(removed.length > 1 ? t('Deleted from both accounts.') : t('Entry deleted.'), () => { state.ents.push(...removed); save(); render(); }); break;
    }
    case 'stype': S.t = v; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.v === v)); $('#catwrap').innerHTML = catGrid(); break;
    case 'scat': S.cat = v; S.sub = ''; $('#catwrap').innerHTML = catGrid(); break;
    case 'ssub': S.sub = S.sub === v ? '' : v; $('#catwrap').innerHTML = catGrid(); break;
    case 'rmrcpt': S.rcpt = ''; $('#rcptw').innerHTML = rcptHtml(); break;
    case 'per': ui.per = v; ui.off = 0; render(); break;
    case 'poff': ui.off += +v; render(); break;
    case 'calm': ui.calOff += +v; ui.calSel = null; render(); break;
    case 'calday': ui.calSel = v; render(); break;
    case 'pdf': statementPdf(); break;
    case 'csv': { const st = statement(curIds()); saveFile(`${curName().replace(/[^\w ]+/g, '').trim() || 'entries'} ${dstr(st.a)}.csv`, entriesCsv(st.rows)); break; }
    case 'exportall': { const all = state.ents.slice().sort((x, y) => parse(x.at) - parse(y.at)).map(e => ({ e })); saveFile(`dwers all data ${dstr(new Date())}.csv`, entriesCsv(all)); break; }
    case 'copyfb': { const ta = $('#fbtxt'); navigator.clipboard?.writeText(ta.value).then(() => toast(t('Copied.')), () => { ta.select(); toast(t('Select all and copy.')); }); break; }
    case 'budget': if (isGroup()) { toast(t('Pick one account first.')); break; } budgetSheet(v); break;
    case 'delbudget': delete state.budgets[state.cur][v]; save(); closeSheet(); render(); break;
    case 'addperson': personSheet(); break;
    case 'pmode': S.mode = v; S.found = null; $('#psw').innerHTML = personForm(); break;
    case 'pfind': { const h = ($('#pp_u').value || '').replace(/^@/, '').trim().toLowerCase().replace(/[^a-z0-9._]/g, ''); if (!h) { toast(t('Type a username first.')); break; } S.handle = h; S.found = h; S.fname = h.split(/[._]/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' '); $('#psw').innerHTML = personForm(); break; }
    case 'loan': loanSheet(v, ui.pid); break;
    case 'lok': activateLoan(L); addMsg(L.pid, 'sys', 'sys', { txt: 'You accepted the loan.' }); save(); render(); toast(t('Accepted. It is now in your records.')); break;
    case 'lno': reasonSheet('loan', id); break;
    case 'd_lok': activateLoan(L); addMsg(L.pid, 'sys', 'sys', { txt: '{n} accepted the loan.', n: person(L.pid).name }); save(); render(); break;
    case 'd_lno': L.st = 'rejected'; L.reason = 'I think the amount was different. Let\'s talk.'; addMsg(L.pid, 'them', 'text', { txt: L.reason }); addMsg(L.pid, 'sys', 'sys', { txt: '{n} rejected the loan.', n: person(L.pid).name }); save(); render(); break;
    case 'recv': paySheet(id, 'part'); break;
    case 'payall': paySheet(id, 'all'); break;
    case 'paypart': paySheet(id, 'part'); break;
    case 'payfirst': { const l = state.loans.find(x => x.pid === ui.pid && x.st === 'active' && x.dir === 'taken'); if (l) paySheet(l.id, 'part'); break; }
    case 'ext': extSheet(id); break;
    case 'remind': addMsg(L.pid, 'me', 'remind', { loan: id, txt: t('Friendly reminder about the loan.') }); save(); render(); toast(t('Reminder sent.')); break;
    case 'remindall': { const l = state.loans.find(x => x.pid === ui.pid && x.st === 'active' && x.dir === 'given'); if (l) { addMsg(l.pid, 'me', 'remind', { loan: l.id, txt: t('Friendly reminder about the loan.') }); save(); render(); toast(t('Reminder sent.')); } break; }
    case 'd_payok': case 'payok': { const m = state.msgs.find(x => x.id === id); const l = loan(m.loan); m.st = 'ok'; applyPay(l, m.amt); if (a === 'd_payok') addMsg(l.pid, 'sys', 'sys', { txt: '{n} confirmed the payment.', n: person(l.pid).name }); save(); render(); break; }
    case 'extok': case 'd_extok': { const m = state.msgs.find(x => x.id === id); const l = loan(m.loan); m.st = 'ok'; l.due = m.due; addMsg(l.pid, 'sys', 'sys', { txt: a === 'extok' ? 'You accepted the new date.' : '{n} accepted the new date.', n: person(l.pid).name }); save(); render(); break; }
    case 'extno': reasonSheet('ext', id); break;
    case 'd_extno': { const m = state.msgs.find(x => x.id === id); m.st = 'no'; m.no = 'Sorry, I need it back on the old date.'; addMsg(m.pid, 'sys', 'sys', { txt: '{n} kept the old date.', n: person(m.pid).name }); save(); render(); break; }
    case 'pstatement': personPdf(ui.pid); break;
    case 'pinfo': { const p = person(ui.pid); sheet(`${shd(esc(p.name))}<div class="detail"><div><span>${t('Username')}</span><span>${p.handle ? '@' + esc(p.handle) : t('Not on the app')}</span></div><div><span>${t('Relationship')}</span><span>${esc(relLabel(p))}</span></div><div><span>${t('Balance')}</span><span>${fm(pBalance(p.id))}</span></div></div><div class="btns"><button class="btn" data-a="pstatement">${I('dl')}${t('Statement PDF')}</button>${!p.onApp ? `<button class="btn" data-a="invite">${t('Invite')}</button>` : ''}<button class="btn no" data-a="delperson">${I('trash')}${t('Remove')}</button></div>`); break; }
    case 'delperson': { const pid = ui.pid; if (state.loans.some(l => l.pid === pid && (l.st === 'active' || l.st === 'waiting'))) { toast(t('Settle or close open loans first.')); break; } state.people = state.people.filter(p => p.id !== pid); state.msgs = state.msgs.filter(m => m.pid !== pid); state.loans = state.loans.filter(l => l.pid !== pid); ui.pid = null; save(); go('people'); break; }
    case 'invite': { const p = person(ui.pid); const b2 = pBalance(p.id); const txt = t('Hi {n}, I keep our money record in the Dwers app. {s} Join with my invite so we both see the same record.', { n: p.name.split(' ')[0], s: b2 ? (b2 > 0 ? t('You owe me {a}.', { a: fm(b2, { show: true }) }) : t('I owe you {a}.', { a: fm(-b2, { show: true }) })) : '' }); sheet(`${shd(t('Invite on WhatsApp'))}<p class="note" style="margin-top:0">${t('Copy this message and send it on WhatsApp yourself, with the statement PDF.')}</p><textarea id="fbtxt" readonly style="width:100%;min-height:110px;border-radius:12px;border:1.5px solid var(--line);background:var(--surf);padding:10px;font-size:15px">${esc(txt)}</textarea><div class="btns"><button class="btn pri" data-a="copyfb">${I('copy')}${t('Copy message')}</button><button class="btn" data-a="pstatement">${I('dl')}${t('Statement PDF')}</button></div>`); break; }
    case 'addbiz': { const n = state.accs.filter(x => x.kind === 'business').length; if (n >= planOf().biz) { upgradeSheet(t('Your plan allows {n} business account(s). Business Pro allows 5, and Business Unlimited has no limit.', { n: planOf().biz })); break; } sheet(`${shd(t('Add business'))}<form data-f="biz"><div class="fld"><label for="bz">${t('Business name')}</label><input id="bz" name="name" required maxlength="40"></div><button class="btn acc full">${t('Add')}</button></form>`); break; }
    case 'addgroup': { if (!['pro', 'unl'].includes(state.set.plan)) { upgradeSheet(t('Business groups come with Business Pro and Business Unlimited.')); break; } const biz = state.accs.filter(x => x.kind === 'business'); if (biz.length < 2) { toast(t('Add at least two businesses first.')); break; } sheet(`${shd(t('Make a group'))}<form data-f="group"><div class="fld"><label for="gn">${t('Group name')}</label><input id="gn" name="name" required maxlength="40" placeholder="${t('For example: All shops')}"></div><div class="fld"><span class="lb">${t('Businesses')}</span>${biz.map(x => `<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" name="accs" value="${x.id}" checked style="width:20px;height:20px">${esc(x.name)}</label>`).join('')}</div><button class="btn acc full">${t('Make group')}</button></form>`); break; }
    case 'samplebiz': sampleBiz(); closeSheet(); render(); toast(t('Added Online Store and the group All shops.')); break;
    case 'plan': state.set.plan = v; save(); render(); toast(v === 'free' ? t('Back on the Free plan. Ads are shown again.') : t('Demo: switched to {p}. No payment was taken.', { p: t(planOf().name) })); break;
    case 'yr': ui.yearly = v === '1'; render(); break;
    case 'pin': pinSheet(); break;
    case 'pinoff': state.set.pin = ''; save(); closeSheet(); render(); toast(t('App lock is off.')); break;
    case 'locknow': ui.locked = true; ui.pin = ''; render(); break;
    case 'key': {
      if (v === '⌫') ui.pin = ui.pin.slice(0, -1); else if (ui.pin.length < 4) ui.pin += v;
      if (ui.pin.length === 4) { if (ui.pin === state.set.pin) { ui.locked = false; ui.pin = ''; render(); return; } ui.pin = ''; $('#lock').innerHTML = lockHtml(); $('#pdots').classList.add('shake'); return; }
      $('#lock').innerHTML = lockHtml(); break;
    }
    case 'cats': go('cats'); break;
    case 'addcat': catSheet(); break;
    case 'ctype': S.ct = v; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.v === v)); break;
    case 'addsub': { const [tp, cid] = v.split(':'); sheet(`${shd(t('Add subcategory'))}<form data-f="sub"><input type="hidden" name="tp" value="${tp}"><input type="hidden" name="cid" value="${esc(cid)}"><div class="fld"><label for="sb">${t('Name')}</label><input id="sb" name="name" required maxlength="30"></div><button class="btn acc full">${t('Add')}</button></form>`); break; }
    case 'link': linkSheet(); break;
    case 'scan': toast(t('Demo: the camera is not used. On a real phone this links your computer.')); break;
    case 'reset': sheet(`${shd(t('Reset demo data?'))}<p>${t('This removes your changes on this device and puts the sample data back.')}</p><div class="btns"><button class="btn" data-a="close">${t('Cancel')}</button><button class="btn no" data-a="doreset">${t('Reset')}</button></div>`); break;
    case 'doreset': { const keep = state.set; state = seed(); state.signedIn = true; state.set = { ...keep, pin: '' }; runRepeats(); save(); closeSheet(); go('home'); toast(t('Sample data is back.')); break; }
    case 'signout': state.signedIn = false; save(); closeSheet(); render(); break;
  }
});
function sampleBiz() {
  if (state.accs.some(a => a.id === 'b2')) return;
  state.accs.push({ id: 'b2', name: 'Online Store', kind: 'business' });
  const r = rng(9), today = sod(new Date());
  state.ents.push({ id: uid(), acc: 'b2', t: 'in', amt: 80000, cat: 'other_in', sub: '', title: 'Opening balance', det: '', at: dtstr(addD(today, -60)), way: 'Bank', pid: '', rep: 'none' });
  for (let i = 60; i >= 0; i--) {
    const at = h => { const d = addD(today, -i); d.setHours(h, 0); return dtstr(d); };
    if (i % 2 === 0) state.ents.push({ id: uid(), acc: 'b2', t: 'in', amt: Math.round((3000 + r() * 12000) / 50) * 50, cat: 'sales', sub: 'Online', title: 'Online orders', det: '', at: at(20), way: 'Bank', pid: '', rep: 'none' });
    if (i % 10 === 5) state.ents.push({ id: uid(), acc: 'b2', t: 'out', amt: Math.round((15000 + r() * 25000) / 50) * 50, cat: 'stock', sub: '', title: 'Packaging and stock', det: '', at: at(12), way: 'Bank', pid: '', rep: 'none' });
    if (i % 15 === 7) state.ents.push({ id: uid(), acc: 'b2', t: 'out', amt: 9000, cat: 'other_out', sub: '', title: 'Online ads', det: '', at: at(11), way: 'Card', pid: '', rep: 'none' });
  }
  if (!state.groups.length) state.groups.push({ id: 'g1', name: 'All shops', accs: ['b1', 'b2'] });
  state.cur = 'g1'; save();
}
document.addEventListener('submit', ev => {
  const f = ev.target.closest('form[data-f]'); if (!f) return; ev.preventDefault();
  const fd = Object.fromEntries(new FormData(f)); const k = f.dataset.f;
  if (k === 'entry') {
    const wasEdit = !!S.edit; const amt = parseAmt(fd.amt); if (!(amt > 0)) { toast(t('Please type an amount above 0.')); $('#f_amt').focus(); return; }
    const e = S.edit ? state.ents.find(x => x.id === S.edit) : { id: uid() };
    Object.assign(e, { acc: fd.acc, t: S.t, amt, cat: S.cat, sub: S.sub, title: fd.title.trim() || t(catOf(S.cat).name), det: fd.det.trim(), at: fd.at || dtstr(new Date()), way: fd.way, pid: fd.pid, rcpt: S.rcpt || '' });
    const oldRep = e.rep; e.rep = fd.rep; if (e.rep !== 'none' && (oldRep !== e.rep || !e.nx)) e.nx = nextDate(e.at, e.rep); if (e.rep === 'none') delete e.nx;
    if (!S.edit) state.ents.push(e);
    const n = runRepeats(); save(); closeSheet(); render(); toast(wasEdit ? t('Saved.') : t('Saved {a}.', { a: fm(amt) }) + (n ? ' ' + t('{n} repeats added.', { n }) : '')); budgetCheck(e); return;
  }
  if (k === 'loan') {
    const amt = parseAmt(fd.amt); if (!(amt > 0)) { toast(t('Please type an amount above 0.')); return; }
    const p = person(fd.pid); const l = { id: uid(), pid: p.id, acc: fd.acc || 'p', dir: S.dir, amt, at: dtstr(parse(fd.at + 'T' + fmtT24())), due: fd.due, st: 'waiting', by: 'me', paid: 0, way: fd.way, note: fd.note.trim(), extra: parseAmt(fd.extra) || 0 };
    state.loans.push(l); addMsg(p.id, 'me', 'loan', { loan: l.id });
    if (!p.onApp) { activateLoan(l); addMsg(p.id, 'sys', 'sys', { txt: '{n} is not on the app, so this is saved as your own record.', n: p.name }); }
    save(); closeSheet(); ui.pid = p.id; ui.view = 'chat'; render(); toast(p.onApp ? t('Request sent. Waiting for {n}.', { n: p.name.split(' ')[0] }) : t('Saved.')); return;
  }
  if (k === 'pay') {
    const l = loan(S.loan); let amt = parseAmt(fd.amt); if (!(amt > 0)) { toast(t('Please type an amount above 0.')); return; } amt = Math.min(amt, left(l));
    if (l.dir === 'given') { addMsg(l.pid, 'them', 'pay', { loan: l.id, amt, st: 'ok' }); applyPay(l, amt); }
    else { const p = person(l.pid); if (p.onApp) addMsg(l.pid, 'me', 'pay', { loan: l.id, amt, st: 'wait' }); else { addMsg(l.pid, 'me', 'pay', { loan: l.id, amt, st: 'ok' }); applyPay(l, amt); } }
    save(); closeSheet(); render(); return;
  }
  if (k === 'ext') { const l = loan(S.loan); addMsg(l.pid, 'me', 'ext', { loan: l.id, due: fd.due, reason: fd.reason.trim(), st: 'wait' }); save(); closeSheet(); render(); return; }
  if (k === 'reason') {
    if (S.kind === 'loan') { const l = loan(S.id); l.st = 'rejected'; l.reason = fd.reason.trim(); addMsg(l.pid, 'sys', 'sys', { txt: 'You rejected the loan.' }); }
    else { const m = state.msgs.find(x => x.id === S.id); m.st = 'no'; m.no = fd.reason.trim(); addMsg(m.pid, 'sys', 'sys', { txt: 'You kept the old date.' }); }
    save(); closeSheet(); render(); return;
  }
  if (k === 'person') {
    const name = (fd.name || '').trim(); if (!name) { toast(t('Please type a name.')); return; }
    const p = { id: uid(), name, handle: S.mode === 'app' ? S.found : '', type: fd.type, rel: fd.type === 'Family' ? fd.rel : '', onApp: S.mode === 'app', phone: fd.phone || '' };
    state.people.push(p); addMsg(p.id, 'sys', 'sys', { txt: p.onApp ? 'You added {n}. Records you share both of you can see.' : 'You added {n}. Only you see this record until they join.', n: name });
    save(); closeSheet(); ui.pid = p.id; ui.view = 'chat'; render(); return;
  }
  if (k === 'note') { const txt = (fd.txt || '').trim(); if (!txt) return; addMsg(ui.pid, 'me', 'text', { txt }); save(); render(); setTimeout(() => $('.ccomp input')?.focus(), 0); return; }
  if (k === 'transfer') {
    const amt = parseAmt(fd.amt); if (!(amt > 0)) { toast(t('Please type an amount above 0.')); return; } if (fd.from === fd.to) { toast(t('Pick two different accounts.')); return; }
    const link = uid(), A = acc(fd.from), B = acc(fd.to), tp = fd.type;
    addEnt(fd.from, 'out', amt, 'draw', `${t(tp)} to ${B.name}`, { link, sub: '', way: 'Bank' });
    addEnt(fd.to, 'in', amt, 'profit', `${t(tp)} from ${A.name}`, { link, sub: tp, way: 'Bank' });
    save(); closeSheet(); render(); toast(t('Moved {a} from {f} to {to}.', { a: fm(amt), f: A.name, to: B.name })); return;
  }
  if (k === 'budget') { const amt = parseAmt(fd.amt); if (!(amt > 0)) { toast(t('Please type an amount above 0.')); return; } (state.budgets[state.cur] = state.budgets[state.cur] || {})[fd.cat] = amt; save(); closeSheet(); render(); return; }
  if (k === 'pin') { if (!/^\d{4}$/.test(fd.pin)) { toast(t('Use 4 numbers.')); return; } state.set.pin = fd.pin; save(); closeSheet(); render(); toast(t('App lock is on.')); return; }
  if (k === 'cat') { const name = fd.name.trim(); if (!name) return; (state.custom[S.ct] = state.custom[S.ct] || []).push({ id: 'c_' + uid(), name, ic: 'tag', c: COLORS[state.custom[S.ct].length % COLORS.length], subs: fd.subs.split(',').map(s => s.trim()).filter(Boolean) }); save(); closeSheet(); render(); return; }
  if (k === 'sub') { const c = cats(fd.tp).find(x => x.id === fd.cid); const name = fd.name.trim(); if (!name) return; if (CATS[fd.tp].includes(c)) { state.extraSubs = state.extraSubs || {}; (state.extraSubs[c.id] = state.extraSubs[c.id] || []).push(name); c.subs.push(name); } else c.subs.push(name); save(); closeSheet(); render(); return; }
  if (k === 'biz') { const name = fd.name.trim(); if (!name) return; const id = 'b' + uid(); state.accs.push({ id, name, kind: 'business' }); state.cur = id; save(); closeSheet(); render(); toast(t('Added {n}.', { n: name })); return; }
  if (k === 'group') { const ids = new FormData(f).getAll('accs'); if (ids.length < 2) { toast(t('Pick at least two businesses.')); return; } const g = { id: 'g' + uid(), name: fd.name.trim(), accs: ids }; state.groups.push(g); state.cur = g.id; save(); closeSheet(); render(); return; }
});
const fmtT24 = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
document.addEventListener('input', ev => {
  const el = ev.target;
  if (el.id === 'pq') { ui.pq = el.value; const pl = $('#plist'); if (pl) pl.innerHTML = peopleList() + (pl.closest('.side') && state.set.plan === 'free' ? `<div style="padding:0 14px 14px">${adSlot()}</div>` : ''); }
  if (el.id === 'rq') { ui.q = el.value; $('#stlist').innerHTML = stList(statement(curIds())); }
  if (el.id === 'f_amt') { const v = parseAmt(el.value); $('#calc').textContent = /[+\-*/]/.test(el.value.replace(/^-/, '')) && Number.isFinite(v) ? '= ' + fmtN(v) : t('You can type sums like 120+45'); }
});
document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.dataset.s) { const k = el.dataset.s; state.set[k] = el.type === 'checkbox' ? el.checked : k === 'week' ? +el.value : el.value; save(); render(); return; }
  if (el.id === 'rft') { ui.ft = el.value; $('#stlist').innerHTML = stList(statement(curIds())); }
  if (el.id === 'rfc') { ui.fc = el.value; $('#stlist').innerHTML = stList(statement(curIds())); }
  if (el.id === 'cf' || el.id === 'ct') { ui[el.id === 'cf' ? 'from' : 'to'] = el.value; render(); }
  if (el.id === 'pp_t') { S.type = el.value; const nm = $('#pp_n')?.value; if (nm != null) S.fname = nm; $('#psw').innerHTML = personForm(); }
  if (el.id === 'f_rcpt' && el.files?.[0]) {
    const file = el.files[0]; const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(1, 640 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); S.rcpt = c.toDataURL('image/jpeg', .7); URL.revokeObjectURL(url); $('#rcptw').innerHTML = rcptHtml(); };
    img.onerror = () => toast(t('That file is not a photo this browser can open.')); img.src = url;
  }
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && $('#sheet').classList.contains('open')) closeSheet();
  if (ui.locked && !$('#lock').hidden && /^[0-9]$|^Backspace$/.test(ev.key)) { const k = ev.key === 'Backspace' ? '⌫' : ev.key; document.querySelector(`.keys [data-v="${k}"]`)?.click(); }
});
let wasWide = matchMedia('(min-width:900px)').matches;
addEventListener('resize', () => { const w = matchMedia('(min-width:900px)').matches; if (w !== wasWide) { wasWide = w; if (!w && ui.view === 'chat' && !ui.pid) ui.view = 'people'; render(); } });

/* ========== boot ========== */
function start() {
  state = load();
  if (!state || state.v !== 1) state = seed();
  for (const id in state.extraSubs || {}) { const c = CATS.in.concat(CATS.out).find(x => x.id === id); if (c) for (const s of state.extraSubs[id]) if (!c.subs.includes(s)) c.subs.push(s); }
  runRepeats();
  if (state.set.pin) ui.locked = true;
  if (!acc(state.cur) && !grp(state.cur)) state.cur = 'p';
  render();
}
start();
}
