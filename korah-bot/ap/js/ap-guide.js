// The study guide page: one page for every subunit, filled from the course's
// study-guides.json. ap-home.js opens it for ap/home.html#<course>/guides/<topic>.
import { unitLabel } from './mcq-bank.js';
import { loadContent, esc, icon, rich, typeset } from './ap-learn-content.js';
import { loadApDone, saveApDone } from './ap-sets-store.js';
import { noMotion, slide, swap, roll, closeDialog } from './ap-motion.js';

const $ = id => document.getElementById(id);
const view = $('guideView'), helper = $('guideHelper'), log = $('helperLog'), chapters = $('chaptersDialog');
let course = null, topics = [], here = null, wanted = '', finished = false;

// ── Drawing a guide ──
// One line per block type. A new type of block only needs a new line here.
const list = (tag, items) => `<${tag}>${items.map(i => `<li>${rich(i)}</li>`).join('')}</${tag}>`;
const box = (type, name, iconName) => b => `<aside class="ap-guide-box is-${type}"><h4>${icon(iconName)}${name}</h4>${b.title ? `<p><b>${rich(b.title)}</b></p>` : ''}${blocks(b.blocks)}</aside>`;
const BLOCKS = {
  text: b => `<p>${rich(b.text)}</p>`,
  heading: b => `<h3>${rich(b.text)}</h3>`,
  list: b => list('ul', b.items),
  steps: b => list('ol', b.items),
  math: b => `<div class="ap-guide-math">\\[${esc(b.tex)}\\]</div>`,
  note: box('note', 'Note', 'sticky_note_2'),
  example: box('example', 'Example', 'info'),
  tip: box('tip', 'Tip', 'bolt'),
};
const blocks = items => (items || []).map(b => BLOCKS[b.type]?.(b) || '').join('');

const doneId = () => `${course.slug}/guide/${here.topic}`;
const footView = () => finished
  ? `<p class="ap-guide-done">${icon('check_circle')}You finished this guide.</p>`
  : `<button class="ap-cls-btn success" type="button" data-guide="finish">${icon('check')}I finished this guide</button>`;
function draw() {
  const guide = here?.guide, sections = guide?.sections || [];
  $('guideArticle').innerHTML = `
    <div class="ap-guide-top"><a href="#${course.slug}/guides">${icon('arrow_back')}Back to study guides</a>${sections.length ? `<button type="button" data-guide="contents" aria-expanded="false" aria-controls="guideContents">${icon('toc')}Table of contents</button>` : ''}</div>
    <nav class="ap-guide-contents" id="guideContents" aria-label="Table of contents" hidden><ol>${sections.map((s, i) => `<li><button type="button" data-guide="jump" data-id="${i}">${rich(s.title)}</button></li>`).join('')}</ol></nav>
    <p class="ap-guide-course">${course.name}${here ? ` · ${esc(unitLabel(course, here.unit))}` : ''}</p>
    <h1 class="ap-hub-title" id="guideTitle" tabindex="-1">${here ? `${esc(here.topic)} ${rich(here.title)}` : 'Study guide'}</h1>
    ${here?.sample ? '<p class="ap-learn-tag">Sample</p>' : ''}
    ${guide ? `<div class="ap-guide-body">${sections.map((s, i) => `<section><h2 id="guide-${i}" tabindex="-1">${esc(here.topic)}.${i + 1} ${rich(s.title)}</h2>${blocks(s.blocks)}</section>`).join('')}</div><div class="ap-guide-foot">${footView()}</div>`
      : '<div class="ap-cls-empty"><p>This study guide isn\'t ready yet. Pick another one in Chapters.</p></div>'}`;
  typeset($('guideArticle'));
  const at = topics.indexOf(here);
  for (const [name, step] of [['prev', -1], ['next', 1]]) {
    const to = near(at, step), link = view.querySelector(`[data-guide="${name}"]`);
    link.toggleAttribute('aria-disabled', !to);
    if (to) { link.href = `#${course.slug}/guides/${to.topic}`; link.title = `${to.topic} ${to.title}`; } else { link.removeAttribute('href'); link.removeAttribute('title'); }
  }
}
// The closest guide before or after this one that is written.
const near = (at, step) => { for (let i = at + step; at >= 0 && topics[i]; i += step) if (topics[i].guide) return topics[i]; };

// Opens a guide. When another guide is already on screen, the old one slides away.
export async function showGuide(nextCourse, topic) {
  const from = course === nextCourse && !view.hidden && here;
  if (!from) { course = nextCourse; here = null; topics = []; $('guideArticle').innerHTML = '<p class="ap-hub-empty">Loading study guide…</p>'; }
  wanted = `${nextCourse.slug}/${topic}`;
  const [content, done] = await Promise.all([loadContent(nextCourse.slug), loadApDone()]);
  if (wanted !== `${nextCourse.slug}/${topic}`) return;
  const update = () => {
    topics = content;
    here = topics.find(t => t.topic === topic) || null;
    finished = !!here && !!done[doneId()]?.learned;
    resetChat();
    draw();
    return $('guideArticle');
  };
  if (!from) return void update();
  const dir = Math.sign(content.findIndex(t => t.topic === topic) - content.indexOf(from)) || 1;
  swap(view, $('guideArticle'), () => { const el = update(); document.querySelector('.ap-page').scrollTop = 0; return el; }, slide(dir));
  $('guideTitle').focus({ preventScroll: true });
}
export function leaveGuide() {
  wanted = '';
  toggleHelper(false);
  if (chapters.open) chapters.close();
}

// ── Chapters: every subunit in the course ──
function openChapters() {
  const units = [...new Set(topics.map(t => t.unit))];
  chapters.innerHTML = `
    <div class="ap-guide-chapters-head"><h2 id="chaptersTitle">Chapters</h2><button class="ap-cls-x" type="button" data-guide="close" aria-label="Close">${icon('close')}</button></div>
    <div class="ap-guide-chapters">${units.map(u => `<h3>${esc(unitLabel(course, u))}</h3>${topics.filter(t => t.unit === u).map(t => t.guide
      ? `<a href="#${course.slug}/guides/${esc(t.topic)}"${t === here ? ' aria-current="page"' : ''}><b>${esc(t.topic)}</b>${rich(t.title)}</a>`
      : `<div><b>${esc(t.topic)}</b>${rich(t.title)}<small>Coming soon</small></div>`).join('')}`).join('') || '<p class="ap-learn-note">No chapters for this class yet.</p>'}</div>`;
  chapters.showModal();
  chapters.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
}
chapters.addEventListener('click', e => { if (e.target === chapters || e.target.closest('a, [data-guide="close"]')) closeDialog(chapters); });
chapters.addEventListener('cancel', e => { e.preventDefault(); closeDialog(chapters); });

// ── Ask Korah: slides in next to the guide ──
// Uses the same /api/r call as the question player (mcq-ask-korah.js).
let history = [], chat = 0;  // chat goes up when a new guide opens, so a late answer is dropped
function toggleHelper(open) {
  if (helper.classList.contains('is-open') === open) return;
  helper.classList.toggle('is-open', open);
  helper.inert = !open;
  document.body.classList.toggle('ap-helper-open', open);
  const btn = view.querySelector('[data-guide="helper"]');
  btn.setAttribute('aria-expanded', open);
  btn.querySelector('span').textContent = open ? 'Hide Korah' : 'Ask Korah';
  (open ? $('helperInput') : btn).focus({ preventScroll: true });
}
function resetChat() {
  chat++;
  history = [];
  $('helperSend').disabled = false;
  log.innerHTML = '<p class="ap-helper-msg">Hi! Ask me anything about this study guide.</p>';
}
function say(text, mine) {
  const el = document.createElement('p');
  el.className = `ap-helper-msg${mine ? ' is-mine' : ''}`;
  el.textContent = text;
  log.append(el);
  log.scrollTop = log.scrollHeight;
  if (!noMotion.matches) el.animate({ opacity: [0, 1] }, { duration: 220, easing: 'ease-out' });
  return el;
}
async function answer(question, onText) {
  const system = `You are Korah, a friendly AP tutor helping a student read a ${course.name} study guide. Answer in short, simple sentences. Put math between \\( and \\), use **bold** for key words, and no other Markdown. Stay on this topic.\n\nThe study guide (JSON):\n${JSON.stringify(here?.guide || here?.title || '')}`;
  const res = await fetch('/api/r', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Korah-Phase': 'ap-ask-korah' },
    body: JSON.stringify({ model: 'gemini-2.5-flash', temperature: 0.3, stream: true, messages: [{ role: 'system', content: system }, ...history, { role: 'user', content: question }] }),
  });
  if (!res.ok || !res.body) throw new Error(`API error ${res.status}`);
  const reader = res.body.getReader(), decoder = new TextDecoder();
  let full = '', rest = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const lines = (rest + decoder.decode(value, { stream: true })).split('\n');
    rest = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data: ') || line.includes('[DONE]')) continue;
      try { full += JSON.parse(line.slice(6)).choices?.[0]?.delta?.content || ''; } catch { /* partial chunk */ }
    }
    if (full) onText(full);
  }
  if (!full) throw new Error('Empty answer');
  return full;
}
$('helperForm').addEventListener('submit', async e => {
  e.preventDefault();
  const question = $('helperInput').value.trim(), mine = chat;
  if (!question || $('helperSend').disabled) return;
  $('helperInput').value = '';
  $('helperSend').disabled = true;
  say(question, true);
  const el = say('Thinking…');
  const show = text => { if (mine !== chat) return; el.innerHTML = rich(text); typeset(el); log.scrollTop = log.scrollHeight; };
  try {
    const text = await answer(question, show);
    if (mine === chat) history.push({ role: 'user', content: question }, { role: 'assistant', content: text });
  } catch (err) {
    console.error('[AP study guide helper]', err);
    show("Sorry, I couldn't answer that. Please try again.");
  }
  if (mine === chat) $('helperSend').disabled = false;
});
$('helperClose').addEventListener('click', () => toggleHelper(false));
helper.addEventListener('keydown', e => { if (e.key === 'Escape') toggleHelper(false); });

// ── Buttons on the page ──
const jumpTo = i => { const h = $(`guide-${i}`); h.scrollIntoView({ behavior: noMotion.matches ? 'auto' : 'smooth', block: 'start' }); h.focus({ preventScroll: true }); };
const ACTIONS = {
  contents(btn) {
    const nav = $('guideContents'), open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open);
    if (open) nav.hidden = false;
    roll(nav, open, () => { nav.hidden = !open; });
  },
  jump: btn => jumpTo(btn.dataset.id),
  chapters: openChapters,
  helper: () => toggleHelper(!helper.classList.contains('is-open')),
  async finish() {
    if (!await saveApDone(doneId(), { learned: Date.now() })) return;
    finished = true;
    const foot = view.querySelector('.ap-guide-foot');
    foot.innerHTML = footView();
    if (!noMotion.matches) foot.animate({ opacity: [0, 1] }, { duration: 220, easing: 'ease-out' });
  },
};
view.addEventListener('click', e => { const btn = e.target.closest('[data-guide]'); if (btn) ACTIONS[btn.dataset.guide]?.(btn); });
