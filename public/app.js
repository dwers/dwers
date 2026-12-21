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
const MINOR = new Map();
const minorOf = c => { if (!MINOR.has(c)) { let d = 2; try { d = new Intl.NumberFormat('en', { style: 'currency', currency: c }).resolvedOptions().maximumFractionDigits; } catch (e) { } MINOR.set(c, d); } return MINOR.get(c); };
/* Round to the currency's own smallest unit (cents, fils, whole yen). Uses exponent strings so 1.005 rounds to 1.01, not 1.00. */
const round2 = n => { n = +n; if (!Number.isFinite(n) || Math.abs(n) < 1e-9) return 0; const d = minorOf((typeof state !== 'undefined' && state?.set?.cur) || 'USD'), sg = n < 0 ? -1 : 1; const r = sg * Number(Math.round(Number(Math.abs(n) + 'e' + d)) + 'e-' + d); return r === 0 ? 0 : r; };
const I = window.ic;
const COLORS = ['#7c3aed', '#0e9f6e', '#e8590c', '#1c7ed6', '#d6336c', '#0c8599', '#ae3ec9', '#f08c00', '#5c7cfa', '#2b8a3e'];
const colorOf = s => COLORS[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
const initials = n => String(n).trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';

/* ========== text ========== */
const curLang = () => { const l = state?.set?.lang; return !l || l === 'auto' ? Loc.pickLang() : l; };
const LOC = () => Loc.locale(state?.set?.lang);
const SING = { entries: 'entry', accounts: 'account', groups: 'group', repeats: 'repeat' };
const t = (s, v) => { const l = curLang(); let r = (window.L10N?.[l]?.[s]) || s; if (v) for (const k in v) r = r.split('{' + k + '}').join(v[k]); if (v && (l === 'en' || r === s)) r = r.replace(/(^|\D)1 (entries|accounts|groups|repeats)\b/g, (m, a, w) => a + '1 ' + SING[w]); return r; };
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
const LOANC = ['loanin', 'loanback', 'loanout', 'loanrepay'];
const hid = () => { if (!state.hid) state.hid = { c: [], s: {} }; if (!state.hid.s) state.hid.s = {}; if (!state.hid.c) state.hid.c = []; return state.hid; };
const hidCat = id => (state.hid?.c || []).includes(id);
const subsOf = c => c.subs.filter(x => !(state.hid?.s?.[c.id] || []).includes(x));
const visCats = tp => cats(tp).filter(c => !hidCat(c.id) && !LOANC.includes(c.id));
const catOf = id => [...cats('in'), ...cats('out')].find(c => c.id === id) || { id, name: 'Other', ic: 'tag', c: '#868e96', subs: [] };
const RELS = { family: ['Father', 'Mother', 'Brother', 'Sister', 'Son', 'Daughter', 'Husband', 'Wife', 'Uncle', 'Aunt', 'Cousin', 'Grandparent', 'In-law', 'Other family'] };
const RELTYPES = ['Friend', 'Family', 'Employee', 'Customer', 'Supplier', 'Other'];
const WAYS = ['Cash', 'Bank', 'Card', 'Other'];
const REPEATS = ['none', 'daily', 'weekly', 'monthly', 'yearly'];
const planOf = () => ({ id: 'free', name: 'Free', biz: 999 });

/* ========== state ========== */
let state = null;
const sess = { mode: null, user: null, cloud: false, needHandle: false };
const ui = { view: 'home', pid: null, rtab: 'statement', per: 'month', off: 0, from: '', to: '', q: '', ft: 'all', fc: '', calOff: 0, calSel: null, pq: '', locked: false, pin: '' };
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const cacheKey = () => 'dwers:data:' + (sess.mode === 'google' && sess.user ? sess.user.uid : 'guest');
const localPin = () => lsGet('dwers:pin') || '';
/* Fingerprint or face unlock: a passkey kept on this device only (WebAuthn platform authenticator).
   It only unlocks the app on this device; Google sign-in stays the way back in. */
const localBio = () => { try { const b = JSON.parse(lsGet('dwers:bio') || 'null'); return b && b.id && (!sess.user || b.uid === sess.user.uid) ? b : null; } catch (e) { return null; } };
const lockOn = () => !!(localPin() || localBio());
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
let bioAvail = null;
try { window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable?.().then(v => { bioAvail = !!v; if (ui.view === 'settings') render(); }).catch(() => { bioAvail = false; }); if (!window.PublicKeyCredential) bioAvail = false; } catch (e) { bioAvail = false; }
async function bioCreate() {
  const u = sess.user || {}, name = state.me?.handle ? '@' + state.me.handle : (u.email || 'Dwers');
  const cred = await navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: 'Dwers', id: location.hostname }, user: { id: new TextEncoder().encode((u.uid || 'guest').slice(0, 60)), name, displayName: state.me?.name || u.displayName || name }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000, attestation: 'none' } });
  if (!cred) throw new Error('none');
  lsSet('dwers:bio', JSON.stringify({ id: b64u(cred.rawId), uid: u.uid || '' }));
}
async function bioCheck() {
  const b = localBio(); if (!b) return false;
  const a = await navigator.credentials.get({ publicKey: { challenge: rnd(32), rpId: location.hostname, allowCredentials: [{ type: 'public-key', id: unb64u(b.id), transports: ['internal', 'hybrid'] }], userVerification: 'required', timeout: 60000 } });
  return !!(a && b64u(a.rawId) === b.id);
}
let bioBusy = false;
function bioUnlock(auto) {
  if (bioBusy || !localBio()) return; bioBusy = true;
  bioCheck().then(ok => { bioBusy = false; if (ok) { ui.locked = false; ui.pin = ''; render(); } })
    .catch(e => { bioBusy = false; if (!auto && e?.name !== 'NotAllowedError' && e?.name !== 'AbortError') toast(t('Could not check your fingerprint or face. Please try again.')); });
}
const emptyState = () => ({ v: 2, me: { name: '', handle: '' }, set: { cur: Loc.defaultCurrency(), lang: 'auto', df: 'auto', week: Loc.weekStart(Loc.locale('auto')), theme: 'system', pin: '', hide: false }, accs: [{ id: 'p', name: 'Personal', kind: 'personal' }], groups: [], cur: 'p', custom: { in: [], out: [] }, extraSubs: {}, hid: { c: [], s: {} }, ents: [], people: [], loans: [], msgs: [], budgets: {} });
const metaOut = () => ({ v: 2, me: state.me, set: { ...state.set, pin: '' }, accs: state.accs, groups: state.groups, custom: state.custom, extraSubs: state.extraSubs || {}, hid: state.hid || { c: [], s: {} }, del: state.del || null, budgets: state.budgets });
const save = () => {
  if (!lsSet(cacheKey(), JSON.stringify(state)) && sess.mode !== 'google') toast(t('This device is out of space. Remove some receipt photos to keep saving.'));
  if (sess.mode === 'google' && sess.cloud) Sync.push(state, metaOut());
};
const load = () => { try { const s = lsGet(cacheKey()); return s ? JSON.parse(s) : null; } catch (e) { return null; } };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };

/* repeating entries: add what is due up to now */
function nextDate(s, rep) { const d = parse(s); if (rep === 'daily') return dtstr(addD(d, 1)); if (rep === 'weekly') return dtstr(addD(d, 7)); if (rep === 'yearly') return dtstr(addM(d, 12)); return dtstr(addM(d, 1)); }
function runRepeats() {
  const now = new Date(); let n = 0;
  for (const e of [...state.ents]) {
    if (!e.rep || e.rep === 'none') continue;
    if (!e.nx) e.nx = nextDate(e.at, e.rep);
    let guard = 0;
    while (parse(e.nx) <= now && guard++ < 400) {
      const rid = 'R_' + e.id + '_' + e.nx.replace(/\D/g, ''); if (!state.ents.some(x => x.id === rid)) { state.ents.push({ ...e, id: rid, at: e.nx, rep: 'none', nx: undefined, from: e.id, rcpt: '' }); n++; }
      e.nx = nextDate(e.nx, e.rep);
    }
  }
  return n;
}

/* ========== money & dates ========== */
const fmtN = n => Loc.number(n, LOC());
const fmtA = n => { const d = minorOf(state.set.cur); return new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(round2(n)); };
const DTF = new Map(); const dtf = (o, k) => { const key = LOC() + k; let f = DTF.get(key); if (!f) { try { f = new Intl.DateTimeFormat(LOC(), o); } catch (e) { f = new Intl.DateTimeFormat('en', o); } DTF.set(key, f); } return f; };
const monthName = (d, long) => dtf(long ? { month: 'long', year: 'numeric' } : { month: 'short' }, long ? 'ml' : 'ms').format(d);
const dayShort = d => dtf({ weekday: 'short' }, 'wd').format(d);
const fm = (n, o = {}) => { if (state.set.hide && !o.show) return '••••'; n = round2(n); const r = Loc.money(n, state.set.cur, LOC(), !!o.sign); if (!Loc.RTL.has(curLang())) return r; return /[0-9A-Za-z]/.test(r) ? '\u2066' + r.replace(/[\u200e\u200f\u061c]/g, '') + '\u2069' : '\u2068' + r + '\u2069'; };
const fmtDnum = d => { const D = pad(d.getDate()), M = pad(d.getMonth() + 1), Y = d.getFullYear(); return state.set.df === 'mdy' ? `${M}/${D}/${Y}` : state.set.df === 'ymd' ? `${Y}-${M}-${D}` : `${D}/${M}/${Y}`; };
const fmtD = s => { const d = typeof s === 'string' ? parse(s) : s; return !state.set.df || state.set.df === 'auto' ? dtf({ year: 'numeric', month: '2-digit', day: '2-digit' }, 'd').format(d) : fmtDnum(d); };
const fmtDA = s => { const d = typeof s === 'string' ? parse(s) : s; const x = fmtD(d); return /[^\x20-\x7e]/.test(x) ? fmtDnum(d) : x; };
const fmtT = s => { const d = typeof s === 'string' ? parse(s) : s; return dtf({ hour: 'numeric', minute: '2-digit' }, 't').format(d); };
const nice = s => dtf({ day: 'numeric', month: 'short' }, 'n').format(typeof s === 'string' ? parse(s) : s);
const dayName = s => { const d = sod(parse(s)), td = sod(new Date()); const diff = Math.round((td - d) / 864e5); if (diff === 0) return t('Today'); if (diff === 1) return t('Yesterday'); if (diff === -1) return t('Tomorrow'); return `${dayShort(d)}, ${nice(s)}${d.getFullYear() !== td.getFullYear() ? ' ' + d.getFullYear() : ''}`; };
const ago = s => { const d = parse(s), td = sod(new Date()); return sod(d).getTime() === td.getTime() ? fmtT(s) : Math.round((td - sod(d)) / 864e5) === 1 ? t('Yesterday') : fmtD(s); };

const acc = id => state.accs.find(a => a.id === id);
const grp = id => state.groups.find(g => g.id === id);
const curIds = () => grp(state.cur) ? grp(state.cur).accs : [state.cur];
const curName = () => grp(state.cur)?.name || acc(state.cur)?.name || '';
const isGroup = () => !!grp(state.cur);
const entsIn = ids => state.ents.filter(e => ids.includes(e.acc));
const sum = (list, tp) => round2(list.reduce((a, e) => a + (e.t === tp ? +e.amt || 0 : 0), 0));
const net = list => round2(sum(list, 'in') - sum(list, 'out'));
const inRange = (list, a, b) => list.filter(e => { const d = parse(e.at); return d >= a && d < b; });
const monthStart = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), 1);
const byDate = (a, b) => parse(b.at) - parse(a.at);
const person = id => state.people.find(p => p.id === id);
const loan = id => state.loans.find(l => l.id === id);
const paidOf = l => round2(state.msgs.reduce((a, m) => a + (m.k === 'pay' && m.st === 'ok' && m.loan === l.id ? +m.amt || 0 : 0), 0));
const left = l => round2(l.amt + (l.extra || 0) - paidOf(l));
const overdue = l => l.st === 'active' && parse(l.due) < sod(new Date());

function periodRange() {
  const now = new Date(), o = ui.off;
  if (ui.per === 'day') { const a = addD(sod(now), o); return [a, addD(a, 1), dayName(dtstr(a))]; }
  if (ui.per === 'week') { const td = sod(now); const back = (td.getDay() - state.set.week + 7) % 7; const a = addD(td, -back + o * 7); const b = addD(a, 7); return [a, b, `${nice(dtstr(a))} – ${nice(dtstr(addD(b, -1)))}`]; }
  if (ui.per === 'month') { const a = new Date(now.getFullYear(), now.getMonth() + o, 1); return [a, new Date(a.getFullYear(), a.getMonth() + 1, 1), monthName(a, true)]; }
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
  let run = opening; rows = rows.map(e => { run = round2(run + (e.t === 'in' ? e.amt : -e.amt)); return { e, run }; });
  if (filt) {
    const q = ui.q.trim().toLowerCase();
    rows = rows.filter(({ e }) => (ui.ft === 'all' || e.t === ui.ft) && (!ui.fc || e.cat === ui.fc) && (!q || [e.title, e.det, String(e.amt), person(e.pid)?.name, t(catOf(e.cat).name), e.sub].join(' ').toLowerCase().includes(q)));
  }
  const inP = all.filter(e => { const d = parse(e.at); return d >= a && d < b; });
  const loans = { given: sum(inP.filter(e => e.cat === 'loanout'), 'out'), back: sum(inP.filter(e => e.cat === 'loanback'), 'in'), taken: sum(inP.filter(e => e.cat === 'loanin'), 'in'), repaid: sum(inP.filter(e => e.cat === 'loanrepay'), 'out') };
  const open = state.loans.filter(l => ids.includes(l.acc) && l.st === 'active');
  loans.openGiven = round2(open.filter(l => l.dir === 'given').reduce((s, l) => s + left(l), 0));
  loans.openTaken = round2(open.filter(l => l.dir === 'taken').reduce((s, l) => s + left(l), 0));
  return { a, b, label, opening, tin, tout, closing: round2(opening + tin - tout), rows, loans };
}

/* people balances: positive = they owe me */
function pBalance(pid) {
  let n = 0;
  for (const l of state.loans) if (l.pid === pid && l.st === 'active') n += l.dir === 'given' ? left(l) : -left(l);
  return round2(n);
}
const needsMe = pid => state.msgs.some(m => m.pid === pid && ((m.k === 'loan' && m.by === 'them' && loan(m.loan)?.st === 'waiting') || (m.k === 'ext' && m.by === 'them' && m.st === 'wait') || (m.k === 'pay' && m.by === 'them' && m.st === 'wait')));
const lastMsg = pid => state.msgs.filter(m => m.pid === pid).sort(byDate)[0];

const SYS = { accept: ['You accepted the loan.', '{n} accepted the loan.'], reject: ['You rejected the loan.', '{n} rejected the loan.'], closed: ['Fully returned. This loan is closed.', 'Fully returned. This loan is closed.'], payok: ['You confirmed the payment.', '{n} confirmed the payment.'], extok: ['You accepted the new date.', '{n} accepted the new date.'], extno: ['You kept the old date.', '{n} kept the old date.'], due: ['You changed the return date.', '{n} changed the return date.'], added: ['You added {n}.', 'You added {n}.'], own: ['{n} is not on Dwers, so this is your own record.', '{n} is not on Dwers, so this is your own record.'] };
const sysText = (m, p) => m.ev && SYS[m.ev] ? t(SYS[m.ev][m.actor === 'them' ? 1 : 0], { n: p?.name?.split(' ')[0] || '' }) : t(m.txt || '', { n: m.n || '' });
const addSys = (pid, ev, extra = {}) => addMsg(pid, 'sys', 'sys', { ev, actor: 'me', ...extra });

/* ========== UI helpers ========== */
let toastTimer;
function toast(msg, undo) {
  const el = $('#toast'); el.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button data-a="undo">${t('Undo')}</button>` : ''}`;
  el.classList.add('show'); toast.undo = undo; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), undo ? 6000 : 3200);
}
const S = {}; // current sheet state
function sheet(html, cls = '') { const el = $('#sheet'); el.innerHTML = `<div class="bk" data-a="close"></div><div class="pnl ${cls}" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`; el.classList.add('open'); setTimeout(() => el.querySelector('input:not([type=file]):not([type=hidden]),select,textarea,button:not([data-a=close])')?.focus({ preventScroll: true }), 30); }
function closeSheet() { $('#sheet').classList.remove('open'); $('#sheet').innerHTML = ''; for (const k in S) delete S[k]; CK.open = false; }
const shd = title => `<div class="shd"><h2>${title}</h2><button class="iconbtn" data-a="close" aria-label="${t('Close')}">${I('x')}</button></div>`;
const catIcon = (c, size = '') => `<span class="ci ${size}" style="background:${c.c}22;color:${c.c}">${I(c.ic)}</span>`;
const av = (p, sz = 46) => `<span class="av" style="background:${colorOf(p.id)};width:${sz}px;height:${sz}px;font-size:${Math.round(sz * .37)}px">${esc(initials(p.name))}</span>`;
const adSlot = () => '';
const relLabel = p => p.type === 'Family' && p.rel ? t(p.rel) : t(p.type);
function setTheme() { const th = state?.set?.theme; document.documentElement.style.colorScheme = th === 'light' || th === 'dark' ? th : ''; }
function setLang() { const l = curLang(); document.documentElement.lang = l; document.documentElement.dir = Loc.RTL.has(l) ? 'rtl' : 'ltr'; ensureLang(l); }
const LOADING = new Set();
function ensureLang(l) { if (l === 'en' || window.L10N?.[l] || LOADING.has(l)) return; LOADING.add(l); const sc = document.createElement('script'); sc.src = '/lang/' + l + '.js'; sc.onload = () => { DTF.clear(); render(); }; sc.onerror = () => LOADING.delete(l); document.head.appendChild(sc); }

/* ========== entry row ========== */
function entryRow(e, showRun) {
  const c = catOf(e.cat), p = person(e.pid);
  const meta = [e.sub ? t(e.sub) : e.title ? t(c.name) : '', p ? p.name : '', fmtT(e.at), isGroup() ? acc(e.acc)?.name : ''].filter(Boolean).map(esc).join(' · ');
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
  ${!state.ents.length ? `<div class="sec card welcome"><h2>${t('Welcome to Dwers')}</h2><p class="mute" style="margin:6px 0 10px">${t('Start by adding money you got or spent today. Tap the + button any time.')}</p><button class="curline" data-a="curpick">${I('coin')}<span>${t('Your currency: {c}', { c: esc(Loc.currencyName(state.set.cur, LOC())) + ' (' + esc(state.set.cur) + ')' })}</span><b>${t('Change')}</b></button><div class="btns" style="margin-top:0"><button class="btn acc" data-a="quick" data-v="in">${I('down')}${t('Money in')}</button><button class="btn pri" data-a="quick" data-v="out">${I('up')}${t('Money out')}</button></div></div>` : ''}
  <div class="sec card"><div class="hd"><h2>${t('This week')}</h2><div class="legend"><span><i style="background:var(--in)"></i>${t('In')}</span><span><i style="background:var(--out)"></i>${t('Out')}</span></div></div>
  <div class="week">${week.map((w, i) => `<div class="col ${i === 6 ? 'today' : ''}" title="${esc(nice(dtstr(w.d)))}: +${fmtN(w.i)} / −${fmtN(w.o)}"><div class="bars"><span class="b bi" style="height:${w.i / mx * 100}%"></span><span class="b bo" style="height:${w.o / mx * 100}%"></span></div><span class="d">${dayShort(w.d)}</span></div>`).join('')}</div></div>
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
  for (const id of ids) { const b = state.budgets[id] || {}; for (const c in b) { const spent = sum(inRange(entsIn([id]), ms, end).filter(e => e.cat === c), 'out'); const p = spent / b[c] * 100; if (p >= 80) out.push({ p, txt: p >= 100 ? t('{c} budget is over by {a}.', { c: t(catOf(c).name), a: fm(spent - b[c]) }) : t('{c} budget is {p}% used.', { c: t(catOf(c).name), p: Math.min(99, Math.floor(p)) }) }); } }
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
  if (!state.people.length) return `<div class="empty">${I('users')}<p>${t('Add someone by their Dwers username to keep shared loan records, or add someone who is not on Dwers yet.')}</p><button class="btn pri" data-a="addperson">${I('plus')}${t('Add person')}</button></div>`;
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
  if (m.k === 'sys') return sysText(m, person(m.pid));
  return (m.by === 'me' ? t('You') + ': ' : '') + m.txt;
}
function sideHtml() {
  return `<div class="ph"><div class="brandrow">${logo()}<span>Dwers</span></div><div style="display:flex;gap:8px"><label class="search" style="flex:1">${I('search')}<input id="pq" placeholder="${t('Search people')}" value="${esc(ui.pq)}" aria-label="${t('Search people')}"></label><button class="iconbtn" data-a="addperson" aria-label="${t('Add person')}" style="background:var(--surf2)">${I('plus')}</button></div></div><div class="list" id="plist">${peopleList()}</div>`;
}
function vPeople() {
  return `<div class="wrap" style="padding-inline:0"><div style="padding:0 16px"><div class="top"><h1>${t('People')}</h1><div class="grow"></div><button class="btn sm pri" data-a="addperson">${I('plus')}${t('Add')}</button></div><label class="search">${I('search')}<input id="pq" placeholder="${t('Search people')}" value="${esc(ui.pq)}" aria-label="${t('Search people')}"></label></div><div id="plist" style="margin-top:8px">${peopleList()}</div></div>`;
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
  <div class="chead"><button class="iconbtn only-narrow" data-a="nav" data-v="people" aria-label="${t('Back')}">${I('back', 'flip')}</button>${av(p, 40)}<div class="tx"><b>${esc(p.name)}</b><span>${p.onApp && p.handle ? '@' + esc(p.handle) + ' · ' : p.onApp ? '' : t('Not on Dwers') + ' · '}${esc(relLabel(p))}</span></div>${pBalance(p.id) > 0 ? `<button class="iconbtn wa" data-a="wa" aria-label="${t('Remind on WhatsApp')}" title="${t('Remind on WhatsApp')}">${I('wa')}</button>` : ''}<button class="iconbtn" data-a="pstatement" aria-label="${t('Statement PDF')}" title="${t('Statement PDF')}">${I('dl')}</button><button class="iconbtn" data-a="pinfo" aria-label="${t('Details')}">${I('more')}</button></div>
  <div class="csum">${I('coin')}<span class="grow">${sumTxt}</span>${!p.onApp ? `<button class="btn sm" data-a="invite">${t('Invite')}</button>` : ''}</div>
  <div class="cbody" id="cbody">${body || `<div class="msg sys"><span>${t('No records with {n} yet. Give or take a loan to start.', { n: esc(p.name) })}</span></div>`}</div>
  <div class="cfoot"><div class="cacts"><button class="btn sm" data-a="loan" data-v="given">${I('give')}${t('Give loan')}</button><button class="btn sm" data-a="loan" data-v="taken">${I('take')}${t('Take loan')}</button>${lent && p.onApp ? `<button class="btn sm" data-a="remindall">${I('bell')}${t('Remind')}</button>` : ''}${pBalance(p.id) > 0 ? `<button class="btn sm" data-a="wa">${I('wa')}${t('Remind on WhatsApp')}</button>` : ''}${owe ? `<button class="btn sm" data-a="payfirst">${I('up')}${t('Pay back')}</button>` : ''}<button class="btn sm" data-a="pstatement">${I('dl')}${t('Statement')}</button></div>
  <form class="ccomp" data-f="note"><input name="txt" placeholder="${t('Write a note')}" aria-label="${t('Write a note')}" autocomplete="off"><button class="send" aria-label="${t('Send')}">${I('send', 'flip')}</button></form></div></div>`;
}
function msgHtml(m, p) {
  const side = m.by === 'me' ? 'me' : m.by === 'them' ? 'them' : 'sys';
  const first = p.name.split(' ')[0];
  if (m.k === 'sys') return `<div class="msg sys"><span>${esc(sysText(m, p))}</span></div>`;
  const time = `<div class="t">${fmtT(m.at)}</div>`;
  if (m.k === 'text') return `<div class="msg ${side}"><div class="bub">${esc(m.txt)}${time}</div></div>`;
  const l = loan(m.loan);
  if (m.k === 'remind') return `<div class="msg ${side}"><div class="bub">${I('bell', 'small')} <b>${t('Reminder')}</b><br>${esc(m.txt || '')}${l ? `<br><span class="mute small">${t('{a} due {d}', { a: fm(left(l)), d: nice(l.due) })}</span>` : ''}${time}</div></div>`;
  if (m.k === 'pay') {
    const meLender = l.dir === 'given';
    let acts = '';
    if (m.st === 'wait' && m.by === 'me') acts = `<div class="ld">${t('Waiting for {n} to confirm.', { n: esc(first) })}</div>`;
    if (m.st === 'wait' && m.by === 'them' && meLender) acts = `<div class="acts"><button class="btn sm ok" data-a="payok" data-id="${m.id}">${I('check')}${t('Confirm received')}</button></div>`;
    return `<div class="msg ${side}"><div class="bub lcard"><div class="lh">${I(meLender ? 'down' : 'up', 'small')}${meLender ? t('{n} paid you back', { n: esc(first) }) : t('You paid back')}</div><div class="la num ${meLender ? 'in' : 'out'}">${fm(m.amt)}</div><div class="ld">${m.st === 'wait' ? `<span class="chip wait">${t('Waiting for confirmation')}</span>` : `<span class="chip in">${t('Confirmed')}</span>`}</div>${acts}<div class="t" style="padding:0 12px 8px">${fmtT(m.at)}</div></div></div>`;
  }
  if (m.k === 'ext') {
    let acts = '';
    if (m.st === 'wait' && m.by === 'them') acts = `<div class="acts"><button class="btn sm ok" data-a="extok" data-id="${m.id}">${t('Accept new date')}</button><button class="btn sm no" data-a="extno" data-id="${m.id}">${t('Reject')}</button></div>`;
    if (m.st === 'wait' && m.by === 'me') acts = `<div class="ld">${t('Waiting for {n} to answer.', { n: esc(first) })}</div>`;
    const stc = m.st === 'wait' ? `<span class="chip wait">${t('Waiting')}</span>` : m.st === 'ok' ? `<span class="chip in">${t('New date accepted')}</span>` : `<span class="chip out">${t('Rejected')}</span>`;
    return `<div class="msg ${side}"><div class="bub lcard"><div class="lh">${I('clock', 'small')}${t('Asked for more time')}</div><div class="ld" style="padding-top:6px"><div><span>${t('New return date')}</span><b>${esc(fmtD(m.due))}</b></div>${m.reason ? `<div><span>${t('Reason')}</span><span>${esc(m.reason)}</span></div>` : ''}${m.no ? `<div><span>${t('Answer')}</span><span>${esc(m.no)}</span></div>` : ''}<div style="margin-top:6px">${stc}</div></div>${acts}<div class="t" style="padding:0 12px 8px">${fmtT(m.at)}</div></div></div>`;
  }
  if (m.k === 'loan') {
    const given = l.dir === 'given';
    const title = given ? (m.by === 'me' ? t('You gave a loan') : t('{n} says you gave a loan', { n: esc(first) })) : (m.by === 'me' ? t('You took a loan') : t('{n} gave you a loan', { n: esc(first) }));
    const st = { waiting: `<span class="chip wait">${t('Waiting')}</span>`, active: overdue(l) ? `<span class="chip out">${t('Overdue')}</span>` : `<span class="chip brand">${t('Accepted')}</span>`, rejected: `<span class="chip out">${t('Rejected')}</span>`, closed: `<span class="chip in">${t('Closed')}</span>` }[l.st];
    const total = l.amt + (l.extra || 0), paid = paidOf(l), pct = Math.min(100, paid / total * 100);
    let acts = '';
    if (l.st === 'waiting' && l.by === 'them') acts = `<div class="acts"><button class="btn sm ok" data-a="lok" data-id="${l.id}">${I('check')}${t('Accept')}</button><button class="btn sm no" data-a="lno" data-id="${l.id}">${I('x')}${t('Reject')}</button></div>`;
    if (l.st === 'waiting' && l.by === 'me') acts = `<div class="ld">${t('Waiting for {n} to accept it in Dwers.', { n: esc(first) })}</div>`;
    if (l.st === 'active' && given) acts = `<div class="acts"><button class="btn sm" data-a="recv" data-id="${l.id}">${I('down')}${t('Got money back')}</button><button class="btn sm" data-a="remind" data-id="${l.id}">${I('bell')}${t('Remind')}</button></div>`;
    if (l.st === 'active' && !given) acts = `<div class="acts"><button class="btn sm" data-a="payall" data-id="${l.id}">${t('Return all')}</button><button class="btn sm" data-a="paypart" data-id="${l.id}">${t('Return part')}</button><button class="btn sm" data-a="ext" data-id="${l.id}">${I('clock')}${person(l.pid)?.onApp ? t('More time') : t('Change date')}</button></div>`;
    return `<div class="msg ${side}"><div class="bub lcard"><div class="lh">${I(given ? 'give' : 'take', 'small')}${title}</div><div class="la num ${given ? 'out' : 'in'}">${fm(l.amt)}</div>
    <div class="ld"><div><span>${t('Return by')}</span><b>${esc(fmtD(l.due))}</b></div>${l.extra ? `<div><span>${t('Agreed extra amount')}</span><span>${fm(l.extra)}</span></div>` : ''}${paid ? `<div><span>${t('Returned')}</span><span>${fm(paid)} / ${fm(total)}</span></div>` : ''}${l.note ? `<div><span>${t('Note')}</span><span>${esc(l.note)}</span></div>` : ''}${l.reason ? `<div><span>${t('Reason')}</span><span>${esc(l.reason)}</span></div>` : ''}<div style="margin-top:6px">${st}</div></div>
    ${paid && l.st !== 'waiting' ? `<div class="prog"><i style="width:${pct}%"></i></div>` : ''}${acts}<div class="t" style="padding:0 12px 8px">${fmtT(m.at)}</div></div></div>`;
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
  ${(() => { const L = st.loans, ch = [['Loans given', L.given, ''], ['Returned to you', L.back, ''], ['Loans taken', L.taken, ''], ['Repaid by you', L.repaid, ''], ['Still owed to you', L.openGiven, 'in'], ['You still owe', L.openTaken, 'out']].filter(c => c[1]); return ch.length ? `<div class="loanrow">${ch.map(([k, v, c]) => `<span class="chip ${c}">${t(k)} ${fm(v)}</span>`).join('')}</div>` : ''; })()}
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
  <div class="mbars">${months.map(m => `<div class="col"><div class="bars"><span class="b bi" style="height:${m.i / mx * 100}%" title="${fmtN(m.i)}"></span><span class="b bo" style="height:${m.o / mx * 100}%" title="${fmtN(m.o)}"></span></div><small>${monthName(m.a)}</small></div>`).join('')}</div></div>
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
  return `<div class="sec"><div class="hd"><h2>${t('Monthly budgets')}</h2><button class="btn sm pri" data-a="budget">${I('plus')}${t('Add budget')}</button></div><p class="note" style="margin:0 0 6px">${t('You get a warning at 80% and when a budget runs out.')}</p><div class="card">${rows || `<div class="empty">${t('No budgets yet.')}</div>`}</div></div>`;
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
  let cells = ''; for (let i = 0; i < 7; i++) cells += `<span class="wd">${dayShort(new Date(2024, 0, 7 + (state.set.week + i) % 7))}</span>`;
  for (let i = 0; i < lead; i++) cells += '<span></span>';
  for (let d = 1; d <= days; d++) { const ds = dstr(new Date(m.getFullYear(), m.getMonth(), d)); const its = by[ds] || []; cells += `<button class="${ds === dstr(now) ? 'td' : ''} ${ds === sel ? 'sel' : ''}" data-a="calday" data-v="${ds}" aria-label="${esc(fmtD(ds))}${its.length ? ', ' + its.length + ' ' + t('items') : ''}">${d}<span class="dots">${its.slice(0, 3).map(it => `<i style="background:${it.k === 'loan' ? 'var(--acc)' : it.e.t === 'in' ? 'var(--in)' : 'var(--out)'}"></i>`).join('')}</span></button>`; }
  const selItems = (calItems(curIds(), parse(sel), addD(parse(sel), 1)));
  return `<div class="sec card"><div class="period" style="margin-top:0"><button class="iconbtn" data-a="calm" data-v="-1" aria-label="${t('Previous')}">${I('back', 'flip')}</button><span class="lab">${monthName(m, true)}</span><button class="iconbtn" data-a="calm" data-v="1" aria-label="${t('Next')}">${I('right', 'flip')}</button></div><div class="cal">${cells}</div>
  <div class="legend" style="margin-top:10px"><span><i style="background:var(--out)"></i>${t('Bills and payments')}</span><span><i style="background:var(--in)"></i>${t('Money in')}</span><span><i style="background:var(--acc)"></i>${t('Loan due')}</span></div></div>
  <div class="sec"><div class="hd"><h2>${esc(dayName(sel))}</h2></div><div class="card rows">${selItems.length ? selItems.map(it => it.k === 'rep' ? upRow({ k: 'rep', at: sel, e: it.e }) : upRow({ k: 'loan', at: it.l.due, l: it.l })).join('') : `<div class="empty">${t('Nothing on this day.')}</div>`}</div></div>`;
}

/* settings */
function vSettings() {
  const s = state.set, g = sess.mode === 'google', u = sess.user;
  const opt = (arr, v) => arr.map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${esc(l)}</option>`).join('');
  const it = (icn, title, sub, right = I('right', 'flip'), a = '', v = '') => `<${a ? 'button' : 'div'} class="it" ${a ? `data-a="${a}" data-v="${v}"` : ''}><span class="ic">${I(icn)}</span><span class="tx">${title}${sub ? `<small>${sub}</small>` : ''}</span>${right}</${a ? 'button' : 'div'}>`;
  const nm = state.me?.name || u?.displayName || t('You');
  return `<div class="wrap"><div class="top"><h1>${t('Settings')}</h1></div>
  <div class="card prof">${u?.photoURL ? `<img src="${esc(u.photoURL)}" alt="" width="56" height="56" style="border-radius:50%" referrerpolicy="no-referrer">` : `<span class="av" style="background:var(--brand2);width:56px;height:56px">${esc(initials(nm))}</span>`}<div style="flex:1"><h2>${esc(nm)}</h2><span class="mute small">${g ? (state.me?.handle ? '@' + esc(state.me.handle) + ' · ' : '') + esc(u?.email || '') : t('Not signed in. Records stay on this device.')}</span></div>${g ? `<span class="chip ${sess.cloud ? 'in' : 'wait'}">${sess.cloud ? t('Synced') : t('Syncing')}</span>` : ''}</div>
  ${g ? '' : `<button class="btn acc full" style="margin-top:12px;min-height:50px" data-a="signin">${googleG()}${t('Sign in with Google to sync')}</button>`}
  <div class="sgroup"><h3>${t('Accounts')}</h3><div class="set">
  ${it('layers', t('Accounts and groups'), t('{n} accounts, {g} groups', { n: state.accs.length, g: state.groups.length }), I('right', 'flip'), 'accounts')}
  ${it('laptop', t('Use on your computer'), t('Open {u} and sign in with the same Google account', { u: 'dwers-9e361.web.app' }), I('right', 'flip'), 'link')}
  ${g && state.me?.handle ? it('user', t('Your username'), '@' + esc(state.me.handle) + ' · ' + t('Share it so people can add you'), I('copy'), 'copyhandle') : ''}
  </div></div>
  <div class="sgroup"><h3>${t('Preferences')}</h3><div class="set">
  ${it('coin', t('Currency'), esc(Loc.currencyName(s.cur, LOC())) + ' · ' + esc(fm(1234.5, { show: true })), `<span class="chip">${esc(s.cur)}</span>`, 'curpick')}
  ${it('globe', t('Language'), '', `<select data-s="lang" aria-label="${t('Language')}">${opt([['auto', t('Phone language')], ...Loc.LANGS], s.lang || 'auto')}</select>`)}
  ${it('cal', t('Date format'), fmtD(new Date()), `<select data-s="df" aria-label="${t('Date format')}">${opt([['auto', t('Like my phone')], ['dmy', 'DD/MM/YYYY'], ['mdy', 'MM/DD/YYYY'], ['ymd', 'YYYY-MM-DD']], s.df || 'auto')}</select>`)}
  ${it('cal', t('Week starts on'), '', `<select data-s="week" aria-label="${t('Week starts on')}">${opt([['1', t('Monday')], ['0', t('Sunday')], ['6', t('Saturday')]], String(s.week))}</select>`)}
  ${it('moon', t('Theme'), '', `<select data-s="theme" aria-label="${t('Theme')}">${opt([['system', t('Follow phone')], ['light', t('Light')], ['dark', t('Dark')]], s.theme)}</select>`)}
  </div></div>
  <div class="sgroup"><h3>${t('Privacy and security')}</h3><div class="set">
  ${it('lock', t('App lock PIN'), localPin() ? t('On. Dwers asks for your PIN on this device.') : t('Off'), I('right', 'flip'), 'pin')}
  ${g ? it('finger', t('Fingerprint or face unlock'), bioAvail === false ? t('This phone or computer has no fingerprint or face unlock set up.') : localBio() ? t('On. Dwers asks for your fingerprint or face on this device.') : t('Locks Dwers when you open it or come back after a minute away.'), `<span class="sw" aria-hidden="true"><input type="checkbox" tabindex="-1" ${localBio() ? 'checked' : ''} disabled><span></span></span>`, 'bio') : ''}
  ${lockOn() ? it('lock', t('Lock now'), '', I('right', 'flip'), 'locknow') : ''}
  ${it('eyeoff', t('Hide amounts'), t('Shows •••• instead of numbers'), `<label class="sw"><input type="checkbox" data-s="hide" ${s.hide ? 'checked' : ''} aria-label="${t('Hide amounts')}"><span></span></label>`)}
  </div></div>
  <div class="sgroup"><h3>${t('Data')}</h3><div class="set">
  ${it('tag', t('Categories'), t('Add your own categories and subcategories'), I('right', 'flip'), 'cats')}
  ${g ? it('cloud', t('Google Drive backup'), s.bk ? t('Last backup: {d}', { d: esc(fmtD(s.bk) + ' ' + fmtT(s.bk)) }) : t('No backup yet.'), I('right', 'flip'), 'drive') : ''}
  ${it('dl', t('Export all data'), t('All entries as a CSV file for Excel'), I('right', 'flip'), 'exportall')}
  ${it('trash', g ? t('Delete my account') : t('Delete data on this device'), g ? t('Removes your records and username for good') : t('Removes every record on this device'), I('right', 'flip'), 'reset')}
  </div></div>
  <div class="sgroup"><h3>${t('About')}</h3><div class="set">
  <a class="it" href="/privacy" target="_blank" rel="noopener"><span class="ic">${I('help')}</span><span class="tx">${t('Privacy policy')}<small>${t('What Dwers keeps, where, and how to delete it')}</small></span>${I('right', 'flip')}</a>
  ${it('help', t('Your privacy'), t('Your records are private to you. People you share a loan with see only that loan and its chat. Dwers only keeps records: no money moves through it.'), '')}
  ${it('star', t('Plan'), t('Dwers is free while we launch.'), '')}
  ${g ? it('logout', t('Sign out'), '', I('right', 'flip'), 'signout') : ''}
  </div></div><p class="small mute" style="text-align:center;margin-top:18px">Dwers 1.4</p></div>`;
}
function vPlans() { return vSettings(); }
function curList() {
  const q = (ui.cq || '').trim().toLowerCase(), loc = LOC();
  const all = Loc.currencies().map(c => ({ c, n: Loc.currencyName(c, loc), s: Loc.symbol(c, loc) }));
  const top = [state.set.cur, Loc.defaultCurrency(), 'USD', 'EUR', 'GBP'];
  const list = all.filter(x => !q || (x.c + ' ' + x.n + ' ' + x.s).toLowerCase().includes(q)).sort((a, b) => (top.includes(b.c) - top.includes(a.c)) || a.n.localeCompare(b.n, loc));
  return list.slice(0, 200).map(x => `<button class="rowi" data-a="setcur" data-v="${esc(x.c)}"><span class="ci" style="background:var(--surf2);color:var(--ink);font-weight:700;font-size:14px">${esc(x.s)}</span><div class="tx"><b>${esc(x.n)}</b><span>${esc(x.c)}</span></div>${x.c === state.set.cur ? I('check', 'in') : ''}</button>`).join('') || `<div class="empty">${t('No currency found.')}</div>`;
}
function curSheet() { ui.cq = ''; sheet(`${shd(t('Currency'))}<label class="search" style="margin-bottom:10px">${I('search')}<input id="cq" placeholder="${t('Search currency')}" aria-label="${t('Search currency')}" autocomplete="off"></label><div class="rows" id="clist">${curList()}</div>`); }
function vCats() {
  const list = tp => cats(tp).filter(c => !hidCat(c.id)).map(c => `<div class="rowi">${catIcon(c)}<div class="tx"><b>${esc(t(c.name))}</b><span>${subsOf(c).length ? subsOf(c).map(x => esc(t(x))).join(', ') : t('No subcategories')}</span></div><button class="btn sm" data-a="addsub" data-v="${tp}:${esc(c.id)}">${I('plus')}${t('Sub')}</button></div>`).join('');
  return `<div class="wrap"><div class="top"><button class="iconbtn" data-a="nav" data-v="settings" aria-label="${t('Back')}">${I('back', 'flip')}</button><h1>${t('Categories')}</h1><div class="grow"></div><button class="btn sm pri" data-a="addcat">${I('plus')}${t('Add')}</button></div>
  <div class="sec"><div class="hd"><h2 class="in">${t('Money in')}</h2></div><div class="card rows">${list('in')}</div></div>
  <div class="sec"><div class="hd"><h2 class="out">${t('Money out')}</h2></div><div class="card rows">${list('out')}</div></div></div>`;
}

/* ========== sheets ========== */
function catField() {
  let list = visCats(S.t);
  if (!list.some(c => c.id === S.cat)) { const cur = S.edit && cats(S.t).find(c => c.id === S.cat); if (cur) list = [cur, ...list]; else { S.cat = list[0]?.id || (S.t === 'in' ? 'other_in' : 'other_out'); S.sub = ''; } }
  const c = catOf(S.cat); let subs = subsOf(c); if (S.sub && !subs.includes(S.sub)) subs = [S.sub, ...subs];
  const opt = (v, n, on) => `<option value="${esc(v)}" ${on ? 'selected' : ''}>${esc(n)}</option>`;
  const add = k => S.adding === k ? `<div class="addrow"><input id="f_new" maxlength="40" autocomplete="off" enterkeyhint="done" aria-label="${k === 'cat' ? t('New category name') : t('New subcategory name')}" placeholder="${k === 'cat' ? t('New category name') : t('New subcategory name')}"><button type="button" class="btn sm pri" data-a="catsave">${t('Add')}</button><button type="button" class="btn sm" data-a="catcancel">${t('Cancel')}</button></div>` : '';
  const rm = (k, lbl) => `<button type="button" class="iconbtn rmbtn" data-a="catrm" data-v="${k}" aria-label="${lbl}" title="${lbl}">${I('trash')}</button>`;
  return `<div class="fld"><label for="f_cat">${t('Category')}</label><div class="pickrow">${catIcon(c)}<select id="f_cat">${list.map(x => opt(x.id, t(x.name), x.id === S.cat)).join('')}<option value="+">+ ${t('Add new category')}</option></select>${LOANC.includes(c.id) ? '' : rm('cat', t('Remove this category'))}</div>${add('cat')}<p class="catmsg" id="catmsg" role="status" aria-live="polite"></p></div>
  <div class="fld"><label for="f_sub">${t('Subcategory')}</label><div class="pickrow"><select id="f_sub">${opt('', t('None'), !S.sub)}${subs.map(x => opt(x, t(x), x === S.sub)).join('')}<option value="+">+ ${t('Add new subcategory')}</option></select>${S.sub ? rm('sub', t('Remove this subcategory')) : ''}</div>${add('sub')}<p class="catmsg" id="submsg" role="status" aria-live="polite"></p></div>`;
}
const redrawCat = () => { const w = $('#catwrap'); if (w) w.innerHTML = catField(); };
function catMsg(k, m) { const el = $(k === 'cat' ? '#catmsg' : '#submsg'); if (el) { el.textContent = m; el.classList.add('show'); } toast(m); }
function catSave() {
  const inp = $('#f_new'); const name = (inp?.value || '').trim().replace(/\s+/g, ' '); if (!name) { inp?.focus(); return; }
  const low = name.toLocaleLowerCase(), same = x => x.toLocaleLowerCase() === low || t(x).toLocaleLowerCase() === low;
  if (S.adding === 'cat') {
    const ex = cats(S.t).find(c => !LOANC.includes(c.id) && same(c.name));
    if (ex) { hid().c = hid().c.filter(x => x !== ex.id); S.cat = ex.id; }
    else { const arr = state.custom[S.t] = state.custom[S.t] || []; const c = { id: 'c_' + uid(), name, ic: 'tag', c: COLORS[arr.length % COLORS.length], subs: [] }; arr.push(c); S.cat = c.id; }
    S.sub = '';
  } else {
    const c = catOf(S.cat); const ex = c.subs.find(same);
    if (ex) { const h = hid(); h.s[c.id] = (h.s[c.id] || []).filter(x => x !== ex); S.sub = ex; }
    else { if (CATS[S.t].includes(c)) { state.extraSubs = state.extraSubs || {}; (state.extraSubs[c.id] = state.extraSubs[c.id] || []).push(name); } c.subs.push(name); S.sub = name; }
  }
  S.adding = ''; save(); redrawCat(); toast(t('Added {n}.', { n: name }));
}
function catRemove(k) {
  const tp = S.t, c = catOf(S.cat);
  if (k === 'cat') {
    if (state.ents.some(e => e.cat === c.id)) return catMsg('cat', t('“{c}” has money entries, so you can’t remove it. Move those entries to another category first.', { c: t(c.name) }));
    if (Object.values(state.budgets || {}).some(b => b && b[c.id] != null)) return catMsg('cat', t('“{c}” is used in a budget, so you can’t remove it. Remove that budget first.', { c: t(c.name) }));
    if (visCats(tp).length <= 1) return catMsg('cat', t('Keep at least one category.'));
    const own = (state.custom[tp] || []).includes(c);
    if (own) state.custom[tp] = state.custom[tp].filter(x => x !== c); else hid().c.push(c.id);
    S.cat = visCats(tp)[0].id; S.sub = ''; S.adding = ''; save(); redrawCat();
    toast(t('Removed {n}.', { n: t(c.name) }), () => { if (own) (state.custom[tp] = state.custom[tp] || []).push(c); else hid().c = hid().c.filter(x => x !== c.id); save(); if ($('#catwrap') && S.t === tp) { S.cat = c.id; S.sub = ''; redrawCat(); } });
  } else {
    const sub = S.sub; if (!sub) return;
    if (state.ents.some(e => e.cat === c.id && e.sub === sub)) return catMsg('sub', t('“{c}” has money entries, so you can’t remove it. Move those entries to another subcategory first.', { c: t(sub) }));
    const own = !CATS[tp].includes(c);
    if (own) c.subs = c.subs.filter(x => x !== sub); else { const h = hid(); (h.s[c.id] = h.s[c.id] || []).push(sub); }
    S.sub = ''; S.adding = ''; save(); redrawCat();
    toast(t('Removed {n}.', { n: t(sub) }), () => { if (own) { if (!c.subs.includes(sub)) c.subs.push(sub); } else { const h = hid(); h.s[c.id] = (h.s[c.id] || []).filter(x => x !== sub); } save(); if ($('#catwrap') && S.cat === c.id) { S.sub = sub; redrawCat(); } });
  }
}
function entrySheet(tp, e) {
  for (const k in S) delete S[k];
  S.t = e ? e.t : tp; S.cat = e ? e.cat : (tp === 'in' ? 'salary' : 'food'); S.sub = e ? e.sub : ''; S.rcpt = e?.rcpt || ''; S.edit = e?.id || '';
  if (e) S.cat = e.cat;
  const accs = state.accs; const accSel = e ? e.acc : (isGroup() ? grp(state.cur).accs[0] : state.cur);
  sheet(`${shd(e ? t('Edit entry') : t('Add entry'))}<form data-f="entry">
  <div class="seg io" style="margin-bottom:14px"><button type="button" class="in ${S.t === 'in' ? 'on' : ''}" data-a="stype" data-v="in">${I('down')} ${t('Money in')}</button><button type="button" class="out ${S.t === 'out' ? 'on' : ''}" data-a="stype" data-v="out">${I('up')} ${t('Money out')}</button></div>
  <div class="fld"><label for="f_amt">${t('Amount')} (${esc(state.set.cur)})</label><div class="pickrow"><input id="f_amt" name="amt" class="amtin" inputmode="decimal" autocomplete="off" required placeholder="0" value="${e ? amtIn(e.amt) : ''}"><button type="button" class="iconbtn calcbtn" data-a="calc" data-v="f_amt" aria-label="${t('Open calculator')}" title="${t('Calculator')}" aria-expanded="false">${I('calc')}</button></div><div id="calcpop"></div><span class="note" id="calc" style="margin:0;text-align:center">${t('You can type sums like 120+45')}</span></div>
  <div id="catwrap">${catField()}</div>
  <div class="fld"><label for="f_title">${t('Title')}</label><input id="f_title" name="title" maxlength="60" placeholder="${t('For example: Lunch, Electric bill')}" value="${esc(e?.title || '')}"></div>
  <div class="fld"><label for="f_det">${t('Details (optional)')}</label><textarea id="f_det" name="det" maxlength="500">${esc(e?.det || '')}</textarea></div>
  <div class="two"><div class="fld"><label for="f_at">${t('Date and time')}</label><input id="f_at" type="datetime-local" name="at" value="${esc(e ? e.at : dtstr(new Date()))}"></div>
  <div class="fld"><label for="f_way">${t('Paid by')}</label><select id="f_way" name="way">${WAYS.map(w => `<option value="${w}" ${(e?.way || 'Cash') === w ? 'selected' : ''}>${t(w)}</option>`).join('')}</select></div></div>
  <div class="two"><div class="fld"><label for="f_rep">${t('Repeat')}</label><select id="f_rep" name="rep">${REPEATS.map(r => `<option value="${r}" ${(e?.rep || 'none') === r ? 'selected' : ''}>${t(r === 'none' ? 'Does not repeat' : r)}</option>`).join('')}</select></div>
  <div class="fld"><label for="f_pid">${t('Person (optional)')}</label><select id="f_pid" name="pid"><option value="">${t('Nobody')}</option>${state.people.map(p => `<option value="${p.id}" ${e?.pid === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div></div>
  ${accs.length > 1 ? `<div class="fld"><label for="f_acc">${t('Account')}</label><select id="f_acc" name="acc">${accs.map(a => `<option value="${a.id}" ${a.id === accSel ? 'selected' : ''}>${esc(a.name === 'Personal' ? t('Personal') : a.name)}</option>`).join('')}</select></div>` : `<input type="hidden" name="acc" value="${accSel}">`}
  <div class="fld"><span class="lb">${t('Receipt photo (optional)')}</span><div class="rcpt" id="rcptw">${rcptHtml()}</div></div>
  <button class="btn acc full" style="min-height:52px">${I('check')}${t('Save')}</button></form>`);
}
const rcptHtml = () => `${S.rcpt ? `<img src="${S.rcpt}" alt="${t('Receipt')}"><button type="button" class="btn sm" data-a="rmrcpt">${t('Remove')}</button>` : ''}<span class="btn sm filebtn">${I('cam')}${S.rcpt ? t('Change') : t('Add photo')}<input type="file" accept="image/*" id="f_rcpt" aria-label="${t('Receipt photo')}"></span>`;
const decSep = () => { try { return new Intl.NumberFormat(LOC()).formatToParts(1.5).find(p => p.type === 'decimal')?.value || '.'; } catch (e) { return '.'; } };
/* Amount for an input box, written the way this person's phone writes numbers (12,5 or 12.5), with no grouping. */
const amtIn = n => n === '' || n == null ? '' : String(round2(n)).replace('.', decSep() === ',' ? ',' : '.');
/* Reads what people type in any locale: Arabic and Persian digits, 12,50 or 12.50, 1.234,56 or 1,234.56, and sums like 120+45. */
/* ---- calculator ---- */
const CK = { ex: '', tgt: '' };
function calcTok(ex) { return ex.match(/(\d+\.?\d*|\.\d+)%?|[+\-*/]/g) || []; }
function calcVal(ex) {
  let tk = calcTok(ex); while (tk.length && /^[+\-*/]$/.test(tk[tk.length - 1])) tk.pop(); if (!tk.length) return NaN;
  if (tk[0] === '-' || tk[0] === '+') tk = ['0', ...tk]; else if (/^[*/]$/.test(tk[0])) tk = tk.slice(1);
  let acc = 0, sign = 1, term = null, first = true, nf = 0, op = '*';
  const num = x => { const pct = x.endsWith('%'); return { n: parseFloat(pct ? x.slice(0, -1) : x), pct }; };
  const close = () => { if (term !== null) { acc += sign * term; first = false; } };
  for (const x of tk) {
    if (x === '+' || x === '-') { close(); sign = x === '-' ? -1 : 1; term = null; nf = 0; continue; }
    if (x === '*' || x === '/') { op = x; continue; }
    const { n, pct } = num(x);
    let v = pct ? (nf === 0 && !first ? acc * n / 100 : n / 100) : n;
    if (nf === 0) term = v; else term = op === '*' ? term * v : (v === 0 ? NaN : term / v);
    nf++;
  }
  close();
  return Number.isFinite(acc) ? +acc.toPrecision(15) : NaN;
}
function calcShow(ex) {
  const loc = LOC(), dec = decSep();
  return calcTok(ex).map(x => {
    if (x === '*') return ' × '; if (x === '/') return ' ÷ '; if (x === '-') return ' − '; if (x === '+') return ' + ';
    const pct = x.endsWith('%'), raw = pct ? x.slice(0, -1) : x, [i, f] = raw.split('.');
    let o; try { o = new Intl.NumberFormat(loc, { minimumFractionDigits: (f || '').length, maximumFractionDigits: (f || '').length }).format(+(i || '0') + (f ? +('0.' + f) : 0)); } catch (e) { o = raw; }
    if (raw.endsWith('.')) o += dec; return o + (pct ? '%' : '');
  }).join('').trim();
}
function calcPanel() {
  const v = calcVal(CK.ex), r = round2(v), ok = Number.isFinite(v);
  const k = (v, lbl, cls = '', aria = '') => `<button type="button" class="${cls}" data-a="ck" data-v="${v}" ${aria ? `aria-label="${aria}"` : ''}>${lbl}</button>`;
  return `<div class="calc" role="dialog" aria-label="${t('Calculator')}"><div class="cdisp"><div class="cex" dir="ltr">${esc(calcShow(CK.ex)) || '0'}</div><div class="cres" dir="ltr" aria-live="polite">${ok ? '= ' + esc(fm(r, { show: true })) : (CK.ex ? '—' : '')}</div></div>
  <div class="ckeys" dir="ltr">${k('C', 'C', 'fn', t('Clear'))}${k('B', I('back'), 'fn', t('Delete'))}${k('%', '%', 'fn')}${k('/', '÷', 'op')}
  ${k('7', fmtN(7))}${k('8', fmtN(8))}${k('9', fmtN(9))}${k('*', '×', 'op')}
  ${k('4', fmtN(4))}${k('5', fmtN(5))}${k('6', fmtN(6))}${k('-', '−', 'op')}
  ${k('1', fmtN(1))}${k('2', fmtN(2))}${k('3', fmtN(3))}${k('+', '+', 'op')}
  ${k('0', fmtN(0), 'z')}${k('.', esc(decSep()))}${k('=', '=', 'eq')}</div>
  <div class="cbtns"><button type="button" class="btn" data-a="calcx">${t('Close')}</button><button type="button" class="btn pri" data-a="calcuse" ${ok && r > 0 ? '' : 'disabled'}>${t('Use this total')}</button></div></div>`;
}
function calcDraw() { const p = $('#calcpop'); if (p) p.innerHTML = CK.open ? calcPanel() : ''; $('.calcbtn')?.setAttribute('aria-expanded', CK.open ? 'true' : 'false'); }
function calcOpen(id) {
  if (CK.open) { CK.open = false; calcDraw(); return; }
  const v = parseAmt($('#' + id)?.value || ''); CK.ex = Number.isFinite(v) && v > 0 ? String(v) : ''; CK.tgt = id; CK.open = true; calcDraw();
  $('#calcpop .calc')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function calcKey(x) {
  let ex = CK.ex; const last = ex.slice(-1), cur = (ex.match(/[\d.]+%?$/) || [''])[0];
  if (/^\d$/.test(x)) { if (last === '%') ex += '*'; if (cur === '0') ex = ex.slice(0, -1); if (cur.replace('.', '').length < 15) ex += x; }
  else if (x === '.') { if (last === '%') ex += '*'; if (!cur.includes('.')) ex += cur ? '.' : '0.'; }
  else if (/^[+\-*/]$/.test(x)) { if (!ex) { if (x === '-') ex = '-'; } else if (/[+\-*/]$/.test(ex)) { ex = ex.length === 1 ? (x === '-' ? '-' : '') : ex.slice(0, -1) + x; } else ex += x; }
  else if (x === '%') { if (/[\d.]$/.test(ex)) ex += '%'; }
  else if (x === 'C') ex = '';
  else if (x === 'B') ex = ex.slice(0, -1);
  else if (x === '=') { const v = calcVal(ex); if (Number.isFinite(v)) ex = String(round2(v)); }
  CK.ex = ex; calcDraw();
}
function calcUse() {
  const v = round2(calcVal(CK.ex)); if (!Number.isFinite(v) || v <= 0) return;
  const inp = $('#' + CK.tgt); if (inp) { inp.value = amtIn(v); inp.dispatchEvent(new Event('input', { bubbles: true })); }
  CK.open = false; calcDraw(); inp?.focus();
}
function parseAmt(s) {
  s = String(s ?? '').trim(); if (!s) return NaN;
  s = s.replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, c => c.charCodeAt(0) - 0x6F0).replace(/[\u0966-\u096F]/g, c => c.charCodeAt(0) - 0x966).replace(/[\u09E6-\u09EF]/g, c => c.charCodeAt(0) - 0x9E6)
    .replace(/\u066B/g, '.').replace(/\u066C/g, ',').replace(/[\u2212\u2013]/g, '-').replace(/[×xX]/g, '*').replace(/÷/g, '/').replace(/[\s\u00A0\u202F'’_]/g, '');
  const dec = decSep() === ',' ? ',' : '.';
  s = s.replace(/[\d.,]+/g, tok => {
    const hasC = tok.includes(','), hasD = tok.includes('.');
    let d;
    if (hasC && hasD) d = tok.lastIndexOf(',') > tok.lastIndexOf('.') ? ',' : '.';
    else if (hasC || hasD) { const ch = hasC ? ',' : '.', parts = tok.split(ch); d = parts.length > 2 ? (ch === ',' ? '.' : ',') : (ch === dec ? ch : (parts[1].length === 3 && parts[0] !== '0' ? (ch === ',' ? '.' : ',') : ch)); }
    else return tok;
    const g = d === ',' ? '.' : ',';
    return tok.split(g).join('').replace(d, '.');
  });
  s = s.replace(/[^\d+\-*/().]/g, '');
  if (!s || !/\d/.test(s)) return NaN;
  try { const v = Function('"use strict";return (' + s + ')')(); return Number.isFinite(v) ? round2(v) : NaN; } catch (e) { return NaN; }
}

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
  if (!pid && !state.people.length) { sheet(`${shd(dir === 'given' ? t('Give a loan') : t('Record a loan you took'))}<div class="empty" style="padding:8px 0 4px">${I('users')}<p>${t('Add someone by their Dwers username to keep shared loan records, or add someone who is not on Dwers yet.')}</p></div><div class="btns"><button class="btn pri full" data-a="addperson">${I('plus')}${t('Add a person')}</button></div>`); return; }
  const due = dstr(addD(new Date(), 30));
  sheet(`${shd(dir === 'given' ? t('Give a loan') : t('Record a loan you took'))}<form data-f="loan">
  ${pid ? `<input type="hidden" name="pid" value="${pid}">` : `<div class="fld"><label for="l_pid">${t('Person')}</label><select id="l_pid" name="pid" required>${state.people.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>`}
  <div class="fld"><label for="l_amt">${t('Amount')} (${esc(state.set.cur)})</label><input id="l_amt" name="amt" class="amtin" inputmode="decimal" required placeholder="0" autocomplete="off"></div>
  <div class="two"><div class="fld"><label for="l_at">${dir === 'given' ? t('Date given') : t('Date taken')}</label><input id="l_at" type="date" name="at" value="${dstr(new Date())}"></div><div class="fld"><label for="l_due">${t('Return by')}</label><input id="l_due" type="date" name="due" value="${due}" required></div></div>
  <div class="two"><div class="fld"><label for="l_way">${t('Handed over by')}</label><select id="l_way" name="way">${['Cash', 'Bank'].map(w => `<option>${t(w)}</option>`).join('')}</select></div><div class="fld"><label for="l_ex">${t('Agreed extra amount (optional)')}</label><input id="l_ex" name="extra" inputmode="decimal" placeholder="0"></div></div>
  <div class="fld"><label for="l_note">${t('Note')}</label><input id="l_note" name="note" maxlength="80" placeholder="${t('What is it for?')}"></div>
  ${state.accs.length > 1 ? `<div class="fld"><label for="l_acc">${t('Account')}</label><select id="l_acc" name="acc">${state.accs.map(a => `<option value="${a.id}" ${a.id === (isGroup() ? 'p' : state.cur) ? 'selected' : ''}>${esc(a.name === 'Personal' ? t('Personal') : a.name)}</option>`).join('')}</select></div>` : '<input type="hidden" name="acc" value="p">'}
  <p class="note">${pid && !person(pid)?.onApp ? t('{n} is not on Dwers, so this is saved as your own record.', { n: esc(person(pid).name) }) : t('They get a request in their Dwers app and accept it there. Until then it shows as waiting. Dwers only keeps the record: no money moves through it.')}</p>
  <button class="btn acc full" style="min-height:52px">${I(pid && !person(pid)?.onApp ? 'check' : 'send', 'flip')}${pid && !person(pid)?.onApp ? t('Save') : t('Send request')}</button></form>`);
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
  if (!person(l.pid)?.onApp) { sheet(`${shd(t('Change return date'))}<form data-f="ext"><div class="fld"><label for="x_due">${t('New return date')}</label><input id="x_due" type="date" name="due" required value="${esc(l.due.slice(0, 10))}"></div><input type="hidden" name="reason" value=""><button class="btn acc full" style="min-height:52px">${I('check')}${t('Save')}</button></form>`); return; }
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
  for (const k in S) delete S[k]; S.mode = sess.mode === 'google' ? 'app' : 'off'; S.found = null; S.type = 'Friend';
  sheet(`${shd(t('Add a person'))}<div id="psw">${personForm()}</div>`);
}
function personForm() {
  const tp = S.type;
  return `<div class="seg" style="margin-bottom:14px"><button type="button" class="${S.mode === 'app' ? 'on' : ''}" data-a="pmode" data-v="app">${t('On Dwers')}</button><button type="button" class="${S.mode === 'off' ? 'on' : ''}" data-a="pmode" data-v="off">${t('Not on Dwers')}</button></div>
  <form data-f="person">${S.mode === 'app' && sess.mode !== 'google' ? `<p class="note" style="margin:0 0 12px">${t('Sign in with Google to find people on Dwers and share loan records with them.')}</p><button type="button" class="btn acc full" data-a="signin">${googleG()}${t('Sign in with Google')}</button></form>` : S.mode === 'app' ? `<div class="fld"><label for="pp_u">${t('Username')}</label><div style="display:flex;gap:8px"><input id="pp_u" name="handle" placeholder="@username" autocomplete="off" value="${esc(S.handle || '')}" style="flex:1"><button type="button" class="btn" data-a="pfind">${t('Find')}</button></div></div>
  ${S.found ? `<div class="card" style="display:flex;gap:12px;align-items:center;margin-bottom:14px">${av({ id: 'u_' + S.found, name: S.fname })}<div style="flex:1"><b>${esc(S.fname)}</b><div class="small mute">@${esc(S.handle)} · ${t('On Dwers')}</div></div>${I('check', 'in')}</div><input type="hidden" name="name" value="${esc(S.fname)}">` : `<p class="note">${t('Ask them for their Dwers username. They find it in Settings.')}</p>`}` :
    `<div class="fld"><label for="pp_n">${t('Name')}</label><input id="pp_n" name="name" required maxlength="40" value="${esc(S.fname || '')}"></div><div class="fld"><label for="pp_ph">${t('Phone (optional)')}</label><input id="pp_ph" name="phone" type="tel" inputmode="tel" maxlength="20"></div><p class="note">${t('You keep their record yourself. You can send them a statement and an invite on WhatsApp.')}</p>`}
  ${S.mode === 'app' && sess.mode !== 'google' ? '' : `<div class="fld"><label for="pp_t">${t('Relationship')}</label><select id="pp_t" name="type" data-a2="ptype">${RELTYPES.map(r => `<option value="${r}" ${tp === r ? 'selected' : ''}>${t(r)}</option>`).join('')}</select></div>
  ${tp === 'Family' ? `<div class="fld"><label for="pp_r">${t('Family relation')}</label><select id="pp_r" name="rel">${RELS.family.map(r => `<option value="${r}">${t(r)}</option>`).join('')}</select></div>` : ''}
  <button class="btn acc full" style="min-height:52px" ${S.mode === 'app' && !S.found ? 'disabled' : ''}>${I('plus')}${t('Add person')}</button></form>`}`;
}
function accountsSheet() {
  const row = a => { const b = net(entsIn([a.id])); return `<button class="rowi" data-a="setacc" data-v="${a.id}"><span class="ci" style="background:${a.kind === 'business' ? '#e8590c22' : 'var(--surf2)'};color:${a.kind === 'business' ? '#e8590c' : 'var(--brand2)'}">${I(a.kind === 'business' ? 'store' : 'user')}</span><div class="tx"><b>${esc(a.name === 'Personal' ? t('Personal') : a.name)}</b><span>${a.kind === 'business' ? t('Business') : t('Personal account')}</span></div><div class="amt num">${fm(b)}</div>${state.cur === a.id ? I('check', 'in') : ''}</button>`; };
  const grow = g => `<button class="rowi" data-a="setacc" data-v="${g.id}"><span class="ci" style="background:#1c7ed622;color:#1c7ed6">${I('layers')}</span><div class="tx"><b>${esc(g.name)}</b><span>${g.accs.map(id => esc(acc(id)?.name || '')).join(' + ')}</span></div><div class="amt num">${fm(net(entsIn(g.accs)))}</div>${state.cur === g.id ? I('check', 'in') : ''}</button>`;
  const pl = planOf(), biz = state.accs.filter(a => a.kind === 'business').length;
  sheet(`${shd(t('Accounts'))}<div class="card rows">${state.accs.map(row).join('')}</div>
  ${state.groups.length ? `<h3 style="margin:16px 4px 8px">${t('Business groups')}</h3><div class="card rows">${state.groups.map(grow).join('')}</div>` : ''}
  <div class="btns"><button class="btn" data-a="addbiz">${I('store')}${t('Add business')}</button><button class="btn" data-a="addgroup">${I('layers')}${t('Make a group')}</button></div>
  ${acc(state.cur)?.kind === 'business' ? `<div class="btns" style="margin-top:8px"><button class="btn pri" data-a="quick" data-v="profit">${I('swap')}${t('Move profit or salary to Personal')}</button></div>` : ''}
  <p class="note" style="margin-top:12px">${t('Keep each shop or business in its own account. Groups add up several businesses.')}</p>`);
}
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
  sheet(`${shd(cat ? t('Edit budget') : t('Add budget'))}<form data-f="budget"><div class="fld"><label for="b_c">${t('Category')}</label><select id="b_c" name="cat" ${cat ? 'disabled' : ''}>${cats('out').filter(c => !['loanout', 'loanrepay', 'draw'].includes(c.id) && (!hidCat(c.id) || c.id === cat)).map(c => `<option value="${esc(c.id)}" ${c.id === cat ? 'selected' : ''}>${esc(t(c.name))}</option>`).join('')}</select>${cat ? `<input type="hidden" name="cat" value="${esc(cat)}">` : ''}</div>
  <div class="fld"><label for="b_a">${t('Monthly limit')} (${esc(state.set.cur)})</label><input id="b_a" name="amt" class="amtin" inputmode="decimal" required value="${cat ? amtIn(b[cat]) : ''}" autocomplete="off"></div>
  <div class="btns">${cat ? `<button type="button" class="btn no" data-a="delbudget" data-v="${esc(cat)}">${t('Remove')}</button>` : ''}<button class="btn acc">${t('Save')}</button></div></form>`);
}
function pdfSheet(kind, pid) {
  S.pdfKind = kind; S.pdfPid = pid; const pw = !!S.pdfPw;
  sheet(`${shd(t('Download PDF'))}<form data-f="pdfdl"><div class="seg" role="tablist"><button type="button" role="tab" aria-selected="${!pw}" class="${pw ? '' : 'on'}" data-a="pdfmode" data-v="0">${t('Without password')}</button><button type="button" role="tab" aria-selected="${pw}" class="${pw ? 'on' : ''}" data-a="pdfmode" data-v="1">${I('lock')}${t('With password')}</button></div>
  ${pw ? `<div class="fld" style="margin-top:14px"><label for="pdfpw">${t('PDF password')}</label><input id="pdfpw" name="pw" type="password" autocomplete="new-password" minlength="4" maxlength="32" required></div><p class="note">${t('Anyone who opens this file will need this password. Dwers does not keep it.')} ${t('Use 4 to 32 English letters, numbers or symbols.')}</p>` : ''}
  <div class="btns"><button class="btn pri full">${I('dl')}${t('Download')}</button></div></form>`);
  if (pw) setTimeout(() => $('#pdfpw')?.focus(), 50);
}
function pinSheet() {
  sheet(`${shd(t('App lock PIN'))}<form data-f="pin"><div class="fld"><label for="pin1">${t('New 4-digit PIN')}</label><input id="pin1" name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required class="amtin" style="letter-spacing:.5em"></div>
  <p class="note">${t('This PIN locks Dwers on this device only.')}</p><div class="btns">${localPin() ? `<button type="button" class="btn no" data-a="pinoff">${t('Turn off')}</button>` : ''}<button class="btn acc">${t('Save PIN')}</button></div></form>`);
}
function catSheet(tp = 'out') {
  for (const k in S) delete S[k]; S.ct = tp;
  sheet(`${shd(t('New category'))}<form data-f="cat"><div class="seg io" style="margin-bottom:14px"><button type="button" class="in ${tp === 'in' ? 'on' : ''}" data-a="ctype" data-v="in">${t('Money in')}</button><button type="button" class="out ${tp === 'out' ? 'on' : ''}" data-a="ctype" data-v="out">${t('Money out')}</button></div>
  <div class="fld"><label for="c_n">${t('Name')}</label><input id="c_n" name="name" required maxlength="30"></div><div class="fld"><label for="c_s">${t('Subcategories (optional, separate with commas)')}</label><input id="c_s" name="subs" maxlength="120"></div><button class="btn acc full">${t('Save')}</button></form>`);
}
function linkSheet() {
  sheet(`${shd(t('Use on your computer'))}<p>${t('On your computer, open this address and sign in with the same Google account. Your records sync both ways.')}</p><div class="card" style="text-align:center;font-weight:700;font-size:18px;margin:12px 0">dwers-9e361.web.app</div><div class="btns"><button class="btn pri" data-a="copylink">${I('copy')}${t('Copy address')}</button></div>`);
}

/* ========== actions on loans ========== */
const shOf = pid => { const p = person(pid); return p?.uid && sess.mode === 'google' && sess.user ? Sync.lidFor(p.uid) : undefined; };
const addMsg = (pid, by, k, extra = {}) => { const m = { id: uid(), pid, by, k, at: dtstr(new Date()), ...extra }; const sh = shOf(pid); if (sh) m.sh = sh; state.msgs.push(m); return m; };
const addEnt = (acc_, tp, amt, cat, title, extra = {}) => { const e = { id: uid(), acc: acc_, t: tp, amt, cat, sub: '', title, det: '', at: dtstr(new Date()), way: 'Cash', pid: '', rep: 'none', ...extra }; state.ents.push(e); return e; };
function activateLoan(l) { l.st = 'active'; }
function afterPay(l) { if (l.st === 'active' && left(l) <= 0) { l.st = 'closed'; addSys(l.pid, 'closed', { loan: l.id }); } }
/* ledger entries for loans: one for the loan, one per confirmed payment; fixed ids so devices never double up */
function reconcile() {
  let n = 0; const ids = new Set(state.ents.map(e => e.id));
  for (const l of state.loans) {
    if (l.st !== 'active' && l.st !== 'closed') continue;
    const id = 'L_' + l.id; if (ids.has(id)) continue;
    const p = person(l.pid), given = l.dir === 'given';
    state.ents.push({ id, acc: acc(l.acc) ? l.acc : 'p', t: given ? 'out' : 'in', amt: l.amt, cat: given ? 'loanout' : 'loanin', sub: '', title: given ? t('Loan to {n}', { n: p?.name || '' }) : t('Loan from {n}', { n: p?.name || '' }), det: l.note || '', at: l.at, way: l.way || 'Cash', pid: l.pid, rep: 'none', loan: l.id }); ids.add(id); n++;
  }
  for (const m of state.msgs) {
    if (m.k !== 'pay' || m.st !== 'ok' || !m.loan) continue;
    const id = 'P_' + m.id; if (ids.has(id)) continue;
    const l = loan(m.loan); if (!l) continue; const p = person(l.pid), given = l.dir === 'given';
    state.ents.push({ id, acc: acc(l.acc) ? l.acc : 'p', t: given ? 'in' : 'out', amt: +m.amt, cat: given ? 'loanback' : 'loanrepay', sub: '', title: given ? t('{n} paid back', { n: p?.name || '' }) : t('Paid back {n}', { n: p?.name || '' }), det: '', at: m.at, way: 'Cash', pid: l.pid, rep: 'none', loan: l.id }); ids.add(id); n++;
  }
  return n;
}
function budgetCheck(e) {
  const lim = state.budgets[e.acc]?.[e.cat]; if (!lim || e.t !== 'out') return;
  const sp = sum(inRange(entsIn([e.acc]), monthStart(), addD(sod(new Date()), 1)).filter(x => x.cat === e.cat), 'out');
  const before = sp - e.amt;
  if (sp >= lim && before < lim) toast(t('{c} budget is used up for this month.', { c: t(catOf(e.cat).name) }));
  else if (sp >= lim * .8 && before < lim * .8) toast(t('{c} budget is {p}% used.', { c: t(catOf(e.cat).name), p: Math.min(99, Math.floor(sp / lim * 100)) }));
}

/* ========== downloads ========== */
function saveFile(name, data, previewHtml) {
  try {
    const type = name.endsWith('.pdf') ? 'application/pdf' : 'text/csv;charset=utf-8';
    const blobData = type === 'application/pdf' && typeof data === 'string' ? Uint8Array.from(data, c => c.charCodeAt(0) & 255) : data;
    const url = URL.createObjectURL(new Blob([blobData], { type }));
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
const pdfMoney = n => (n < 0 ? '-' : '') + state.set.cur + ' ' + fmtA(Math.abs(n));
function statementPdf(password) {
  const ids = curIds(), st = statement(ids);
  const name = curName();
  const pdf = MiniPDF.build({
    brand: 'DWERS', title: `${name} statement`, subtitle: `${st.label}   |   Made ${fmtDA(new Date())} ${fmtT24()}`,
    meta: [['Account', isGroup() ? `${name} (${grp(state.cur).accs.map(i => acc(i)?.name).join(' + ')})` : name], ['Period', `${fmtDA(st.a)} to ${fmtDA(addD(st.b, -1))}`], ['Filters', ui.q || ui.ft !== 'all' || ui.fc ? [ui.ft !== 'all' ? (ui.ft === 'in' ? 'Money in' : 'Money out') : '', ui.fc ? catOf(ui.fc).name : '', ui.q ? `"${ui.q}"` : ''].filter(Boolean).join(', ') : 'None']],
    summary: [['Opening balance', pdfMoney(st.opening)], ['Money in', pdfMoney(st.tin), '#12803e'], ['Money out', pdfMoney(st.tout), '#b8173f'], ['Closing balance', pdfMoney(st.closing)]],
    notes: [`Loans in period: given ${fmtA(st.loans.given)}, returned to you ${fmtA(st.loans.back)}, taken ${fmtA(st.loans.taken)}, repaid by you ${fmtA(st.loans.repaid)}. Still owed to you ${fmtA(st.loans.openGiven)}; you still owe ${fmtA(st.loans.openTaken)}.`],
    columns: [{ h: 'Date', w: 62 }, { h: 'Title', w: 130 }, { h: 'Category', w: 92 }, { h: 'In', w: 70, align: 'r' }, { h: 'Out', w: 70, align: 'r' }, { h: 'Balance', w: 82, align: 'r' }],
    rows: st.rows.map(({ e, run }) => Object.assign([fmtDA(e.at), e.title, catOf(e.cat).name + (e.sub ? ' / ' + e.sub : ''), e.t === 'in' ? fmtA(e.amt) : '', e.t === 'out' ? fmtA(e.amt) : '', fmtA(run)], { colors: [, , , '#12803e', '#b8173f'] })),
    footer: 'Made with Dwers (dwers-9e361.web.app). This is a record only, not a bank statement.', password
  });
  saveFile(`${name.replace(/[^\w ]+/g, '').trim() || 'statement'} statement ${dstr(st.a)}.pdf`, pdf, previewTable(st));
}
function previewTable(st) {
  return `<div class="stats"><div class="stat"><small>${t('Opening balance')}</small><b>${fm(st.opening)}</b></div><div class="stat"><small>${t('Money in')}</small><b class="in">${fm(st.tin)}</b></div><div class="stat"><small>${t('Money out')}</small><b class="out">${fm(st.tout)}</b></div><div class="stat"><small>${t('Closing balance')}</small><b>${fm(st.closing)}</b></div></div>`;
}
function personPdf(pid, password) {
  const p = person(pid), loans = state.loans.filter(l => l.pid === pid && l.st !== 'waiting' && l.st !== 'rejected');
  const LC = { loanout: 1, loanrepay: 1, loanin: -1, loanback: -1 };
  /* rows in date order: what you gave or paid them raises what they owe you; what they gave or paid you lowers it */
  const evs = state.ents.filter(e => e.pid === pid && LC[e.cat]).map(e => ({ at: e.at, what: e.title || catOf(e.cat).name, out: e.t === 'out' ? e.amt : 0, inn: e.t === 'in' ? e.amt : 0 }));
  for (const l of loans) if (l.extra > 0) evs.push({ at: l.at, what: 'Agreed extra on loan of ' + fmtA(l.amt), out: l.dir === 'given' ? l.extra : 0, inn: l.dir === 'taken' ? l.extra : 0 });
  evs.sort((a, b) => parse(a.at) - parse(b.at));
  let run = 0; const rows = evs.map(e => { run = round2(run + e.out - e.inn); return Object.assign([fmtDA(e.at), e.what, e.out ? fmtA(e.out) : '', e.inn ? fmtA(e.inn) : '', (run < 0 ? '-' : '') + fmtA(Math.abs(run))], { colors: [, , '#b8173f', '#12803e'] }); });
  const tout = round2(evs.reduce((a, e) => a + e.out, 0)), tin = round2(evs.reduce((a, e) => a + e.inn, 0)), b = pBalance(pid);
  const me = state.me?.name || sess.user?.displayName || 'You', first = evs[0]?.at;
  const pdf = MiniPDF.build({
    brand: 'DWERS', title: `Statement of account with ${p.name}`, subtitle: `Statement date ${fmtDA(new Date())} ${fmtT24()}   |   Currency ${state.set.cur}`,
    meta: [['Account holder', me + (state.me?.handle ? ` (@${state.me.handle})` : '')], ['With', p.name + (p.handle ? ` (@${p.handle})` : '') + ` - ${p.type}${p.rel ? ', ' + p.rel : ''}`], ['Period', first ? `${fmtDA(first)} to ${fmtDA(new Date())}` : 'No entries yet'], ['Transactions', String(evs.length)]],
    summary: [['Opening balance', pdfMoney(0)], ['You gave or paid', pdfMoney(tout), '#b8173f'], ['You received', pdfMoney(tin), '#12803e'], [b >= 0 ? 'They owe you' : 'You owe them', pdfMoney(Math.abs(b)), b >= 0 ? '#12803e' : '#b8173f']],
    notes: loans.map(l => `${l.dir === 'given' ? 'Loan given' : 'Loan taken'} ${fmtA(l.amt)} on ${fmtDA(l.at)}, return by ${fmtDA(l.due)}. Status: ${l.st === 'active' ? (overdue(l) ? 'overdue' : 'open') : l.st}. Returned ${fmtA(paidOf(l))}, left ${fmtA(left(l))}.${l.note ? ' Note: ' + l.note : ''}`),
    columns: [{ h: 'Date', w: 66 }, { h: 'Details', w: 196 }, { h: 'You gave/paid', w: 80, align: 'r' }, { h: 'You received', w: 80, align: 'r' }, { h: 'Balance', w: 84, align: 'r' }],
    rows, emptyText: 'No money has moved yet.',
    footer: 'Balance: plus means they owe you, minus means you owe them. A shared record made with Dwers, not a bank statement.', password
  });
  saveFile(`${p.name.replace(/[^\w ]+/g, '').trim() || 'person'} statement.pdf`, pdf, `<p>${b >= 0 ? t('{n} owes you', { n: esc(p.name.split(' ')[0]) }) : t('You owe {n}', { n: esc(p.name.split(' ')[0]) })}: <b>${fm(Math.abs(b))}</b></p>`);
}

/* ========== render ========== */
const logo = () => `<svg class="logo" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" fill="#e84430"/><rect x="128" y="270" width="64" height="114" rx="32" fill="#fff"/><rect x="224" y="144" width="64" height="240" rx="32" fill="#ffc531"/><rect x="320" y="208" width="64" height="176" rx="32" fill="#fff"/></svg>`;
let lastKey = '';
function render() {
  setLang(); setTheme();
  const app = $('#app');
  if (!sess.mode || sess.needHandle || (sess.mode === 'google' && !sess.cloud && !state.ents.length && !sess.cachedOk)) { if (!$('#gate').innerHTML || $('#gate').dataset.k !== gateKey()) { $('#gate').innerHTML = gateHtml(); $('#gate').dataset.k = gateKey(); } $('#gate').hidden = false; return; }
  $('#gate').hidden = true; $('#gate').innerHTML = ''; $('#gate').dataset.k = '';
  if (ui.locked && lockOn()) { const was = !$('#lock').hidden; $('#lock').hidden = false; $('#lock').innerHTML = lockHtml(); if (!was && localBio()) setTimeout(() => bioUnlock(true), 350); return; }
  $('#lock').hidden = true;
  const wide = matchMedia('(min-width:900px)').matches;
  if (wide && ui.view === 'people') { ui.view = 'chat'; if (!ui.pid) ui.pid = state.people.map(p => ({ p, m: lastMsg(p.id) })).sort((a, b) => (b.m ? parse(b.m.at) : 0) - (a.m ? parse(a.m.at) : 0))[0]?.p.id || null; }
  if (pendingRender && isTyping()) return; pendingRender = false;
  if (!$('#main')) app.innerHTML = `<nav class="rail" id="rail"></nav><aside class="side" id="side"></aside><main id="main"></main><nav class="tabs" id="tabs"></nav>`;
  const v = ui.view;
  const nav = [['home', 'home', 'Home'], ['people', 'chat', 'People'], ['add', 'plus', 'Add'], ['reports', 'chart', 'Reports'], ['settings', 'gear', 'Settings']];
  const on = k => k === v || (k === 'people' && v === 'chat') || (k === 'settings' && (v === 'plans' || v === 'cats'));
  $('#rail').innerHTML = `${logo()}${nav.map(([k, icn, l]) => k === 'add' ? `<button class="fab" data-a="add" aria-label="${t('Add entry')}">${I('plus')}</button>` : `<button class="${on(k) ? 'on' : ''}" data-a="nav" data-v="${k}" aria-label="${t(l)}">${I(icn)}<span>${t(l)}</span></button>`).join('')}`;
  $('#tabs').innerHTML = nav.map(([k, icn, l]) => k === 'add' ? `<button class="fab" data-a="add" aria-label="${t('Add entry')}">${I('plus')}</button>` : `<button class="${on(k) ? 'on' : ''}" data-a="nav" data-v="${k}">${I(icn)}<span>${t(l)}</span></button>`).join('');
  if (wide) { const keep = document.activeElement?.id === 'pq'; const side = $('#side'); const st = side.querySelector('.list')?.scrollTop || 0; side.innerHTML = sideHtml(); side.querySelector('.list').scrollTop = st; if (keep) { const i = $('#pq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } else $('#side').innerHTML = '';
  app.classList.toggle('chatmode', v === 'chat');
  const main = $('#main'); const key = v + (ui.pid || '') + ui.rtab; const top = main.scrollTop;
  main.innerHTML = delBanner() + ({ home: vHome, people: vPeople, chat: vChat, reports: vReports, settings: vSettings, plans: vPlans, cats: vCats })[v]?.() || vHome();
  main.style.overflowY = v === 'chat' ? 'hidden' : 'auto';
  if (key === lastKey) main.scrollTop = top; else main.scrollTop = 0;
  if (v === 'chat') { const cb = $('#cbody'); if (cb) cb.scrollTop = cb.scrollHeight; }
  lastKey = key;
  askBackupSoon(); delDueSoon();
}
/* ---- account deletion: asked for, then deleted 2 days later; open shared loans with other users must be closed first ---- */
const DEL_WAIT = 2 * 864e5;
const accLabel = a => a ? (a.name === 'Personal' ? t('Personal') : a.name) : '';
const openShared = () => state.loans.filter(l => l.sh && (l.st === 'waiting' || (l.st === 'active' && left(l) > 0)));
const delOn = () => sess.mode === 'google' && !!state?.del?.due;
const delDate = () => { const d = new Date(state.del.due); return fmtD(d) + ' ' + fmtT(d); };
function delBanner() { return delOn() ? `<div class="delban" role="status">${I('trash')}<span>${t('Your account will be deleted on {d}.', { d: esc(delDate()) })}</span><button class="btn sm" data-a="delcancel">${t('Keep my account')}</button></div>` : ''; }
function delSheet() {
  const op = openShared();
  if (op.length) {
    sheet(`${shd(t('You can’t delete your account yet'))}<p>${t('You have open loans with other Dwers users. Settle each one first: record the payment in your chat with that person and ask them to confirm it. When every shared loan is closed, you can delete your account.')}</p>
    <div class="card rows">${op.map(l => { const p = person(l.pid) || { name: '' }, amt = l.st === 'waiting' ? l.amt : left(l); return `<button class="rowi" data-a="chat" data-id="${esc(l.pid)}">${av(p, 38)}<div class="tx"><b>${l.dir === 'given' ? t('{n} owes you', { n: esc(p.name) }) : t('You owe {n}', { n: esc(p.name) })}</b><span>${esc(accLabel(acc(l.acc)))}${l.st === 'waiting' ? ' · ' + t('Waiting') : ''}</span></div><b class="num ${l.dir === 'given' ? 'in' : 'out'}">${fm(amt)}</b></button>`; }).join('')}</div>
    <div class="btns"><button class="btn full" data-a="close">${t('Close')}</button></div>`);
    return;
  }
  const rows = state.accs.map(a => { const l = entsIn([a.id]); return { a, n: l.length, bal: round2(sum(l, 'in') - sum(l, 'out')) }; }).filter(x => x.n);
  sheet(`${shd(t('Delete your account?'))}<p>${t('Your account, your records and your username are deleted 2 days after you ask. Until then, you can open Dwers and keep your account.')}</p>
  ${rows.length ? `<div class="card rows" style="margin:12px 0">${rows.map(x => `<div class="rowi"><div class="tx"><b>${esc(accLabel(x.a))}</b><span>${t('Balance')}</span></div><b class="num">${fm(x.bal)}</b></div>`).join('')}</div>
  <p class="note">${t('These are your own notes. They are deleted with your account, so download a copy first if you want to keep them.')}</p><button class="btn full" data-a="exportall" style="margin-bottom:12px">${I('dl')} ${t('Export all data')}</button>` : ''}
  <p class="note">${t('Closed loans you shared with other people stay in their records.')}</p>
  <div class="btns"><button class="btn" data-a="close">${t('Cancel')}</button><button class="btn no" data-a="delreq">${t('Delete in 2 days')}</button></div>`);
}
let delAsked = false, wantDel = (() => { try { return new URLSearchParams(location.search).get('delete') === '1'; } catch (e) { return false; } })();
function delDueSoon() {
  if (wantDel && sess.mode === 'google' && sess.cloud && !sess.needHandle && !ui.locked && !$('#sheet').classList.contains('open')) { wantDel = false; try { history.replaceState(null, '', '/'); } catch (e) { } delSheet(); return; }
  if (delAsked || !delOn() || !sess.cloud || ui.locked || Date.now() < Date.parse(state.del.due) || $('#sheet').classList.contains('open')) return;
  delAsked = true;
  if (openShared().length) return;
  sheet(`${shd(t('Finish deleting your account'))}<p>${t('Your 2 days are over. Tap Delete now to remove your account and records for good.')}</p><div class="btns"><button class="btn" data-a="delcancel">${t('Keep my account')}</button><button class="btn no" data-a="doreset">${t('Delete now')}</button></div>`);
}
/* "Don't lose your data": once each time the app is opened on a signed-in account with no Drive backup yet. Skip asks again next time. */
let bkAsked = false;
const bkAskOk = () => sess.mode === 'google' && sess.cloud && !sess.needHandle && !ui.locked && state && !state.set.bk && !$('#sheet').classList.contains('open') && !isTyping();
function askBackupSoon() {
  if (bkAsked || !bkAskOk()) return; try { if (sessionStorage.getItem('dwers:bkask')) { bkAsked = true; return; } } catch (e) { }
  bkAsked = true;
  setTimeout(() => {
    if (!bkAskOk()) { bkAsked = false; return; }
    try { sessionStorage.setItem('dwers:bkask', '1'); } catch (e) { }
    sheet(`<div class="bkask">${I('cloud')}<h2>${t('Don\'t lose your data')}</h2><p>${t('Back up your records to your own Google Drive. If you lose or change your phone, you can bring everything back.')}</p></div><div class="btns" style="flex-direction:column"><button class="btn pri full" data-a="bkup">${I('cloud')}${t('Allow Google Drive')}</button><button class="btn full" data-a="close">${t('Skip for now')}</button></div>`);
  }, 1500);
}
const gateKey = () => sess.needHandle ? 'handle' : sess.mode === 'google' ? 'loading' : 'start';
function gateHtml() {
  const brand = `<div class="brandrow">${logo()}<span>Dwers</span></div>`;
  if (sess.mode === 'google' && !sess.needHandle) return `<div class="gin"><div>${brand}<h1>${t('Opening your money book…')}</h1><p>${t('Getting your records from your account.')}</p></div></div>`;
  if (sess.needHandle) {
    const u = sess.user || {}, sug = String(u.email || '').split('@')[0].toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 20);
    return `<div class="gin"><div>${brand}<h1>${t('Pick your username')}</h1><p>${t('Friends and family add you with it to share loan records. You can\'t change it later.')}</p>
    <form data-f="handle" class="hform"><div class="fld"><label for="h_name">${t('Your name')}</label><input id="h_name" name="name" required maxlength="40" value="${esc(u.displayName || '')}" autocomplete="name"></div>
    <div class="fld"><label for="h_h">${t('Username')}</label><input id="h_h" name="handle" required minlength="3" maxlength="20" value="${esc(sug)}" autocomplete="off" autocapitalize="none" spellcheck="false" pattern="[a-z0-9._]{3,20}"><span class="note" style="margin:0">${t('3 to 20 small letters, numbers, dots or underscores.')}</span></div>
    <button class="gbtn" style="max-width:none">${t('Continue')}</button></form><p class="tiny"><button class="linkw" data-a="signout">${t('Use a different Google account')}</button></p></div></div>`;
  }
  return `<div class="gin"><div>${brand}
  <h1>${t('Your money book, and loans with friends kept straight.')}</h1><p>${t('Note money in and out, keep personal and business apart, and keep one shared loan record that both people agree on.')}</p>
  <button class="gbtn" data-a="signin">${googleG()}${t('Continue with Google')}</button>
  <p class="tiny">${t('With Google, your records are saved to your account and sync between your phone and computer.')}</p>
  <p class="tiny"><button class="linkw" data-a="guest">${t('Use without an account')}</button> · ${t('records stay on this device only')}</p><p class="tiny"><a class="linkw" href="/privacy" target="_blank" rel="noopener">${t('Privacy policy')}</a></p></div>
  <div><div class="phone"><div class="scr"><div class="mini"><small>${t('Total balance')}</small><b>Rs 248,300</b></div><div class="r"><i style="background:#0e9f6e"></i>${t('Ali owes you')} Rs 20,000</div><div class="r"><i style="background:#e84430"></i>${t('Usman sent a loan request')}</div><div class="r"><i style="background:#f08c00"></i>${t('Food budget 84% used')}</div></div></div></div></div>`;
}
const googleG = () => `<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3A12 12 0 1 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 1 0 44 24c0-1.2-.1-2.3-.4-3.5Z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7Z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44Z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5Z"/></svg>`;
function lockHtml() {
  const pin = !!localPin(), bio = !!localBio();
  return `${logo()}<h2 style="color:#fff">${pin ? t('Enter your PIN') : t('Dwers is locked')}</h2>${pin ? `<div class="dots" id="pdots">${[0, 1, 2, 3].map(i => `<i class="${ui.pin.length > i ? 'f' : ''}"></i>`).join('')}</div>` : ''}
  ${bio ? `<button class="biobtn" data-a="biounlock">${I('finger')}<span>${t('Unlock with fingerprint or face')}</span></button>` : ''}
  ${pin ? `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button data-a="key" data-v="${k}" aria-label="${k === '⌫' ? t('Delete') : k}">${k}</button>`).join('')}</div>` : ''}
  ${sess.mode === 'google' ? `<button class="linkw" data-a="lockout">${t('Use Google sign-in instead')}</button>` : `<p class="small" style="opacity:.75;text-align:center;max-width:34ch">${t('Forgot it? Sign out and sign in again with Google to remove the PIN.')}</p>`}`;
}

/* ========== events ========== */
function go(view, extra = {}) { Object.assign(ui, { view }, extra); closeSheet(); render(); }
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, v = b.dataset.v, id = b.dataset.id;
  const L = id ? loan(id) : null;
  switch (a) {
    case 'close': closeSheet(); break;
    case 'undo': toast.undo?.(); $('#toast').classList.remove('show'); break;
    case 'signin': closeSheet(); Sync.signIn().catch(e => { if (!/cancelled|closed-by-user/.test(e.code || '')) toast(authMsg(e)); }); break;
    case 'guest': lsSet('dwers:mode', 'guest'); sess.mode = 'guest'; state = load() || emptyState(); boot2(); break;
    case 'curpick': curSheet(); break;
    case 'setcur': state.set.cur = v; save(); closeSheet(); render(); toast(t('Currency set to {c}.', { c: Loc.currencyName(v, LOC()) })); break;
    case 'copyhandle': copyText('@' + state.me.handle, t('Username copied.')); break;
    case 'copylink': copyText('https://dwers-9e361.web.app', t('Address copied.')); break;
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
    case 'stype': S.t = v; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.v === v)); S.adding = ''; redrawCat(); break;
    case 'catsave': catSave(); break;
    case 'calc': calcOpen(v); break;
    case 'ck': calcKey(v); break;
    case 'calcuse': calcUse(); break;
    case 'calcx': CK.open = false; calcDraw(); break;
    case 'catcancel': S.adding = ''; redrawCat(); break;
    case 'catrm': catRemove(v); break;
    case 'rmrcpt': S.rcpt = ''; $('#rcptw').innerHTML = rcptHtml(); break;
    case 'per': ui.per = v; ui.off = 0; render(); break;
    case 'poff': ui.off += +v; render(); break;
    case 'calm': ui.calOff += +v; ui.calSel = null; render(); break;
    case 'calday': ui.calSel = v; render(); break;
    case 'pdf': pdfSheet('acc'); break;
    case 'csv': { const st = statement(curIds()); saveFile(`${curName().replace(/[^\w ]+/g, '').trim() || 'entries'} ${dstr(st.a)}.csv`, entriesCsv(st.rows)); break; }
    case 'exportall': { const all = state.ents.slice().sort((x, y) => parse(x.at) - parse(y.at)).map(e => ({ e })); saveFile(`dwers all data ${dstr(new Date())}.csv`, entriesCsv(all)); break; }
    case 'copyfb': { const ta = $('#fbtxt'); navigator.clipboard?.writeText(ta.value).then(() => toast(t('Copied.')), () => { ta.select(); toast(t('Select all and copy.')); }); break; }
    case 'budget': if (isGroup()) { toast(t('Pick one account first.')); break; } budgetSheet(v); break;
    case 'delbudget': delete state.budgets[state.cur][v]; save(); closeSheet(); render(); break;
    case 'addperson': personSheet(); break;
    case 'pmode': S.mode = v; S.found = null; $('#psw').innerHTML = personForm(); break;
    case 'pfind': {
      const h = ($('#pp_u').value || '').replace(/^@/, '').trim().toLowerCase().replace(/[^a-z0-9._]/g, ''); if (!h) { toast(t('Type a username first.')); break; }
      if (h === state.me?.handle) { toast(t('That is your own username.')); break; }
      S.handle = h; b.disabled = true;
      Sync.findHandle(h).then(r => { b.disabled = false; if (!r) { S.found = null; toast(t('No one has the username @{h}.', { h })); return; } S.found = r.uid; S.fname = r.name; $('#psw').innerHTML = personForm(); }).catch(e => { b.disabled = false; toast(authMsg(e)); });
      break;
    }
    case 'loan': loanSheet(v, ui.pid); break;
    case 'lok': activateLoan(L); addSys(L.pid, 'accept', { loan: L.id }); reconcile(); save(); render(); toast(t('Accepted. It is now in your records.')); break;
    case 'lno': reasonSheet('loan', id); break;
    case 'recv': paySheet(id, 'part'); break;
    case 'payall': paySheet(id, 'all'); break;
    case 'paypart': paySheet(id, 'part'); break;
    case 'payfirst': { const l = state.loans.find(x => x.pid === ui.pid && x.st === 'active' && x.dir === 'taken'); if (l) paySheet(l.id, 'part'); break; }
    case 'ext': extSheet(id); break;
    case 'remind': remind(L); break;
    case 'remindall': { const l = state.loans.find(x => x.pid === ui.pid && x.st === 'active' && x.dir === 'given'); if (l) remind(l); break; }
    case 'payok': { const m = state.msgs.find(x => x.id === id); const l = loan(m.loan); m.st = 'ok'; addSys(l.pid, 'payok', { loan: l.id }); afterPay(l); reconcile(); save(); render(); break; }
    case 'extok': { const m = state.msgs.find(x => x.id === id); const l = loan(m.loan); m.st = 'ok'; l.due = m.due; addSys(l.pid, 'extok', { loan: l.id }); save(); render(); break; }
    case 'extno': reasonSheet('ext', id); break;
    case 'pstatement': pdfSheet('p', ui.pid); break;
    case 'pdfmode': S.pdfPw = v === '1'; pdfSheet(S.pdfKind, S.pdfPid); break;
    case 'pinfo': { const p = person(ui.pid); sheet(`${shd(esc(p.name))}<div class="detail"><div><span>${t('Username')}</span><span>${p.onApp && p.handle ? '@' + esc(p.handle) : t('Not on Dwers')}</span></div><div><span>${t('Relationship')}</span><span>${esc(relLabel(p))}</span></div><div><span>${t('Balance')}</span><span>${fm(pBalance(p.id))}</span></div></div><div class="btns"><button class="btn" data-a="pstatement">${I('dl')}${t('Statement PDF')}</button>${!p.onApp ? `<button class="btn" data-a="invite">${t('Invite')}</button><button class="btn no" data-a="delperson">${I('trash')}${t('Remove')}</button>` : ''}</div>${p.onApp ? `<p class="note" style="margin-top:12px">${t('You share records with {n}, so they stay in your list.', { n: esc(p.name.split(' ')[0]) })}</p>` : ''}`); break; }
    case 'delperson': { const pid = ui.pid; if (state.loans.some(l => l.pid === pid && (l.st === 'active' || l.st === 'waiting'))) { toast(t('Settle or close open loans first.')); break; } state.people = state.people.filter(p => p.id !== pid); state.msgs = state.msgs.filter(m => m.pid !== pid); state.loans = state.loans.filter(l => l.pid !== pid); ui.pid = null; save(); go('people'); break; }
    case 'invite': { const p = person(ui.pid); const b2 = pBalance(p.id); const txt = t('Hi {n}, I keep our money record in the Dwers app. {s} Join so we both see the same record.', { n: p.name.split(' ')[0], s: b2 ? (b2 > 0 ? t('You owe me {a}.', { a: fm(b2, { show: true }) }) : t('I owe you {a}.', { a: fm(-b2, { show: true }) })) : '' }); const full = txt + ' https://dwers-9e361.web.app' + (state.me?.handle ? ' ' + t('My username: @{h}', { h: state.me.handle }) : ''); const ph = waPhone(p.phone); sheet(`${shd(t('Invite on WhatsApp'))}<p class="note" style="margin-top:0">${t('This opens WhatsApp with the message ready. You press send.')}</p><a class="btn acc full" style="min-height:50px;margin-bottom:12px;text-decoration:none" href="https://wa.me/${ph}?text=${encodeURIComponent(full)}" target="_blank" rel="noopener">${I('send', 'flip')}${t('Open WhatsApp')}</a><textarea id="fbtxt" readonly style="width:100%;min-height:110px;border-radius:12px;border:1.5px solid var(--line);background:var(--surf);padding:10px;font-size:15px">${esc(full)}</textarea><div class="btns"><button class="btn pri" data-a="copyfb">${I('copy')}${t('Copy message')}</button><button class="btn" data-a="pstatement">${I('dl')}${t('Statement PDF')}</button></div>`); break; }
    case 'addbiz': { sheet(`${shd(t('Add business'))}<form data-f="biz"><div class="fld"><label for="bz">${t('Business name')}</label><input id="bz" name="name" required maxlength="40"></div><button class="btn acc full">${t('Add')}</button></form>`); break; }
    case 'addgroup': { const biz = state.accs.filter(x => x.kind === 'business'); if (biz.length < 2) { toast(t('Add at least two businesses first.')); break; } sheet(`${shd(t('Make a group'))}<form data-f="group"><div class="fld"><label for="gn">${t('Group name')}</label><input id="gn" name="name" required maxlength="40" placeholder="${t('For example: All shops')}"></div><div class="fld"><span class="lb">${t('Businesses')}</span>${biz.map(x => `<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" name="accs" value="${x.id}" checked style="width:20px;height:20px">${esc(x.name)}</label>`).join('')}</div><button class="btn acc full">${t('Make group')}</button></form>`); break; }
    case 'pin': pinSheet(); break;
    case 'bio': {
      if (localBio()) { lsSet('dwers:bio', null); render(); toast(t('Fingerprint or face unlock is off.')); break; }
      if (bioAvail === false || !window.PublicKeyCredential) { toast(t('This phone or computer has no fingerprint or face unlock set up.')); break; }
      bioCreate().then(() => { render(); toast(t('Fingerprint or face unlock is on.')); }).catch(e => { if (e?.name === 'NotAllowedError' || e?.name === 'AbortError') return; toast(e?.name === 'NotSupportedError' ? t('This phone or computer has no fingerprint or face unlock set up.') : t('Could not check your fingerprint or face. Please try again.')); });
      break;
    }
    case 'wa': waRemind(ui.pid); break;
    case 'biounlock': bioUnlock(false); break;
    case 'lockout': lsSet('dwers:pin', null); lsSet('dwers:bio', null); ui.locked = false; ui.pin = ''; $('#lock').hidden = true; Sync.signOut(); break;
    case 'pinoff': lsSet('dwers:pin', null); closeSheet(); render(); toast(t('App lock is off.')); break;
    case 'locknow': ui.locked = true; ui.pin = ''; render(); break;
    case 'key': {
      if (v === '⌫') ui.pin = ui.pin.slice(0, -1); else if (ui.pin.length < 4) ui.pin += v;
      if (ui.pin.length === 4) { if (ui.pin === localPin()) { ui.locked = false; ui.pin = ''; render(); return; } ui.pin = ''; $('#lock').innerHTML = lockHtml(); $('#pdots').classList.add('shake'); return; }
      $('#lock').innerHTML = lockHtml(); break;
    }
    case 'cats': go('cats'); break;
    case 'addcat': catSheet(); break;
    case 'ctype': S.ct = v; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.v === v)); break;
    case 'addsub': { const [tp, cid] = v.split(':'); sheet(`${shd(t('Add subcategory'))}<form data-f="sub"><input type="hidden" name="tp" value="${tp}"><input type="hidden" name="cid" value="${esc(cid)}"><div class="fld"><label for="sb">${t('Name')}</label><input id="sb" name="name" required maxlength="30"></div><button class="btn acc full">${t('Add')}</button></form>`); break; }
    case 'link': linkSheet(); break;
    case 'drive': sheet(`${shd(t('Google Drive backup'))}<p>${t('Saved in a private Dwers folder in your Google Drive. Only Dwers can see it.')}</p><p class="mute small" style="margin-top:-4px">${state.set.bk ? t('Last backup: {d}', { d: esc(fmtD(state.set.bk) + ' ' + fmtT(state.set.bk)) }) : t('No backup yet.')}</p><div class="btns"><button class="btn" data-a="bkread">${I('rotate')}${t('Restore from Drive')}</button><button class="btn pri" data-a="bkup">${I('cloud')}${t('Back up now')}</button></div>`); break;
    case 'bkup': {
      if (!navigator.onLine) { toast(t('No internet connection. Try again when you are online.')); break; }
      const at = dtstr(new Date()), data = { app: 'dwers', v: 2, at, state: { ...metaOut(), ents: state.ents, people: state.people.filter(p => !p.auto), loans: state.loans, msgs: state.msgs } };
      const p = Sync.driveBackup(data); toast(t('Backing up…'));
      p.then(() => { state.set.bk = at; save(); closeSheet(); render(); toast(t('Backed up to Google Drive.')); }).catch(e => { if (/cancelled-popup/.test(e?.code || '')) return; toast(authMsg(e)); });
      break;
    }
    case 'bkread': {
      if (!navigator.onLine) { toast(t('No internet connection. Try again when you are online.')); break; }
      Sync.driveRead().then(r => {
        if (!r) { toast(t('No backup yet.')); return; }
        const b = r.data; if (!b || b.app !== 'dwers' || !b.state || !Array.isArray(b.state.ents)) { toast(t('That backup file could not be read.')); return; }
        S.bk = b; const d = b.at ? fmtD(b.at) + ' ' + fmtT(b.at) : fmtD(dtstr(new Date(r.file.modifiedTime)));
        sheet(`${shd(t('Restore from Drive'))}<p>${t('Replace your records with the backup from {d}? Loans shared with others stay as they are.', { d: esc(d) })}</p><div class="btns"><button class="btn" data-a="close">${t('Cancel')}</button><button class="btn pri" data-a="dorestore">${t('Restore')}</button></div>`);
      }).catch(e => { if (/cancelled-popup/.test(e?.code || '')) return; toast(authMsg(e)); });
      break;
    }
    case 'dorestore': {
      const b = S.bk?.state; if (!b) break;
      const has = (arr, id) => arr.some(x => x.id === id);
      const people = (b.people || []).slice(); for (const p of state.people) if ((p.auto || p.uid) && !has(people, p.id)) people.push(p);
      const loans = (b.loans || []).filter(l => !l.sh).concat(state.loans.filter(l => l.sh));
      const msgs = (b.msgs || []).filter(m => !m.sh).concat(state.msgs.filter(m => m.sh));
      const shLoan = new Set(state.loans.filter(l => l.sh).map(l => l.id));
      const ents = (b.ents || []).filter(e => !e.loan || !shLoan.has(e.loan) || !(b.loans || []).some(l => l.id === e.loan && l.sh)).concat(state.ents.filter(e => e.loan && shLoan.has(e.loan) && !has(b.ents || [], e.id)));
      const keepSet = { pin: state.set.pin, lang: state.set.lang, bk: state.set.bk };
      Object.assign(state, { accs: b.accs?.length ? b.accs : state.accs, groups: b.groups || [], custom: b.custom || state.custom, extraSubs: b.extraSubs || {}, hid: b.hid || state.hid || { c: [], s: {} }, budgets: b.budgets || {}, set: { ...state.set, ...(b.set || {}), ...keepSet }, people, loans, msgs, ents });
      if (!acc(state.cur) && !grp(state.cur)) state.cur = state.accs[0]?.id || 'p';
      reconcile(); delete S.bk; save(); closeSheet(); render(); toast(t('Restored from Google Drive.')); break;
    }
    case 'reset': if (sess.mode === 'google') { delSheet(); break; } sheet(`${shd(sess.mode === 'google' ? t('Delete your account?') : t('Delete everything on this device?'))}<p>${sess.mode === 'google' ? t('This removes all your records, your accounts and your username for good. Loans you shared stay visible to the other person.') : t('This removes every record you kept on this device. It can\'t be undone.')}</p><div class="btns"><button class="btn" data-a="close">${t('Cancel')}</button><button class="btn no" data-a="doreset">${t('Delete')}</button></div>`); break;
    case 'delreq': {
      if (openShared().length) { delSheet(); break; }
      const now = new Date(); state.del = { at: now.toISOString(), due: new Date(now.getTime() + DEL_WAIT).toISOString() }; save(); closeSheet(); render();
      toast(t('Your account will be deleted on {d}.', { d: delDate() })); break;
    }
    case 'delcancel': state.del = null; delAsked = false; save(); closeSheet(); render(); toast(t('Deletion cancelled. Your account stays.')); break;
    case 'doreset': {
      if (sess.mode === 'google') { const h = state.me?.handle; lsSet('dwers:bio', null); closeSheet(); toast(t('Deleting…')); Sync.deleteAll(h).then(() => { lsSet(cacheKey(), null); toast(t('Your account is deleted.')); }).catch(e => toast(authMsg(e))); break; }
      lsSet(cacheKey(), null); lsSet('dwers:mode', null); sess.mode = null; state = emptyState(); closeSheet(); render(); break;
    }
    case 'signout': closeSheet(); lsSet('dwers:pin', null); lsSet('dwers:bio', null); if (sess.mode === 'google') Sync.signOut(); else { lsSet('dwers:mode', null); sess.mode = null; render(); } break;
  }
});
/* WhatsApp wants the number in international form without +. A local number like 0300 1234567 gets the phone's country code. */
const CC = { PK: '92', IN: '91', BD: '880', AE: '971', SA: '966', QA: '974', KW: '965', OM: '968', BH: '973', GB: '44', US: '1', CA: '1', TR: '90', ID: '62', MY: '60', PH: '63', NG: '234', KE: '254', ZA: '27', EG: '20', MA: '212', DE: '49', FR: '33', ES: '34', IT: '39', NL: '31', BR: '55', MX: '52', AR: '54', CO: '57', RU: '7', UA: '380', CN: '86', IR: '98', AF: '93', NP: '977', LK: '94', AU: '61', NZ: '64', JP: '81', KR: '82', TH: '66', VN: '84', IQ: '964', JO: '962', LB: '961', DZ: '213', TN: '216', GH: '233', ET: '251', TZ: '255', UG: '256' };
function waPhone(raw) {
  let s = String(raw || '').trim(); if (!s) return '';
  s = s.replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, c => c.charCodeAt(0) - 0x6F0);
  if (s.startsWith('+')) return s.replace(/\D/g, '');
  const d = s.replace(/\D/g, ''); if (d.startsWith('00')) return d.slice(2);
  const cc = CC[Loc.region()]; if (d.startsWith('0') && cc) return cc + d.replace(/^0+/, '');
  return d;
}
function waRemind(pid) {
  const p = person(pid), b = pBalance(pid), first = p.name.split(' ')[0];
  const open = state.loans.filter(l => l.pid === pid && l.st === 'active' && l.dir === 'given').sort((x, y) => parse(x.due) - parse(y.due));
  const txt = b > 0 && open.length === 1 && round2(left(open[0])) === b ? t('Hi {n}, a friendly reminder: {a} is due on {d}.', { n: first, a: fm(b, { show: true }), d: fmtD(open[0].due) })
    : b > 0 ? t('Hi {n}, a friendly reminder that {a} is still to be paid back to me.', { n: first, a: fm(b, { show: true }) })
    : t('Hi {n}, I keep our money record in the Dwers app. {s} Join so we both see the same record.', { n: first, s: '' });
  window.open(`https://wa.me/${waPhone(p.phone)}?text=${encodeURIComponent(txt.replace(/[\u2066-\u2069]/g, ''))}`, '_blank', 'noopener');
}
function remind(l) {
  const p = person(l.pid);
  if (p?.onApp) { addMsg(l.pid, 'me', 'remind', { loan: l.id, txt: t('Friendly reminder about the loan.') }); save(); render(); toast(t('Reminder sent to {n}.', { n: p.name.split(' ')[0] })); return; }
  const txt = t('Hi {n}, a friendly reminder: {a} is due on {d}.', { n: p.name.split(' ')[0], a: fm(left(l), { show: true }), d: fmtD(l.due) });
  const ph = waPhone(p.phone);
  sheet(`${shd(t('Remind {n}', { n: esc(p.name.split(' ')[0]) }))}<p class="note" style="margin-top:0">${t('{n} is not on Dwers, so the reminder goes on WhatsApp.', { n: esc(p.name.split(' ')[0]) })}</p><textarea id="fbtxt" readonly style="width:100%;min-height:90px;border-radius:12px;border:1.5px solid var(--line);background:var(--surf);padding:10px;font-size:15px">${esc(txt)}</textarea><div class="btns"><a class="btn acc" style="text-decoration:none" href="https://wa.me/${ph}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">${I('send', 'flip')}${t('Open WhatsApp')}</a><button class="btn" data-a="copyfb">${I('copy')}${t('Copy')}</button></div>`);
}
function copyText(txt, done) { (navigator.clipboard?.writeText(txt) || Promise.reject()).then(() => toast(done), () => toast(txt)); }
function authMsg(e) {
  const c = e?.code || '';
  if (c === 'dwers/offline' || c === 'auth/network-request-failed') return t('No internet connection. Try again when you are online.');
  if (c === 'auth/operation-not-allowed' || c === 'auth/configuration-not-found') return t('Google sign-in is not switched on yet.');
  if (c === 'auth/unauthorized-domain') return t('This web address is not allowed to sign in yet.');
  if (c === 'auth/requires-recent-login') return t('Please sign in again, then try once more.');
  if (c === 'permission-denied') return t('The server said no. Please try again later.');
  if (c === 'dwers/drive-off') return t('Google Drive backup is not switched on yet.');
  if (c === 'dwers/drive-scope') return t('Please allow Dwers to use its Google Drive folder, then try again.');
  if (c === 'auth/popup-closed-by-user') return t('The Google window closed before it finished. Please try again and tap Allow.');
  if (c === 'dwers/drive') return t('Google Drive did not accept the backup. Please try again later.') + (e.status ? ' (' + e.status + ')' : '');
  if (c === 'auth/user-mismatch') return t('Pick the same Google account you signed in with.');
  return t('Something went wrong. Please try again.') + (c ? ' (' + c + ')' : '');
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
    const p = person(fd.pid); const l = { id: uid(), pid: p.id, acc: fd.acc || 'p', dir: S.dir, amt, at: dtstr(parse(fd.at + 'T' + fmtT24())), due: fd.due, st: 'waiting', by: 'me', way: fd.way, note: fd.note.trim(), extra: parseAmt(fd.extra) || 0 };
    const sh = shOf(p.id); if (sh) l.sh = sh;
    if (p.onApp && !sh) { toast(t('Sign in with Google to share loans.')); return; }
    state.loans.push(l); addMsg(p.id, 'me', 'loan', { loan: l.id });
    if (!p.onApp) { activateLoan(l); addSys(p.id, 'own'); reconcile(); }
    save(); closeSheet(); ui.pid = p.id; ui.view = 'chat'; render(); toast(p.onApp ? t('Request sent. Waiting for {n}.', { n: p.name.split(' ')[0] }) : t('Saved.')); return;
  }
  if (k === 'pay') {
    const l = loan(S.loan); let amt = parseAmt(fd.amt); if (!(amt > 0)) { toast(t('Please type an amount above 0.')); return; } amt = Math.min(amt, left(l));
    if (l.dir === 'given') { addMsg(l.pid, 'them', 'pay', { loan: l.id, amt, st: 'ok' }); afterPay(l); }
    else { const p = person(l.pid); if (p.onApp) addMsg(l.pid, 'me', 'pay', { loan: l.id, amt, st: 'wait' }); else { addMsg(l.pid, 'me', 'pay', { loan: l.id, amt, st: 'ok' }); afterPay(l); } }
    reconcile(); save(); closeSheet(); render(); return;
  }
  if (k === 'ext') { const l = loan(S.loan); if (!person(l.pid)?.onApp) { l.due = fd.due; addSys(l.pid, 'due', { loan: l.id }); } else addMsg(l.pid, 'me', 'ext', { loan: l.id, due: fd.due, reason: fd.reason.trim(), st: 'wait' }); save(); closeSheet(); render(); return; }
  if (k === 'reason') {
    if (S.kind === 'loan') { const l = loan(S.id); l.st = 'rejected'; l.reason = fd.reason.trim(); addSys(l.pid, 'reject', { loan: l.id }); }
    else { const m = state.msgs.find(x => x.id === S.id); m.st = 'no'; m.no = fd.reason.trim(); addSys(m.pid, 'extno', { loan: m.loan }); }
    save(); closeSheet(); render(); return;
  }
  if (k === 'person') {
    const name = (fd.name || '').trim(); if (!name) { toast(t('Please type a name.')); return; }
    if (S.mode === 'app') {
      const ouid = S.found, existing = state.people.find(x => x.uid === ouid);
      if (existing) { closeSheet(); ui.pid = existing.id; ui.view = 'chat'; render(); toast(t('{n} is already in your list.', { n: existing.name })); return; }
      const btn = f.querySelector('button:last-of-type'); if (btn) btn.disabled = true;
      Sync.linkWith(ouid, name, S.handle, state.me.name, state.me.handle).then(() => {
        const p = { id: 'u_' + ouid, uid: ouid, name, handle: S.handle, type: fd.type, rel: fd.type === 'Family' ? fd.rel : '', onApp: true };
        state.people = state.people.filter(x => x.id !== p.id); state.people.push(p); save(); closeSheet(); ui.pid = p.id; ui.view = 'chat'; render();
      }).catch(e => { if (btn) btn.disabled = false; toast(authMsg(e)); });
      return;
    }
    const p = { id: uid(), name, handle: '', type: fd.type, rel: fd.type === 'Family' ? fd.rel : '', onApp: false, phone: fd.phone || '' };
    state.people.push(p); addSys(p.id, 'added', { n: name });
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
  if (k === 'pdfdl') {
    let pw = '';
    if (S.pdfPw) { pw = String(fd.pw || ''); if (!/^[\x21-\x7e]{4,32}$/.test(pw)) { toast(t('Use 4 to 32 English letters, numbers or symbols.')); return; } }
    const kind = S.pdfKind, pid = S.pdfPid; closeSheet(); if (kind === 'p') personPdf(pid, pw); else statementPdf(pw); return;
  }
  if (k === 'pin') { if (!/^\d{4}$/.test(fd.pin)) { toast(t('Use 4 numbers.')); return; } lsSet('dwers:pin', fd.pin); closeSheet(); render(); toast(t('App lock is on.')); return; }
  if (k === 'handle') {
    const h = String(fd.handle || '').trim().toLowerCase().replace(/^@/, ''), name = String(fd.name || '').trim();
    if (!Sync.okHandle(h)) { toast(t('3 to 20 small letters, numbers, dots or underscores.')); return; }
    if (!name) { toast(t('Please type a name.')); return; }
    const btn = f.querySelector('.gbtn'); btn.disabled = true;
    Sync.claimHandle(h, name).then(() => { state.me = { name, handle: h }; sess.needHandle = false; save(); render(); toast(t('Welcome, {n}!', { n: name.split(' ')[0] })); })
      .catch(e => { btn.disabled = false; toast(e.code === 'dwers/taken' ? t('That username is taken. Try another.') : authMsg(e)); });
    return;
  }
  if (k === 'cat') { const name = fd.name.trim(); if (!name) return; (state.custom[S.ct] = state.custom[S.ct] || []).push({ id: 'c_' + uid(), name, ic: 'tag', c: COLORS[state.custom[S.ct].length % COLORS.length], subs: fd.subs.split(',').map(s => s.trim()).filter(Boolean) }); save(); closeSheet(); render(); return; }
  if (k === 'sub') { const c = cats(fd.tp).find(x => x.id === fd.cid); const name = fd.name.trim(); if (!name) return; if (CATS[fd.tp].includes(c)) { state.extraSubs = state.extraSubs || {}; (state.extraSubs[c.id] = state.extraSubs[c.id] || []).push(name); c.subs.push(name); } else c.subs.push(name); save(); closeSheet(); render(); return; }
  if (k === 'biz') { const name = fd.name.trim(); if (!name) return; const id = 'b' + uid(); state.accs.push({ id, name, kind: 'business' }); state.cur = id; save(); closeSheet(); render(); toast(t('Added {n}.', { n: name })); return; }
  if (k === 'group') { const ids = new FormData(f).getAll('accs'); if (ids.length < 2) { toast(t('Pick at least two businesses.')); return; } const g = { id: 'g' + uid(), name: fd.name.trim(), accs: ids }; state.groups.push(g); state.cur = g.id; save(); closeSheet(); render(); return; }
});
let pendingRender = false;
const isTyping = () => { const a = document.activeElement; return !!a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && !!a.closest('#main,#side'); };
document.addEventListener('focusout', () => setTimeout(() => { if (pendingRender && !isTyping()) render(); }, 0));
const fmtT24 = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
document.addEventListener('input', ev => {
  const el = ev.target;
  if (el.id === 'pq') { ui.pq = el.value; const pl = $('#plist'); if (pl) pl.innerHTML = peopleList(); }
  if (el.id === 'cq') { ui.cq = el.value; $('#clist').innerHTML = curList(); }
  if (el.id === 'rq') { ui.q = el.value; $('#stlist').innerHTML = stList(statement(curIds())); }
  if (el.id === 'f_amt') { const v = parseAmt(el.value); $('#calc').textContent = /[+\-*/]/.test(el.value.replace(/^-/, '')) && Number.isFinite(v) ? '= ' + fmtN(v) : t('You can type sums like 120+45'); }
});
document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.dataset.s) { const k = el.dataset.s; state.set[k] = el.type === 'checkbox' ? el.checked : k === 'week' ? +el.value : el.value; DTF.clear(); save(); render(); return; }
  if (el.id === 'f_cat' || el.id === 'f_sub') { const k = el.id === 'f_cat' ? 'cat' : 'sub'; if (el.value === '+') S.adding = k; else { S.adding = ''; if (k === 'cat') { S.cat = el.value; S.sub = ''; } else S.sub = el.value; } redrawCat(); if (S.adding) $('#f_new')?.focus(); return; }
  if (el.id === 'rft') { ui.ft = el.value; $('#stlist').innerHTML = stList(statement(curIds())); }
  if (el.id === 'rfc') { ui.fc = el.value; $('#stlist').innerHTML = stList(statement(curIds())); }
  if (el.id === 'cf' || el.id === 'ct') { ui[el.id === 'cf' ? 'from' : 'to'] = el.value; render(); }
  if (el.id === 'pp_t') { S.type = el.value; const nm = $('#pp_n')?.value; if (nm != null) S.fname = nm; $('#psw').innerHTML = personForm(); }
  if (el.id === 'f_rcpt' && el.files?.[0]) {
    const file = el.files[0]; const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(1, 900 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); S.rcpt = c.toDataURL('image/jpeg', .6); URL.revokeObjectURL(url); $('#rcptw').innerHTML = rcptHtml(); };
    img.onerror = () => toast(t('That file is not a photo this browser can open.')); img.src = url;
  }
});
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (hiddenAt && Date.now() - hiddenAt > 60e3 && lockOn() && state && !ui.locked) { ui.locked = true; ui.pin = ''; closeSheet(); render(); }
  hiddenAt = 0;
});
document.addEventListener('keydown', ev => {
  if (ev.target.id === 'f_new' && (ev.key === 'Enter' || ev.key === 'Escape')) { ev.preventDefault(); ev.stopPropagation(); if (ev.key === 'Enter') catSave(); else { S.adding = ''; redrawCat(); } return; }
  if (ev.key === 'Escape' && $('#sheet').classList.contains('open')) closeSheet();
  if (ui.locked && !$('#lock').hidden && /^[0-9]$|^Backspace$/.test(ev.key)) { const k = ev.key === 'Backspace' ? '⌫' : ev.key; document.querySelector(`.keys [data-v="${k}"]`)?.click(); }
});
let wasWide = matchMedia('(min-width:900px)').matches;
addEventListener('resize', () => { const w = matchMedia('(min-width:900px)').matches; if (w !== wasWide) { wasWide = w; if (!w && ui.view === 'chat' && !ui.pid) ui.view = 'people'; render(); } });

/* ========== boot ========== */
function fixSubs() { for (const id in state.extraSubs || {}) { const c = CATS.in.concat(CATS.out).find(x => x.id === id); if (c) for (const x of state.extraSubs[id]) if (!c.subs.includes(x)) c.subs.push(x); } }
function boot2() {
  fixSubs(); runRepeats(); reconcile();
  if (lockOn()) ui.locked = true;
  if (!acc(state.cur) && !grp(state.cur)) state.cur = 'p';
  save(); render();
}
function onCloud(v) {
  if (sess.mode !== 'google' || !v.ready) return;
  const first = !sess.cloud;
  if (!v.meta) {
    if (first) {
      const guest = (() => { try { return JSON.parse(lsGet('dwers:data:guest') || 'null'); } catch (e) { return null; } })();
      const base = guest && guest.ents?.length ? guest : (state.ents.length ? state : emptyState());
      state = { ...emptyState(), ...base, me: { name: sess.user.displayName || '', handle: '' } };
      if (guest && guest.ents?.length) { lsSet('dwers:data:guest', null); setTimeout(() => toast(t('Your records from this device are now in your account.')), 800); }
    }
    sess.needHandle = true; sess.cloud = true; render(); return;
  }
  const m = v.meta;
  state.me = m.me || state.me; state.set = { ...state.set, ...(m.set || {}), pin: '' };
  state.accs = m.accs?.length ? m.accs : state.accs; state.groups = m.groups || []; state.custom = m.custom || { in: [], out: [] }; state.extraSubs = m.extraSubs || {}; state.hid = m.hid || { c: [], s: {} }; state.del = m.del || null; state.budgets = m.budgets || {};
  state.ents = v.ents; state.people = v.people; state.loans = v.loans; state.msgs = v.msgs;
  sess.needHandle = !state.me?.handle; sess.cloud = true;
  fixSubs();
  const n = runRepeats() + reconcile();
  if (!acc(state.cur) && !grp(state.cur)) state.cur = 'p';
  lsSet(cacheKey(), JSON.stringify(state));
  if (n || first) Sync.push(state, metaOut());
  if (first && lockOn()) ui.locked = true;
  if (isTyping()) { pendingRender = true; return; }
  render();
}
function start() {
  setLang(); setTheme();
  const ok = Sync.init({
    user(u) {
      if (u) { sess.mode = 'google'; sess.user = u; sess.cloud = false; sess.needHandle = false; const c = load(); state = c || emptyState(); sess.cachedOk = !!c?.me?.handle; if (sess.cachedOk) { fixSubs(); if (lockOn()) ui.locked = true; } lsSet('dwers:mode', 'google'); render(); }
      else { if (sess.mode === 'google') { lsSet('dwers:mode', null); sess.mode = null; } sess.user = null; sess.cloud = false; sess.needHandle = false; if (lsGet('dwers:mode') === 'guest') { sess.mode = 'guest'; state = load() || emptyState(); boot2(); } else { sess.mode = null; state = emptyState(); render(); } }
    },
    change: onCloud,
    drive(act) { const run = (n = 0) => { if (sess.mode !== 'google' || !state) return n < 20 && setTimeout(() => run(n + 1), 500); const b = document.createElement('button'); b.dataset.a = act === 'restore' ? 'bkread' : 'bkup'; b.hidden = true; document.body.append(b); b.click(); b.remove(); }; run(); },
    error(e) { console.warn(e); if (e?.code && !/cancelled|closed-by-user/.test(e.code)) toast(authMsg(e)); }
  });
  state = emptyState();
  if (!ok) { if (lsGet('dwers:mode') === 'guest') { sess.mode = 'guest'; state = load() || emptyState(); boot2(); } else render(); }
  else render();
}
start();
}
