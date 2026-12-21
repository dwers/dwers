/* Dwers cloud: Google login (Firebase Auth) and sync (Firestore). */
window.Sync = (() => {
  const cfg = {
    apiKey: 'AIzaSyDSNhjYqc4I-VPaodzYzXYwyG6tvRlRoCc',
    authDomain: 'dwers-9e361.firebaseapp.com',
    projectId: 'dwers-9e361',
    storageBucket: 'dwers-9e361.firebasestorage.app',
    messagingSenderId: '258335826921',
    appId: '1:258335826921:web:06b56cbdfee0c791756178'
  };
  const COLS = ['ents', 'people', 'loans', 'msgs'];
  let auth = null, db = null, me = null, cb = { change() {}, user() {}, error() {} };
  let meta = null, unsubs = [], timer = null, pending = Promise.resolve();
  const priv = {}, ready = {}, last = new Map(), links = new Map();

  /* stable JSON with sorted keys, so local and cloud copies compare equal */
  const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v ?? null);
  const clean = o => JSON.parse(JSON.stringify(o));
  const reset = () => { meta = null; for (const c of COLS) { priv[c] = new Map(); ready[c] = false; } ready.meta = false; ready.links = false; last.clear(); for (const L of links.values()) L.unsub.forEach(u => u()); links.clear(); };
  reset();

  function init(handlers) {
    Object.assign(cb, handlers);
    if (!window.firebase?.initializeApp) return false;
    firebase.initializeApp(cfg);
    auth = firebase.auth(); db = firebase.firestore();
    db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
    auth.getRedirectResult().then(r => {
      let act = null; try { act = sessionStorage.getItem('dwers:drive'); sessionStorage.removeItem('dwers:drive'); } catch (e) { }
      const tok = r && r.credential && r.credential.accessToken;
      if (act && tok) { dTok = tok; dExp = Date.now() + 50 * 60e3; setTimeout(() => cb.drive && cb.drive(act), 1200); }
    }).catch(e => { try { sessionStorage.removeItem('dwers:drive'); } catch (x) { } cb.error(e); });
    auth.onAuthStateChanged(u => { stop(); me = u; if (u) start(); cb.user(u); });
    return true;
  }
  const available = () => !!auth;
  const user = () => me;
  async function signIn() {
    if (!auth) throw Object.assign(new Error('offline'), { code: 'dwers/offline' });
    const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    try { await auth.signInWithPopup(p); }
    catch (e) {
      if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/web-storage-unsupported'].includes(e.code)) return auth.signInWithRedirect(p);
      throw e;
    }
  }
  const signOut = () => auth?.signOut();
  const ud = () => db.collection('users').doc(me.uid);
  const err = e => cb.error(e);
  const emit = () => { clearTimeout(timer); timer = setTimeout(() => cb.change(view()), 60); };

  function start() {
    unsubs.push(ud().onSnapshot(s => { meta = s.exists ? s.data() : null; if (meta) last.set('meta', canon(meta)); ready.meta = true; emit(); }, err));
    for (const c of COLS) unsubs.push(ud().collection(c).onSnapshot(snap => {
      for (const ch of snap.docChanges()) {
        const id = ch.doc.id, path = `u/${c}/${id}`;
        if (ch.type === 'removed') { priv[c].delete(id); last.delete(path); }
        else { const d = { ...ch.doc.data(), id }; priv[c].set(id, d); last.set(path, canon(d)); }
      }
      ready[c] = true; emit();
    }, err));
    unsubs.push(db.collection('links').where('members', 'array-contains', me.uid).onSnapshot(snap => {
      for (const ch of snap.docChanges()) {
        const lid = ch.doc.id;
        if (ch.type === 'removed') { links.get(lid)?.unsub.forEach(u => u()); links.delete(lid); continue; }
        const data = ch.doc.data(); let L = links.get(lid);
        if (L) { L.data = data; continue; }
        L = { data, loans: new Map(), msgs: new Map(), unsub: [] }; links.set(lid, L);
        for (const c of ['loans', 'msgs']) L.unsub.push(db.collection('links').doc(lid).collection(c).onSnapshot(s2 => {
          for (const ch2 of s2.docChanges()) {
            const id = ch2.doc.id, path = `l/${lid}/${c}/${id}`;
            if (ch2.type === 'removed') { L[c].delete(id); last.delete(path); }
            else { const d = { ...ch2.doc.data(), id }; L[c].set(id, d); last.set(path, canon(d)); }
          }
          emit();
        }, err));
      }
      ready.links = true; emit();
    }, err));
  }
  function stop() { unsubs.forEach(u => u()); unsubs = []; reset(); }

  const otherOf = L => L.data.members.find(x => x !== me.uid);
  const lidFor = other => [me.uid, other].sort().join('_');
  const mapWho = (w, other) => w === me.uid ? 'me' : w === 'sys' ? 'sys' : w ? 'them' : w;
  const unmapWho = (w, other) => w === 'me' ? me.uid : w === 'them' ? other : w;

  /* the cloud data, shaped the way the app keeps it */
  function view() {
    const isReady = ready.meta && ready.links && COLS.every(c => ready[c]);
    const people = [...priv.people.values()];
    const loans = [...priv.loans.values()], msgs = [...priv.msgs.values()];
    for (const [lid, L] of links) {
      const o = otherOf(L); if (!o) continue;
      let p = people.find(x => x.uid === o);
      if (!p) { p = { id: 'u_' + o, uid: o, name: L.data.names?.[o] || 'Dwers user', handle: L.data.handles?.[o] || '', type: 'Friend', rel: '', onApp: true, auto: true }; people.push(p); }
      else { p.onApp = true; if (L.data.handles?.[o]) p.handle = L.data.handles[o]; }
      for (const l of L.loans.values()) loans.push({ id: l.id, sh: lid, pid: p.id, acc: l.acc?.[me.uid] || 'p', dir: l.lender === me.uid ? 'given' : 'taken', amt: l.amt, at: l.at, due: l.due, st: l.st, by: mapWho(l.by), way: l.way || 'Cash', note: l.note || '', extra: l.extra || 0, reason: l.reason || '' });
      for (const m of L.msgs.values()) { const x = { ...m, sh: lid, pid: p.id, by: mapWho(m.by) }; if (m.actor) x.actor = mapWho(m.actor); msgs.push(x); }
    }
    return { ready: isReady, meta, ents: [...priv.ents.values()], people, loans, msgs };
  }

  /* write what changed since the cloud copy */
  function push(st, metaOut) {
    if (!me || !(ready.meta && ready.links && COLS.every(c => ready[c]))) return;
    const ops = [], seen = new Set();
    const put = (path, ref, data) => { seen.add(path); const c = canon(data); if (last.get(path) === c) return; last.set(path, c); ops.push(b => b.set(ref, data)); };
    put('meta', ud(), clean(metaOut));
    for (const e of st.ents) put(`u/ents/${e.id}`, ud().collection('ents').doc(e.id), clean(e));
    for (const p of st.people) if (!p.auto) { const d = clean(p); delete d.onApp; d.onApp = !!p.uid || !!p.onApp; put(`u/people/${p.id}`, ud().collection('people').doc(p.id), d); }
    for (const l of st.loans) {
      if (!l.sh) { put(`u/loans/${l.id}`, ud().collection('loans').doc(l.id), clean(l)); continue; }
      const L = links.get(l.sh); const o = L ? otherOf(L) : l.sh.split('_').find(x => x !== me.uid);
      const old = L?.loans.get(l.id) || {};
      const d = clean({ ...old, id: l.id, amt: l.amt, at: l.at, due: l.due, st: l.st, way: l.way, note: l.note, extra: l.extra || 0, reason: l.reason || '', lender: l.dir === 'given' ? me.uid : o, borrower: l.dir === 'given' ? o : me.uid, by: unmapWho(l.by, o), acc: { ...(old.acc || {}), [me.uid]: l.acc } });
      put(`l/${l.sh}/loans/${l.id}`, db.collection('links').doc(l.sh).collection('loans').doc(l.id), d);
    }
    for (const m of st.msgs) {
      if (!m.sh) { put(`u/msgs/${m.id}`, ud().collection('msgs').doc(m.id), clean(m)); continue; }
      const L = links.get(m.sh); const o = L ? otherOf(L) : m.sh.split('_').find(x => x !== me.uid);
      const d = clean({ ...m, by: unmapWho(m.by, o), actor: m.actor ? unmapWho(m.actor, o) : undefined }); delete d.sh; delete d.pid;
      put(`l/${m.sh}/msgs/${m.id}`, db.collection('links').doc(m.sh).collection('msgs').doc(m.id), d);
    }
    for (const [path] of [...last]) if (path.startsWith('u/') && !seen.has(path)) { const [, c, id] = path.split('/'); last.delete(path); ops.push(b => b.delete(ud().collection(c).doc(id))); }
    for (let i = 0; i < ops.length; i += 400) { const b = db.batch(); ops.slice(i, i + 400).forEach(f => f(b)); b.commit().catch(err); }
  }


  /* Google Drive backup: one private file in the app's own hidden Drive folder (drive.appdata scope).
     The access token comes from a Google popup and lasts about an hour; it is kept in memory only. */
  const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata', BK = 'dwers-backup.json';
  let dTok = null, dExp = 0, dAct = 'backup';
  /* The installed Android app (and some browsers) can't open Google's popup window, so there we go to Google's page and come back. */
  const noPopup = ['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/web-storage-unsupported'];
  async function driveToken(force) {
    if (!force && dTok && Date.now() < dExp) return dTok;
    const u = auth.currentUser; if (!u) throw Object.assign(new Error('signin'), { code: 'dwers/signin' });
    const p = new firebase.auth.GoogleAuthProvider(); p.addScope(DRIVE_SCOPE); if (u.email) p.setCustomParameters({ login_hint: u.email });
    let r;
    try { r = await u.reauthenticateWithPopup(p); }
    catch (e) {
      if (!noPopup.includes(e.code)) throw e;
      try { sessionStorage.setItem('dwers:drive', dAct); } catch (x) { }
      await u.reauthenticateWithRedirect(p);
      return new Promise(() => { }); /* the page leaves for Google and the backup carries on when it comes back */
    }
    const tok = r.credential && r.credential.accessToken; if (!tok) throw Object.assign(new Error('token'), { code: 'dwers/drive-token' });
    dTok = tok; dExp = Date.now() + 50 * 60e3; return tok;
  }
  async function dfetch(url, opt = {}, retry = true) {
    const tok = await driveToken();
    const res = await fetch(url, { ...opt, headers: { ...(opt.headers || {}), Authorization: 'Bearer ' + tok } });
    if (res.status === 401 && retry) { dTok = null; return dfetch(url, opt, false); }
    if (!res.ok) {
      let j = {}; try { j = await res.json(); } catch (e) { }
      const reasons = JSON.stringify(j); const off = /accessNotConfigured|SERVICE_DISABLED|has not been used|is disabled/i.test(reasons);
      const insuf = /insufficient|ACCESS_TOKEN_SCOPE_INSUFFICIENT/i.test(reasons);
      if (insuf) dTok = null;
      throw Object.assign(new Error('drive ' + res.status), { code: off ? 'dwers/drive-off' : insuf ? 'dwers/drive-scope' : 'dwers/drive', status: res.status });
    }
    return res;
  }
  async function driveFind() {
    const q = encodeURIComponent(`name='${BK}' and trashed=false`);
    const r = await dfetch(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id,modifiedTime,size)&orderBy=modifiedTime desc`);
    const j = await r.json(); return (j.files || [])[0] || null;
  }
  async function driveBackup(data) {
    dAct = 'backup';
    const body = JSON.stringify(data), f = await driveFind();
    if (f) { const r = await dfetch(`https://www.googleapis.com/upload/drive/v3/files/${f.id}?uploadType=media&fields=id,modifiedTime`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body }); return r.json(); }
    const bd = 'dwers' + Math.random().toString(36).slice(2), meta = { name: BK, parents: ['appDataFolder'], mimeType: 'application/json' };
    const mp = `--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${bd}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${bd}--`;
    const r = await dfetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + bd }, body: mp });
    return r.json();
  }
  async function driveRead() { dAct = 'restore'; const f = await driveFind(); if (!f) return null; const r = await dfetch(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`); return { file: f, data: await r.json() }; }
  const driveReady = () => !!(dTok && Date.now() < dExp);

  /* usernames and links between two people */
  const okHandle = h => /^[a-z0-9._]{3,20}$/.test(h);
  async function claimHandle(h, name) {
    const ref = db.collection('usernames').doc(h);
    await db.runTransaction(async tx => { const s = await tx.get(ref); if (s.exists && s.data().uid !== me.uid) throw Object.assign(new Error('taken'), { code: 'dwers/taken' }); tx.set(ref, { uid: me.uid, name }); });
  }
  async function releaseHandle(h) { if (h) await db.collection('usernames').doc(h).delete().catch(() => {}); }
  async function findHandle(h) { const s = await db.collection('usernames').doc(h).get(); return s.exists ? s.data() : null; }
  async function linkWith(other, otherName, otherHandle, myName, myHandle) {
    const lid = lidFor(other), members = [me.uid, other].sort();
    await db.collection('links').doc(lid).set({ members, names: { [me.uid]: myName, [other]: otherName }, handles: { [me.uid]: myHandle, [other]: otherHandle } }, { merge: true });
    return lid;
  }
  async function deleteAll(handle) {
    for (const c of COLS) { const s = await ud().collection(c).get(); for (let i = 0; i < s.docs.length; i += 400) { const b = db.batch(); s.docs.slice(i, i + 400).forEach(d => b.delete(d.ref)); await b.commit(); } }
    await ud().delete(); await releaseHandle(handle);
    try { await auth.currentUser.delete(); }
    catch (e) { if (e.code === 'auth/requires-recent-login') { await auth.currentUser.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider()); await auth.currentUser.delete(); } else throw e; }
  }
  return { init, available, user, signIn, signOut, push, view, okHandle, claimHandle, releaseHandle, findHandle, linkWith, lidFor: o => lidFor(o), deleteAll, driveBackup, driveRead, driveFind, driveToken, driveReady };
})();
