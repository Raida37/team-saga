// Shared slide rendering used by both the big screen and the phones.

export const REACTIONS = [
  { e: '😂', label: 'Haha' },
  { e: '❤️', label: 'Love' },
  { e: '👏', label: 'Clap' },
  { e: '🔥', label: 'Fire' },
  { e: '👍', label: 'Like' },
];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function slideSteps(s) {
  if (!s) return 0;
  if (s.type === 'content') return (s.bullets || []).length;
  if (s.type === 'pyramid') return 5;
  return 0;
}

const LEVELS = [
  ['Absence of Trust', 'invulnerability', 'ᚠ'],
  ['Fear of Conflict', 'artificial harmony', 'ᚦ'],
  ['Lack of Commitment', 'ambiguity', 'ᚱ'],
  ['Avoidance of Accountability', 'low standards', 'ᛏ'],
  ['Inattention to Results', 'status and ego', 'ᛟ'],
];

export function renderSlide(s, i, total) {
  const el = document.createElement('section');
  el.className = `slide s-${s.type}`;
  el.dataset.index = i;
  let h = '';
  switch (s.type) {
    case 'title':
      h = `<div class="title-wrap">
        <div class="kicker">${s.kicker || ''}</div>
        <h1 class="brush">${s.title || ''}</h1>
        <p class="sub">${s.subtitle || ''}</p>
        <div class="join" data-join></div>
      </div>`;
      break;
    case 'section':
      h = `<div class="snow"></div><div class="sec-wrap">
        <div class="rune">${s.rune || 'ᚨ'}</div>
        <div class="chapter">${s.chapter || ''}</div>
        <h1>${s.title || ''}</h1>
        <p class="sub">${s.subtitle || ''}</p>
      </div>`;
      break;
    case 'content':
      h = `<div class="panel">
        <header><span class="tag">${s.chapter || ''}</span><h2>${s.title || ''}</h2></header>
        <ul class="bullets">${(s.bullets || []).map((b, k) => `<li data-step="${k}"><span class="mark">ᛉ</span><span>${b}</span></li>`).join('')}</ul>
        ${s.quote ? `<blockquote>“${s.quote}”</blockquote>` : ''}
      </div>`;
      break;
    case 'meme':
      h = `<div class="meme-frame">
        <div class="cap top">${s.top || ''}</div>
        <div class="art">${s.img ? `<img src="${esc(s.img)}" alt="">` : `<div class="emoji-art">${s.art || ''}</div>`}</div>
        <div class="cap bottom">${s.bottom || ''}</div>
      </div>
      ${s.prompt ? `<p class="prompt">${s.prompt}</p>` : ''}`;
      break;
    case 'quiz':
      h = `<div class="panel">
        <header><span class="tag">${s.poll ? 'Voice of the Thing · poll' : 'Trial of wisdom · quiz'}</span><h2>${s.question || ''}</h2></header>
        <ol class="options">${(s.options || []).map((o, k) => `
          <li class="opt" data-i="${k}">
            <span class="letter">${'ABCDEF'[k]}</span>
            <span class="txt">${o}</span>
            <span class="bar"><i></i></span>
            <span class="pct"></span>
          </li>`).join('')}</ol>
        <div class="quiz-foot"><span class="count"></span><span class="status"></span></div>
        ${s.explain ? `<p class="explain">${s.explain}</p>` : ''}
      </div>`;
      break;
    case 'pyramid':
      h = `<div class="pyr-wrap">
        <h2>${s.title || 'The pyramid'}</h2>
        <div class="pyr">${LEVELS.map((l, k) => ({ l, k })).reverse().map(({ l, k }) => `
          <div class="lvl l${k + 1}" data-step="${k}"><span class="r">${l[2]}</span><b>${l[0]}</b><small>${l[1]}</small></div>`).join('')}
        </div>
      </div>`;
      break;
    case 'questions':
      h = `<div class="q-wrap"><h2>${s.title || 'Questions'}</h2><div class="board" data-board></div></div>`;
      break;
    default:
      h = `<div class="panel"><h2>${esc(s.title || 'Unknown slide type: ' + s.type)}</h2></div>`;
  }
  el.innerHTML = h + `<div class="folio">${i + 1} / ${total}</div>`;
  return el;
}

export function applyStep(el, step) {
  el.querySelectorAll('[data-step]').forEach((n) => {
    n.classList.toggle('shown', Number(n.dataset.step) < step);
  });
}

// counts: array of numbers per option
export function paintResults(el, s, counts, reveal) {
  const total = counts.reduce((a, b) => a + b, 0);
  const max = Math.max(1, ...counts);
  el.querySelectorAll('.opt').forEach((li, k) => {
    const c = counts[k] || 0;
    const pct = total ? Math.round((c / total) * 100) : 0;
    li.querySelector('.bar i').style.width = (total ? (c / max) * 100 : 0) + '%';
    li.querySelector('.pct').textContent = pct + '%';
    li.classList.toggle('leader', total > 0 && c === max && s.poll);
    li.classList.toggle('correct', !!reveal && s.answer === k);
    li.classList.toggle('wrong', !!reveal && s.answer !== undefined && s.answer !== k);
  });
  const cnt = el.querySelector('.quiz-foot .count');
  if (cnt) cnt.textContent = `${total} ${total === 1 ? 'vote' : 'votes'}`;
  el.classList.toggle('revealed', !!reveal);
}

export function tally(votes, n) {
  const c = new Array(n).fill(0);
  votes.forEach((v) => { if (Number.isInteger(v) && v >= 0 && v < n) c[v]++; });
  return c;
}
