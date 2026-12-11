import { connect } from './backend.js';
import { SLIDES } from './slides.js';
import { SESSION_TITLE } from './config.js';
import { renderSlide, applyStep, paintResults, REACTIONS, esc } from './render.js';

const $ = (s) => document.querySelector(s);
const deck = $('#deck');
const N = SLIDES.length;
let be;
let st = {};
let renderedIndex = -1;
let currentEl = null;

document.title = SESSION_TITLE;
$('#title').textContent = SESSION_TITLE;

// reaction buttons
$('#reactions').innerHTML = REACTIONS.map((r) =>
  `<button class="react" data-e="${r.e}" aria-label="${r.label}">${r.e}</button>`).join('');

(async () => {
  try { be = await connect(); }
  catch (err) {
    deck.innerHTML = `<div class="boot">Could not connect.<br><small>${esc(err.message)}</small><br><small>Refresh the page to try again.</small></div>`;
    return;
  }
  be.onConnection((ok) => $('#conn').classList.toggle('ok', ok));
  be.onState((remote) => { st = remote || {}; render(); });
})();

function render() {
  if (typeof st.slide !== 'number') {
    deck.innerHTML = `<div class="boot">Waiting for the speaker to begin…</div>`;
    renderedIndex = -1; currentEl = null;
    return;
  }
  const i = Math.max(0, Math.min(N - 1, st.slide));
  const s = SLIDES[i];
  if (i !== renderedIndex) {
    renderedIndex = i;
    deck.innerHTML = '';
    currentEl = renderSlide(s, i, N);
    currentEl.classList.add('enter', 'fwd');
    deck.appendChild(currentEl);
    deck.scrollTop = 0;
    if (s.type === 'quiz') setupQuiz(currentEl, s);
    if (s.type === 'questions') {
      currentEl.querySelector('[data-board]').innerHTML =
        `<p class="empty">The speaker is answering questions now.<br>Tap <b>✍ Ask the speaker</b> below to add yours.</p>`;
    }
  }
  $('#pos').textContent = `${i + 1}/${N}`;
  applyStep(currentEl, st.step || 0);
  if (s.type === 'quiz') updateQuiz(currentEl, s);
}

// ---------- quiz ----------
const myVote = (id) => { const v = localStorage.getItem('thing:vote:' + id); return v === null ? null : Number(v); };

function setupQuiz(el, s) {
  el.querySelectorAll('.opt').forEach((li) => {
    li.setAttribute('role', 'button');
    li.tabIndex = 0;
    li.addEventListener('click', () => castVote(s, Number(li.dataset.i)));
  });
}

async function castVote(s, k) {
  if (st.locked || st.reveal) return;
  try {
    await be.vote(s.id, k);
    localStorage.setItem('thing:vote:' + s.id, k);
    if (navigator.vibrate) navigator.vibrate(30);
    updateQuiz(currentEl, s);
  } catch (err) {
    showFlash('Voting is closed for this question.');
  }
}

function updateQuiz(el, s) {
  const mine = myVote(s.id);
  el.querySelectorAll('.opt').forEach((li, k) => li.classList.toggle('mine', mine === k));
  el.classList.toggle('locked', !!st.locked);
  const msg = el.querySelector('.quiz-foot .status');
  if (st.reveal && Array.isArray(st.results)) {
    paintResults(el, s, st.results, true);
    if (s.answer !== undefined && mine !== null) {
      msg.textContent = mine === s.answer ? 'Correct! The saga remembers you. ⚔️' : 'Not this time, warrior.';
    } else msg.textContent = 'Results are in';
  } else {
    el.classList.remove('revealed');
    msg.textContent = st.locked ? 'Voting is closed' : (mine === null ? 'Tap an answer' : 'Vote cast. You can change it until voting closes.');
  }
}

// ---------- reactions ----------
let sentTimes = [];
// Fires on finger-down (no waiting for the tap to finish), feedback first, network after.
function react(b) {
  if (!b || !be) return;
  const now = performance.now();
  sentTimes = sentTimes.filter((t) => now - t < 10000);
  if (sentTimes.length && now - sentTimes[sentTimes.length - 1] < 80) return; // accidental double fire
  if (sentTimes.length >= 40) { b.classList.remove('cool'); void b.offsetWidth; b.classList.add('cool'); return; }
  sentTimes.push(now);
  // instant local feedback
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  const f = document.createElement('span');
  f.className = 'mini';
  f.textContent = b.dataset.e;
  const r = b.getBoundingClientRect();
  f.style.left = r.left + r.width / 2 + (Math.random() - 0.5) * 30 + 'px';
  f.style.top = r.top + 'px';
  f.addEventListener('animationend', () => f.remove());
  $('#mini-fx').appendChild(f);
  if (navigator.vibrate) navigator.vibrate(10);
  // then send, without waiting
  be.sendReaction(b.dataset.e).catch(() => showFlash('Reaction not sent. Check your connection.'));
}
$('#reactions').addEventListener('pointerdown', (ev) => {
  if (ev.button > 0) return;
  ev.preventDefault();
  react(ev.target.closest('.react'));
});
// keyboard users (Enter/Space) still work
$('#reactions').addEventListener('click', (ev) => { if (ev.detail === 0) react(ev.target.closest('.react')); });

// ---------- ask ----------
const ask = $('#ask');
$('#ask-btn').addEventListener('click', () => {
  ask.hidden = false;
  const saved = localStorage.getItem('thing:name');
  if (saved) ask.querySelector('[name=name]').value = saved;
  setTimeout(() => ask.querySelector('textarea').focus(), 50);
});
ask.querySelector('[data-close]').addEventListener('click', () => { ask.hidden = true; });
ask.querySelector('form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const f = ev.target;
  const text = f.text.value.trim().slice(0, 280);
  const name = f.name.value.trim().slice(0, 40);
  if (!text || !be) return;
  const last = Number(localStorage.getItem('thing:lastAsk') || 0);
  if (Date.now() - last < 10000) { showFlash('Please wait a few seconds before asking again.'); return; }
  try {
    await be.ask(text, name);
    localStorage.setItem('thing:lastAsk', Date.now());
    if (name) localStorage.setItem('thing:name', name);
    f.text.value = '';
    ask.hidden = true;
    showFlash('Question sent to the speaker ✓');
  } catch (err) {
    showFlash('Could not send. Check your connection and try again.');
  }
});

let flashTimer;
function showFlash(msg) {
  const f = $('#flash');
  f.textContent = msg; f.classList.add('show');
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => f.classList.remove('show'), 2600);
}
