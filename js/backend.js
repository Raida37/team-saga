// Realtime backend. Uses Firebase Realtime Database when js/config.js is
// filled in, otherwise a local "demo mode" that syncs tabs of one browser.
import { FIREBASE_CONFIG, ROOM } from './config.js';

const FB = 'https://www.gstatic.com/firebasejs/12.6.0/';
const room = String(ROOM || 'main').replace(/[^a-zA-Z0-9_-]/g, '-');

export function clientId() {
  let id = localStorage.getItem('thing:cid');
  if (!id) {
    id = 'c' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    localStorage.setItem('thing:cid', id);
  }
  return id;
}

export async function connect() {
  if (FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.databaseURL) {
    return firebaseBackend();
  }
  return localBackend();
}

async function firebaseBackend() {
  const [appm, dbm, authm] = await Promise.all([
    import(FB + 'firebase-app.js'),
    import(FB + 'firebase-database.js'),
    import(FB + 'firebase-auth.js'),
  ]);
  const app = appm.initializeApp(FIREBASE_CONFIG);
  const db = dbm.getDatabase(app);
  const auth = authm.getAuth(app);
  const r = (p) => dbm.ref(db, `rooms/${room}/${p}`);
  let offset = 0;
  await new Promise((res) => {
    let done = false;
    dbm.onValue(dbm.ref(db, '.info/serverTimeOffset'), (s) => {
      offset = s.val() || 0;
      if (!done) { done = true; res(); }
    });
    setTimeout(() => { if (!done) { done = true; res(); } }, 2500);
  });

  return {
    mode: 'firebase',
    onConnection(cb) { dbm.onValue(dbm.ref(db, '.info/connected'), (s) => cb(!!s.val())); },
    onAuth(cb) { authm.onAuthStateChanged(auth, (u) => cb(u)); },
    login(email, pw) { return authm.signInWithEmailAndPassword(auth, email, pw); },
    logout() { return authm.signOut(auth); },

    onState(cb) { dbm.onValue(r('state'), (s) => cb(s.val() || {})); },
    setState(st) {
      const clean = JSON.parse(JSON.stringify(st));
      clean.ts = dbm.serverTimestamp();
      return dbm.set(r('state'), clean);
    },

    sendReaction(e) { return dbm.push(r('reactions'), { e, t: dbm.serverTimestamp() }); },
    onReaction(cb) {
      const since = Date.now() + offset - 4000;
      const q = dbm.query(r('reactions'), dbm.orderByChild('t'), dbm.startAt(since));
      dbm.onChildAdded(q, (s) => cb(s.val()));
    },

    vote(quizId, n) { return dbm.set(r(`votes/${quizId}/${clientId()}`), n); },
    onVotes(quizId, cb) {
      return dbm.onValue(r(`votes/${quizId}`), (s) => cb(Object.values(s.val() || {})));
    },

    ask(text, name) {
      return dbm.push(r('questions'), { text, name: name || '', t: dbm.serverTimestamp(), answered: false });
    },
    onQuestions(cb) {
      dbm.onValue(r('questions'), (s) => {
        const out = [];
        s.forEach((c) => { out.push({ id: c.key, ...c.val() }); });
        cb(out);
      });
    },
    setAnswered(id, v) { return dbm.set(r(`questions/${id}/answered`), !!v); },
    deleteQuestion(id) { return dbm.remove(r(`questions/${id}`)); },

    clearReactions() { return dbm.remove(r('reactions')); },
    resetAll() { return Promise.all(['reactions', 'votes', 'questions'].map((p) => dbm.remove(r(p)))); },
  };
}

function localBackend() {
  const ch = new BroadcastChannel('thing-' + room);
  const key = (k) => `thing:${room}:${k}`;
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(key(k))) ?? d; } catch { return d; } };
  const subs = {};
  const reactionSubs = [];
  const emit = (k, v) => { const val = v === undefined ? get(k) : v; (subs[k] || []).forEach((cb) => cb(val)); };
  const put = (k, v) => {
    if (v === undefined) localStorage.removeItem(key(k)); else localStorage.setItem(key(k), JSON.stringify(v));
    emit(k); ch.postMessage({ k, v: v === undefined ? null : v });
  };
  const on = (k, cb) => {
    (subs[k] ||= []).push(cb); cb(get(k));
    return () => { subs[k] = subs[k].filter((x) => x !== cb); };
  };
  ch.onmessage = (ev) => {
    if (ev.data.k) emit(ev.data.k, 'v' in ev.data ? ev.data.v : undefined);
    if (ev.data.reaction) reactionSubs.forEach((cb) => cb(ev.data.reaction));
  };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  return {
    mode: 'demo',
    onConnection(cb) { cb(true); },
    onAuth(cb) { cb({ email: 'demo' }); },
    login() { return Promise.resolve(); },
    logout() { return Promise.resolve(); },

    onState(cb) { on('state', (v) => cb(v || {})); },
    setState(st) { put('state', { ...st, ts: Date.now() }); return Promise.resolve(); },

    sendReaction(e) {
      const msg = { e, t: Date.now() };
      ch.postMessage({ reaction: msg });
      reactionSubs.forEach((cb) => cb(msg));
      return Promise.resolve();
    },
    onReaction(cb) { reactionSubs.push(cb); },

    vote(quizId, n) {
      const v = get('votes:' + quizId, {}); v[clientId() + ':' + sessionStorage.getItem('thing:tab')] = n;
      put('votes:' + quizId, v); return Promise.resolve();
    },
    onVotes(quizId, cb) { return on('votes:' + quizId, (v) => cb(Object.values(v || {}))); },

    ask(text, name) {
      const q = get('questions', {}); q[uid()] = { text, name: name || '', t: Date.now(), answered: false };
      put('questions', q); return Promise.resolve();
    },
    onQuestions(cb) {
      on('questions', (v) => cb(Object.entries(v || {}).map(([id, x]) => ({ id, ...x })).sort((a, b) => a.t - b.t)));
    },
    setAnswered(id, v) { const q = get('questions', {}); if (q[id]) { q[id].answered = !!v; put('questions', q); } return Promise.resolve(); },
    deleteQuestion(id) { const q = get('questions', {}); delete q[id]; put('questions', q); return Promise.resolve(); },

    clearReactions() { return Promise.resolve(); },
    resetAll() {
      Object.keys(localStorage).filter((k) => k.startsWith(`thing:${room}:votes:`))
        .forEach((k) => { localStorage.removeItem(k); const s = k.split(':').slice(2).join(':'); emit(s, null); ch.postMessage({ k: s, v: null }); });
      put('questions', undefined);
      return Promise.resolve();
    },
  };
}

// In demo mode every tab counts as a separate voter, so rehearsal with
// several tabs shows realistic numbers.
if (!sessionStorage.getItem('thing:tab')) sessionStorage.setItem('thing:tab', Math.random().toString(36).slice(2, 8));
