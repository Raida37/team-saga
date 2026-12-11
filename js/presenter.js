import { connect } from './backend.js';
import { SLIDES } from './slides.js';
import { SESSION_TITLE } from './config.js';
import { renderSlide, applyStep, slideSteps, paintResults, tally, esc } from './render.js';
import qrcode from '../vendor/qrcode.mjs';

const $ = (s) => document.querySelector(s);
const deck = $('#deck');
const fx = $('#fx');
const sfx = $('#sfx');
const N = SLIDES.length;
const joinUrl = location.href.replace(/present\.html.*$/, '').replace(/[?#].*$/, '');

let be;
let st = { slide: 0, step: 0, reveal: false, locked: false, results: null };
let renderedIndex = -1;
let currentEl = null;
let unsubVotes = null;
let counts = [];
let questions = [];
let started = false;

document.title = `Presenter · ${SESSION_TITLE}`;

// ---------- scaling ----------
function fit() {
  const s = Math.min(innerWidth / 1600, innerHeight / 900);
  deck.style.setProperty('--s', s);
}
addEventListener('resize', fit); fit();

// ---------- boot ----------
(async () => {
  try {
    be = await connect();
  } catch (err) {
    $('#boot').innerHTML = `Could not reach Firebase.<br><small>${esc(err.message)}</small><br><small>Check js/config.js and your internet connection.</small>`;
    return;
  }
  $('#mode-badge').textContent = be.mode === 'demo' ? 'DEMO MODE · this browser only' : '';
  be.onConnection((ok) => $('#conn').classList.toggle('ok', ok));
  be.onAuth((u) => {
    $('#boot').hidden = true;
    if (!u) { $('#login').hidden = false; return; }
    $('#login').hidden = true;
    if (!started) { started = true; start(); }
  });
})();

$('#login form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const f = ev.target;
  $('#login-err').textContent = '';
  try { await be.login(f.email.value.trim(), f.password.value); }
  catch (err) { $('#login-err').textContent = friendlyAuthError(err); }
});

function friendlyAuthError(err) {
  const c = err.code || '';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'Email or password is wrong.';
  if (c.includes('unauthorized-domain')) return 'This website is not in Firebase → Authentication → Settings → Authorized domains.';
  if (c.includes('operation-not-allowed')) return 'Enable Email/Password in Firebase → Authentication → Sign-in method.';
  return err.message || String(err);
}

function start() {
  let first = true;
  be.onState((remote) => {
    if (!first) return;
    first = false;
    if (typeof remote.slide === 'number') {
      st = { ...st, ...remote };
      st.slide = Math.max(0, Math.min(N - 1, st.slide));
      st.step = Math.max(0, Math.min(slideSteps(SLIDES[st.slide]), st.step || 0));
    }
    delete st.ts;
    push();
  });
  be.onReaction((r) => spawn(r.e));
  let seen = null;
  be.onQuestions((list) => {
    questions = list;
    if (seen) list.filter((q) => !seen.has(q.id)).forEach(toast);
    seen = new Set(list.map((q) => q.id));
    $('#qcount').textContent = `❓ ${list.filter((q) => !q.answered).length}`;
    document.querySelectorAll('[data-board]').forEach(paintBoard);
  });
}

// ---------- state ----------
function push() {
  render();
  be.setState(st).catch((err) => flash('Could not save slide: ' + (err.code || err.message) + '. Is your UID in the database rules?'));
}

function next() {
  const s = SLIDES[st.slide];
  if (st.step < slideSteps(s)) st.step++;
  else if (st.slide < N - 1) goto(st.slide + 1, 0);
  else return;
  push();
}
function prev() {
  if (st.step > 0) st.step--;
  else if (st.slide > 0) goto(st.slide - 1, slideSteps(SLIDES[st.slide - 1]));
  else return;
  push();
}
function goto(i, step) {
  st.slide = i; st.step = step; st.reveal = false; st.locked = false; st.results = null;
}

// ---------- render ----------
function render() {
  const s = SLIDES[st.slide];
  if (renderedIndex !== st.slide) {
    const dir = st.slide > renderedIndex ? 'fwd' : 'back';
    renderedIndex = st.slide;
    const el = renderSlide(s, st.slide, N);
    el.classList.add('enter', dir);
    if (currentEl) {
      const old = currentEl;
      old.classList.add('leave', dir);
      setTimeout(() => old.remove(), 700);
    }
    deck.appendChild(el);
    currentEl = el;
    setupSlide(el, s);
    $('#notes').textContent = s.notes || '(no notes for this slide)';
  }
  applyStep(currentEl, st.step);
  if (s.type === 'quiz') paintQuiz();
  $('#pos').textContent = `${st.slide + 1} / ${N}`;
  $('[data-act=reveal]').classList.toggle('on', !!st.reveal);
  $('[data-act=lock]').classList.toggle('on', !!st.locked);
}

function setupSlide(el, s) {
  if (unsubVotes) { unsubVotes(); unsubVotes = null; }
  counts = [];
  const join = el.querySelector('[data-join]');
  if (join) {
    const qr = qrcode(0, 'M');
    qr.addData(joinUrl); qr.make();
    join.innerHTML = `<div class="qr">${qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true })}</div>
      <div class="join-text"><span>Join on your phone</span><b>${esc(joinUrl.replace(/^https?:\/\//, ''))}</b></div>`;
  }
  if (s.type === 'quiz') {
    counts = new Array(s.options.length).fill(0);
    unsubVotes = be.onVotes(s.id, (votes) => {
      counts = tally(votes, s.options.length);
      paintQuiz();
      if (st.reveal) scheduleResults();
    });
  }
  el.querySelectorAll('[data-board]').forEach(paintBoard);
}

function paintQuiz() {
  const s = SLIDES[st.slide];
  if (!currentEl || s.type !== 'quiz') return;
  paintResults(currentEl, s, counts, st.reveal);
  currentEl.querySelector('.quiz-foot .status').textContent =
    st.locked ? 'Voting is closed' : 'Vote on your phone';
}

let resTimer = null;
function scheduleResults() {
  clearTimeout(resTimer);
  resTimer = setTimeout(() => { st.results = counts.slice(); push(); }, 700);
}

function toggleReveal() {
  const s = SLIDES[st.slide];
  if (s.type !== 'quiz') return;
  st.reveal = !st.reveal;
  st.results = st.reveal ? counts.slice() : null;
  if (st.reveal) {
    st.locked = true;
    if (s.answer !== undefined && window.confetti) {
      confetti({ particleCount: 160, spread: 90, origin: { y: 0.7 }, colors: ['#9b2a1f', '#c9a24a', '#e9dcc0', '#1b1714'] });
    }
  }
  push();
}

// ---------- question board ----------
const NOTE_COLORS = ['#f1e1b0', '#e8cfa2', '#dfe2c6', '#ecd3c4', '#e3d9bd'];
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);

function paintBoard(board) {
  const list = [...questions].sort((a, b) => (a.answered - b.answered) || (a.t - b.t));
  if (!list.length) {
    board.innerHTML = `<p class="empty">No questions yet. Tap <b>Ask the speaker</b> on your phone.</p>`;
    return;
  }
  board.innerHTML = list.map((q) => {
    const h = Math.abs(hash(q.id));
    return `<button class="sticky ${q.answered ? 'answered' : ''}" data-id="${esc(q.id)}"
      style="--rot:${(h % 7) - 3}deg;--bg:${NOTE_COLORS[h % NOTE_COLORS.length]}">
      <span class="pin"></span>
      <span class="q">${esc(q.text)}</span>
      <span class="who">${q.name ? '— ' + esc(q.name) : '— anonymous'}</span>
      <span class="stamp">Answered</span>
    </button>`;
  }).join('');
}

document.addEventListener('click', (ev) => {
  const n = ev.target.closest('.sticky');
  if (!n) return;
  const q = questions.find((x) => x.id === n.dataset.id);
  if (q) be.setAnswered(q.id, !q.answered).catch((e) => flash('Could not update: ' + e.message));
});

function toast(q) {
  const t = document.createElement('div');
  const h = Math.abs(hash(q.id));
  t.className = 'sticky toast';
  t.style.setProperty('--rot', `${(h % 7) - 3}deg`);
  t.style.setProperty('--bg', NOTE_COLORS[h % NOTE_COLORS.length]);
  t.innerHTML = `<span class="pin"></span><span class="label">New question</span><span class="q">${esc(q.text)}</span><span class="who">${q.name ? '— ' + esc(q.name) : ''}</span>`;
  $('#toasts').prepend(t);
  while ($('#toasts').children.length > 3) $('#toasts').lastChild.remove();
  setTimeout(() => t.classList.add('out'), 9000);
  setTimeout(() => t.remove(), 9800);
}

function flash(msg) {
  const t = document.createElement('div');
  t.className = 'flash'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 6000);
}

// ---------- reaction effects ----------
const SFX = {
  '😂': ['HAHAHA!!', 'WAHAHA!', 'HA HA HA!'],
  '❤️': ['DOKI DOKI', 'SO MUCH LOVE', 'HEARTS!!'],
  '👏': ['CLAP CLAP!!', 'BRAVO!!', 'APPLAUSE!'],
  '🔥': ['BURN!!', 'ON FIRE!!', 'BLAZING!'],
  '👍': ['AYE!!', 'YES!!', 'AGREED!'],
};
const KIND = { '😂': 'laugh', '❤️': 'love', '👏': 'clap', '🔥': 'fire', '👍': 'like' };
const recent = {};
let heat = 0;

function spawn(e) {
  if (!KIND[e]) return;
  if (fx.childElementCount > 90) fx.firstChild.remove();
  const n = document.createElement('span');
  n.className = 'float ' + KIND[e];
  const inner = document.createElement('i');
  inner.textContent = e;
  n.appendChild(inner);
  const size = 46 + Math.random() * 40;
  const dur = (KIND[e] === 'fire' ? 1.9 : 2.5) + Math.random() * 0.9;
  n.style.cssText = `left:${4 + Math.random() * 88}vw;--size:${size}px;--dx:${(Math.random() - 0.5) * 16}vw;--dur:${dur}s;` +
    `--delay:${(-Math.random() * 0.3).toFixed(2)}s`;
  n.addEventListener('animationend', (ev) => { if (ev.target === n) n.remove(); });
  fx.appendChild(n);

  const now = Date.now();
  const arr = (recent[e] = (recent[e] || []).filter((t) => now - t < 3500));
  arr.push(now);
  if (arr.length === 8 || arr.length === 18 || arr.length === 30 || (arr.length > 30 && arr.length % 20 === 0)) {
    combo(e, arr.length);
  }
  if (e === '🔥') { heat = Math.min(1, heat + 0.12); document.body.style.setProperty('--heat', heat); }
}
setInterval(() => {
  heat = Math.max(0, heat - 0.05);
  document.body.style.setProperty('--heat', heat);
}, 400);

let lastSfx = 0;
const SPOTS = [[6, 8], [52, 8], [6, 70], [55, 70], [30, 6]];
function combo(e, n) {
  const now = Date.now();
  if (now - lastSfx < 1500) return; // one sound effect at a time, never stacked
  lastSfx = now;
  sfx.innerHTML = '';
  const words = SFX[e];
  const w = document.createElement('div');
  w.className = 'sfx ' + KIND[e];
  w.textContent = words[Math.floor(Math.random() * words.length)];
  const [x, y] = SPOTS[Math.floor(Math.random() * SPOTS.length)];
  w.style.cssText = `left:${x + Math.random() * 6}vw;top:${y + Math.random() * 6}vh;--rot:${(Math.random() - 0.5) * 24}deg;--scale:${Math.min(1.8, 0.9 + n / 30)}`;
  w.addEventListener('animationend', () => w.remove());
  sfx.appendChild(w);
  if (window.confetti && n >= 18) {
    const colors = { '😂': ['#f2c14e', '#1b1714'], '❤️': ['#b3261e', '#e46a6a'], '👏': ['#c9a24a', '#e9dcc0'], '🔥': ['#e2571e', '#f2a541'], '👍': ['#5d7a8a', '#e9dcc0'] }[e];
    confetti({ particleCount: 80, spread: 100, origin: { x: Math.random() * 0.6 + 0.2, y: 0.9 }, colors });
  }
}

// ---------- controls ----------
function act(a) {
  switch (a) {
    case 'next': next(); break;
    case 'prev': prev(); break;
    case 'reveal': toggleReveal(); break;
    case 'lock': if (SLIDES[st.slide].type === 'quiz') { st.locked = !st.locked; push(); } break;
    case 'questions': {
      const w = $('#qwall'); w.hidden = !w.hidden;
      paintBoard(w.querySelector('[data-board]'));
      break;
    }
    case 'notes': $('#notes').hidden = !$('#notes').hidden; break;
    case 'help': $('#help').hidden = !$('#help').hidden; break;
    case 'full':
      if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.();
      break;
    case 'clear': fx.innerHTML = ''; sfx.innerHTML = ''; be.clearReactions().catch(() => {}); break;
    case 'reset':
      if (confirm('Clear ALL votes, questions and reactions for this room? This cannot be undone.')) {
        be.resetAll().then(() => { st.results = null; st.reveal = false; push(); flash('Session data cleared.'); })
          .catch((e) => flash('Reset failed: ' + e.message));
      }
      break;
    case 'logout': be.logout().then(() => location.reload()); break;
  }
}

$('#bar').addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-act]');
  if (b) { act(b.dataset.act); b.blur(); }
});

document.addEventListener('keydown', (ev) => {
  if (ev.target.matches('input, textarea') || !started) return;
  const k = ev.key;
  if (['ArrowRight', 'PageDown', ' ', 'ArrowDown', 'Enter'].includes(k)) { ev.preventDefault(); act('next'); }
  else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { ev.preventDefault(); act('prev'); }
  else if (k === 'r' || k === 'R') act('reveal');
  else if (k === 'l' || k === 'L') act('lock');
  else if (k === 'q' || k === 'Q') act('questions');
  else if (k === 'n' || k === 'N') act('notes');
  else if (k === 'f' || k === 'F') act('full');
  else if (k === 'c' || k === 'C') act('clear');
  else if (k === 'h' || k === 'H' || k === '?') act('help');
  else if (k === 'Escape') { $('#qwall').hidden = true; $('#help').hidden = true; }
});

let barTimer;
document.addEventListener('mousemove', (ev) => {
  const bar = $('#bar');
  if (ev.clientY > innerHeight - 120) {
    bar.classList.add('show');
    clearTimeout(barTimer);
    barTimer = setTimeout(() => { if (!bar.matches(':hover')) bar.classList.remove('show'); }, 2500);
  }
});
$('#bar').addEventListener('mouseleave', () => $('#bar').classList.remove('show'));
