(() => {
const { FIREBASE, INSTRUCTORS, ALLOWED_DOMAIN, LOGIN } = window.CFG;
// Sign-in and progress storage.
// Firebase mode: email-link sign-in + Firestore, one document per student.
// Demo mode (no Firebase config): no sign-in, everything in localStorage.

const V = '10.12.2';
const CDN = `https://www.gstatic.com/firebasejs/${V}/`;
const DEMO = !FIREBASE.apiKey;
const LOCAL = 'cpen330-progress-cache';
const EMAIL_KEY = 'cpen330-email-for-signin';

let fb = null, auth = null, db = null, user = null, doc = null;
let saveTimer = null, pending = false;

const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

function emailAllowed(email) {
  const e = String(email || '').trim().toLowerCase();
  const d = ALLOWED_DOMAIN.toLowerCase();
  return /^[^@\s]+@[^@\s]+$/.test(e) && (e.endsWith('@' + d) || e.endsWith('.' + d));
}
const isInstr = email => INSTRUCTORS.map(x => x.toLowerCase()).includes(String(email || '').toLowerCase());

async function loadFirebase() {
  if (fb) return fb;
  const [app, a, f] = await Promise.all([
    import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')]);
  const inst = app.initializeApp(FIREBASE);
  auth = a.getAuth(inst); db = f.getFirestore(inst);
  fb = { a, f };
  return fb;
}

// Starts the session. cb(user) is called with null (signed out) or
// {uid, email, instructor}. In demo mode a local demo user is used.
async function start(cb) {
  if (DEMO) {
    user = { uid: 'demo', email: 'demo@' + ALLOWED_DOMAIN, instructor: true, demo: true };
    doc = ls.get(LOCAL) || { email: user.email, lec: {} };
    cb(user); return;
  }
  await loadFirebase();
  fb.a.onAuthStateChanged(auth, async u => {
    if (!u) { user = null; doc = null; cb(null); return; }
    if (!u.emailVerified) { user = null; doc = null; cb({ unverified: true, email: u.email }); return; }
    user = { uid: u.uid, email: u.email, instructor: isInstr(u.email) };
    doc = await readOwn();
    cb(user);
  });
}

// --- email-link sign-in ---
async function sendLink(email) {
  email = email.trim().toLowerCase();
  if (!emailAllowed(email)) throw new Error('Use your ' + ALLOWED_DOMAIN + ' email address.');
  await loadFirebase();
  const url = location.href.split('#')[0].split('?')[0];
  await fb.a.sendSignInLinkToEmail(auth, email, { url, handleCodeInApp: true });
  ls.set(EMAIL_KEY, email);
}
// --- email + password sign-in (works on the free plan) ---
const friendly = e => {
  const c = (e && e.code) || '';
  return ({ 'auth/invalid-credential': 'Email or password is wrong.', 'auth/wrong-password': 'Email or password is wrong.', 'auth/user-not-found': 'No account with that email yet. Use "Create account".',
    'auth/email-already-in-use': 'There is already an account with that email. Sign in instead, or reset the password.', 'auth/weak-password': 'Use a password of at least 8 characters.',
    'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.', 'auth/network-request-failed': 'No connection. Check your internet and try again.' })[c] || (e.message || String(e)).replace('Firebase: ', '');
};
async function signUp(email, pw) {
  email = email.trim().toLowerCase();
  if (!emailAllowed(email)) throw new Error('Use your ' + ALLOWED_DOMAIN + ' email address.');
  if (pw.length < 8) throw new Error('Use a password of at least 8 characters.');
  await loadFirebase();
  try { const c = await fb.a.createUserWithEmailAndPassword(auth, email, pw); await fb.a.sendEmailVerification(c.user, { url: location.href.split('#')[0] }); }
  catch (e) { throw new Error(friendly(e)); }
}
async function signIn(email, pw) {
  await loadFirebase();
  try { await fb.a.signInWithEmailAndPassword(auth, email.trim().toLowerCase(), pw); } catch (e) { throw new Error(friendly(e)); }
}
async function resetPassword(email) {
  await loadFirebase();
  try { await fb.a.sendPasswordResetEmail(auth, email.trim().toLowerCase()); } catch (e) { throw new Error(friendly(e)); }
}
async function resendVerification() {
  try { await fb.a.sendEmailVerification(auth.currentUser, { url: location.href.split('#')[0] }); } catch (e) { throw new Error(friendly(e)); }
}
// After the student clicks the link in the verification email (in another tab).
async function recheckVerified() {
  const u = auth.currentUser; if (!u) return false;
  await u.reload(); if (!auth.currentUser.emailVerified) return false;
  await auth.currentUser.getIdToken(true);       // refresh so the database sees email_verified
  location.reload(); return true;
}

// If the page was opened from the emailed link, finish signing in.
// askEmail() is used when the link is opened on another device.
async function finishLinkIfPresent(askEmail) {
  if (DEMO) return false;
  await loadFirebase();
  if (LOGIN !== 'link' || !fb.a.isSignInWithEmailLink(auth, location.href)) return false;
  let email = ls.get(EMAIL_KEY);
  if (!email) email = await askEmail();
  if (!email) return false;
  await fb.a.signInWithEmailLink(auth, email.trim().toLowerCase(), location.href);
  ls.del(EMAIL_KEY);
  history.replaceState(null, '', location.pathname + location.hash);
  return true;
}
async function signOut() { if (!DEMO) { await flush(); await fb.a.signOut(auth); location.hash = ''; } }

// --- progress ---
async function readOwn() {
  const cached = ls.get(LOCAL);
  try {
    const snap = await fb.f.getDoc(fb.f.doc(db, 'progress', user.uid));
    if (snap.exists()) { const d = snap.data(); ls.set(LOCAL, d); return d; }
  } catch (e) { console.warn('read failed, using cache', e); if (cached && cached.email === user.email) return cached; }
  return { email: user.email, lec: {} };
}
const me = () => doc;
function profile() { return { name: doc.name || '', sid: doc.sid || '' }; }
function setProfile(name, sid) { doc.name = name; doc.sid = sid; queue(true); }
function lecture(id) {
  doc.lec = doc.lec || {};
  return doc.lec[id] = doc.lec[id] || { items: {}, streak: 0, best: 0 };
}
function touch(lid) { lecture(lid).at = Date.now(); queue(); }

function queue(now) {
  doc.updated = Date.now();
  ls.set(LOCAL, doc);
  if (DEMO) return;
  pending = true;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, now ? 0 : 1500);
}
async function flush() {
  if (DEMO || !pending || !user) return;
  pending = false;
  try {
    await fb.f.setDoc(fb.f.doc(db, 'progress', user.uid),
      { email: user.email, name: doc.name || '', sid: doc.sid || '', updated: doc.updated, lec: doc.lec || {} },
      { merge: true });
    setStatus('saved');
  } catch (e) { pending = true; setStatus('error'); console.warn('save failed', e); }
}
addEventListener('pagehide', () => { flush(); });
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });

let statusCb = () => {};
const onStatus = cb => { statusCb = cb; };
const setStatus = s => statusCb(s);

// --- instructor ---
async function allStudents() {
  if (DEMO) return [{ id: 'demo', ...doc, name: doc.name || 'Demo student' }];
  const q = await fb.f.getDocs(fb.f.collection(db, 'progress'));
  return q.docs.map(d => ({ id: d.id, ...d.data() }));
}

window.STORE = { DEMO, LOGIN, emailAllowed, start, sendLink, finishLinkIfPresent, signUp, signIn, resetPassword, resendVerification, recheckVerified, signOut, me, profile, setProfile, lecture, touch, flush, onStatus, allStudents };
})();
