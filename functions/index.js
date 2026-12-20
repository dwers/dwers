/* Dwers server jobs. Needs the Firebase Blaze plan. Not deployed yet: firebase.json has no "functions" entry until Blaze is on.
   finishDeletions: every hour, deletes accounts whose 2-day wait is over, even if the person never opens Dwers again. */
const { onSchedule } = require('firebase-functions/v2/scheduler');
const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.firestore();

async function openSharedLoans(uid) {
  const links = await db.collection('links').where('members', 'array-contains', uid).get();
  for (const l of links.docs) {
    const loans = await l.ref.collection('loans').where('st', 'in', ['active', 'waiting']).limit(1).get();
    if (!loans.empty) return true;
  }
  return false;
}

exports.finishDeletions = onSchedule({ schedule: 'every 60 minutes', region: 'asia-south1' }, async () => {
  const now = new Date().toISOString();
  const due = await db.collection('users').where('del.due', '<=', now).limit(50).get();
  for (const u of due.docs) {
    const uid = u.id, data = u.data() || {};
    if (await openSharedLoans(uid)) { await u.ref.set({ del: { ...data.del, blocked: true } }, { merge: true }); continue; }
    const links = await db.collection('links').where('members', 'array-contains', uid).get();
    for (const l of links.docs) await l.ref.set({ names: { [uid]: 'Deleted user' }, handles: { [uid]: '' } }, { merge: true });
    const handle = data.me?.handle;
    if (handle) { const h = db.collection('usernames').doc(handle); const s = await h.get(); if (s.exists && s.data().uid === uid) await h.delete(); }
    await db.recursiveDelete(u.ref);
    await admin.auth().deleteUser(uid).catch(e => { if (e.code !== 'auth/user-not-found') throw e; });
  }
});
