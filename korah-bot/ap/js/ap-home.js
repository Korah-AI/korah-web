// AP hub: course tiles at "#", and the MCQ unit picker for a course at
// "#<course-slug>", which opens on All resources; the other tabs are at "#<course-slug>/<tab>". Courses, banks, and progress come from mcq-bank.js (see
// docs/ap-mcq-bank.md); the Start buttons hand the selection to mcq-player.html.
import { COURSES, getCourse, unitLabel, loadBank, filterQuestions, unitStats, loadProgress, saveProgress, playerUrl } from './mcq-bank.js';
import { loadApClasses, saveApClasses } from './ap-classes-store.js';
import { showLearn, leaveStudy, setsLearned } from './ap-learn.js';
import { showGuide, leaveGuide } from './ap-guide.js';
import { loadContent } from './ap-learn-content.js';
import { EASE, SLIDE_MS, noMotion, slide, swap, roll, closeDialog } from './ap-motion.js';
import { LESSON_COURSES, LESSON_PILOTS } from './lesson-format.js';

const EXAM_START = new Date(2027, 4, 3);
const COURSE_ICONS = { 'ap-calculus-ab': 'calculate', 'ap-us-history': 'history_edu', 'ap-physics-1': 'speed', 'ap-biology': 'biotech', 'ap-physics-c-mechanics': 'bolt', 'ap-physics-2': 'waves', 'ap-psychology': 'psychology', 'ap-precalculus': 'functions', 'ap-chemistry': 'science', 'ap-environmental-science': 'eco', 'ap-us-government': 'account_balance' };

const $ = (id) => document.getElementById(id);
const SVG = (body, extra = '') => `<svg class="sat-ico ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ICONS = {
  calculator: SVG('<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8.01" y2="11"/><line x1="12" y1="11" x2="12.01" y2="11"/><line x1="16" y1="11" x2="16.01" y2="11"/><line x1="8" y1="16" x2="8.01" y2="16"/><line x1="12" y1="16" x2="12.01" y2="16"/><line x1="16" y1="16" x2="16.01" y2="16"/>'),
  completed: SVG('<circle cx="12" cy="12" r="9"/><polyline points="8 12 11 15 16 9"/>'),
  result: SVG('<circle cx="12" cy="12" r="9"/><path d="M12 3 a9 9 0 0 1 0 18 z" fill="currentColor" stroke="none"/>'),
  kind: SVG('<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 1 7 7c0 2.4-1.2 4.5-3 5.7V17a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-2.3C6.2 13.5 5 11.4 5 9a7 7 0 0 1 7-7z"/>'),
  caret: SVG('<polyline points="6 9 12 15 18 9"/>', 'sat-caret'),
  check: SVG('<polyline points="20 6 9 17 4 12"/>', 'sat-filter-check'),
  reset: SVG('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'),
};
const FILTERS = [
  { key: 'calculator', label: 'Calculator', calculatorOnly: true, options: [{ value: '', label: 'All questions' }, { value: 'non-calculator', label: 'No calculator' }, { value: 'calculator', label: 'Calculator' }] },
  { key: 'kind', label: 'Question type', kindsOnly: true, options: [{ value: '', label: 'All questions' }, { value: 'conceptual', label: 'Conceptual' }, { value: 'quantitative', label: 'Calculation' }] },
  { key: 'completed', label: 'Completed', options: [{ value: 'all', label: 'All questions' }, { value: 'completed', label: 'Completed' }, { value: 'incomplete', label: 'Not completed' }] },
  { key: 'result', label: 'Result', options: [{ value: 'all', label: 'All questions' }, { value: 'correct', label: 'Correct' }, { value: 'incorrect', label: 'Incorrect' }] },
];

const banks = {};      // slug -> validated bank, or null when it failed to load
const progress = {};   // slug -> { questionId: chosenIndex }
const state = { course: null, units: [], calculator: '', kind: '', completed: 'all', result: 'all', limit: null, random: false };

const limitInput = $('limitInput'), limitDropdown = $('limitDropdown'), limitToggle = $('limitToggle'), limitToggleLabel = $('limitToggleLabel');
const filtersToggle = $('filtersToggle'), filtersBadge = $('filtersBadge'), filterRow = $('filterRow');
const hubPill = $('hubPill'), hubPillCount = $('hubPillCount'), hubPillRandomize = $('hubPillRandomize');

// "#ap-biology/flashcards" -> { slug, tab }. No tab, or an unknown one, means All resources.
const TABS = ['all', 'questions', 'lessons', 'guides', 'flashcards', 'cheatsheets', 'make'];
let tab = 'all';
// One page that lists every class, for each of these. Only the words change.
const SUBJECT_PAGES = {
  guides: { title: 'Study guides', desc: 'Short guides for every subunit, with examples and tips. Pick a class to start reading.' },
  lessons: { title: 'Lessons', desc: 'Short lessons that teach each subunit step by step. Pick a class to start learning.', },
  flashcards: { title: 'Flashcards', desc: 'Learn the key terms and skills for every subunit. Pick a class to start practicing.' },
  cheatsheets: { title: 'Cheatsheets', desc: 'One-page summaries of every subunit for quick review. Pick a class to see them.' },
};
const VIEWS = { hub: 'hubView', subjects: 'subjectsView', course: 'courseView', guide: 'guideView' };  // from the top level down
// The address: #guides, #ap-biology, #ap-biology/flashcards or #ap-biology/guides/1.1
function readHash() {
  const [slug, name, topic] = location.hash.slice(1).split('/');
  const view = SUBJECT_PAGES[slug] ? 'subjects' : !getCourse(slug) ? 'hub' : name === 'guides' && topic ? 'guide' : 'course';
  return { view, slug, topic, tab: tabsFor(slug).includes(name) ? name : 'all' };
}
// Courses without voiced lessons have no Lessons tab.
const hasLessons = slug => LESSON_COURSES.includes(slug) && !LESSON_PILOTS.includes(slug);
const tabsFor = slug => TABS.filter(t => t !== 'lessons' || hasLessons(slug));

const activeFilters = () => FILTERS.filter(f => (!f.calculatorOnly || getCourse(state.course)?.hasCalculator) && (!f.kindsOnly || getCourse(state.course)?.hasKinds));
const accClass = pct => (pct >= 60 ? 'is-good' : pct >= 35 ? 'is-mid' : 'is-low');
const matching = (slug, units = []) => banks[slug] ? filterQuestions(banks[slug], { ...state, units }, progress[slug]) : [];

// ── Hub ──
function renderHub() {
  const hour = new Date().getHours();
  $('hubGreeting').textContent = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  $('hubName').textContent = localStorage.getItem('korah_first_name') || 'guest';
  $('hubExamDate').textContent = EXAM_START.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  renderJump();
}

// ── My classes ──
// The student's picks and setup answers (ap-classes-store.js). Picked courses
// show under "My classes", the rest under "All other classes".
const QUESTIONS = [
  { key: 'feel', label: 'How do you feel about this class?', options: ['Lost', 'Getting there', 'Confident'] },
  { key: 'how', label: 'What helps you learn it best?', options: ['Reading notes', 'Flashcards', 'Practice questions'] },
];
const SUBJECTS = [
  { name: 'History and social sciences', slugs: ['ap-us-history', 'ap-us-government', 'ap-psychology'] },
  { name: 'Math', slugs: ['ap-precalculus', 'ap-calculus-ab'] },
  { name: 'Sciences', slugs: ['ap-biology', 'ap-chemistry', 'ap-environmental-science', 'ap-physics-1', 'ap-physics-2', 'ap-physics-c-mechanics'] },
];
const classesDialog = $('classesDialog');
const inPopup = selector => classesDialog.querySelector(selector);
let saved = null;       // last saved choices; null until loaded
let draft = null;       // the open popup: { editing, step: 'pick' | 'ask' | 'end', index, courses, answers, done, opener }
let autoOpened = false;

const isAnswered = a => !!a && QUESTIONS.every(q => q.options.some(o => a[q.key]?.includes(o)));
// Only fully answered classes that are still picked get saved.
const answeredOnly = (courses, answers) => Object.fromEntries(courses.filter(s => isAnswered(answers[s])).map(s => [s, answers[s]]));

const courseCard = (c, link = `#${c.slug}`) => `
    <a class="ap-hub-course tone-${c.tone}" href="${link}">
      <div class="ap-hub-course-top">
        <span class="material-icons-round ap-hub-course-icon">${COURSE_ICONS[c.slug]}</span>
        <div class="ap-hub-course-name">${c.name}</div>
      </div>
      <span class="ap-hub-course-open">Open <span class="material-icons-round">chevron_right</span></span>
    </a>`;
function renderCourses() {
  const mine = saved.courses.map(getCourse).filter(Boolean);
  const others = COURSES.filter(c => !mine.includes(c));
  $('hubMine').innerHTML = mine.length ? mine.map(c => courseCard(c)).join('') : `
    <div class="ap-cls-empty">
      <p>You haven't picked any classes yet.</p>
      <button class="ap-cls-btn" type="button" data-open-classes>Choose classes</button>
    </div>`;
  $('hubOthers').innerHTML = others.map(c => courseCard(c)).join('');
  $('hubOthersWrap').hidden = !others.length;
}

// opener: the button that opened the popup, focused again when it closes.
function openClasses(opener = null) {
  if (!saved || classesDialog.open) return;
  const courses = saved.courses.filter(s => getCourse(s));
  // Editing starts from the saved picks and answers; Cancel throws the draft away.
  draft = { editing: saved.seen, step: 'pick', index: 0, courses, answers: structuredClone(saved.answers), done: false, opener };
  renderClasses();
  classesDialog.showModal();
}

// Opens by itself once, the first time, and only on the hub (not on a #course link).
// Waits for page-transitions.js to fade the page in, so it never sits on a blank page.
function maybeAutoOpen() {
  if (autoOpened || !saved || saved.seen || readHash().view !== 'hub') return;
  autoOpened = true;
  const html = document.documentElement;
  const open = () => { if (readHash().view === 'hub') openClasses(); else autoOpened = false; };
  if (html.classList.contains('korah-page-ready')) return open();
  const watch = new MutationObserver(() => {
    if (!html.classList.contains('korah-page-ready')) return;
    watch.disconnect();
    open();
  });
  watch.observe(html, { attributes: true, attributeFilter: ['class'] });
}

// ── The popup's slides: pick classes, one slide of questions per class, then a closing slide ──
const courseIcon = slug => `<span class="material-icons-round" aria-hidden="true">${COURSE_ICONS[slug]}</span>`;
function classesSlide() {
  const d = draft;
  if (d.step === 'pick') return `<h2 id="clsTitle" tabindex="-1" autofocus>Which AP classes are you taking?</h2><p class="ap-cls-sub">Pick all of them. You can change this later.</p>
    <div class="ap-cls-search"><span class="material-icons-round" aria-hidden="true">search</span><input id="clsSearch" type="search" placeholder="Search AP classes" aria-label="Search AP classes" autocomplete="off"></div>
    ${SUBJECTS.map((g, i) => `<div class="ap-cls-group" role="group" aria-labelledby="clsGroup${i}"><h3 id="clsGroup${i}">${g.name}</h3><div class="ap-cls-grid">${g.slugs.map(getCourse).map(c => {
      const on = d.courses.includes(c.slug);
      return `<button class="ap-cls-tile tone-${c.tone}${on ? ' is-on' : ''}" type="button" data-pick="${c.slug}" aria-pressed="${on}">
        <span class="ap-cls-tile-name">${c.name}</span><span class="ap-cls-tick material-icons-round" aria-hidden="true">check</span>${courseIcon(c.slug)}
      </button>`;
    }).join('')}</div></div>`).join('')}
    <p class="ap-cls-none" role="status"></p>`;
  if (d.step === 'ask') {
    const slug = d.courses[d.index], a = d.answers[slug] || {};
    return `<p class="ap-cls-count">Class ${d.index + 1} of ${d.courses.length}</p>
      <h2 id="clsTitle" tabindex="-1">${getCourse(slug).name}</h2><p class="ap-cls-sub">Two quick questions. Pick all the answers that fit.</p>
      ${QUESTIONS.map((q, i) => `<div class="ap-cls-q" role="group" aria-labelledby="clsQ${i}">
        <h3 id="clsQ${i}">${q.label}</h3>
        <div class="ap-cls-chips">${q.options.map(o => { const on = !!a[q.key]?.includes(o); return `<button class="ap-cls-chip${on ? ' is-on' : ''}" type="button" data-answer="${q.key}" data-value="${o}" aria-pressed="${on}">${o}</button>`; }).join('')}</div>
      </div>`).join('')}`;
  }
  return `<div class="ap-cls-end"><span class="ap-cls-end-icon material-icons-round" aria-hidden="true">check</span>
    <h2 id="clsTitle" tabindex="-1">${d.editing ? 'Your classes are updated' : "You're all set"}</h2><p class="ap-cls-sub">You'll find ${d.courses.length === 1 ? 'this class' : 'these classes'} at the top of your AP hub.</p>
    <ul>${d.courses.map(getCourse).map((c, i) => `<li class="ap-cls-tile tone-${c.tone}" style="--i:${i}"><span class="ap-cls-tile-name">${c.name}</span>${courseIcon(c.slug)}</li>`).join('')}</ul></div>`;
}
function classesActions() {
  const d = draft, btn = (act, label, ghost) => `<button class="ap-cls-btn${ghost ? ' ghost' : ''}" type="button" data-act="${act}">${label}</button>`;
  if (d.step === 'pick') {
    // Editing with nothing new to ask can save right away.
    const canSave = d.editing && d.courses.length && d.courses.every(s => isAnswered(d.answers[s]));
    return btn('close', d.editing ? 'Cancel' : 'Skip for now', true) + `<span>${canSave ? btn('answers', 'Change answers', true) + btn('save', 'Save') : btn('continue', 'Continue')}</span>`;
  }
  if (d.step === 'ask') return btn('back', 'Back', true) + btn('next', d.index < d.courses.length - 1 ? 'Next class' : d.editing ? 'Save' : 'Finish');
  return `<span></span>${btn('close', d.editing ? 'Done' : 'Go to my AP hub')}`;
}
// The progress bar and the buttons. The bar keeps its elements so CSS can animate them.
function updateClasses() {
  const d = draft, dots = inPopup('.ap-cls-dots');
  const steps = Math.max(1, d.courses.length) + 2, at = d.step === 'pick' ? 0 : d.step === 'ask' ? d.index + 1 : steps - 1;
  while (dots.children.length > steps) dots.lastChild.remove();
  while (dots.children.length < steps) dots.append(document.createElement('i'));
  void dots.offsetWidth;
  [...dots.children].forEach((dot, i) => dot.classList.toggle('is-on', i <= at));
  const html = classesActions(), actions = inPopup('.ap-cls-actions');
  if (draft.actions !== html) { draft.actions = html; actions.innerHTML = html; }
}
function renderClasses() {
  classesDialog.innerHTML = `
    <div class="ap-cls-top">
      <div class="ap-cls-dots" aria-hidden="true"></div>
      <button class="ap-cls-x" type="button" data-act="close" aria-label="Close"><span class="material-icons-round" aria-hidden="true">close</span></button>
    </div>
    <div class="ap-cls-body"><div class="ap-cls-slide">${classesSlide()}</div></div>
    <div class="ap-cls-fold"><div><p class="ap-cls-hint" role="alert"></p></div></div>
    <div class="ap-cls-actions"></div>`;
  updateClasses();
}
// Moves to another slide: the old one leaves, the new one follows it in, and the
// popup eases to its new height. dir is 1 for forward and -1 for back.
function slideTo(change, dir) {
  const body = inPopup('.ap-cls-body'), height = body.offsetHeight;
  body.getAnimations().forEach(a => a.cancel());
  body.querySelectorAll('.is-leaving').forEach(el => el.remove());  // a quick second click
  const old = body.firstElementChild, next = document.createElement('div');
  Object.assign(draft, change);
  hint('');
  old.classList.add('is-leaving');
  old.inert = true;
  old.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
  next.className = 'ap-cls-slide';
  next.innerHTML = classesSlide();
  body.append(next);
  updateClasses();
  inPopup('#clsTitle').focus({ preventScroll: true });
  if (noMotion.matches) return old.remove();
  const to = body.offsetHeight, timing = { duration: SLIDE_MS, easing: EASE };
  old.style.height = `${height}px`;
  next.style.flex = `0 0 ${to}px`;
  old.animate({ opacity: [1, 0], transform: ['none', `translateX(${dir * -3}rem)`] }, { ...timing, fill: 'forwards' }).onfinish = () => old.remove();
  next.animate({ opacity: [0, 1], transform: [`translateX(${dir * 3}rem)`, 'none'] }, timing);
  body.animate({ height: [`${height}px`, `${to}px`] }, timing).onfinish = () => { next.style.flex = ''; };
}
// Folds the message open, then fills it like a cooldown (see .ap-cls-fold in ap.css). When full, it folds away.
function hint(text) {
  const fold = inPopup('.ap-cls-fold');
  fold.classList.toggle('is-open', !!text);
  if (text) fold.querySelector('.ap-cls-hint').innerHTML = `<i></i><span>${text}</span>`;
}
classesDialog.addEventListener('animationend', e => { if (e.target.matches('.ap-cls-hint i')) hint(''); });

function toggle(btn, on) {
  btn.classList.toggle('is-on', on);
  btn.setAttribute('aria-pressed', on);
  hint('');
  updateClasses();
}
function saveClasses() {
  const { courses, answers } = draft;
  return saveApClasses({ courses, answers: answeredOnly(courses, answers) }).then(data => { saved = data; renderCourses(); });
}
const closeClasses = () => closeDialog(classesDialog);
classesDialog.addEventListener('cancel', e => { e.preventDefault(); closeClasses(); });  // Esc

classesDialog.addEventListener('click', e => {
  const d = draft;
  if (!d || classesDialog.classList.contains('is-closing')) return;
  const pick = e.target.closest('[data-pick]'), chip = e.target.closest('[data-answer]'), act = e.target.closest('[data-act]')?.dataset.act;
  if (pick) {
    const slug = pick.dataset.pick, on = !d.courses.includes(slug);
    d.courses = on ? [...d.courses, slug] : d.courses.filter(s => s !== slug);
    return toggle(pick, on);
  }
  if (chip) {
    const slug = d.courses[d.index], { answer, value } = chip.dataset;
    const chosen = d.answers[slug]?.[answer] || [], on = !chosen.includes(value);
    d.answers[slug] = { ...d.answers[slug], [answer]: QUESTIONS.find(q => q.key === answer).options.filter(o => o === value ? on : chosen.includes(o)) };
    return toggle(chip, on);
  }
  if (act === 'close') return closeClasses();
  if (act === 'save') { d.done = true; saveClasses(); return closeClasses(); }
  if (act === 'answers') return slideTo({ step: 'ask', index: 0 }, 1);
  if (act === 'continue') {
    if (!d.courses.length) return hint(`Pick at least one class, or ${d.editing ? 'cancel' : 'skip for now'}.`);
    // Editing goes straight to the first class that has no answers yet.
    return slideTo({ step: 'ask', index: d.editing ? d.courses.findIndex(s => !isAnswered(d.answers[s])) : 0 }, 1);
  }
  if (act === 'back') return slideTo(d.index > 0 ? { index: d.index - 1 } : { step: 'pick' }, -1);
  if (act === 'next') {
    if (!isAnswered(d.answers[d.courses[d.index]])) return hint('Answer both questions to keep going.');
    if (d.index < d.courses.length - 1) return slideTo({ index: d.index + 1 }, 1);
    slideTo({ step: 'end', done: true }, 1);
    saveClasses();
  }
});
classesDialog.addEventListener('input', e => {
  if (e.target.id !== 'clsSearch') return;
  const slide = e.target.closest('.ap-cls-slide'), words = e.target.value.trim().toLowerCase();
  slide.style.minHeight ||= `${slide.offsetHeight}px`;  // keeps the popup from jumping while typing
  const plain = s => s.toLowerCase().replace(/\./g, '');
  slide.querySelectorAll('.ap-cls-group').forEach(group => {
    const tiles = [...group.querySelectorAll('.ap-cls-tile')], subject = plain(group.querySelector('h3').textContent);
    tiles.forEach(t => { t.hidden = !`${plain(t.textContent)} ${subject}`.includes(plain(words)); });
    group.hidden = tiles.every(t => t.hidden);
  });
  slide.querySelector('.ap-cls-none').textContent = slide.querySelector('.ap-cls-group:not([hidden])') ? '' : 'No classes match your search.';
});

// Fires however the popup closes. Finishing has already saved.
// Editing: anything but finishing keeps the old choices. First time: the popup
// counts as seen, and classes confirmed with Continue are kept even if the
// questions were not finished.
classesDialog.addEventListener('close', () => {
  const d = draft;
  draft = null;
  classesDialog.innerHTML = '';
  // Safari does not focus a clicked button, and "Choose classes" is gone once classes are saved,
  // so focus goes back by hand: to the opener if it is still there, else to Edit classes.
  const refocus = () => { if (d?.opener && !d.routedAway) (d.opener.isConnected ? d.opener : $('hubEditClasses')).focus(); };
  if (!d) return;
  if (d.done) return refocus();
  if (d.routedAway) { if (!d.editing) autoOpened = false; return; }  // first time, left for a course: open again on the hub
  if (d.editing) return refocus();
  const courses = d.step === 'ask' ? d.courses : [];
  saveApClasses({ courses, answers: answeredOnly(courses, d.answers) }).then(data => { saved = data; renderCourses(); refocus(); });
});
$('hubEditClasses').addEventListener('click', e => openClasses(e.currentTarget));
$('hubMine').addEventListener('click', e => { const btn = e.target.closest('[data-open-classes]'); if (btn) openClasses(btn); });

// Two shortcut pills at a time. After JUMP_MS they fade out, then two courses
// that are not on screen replace them. The last pair is remembered so a reload starts on others.
const JUMP_MS = 5000, JUMP_OUT_MS = 350;
let jumpPair = [];
try { jumpPair = JSON.parse(localStorage.getItem('korah_ap_jump') || '[]'); } catch { /* start fresh */ }
function renderJump() {
  const pool = COURSES.filter(c => !jumpPair.includes(c.slug));
  jumpPair = [...pool].sort(() => Math.random() - 0.5).slice(0, 2).map(c => c.slug);
  try { localStorage.setItem('korah_ap_jump', JSON.stringify(jumpPair)); } catch { /* storage blocked */ }
  $('hubJump').innerHTML = jumpPair.map(getCourse).map(c => `<a class="tone-${c.tone}" href="#${c.slug}"><span class="material-icons-round">${COURSE_ICONS[c.slug]}</span>${c.name}</a>`).join('');
  setTimeout(() => $('hubJump').classList.add('is-leaving'), JUMP_MS);
  setTimeout(() => { $('hubJump').classList.remove('is-leaving'); renderJump(); }, JUMP_MS + JUMP_OUT_MS);
}

async function renderStats() {
  const api = window.KorahAPQuestions;
  if (!api) return;
  try {
    const s = await api.getSummary();
    $('hubAttempted').textContent = s.attempted;
    $('hubAccuracy').textContent = s.attempted ? `${Math.round((s.correct / s.attempted) * 100)}%` : '—';
    $('hubSaved').textContent = s.saved;
    $('hubErrors').textContent = s.errors;
    $('hubSavedBtn').hidden = !s.saved;
    $('hubErrorsBtn').hidden = !s.errors;
    // Copy the account's latest MCQ answers into each course's local progress, so
    // the unit Progress and Accuracy columns match on every device.
    COURSES.forEach(c => {
      const local = loadProgress(c.slug);
      let changed = false;
      s.latest.forEach((o, id) => {
        if (id.startsWith(c.slug + '-mcq-') && Number.isInteger(o.choice) && local[id] !== o.choice) { local[id] = o.choice; changed = true; }
      });
      if (changed) { saveProgress(c.slug, local); progress[c.slug] = local; }
    });
    if (state.course && banks[state.course]) renderAll();
  } catch (e) {
    console.warn('[AP] stats unavailable', e);
  }
}

function tickCountdown() {
  const ms = Math.max(0, EXAM_START - Date.now());
  const pad = (n) => String(n).padStart(2, '0');
  $('hubCdDays').textContent = Math.floor(ms / 864e5);
  $('hubCdHours').textContent = pad(Math.floor(ms / 36e5) % 24);
  $('hubCdMins').textContent = pad(Math.floor(ms / 6e4) % 60);
  $('hubCdSecs').textContent = pad(Math.floor(ms / 1e3) % 60);
}

// ── Filters ──
function renderFilters() {
  filterRow.innerHTML = activeFilters().map(f => `
    <div class="sat-filter-dd" data-filter="${f.key}">
      <button class="sat-filter-btn" type="button" data-filter-btn="${f.key}" aria-haspopup="true" aria-expanded="false">
        ${ICONS[f.key]}<span class="sat-filter-btn-label">${f.label}</span><span class="sat-filter-btn-count" data-count-for="${f.key}"></span>${ICONS.caret}
      </button>
      <div class="sat-filter-menu" role="menu" aria-label="${f.label}">
        ${f.options.map(o => `<button class="sat-filter-option" type="button" role="menuitemradio" data-filter="${f.key}" data-value="${o.value}"><span class="sat-filter-option-label">${o.label}</span>${ICONS.check}</button>`).join('')}
      </div>
    </div>`).join('') + `<button id="resetFiltersBtn" class="sat-reset-filters t-btn" type="button">${ICONS.reset}<span>Reset filters</span></button>`;
}
function updateFilterUI() {
  let active = 0;
  activeFilters().forEach(f => {
    const value = state[f.key], isDefault = value === f.options[0].value;
    filterRow.querySelectorAll(`.sat-filter-option[data-filter="${f.key}"]`).forEach(opt => {
      opt.classList.toggle('is-selected', opt.dataset.value === value);
      opt.setAttribute('aria-checked', opt.dataset.value === value ? 'true' : 'false');
    });
    filterRow.querySelector(`[data-count-for="${f.key}"]`).textContent = isDefault ? '' : f.options.find(o => o.value === value).label;
    filterRow.querySelector(`[data-filter-btn="${f.key}"]`).classList.toggle('is-active', !isDefault);
    if (!isDefault) active++;
  });
  filtersBadge.textContent = String(active);
  filtersBadge.hidden = active === 0;
  filtersToggle.classList.toggle('is-set', active > 0);
}
function closeMenus() {
  filterRow.querySelectorAll('.sat-filter-dd.is-open').forEach(dd => dd.classList.remove('is-open'));
  filterRow.querySelectorAll('[data-filter-btn]').forEach(b => b.setAttribute('aria-expanded', 'false'));
}
function closeLimitMenu() {
  limitDropdown.classList.remove('is-open');
  limitToggle.classList.remove('is-open');
  limitToggle.setAttribute('aria-expanded', 'false');
}

// ── Unit picker ──
function renderUnits() {
  const course = getCourse(state.course);
  if (!course) { $('unitList').innerHTML = ''; return; }
  const all = matching(course.slug), stats = unitStats(banks[course.slug], all, progress[course.slug]);
  const allSelected = state.units.length === course.units.length;
  const rows = course.units.map((_, i) => {
    const unit = i + 1, { total, attempts, correct } = stats[i];
    const pct = total ? Math.round(attempts / total * 100) : 0, accuracy = attempts ? Math.round(correct / attempts * 100) : null;
    const label = unitLabel(course, unit), on = state.units.includes(unit);
    return `<div class="ap-mcq-row${total ? '' : ' is-empty'}">
      <button class="sat-check ${on ? 'is-active' : ''}" type="button" data-select-unit="${unit}" aria-pressed="${on}" aria-label="Select ${label}"${total ? '' : ' disabled'}></button>
      <button class="ap-mcq-name" type="button" data-select-unit="${unit}"${total ? '' : ' disabled'}>${label}</button>
      <div class="ap-mcq-progress">${total ? `<div class="sat-progress-track"><span class="sat-progress-fill" style="width:${pct}%"></span></div><span class="sat-progress-frac"><b>${attempts}</b>/${total}</span>` : '<span class="sat-progress-frac sat-acc-empty">0 match</span>'}</div>
      <div class="ap-mcq-acc">${accuracy === null ? '<span class="sat-acc-val sat-acc-empty">–</span>' : `<span class="sat-acc-dot ${accClass(accuracy)}"></span><span class="sat-acc-val">${accuracy}%</span>`}</div>
    </div>`;
  }).join('');
  $('unitList').innerHTML = `<div class="ap-mcq-units tone-${course.tone}">
    <div class="ap-mcq-head"><span>Unit</span><span>Progress</span><span>Accuracy</span></div>
    <div class="ap-mcq-row ap-mcq-all">
      <button class="sat-check ${allSelected ? 'is-active' : ''}" type="button" data-select-all aria-pressed="${allSelected}" aria-label="Select all units"></button>
      <button class="ap-mcq-name" type="button" data-select-all>All ${course.noun}s</button>
    </div>
    ${rows}
  </div>`;
  $('practiceAllDesc').textContent = all.length
    ? `Start practicing all ${course.units.length} ${course.noun}s in ${course.name} (${all.length} question${all.length === 1 ? '' : 's'}).`
    : 'No questions match these filters. Reset the filters to see the full bank.';
  $('practiceAllBtn').disabled = !all.length;
}
function renderPill() {
  const course = getCourse(state.course), n = state.units.length;
  if (course && n > 0 && tab === 'questions') {
    const count = matching(course.slug, state.units).length;
    hubPill.removeAttribute('hidden');
    hubPillCount.textContent = `${n} ${course.noun}${n === 1 ? '' : 's'} selected · ${count} question${count === 1 ? '' : 's'}`;
    $('hubPillStart').disabled = count === 0;
  } else hubPill.setAttribute('hidden', '');
  hubPillRandomize.classList.toggle('is-active', state.random);
  hubPillRandomize.setAttribute('aria-pressed', state.random ? 'true' : 'false');
}
function renderSources(slug) {
  const bank = banks[slug];
  const escape = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const html = bank ? Object.values(bank.sources).filter(s => /^https:\/\//.test(s.url))
    .map(s => `<p><a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.title)}</a> — ${escape(s.note)}</p>`).join('') : '';
  $('mcqSourceList').innerHTML = html;
  $('mcqSources').hidden = !html;
}
function renderAll() { updateFilterUI(); renderUnits(); renderPill(); }

async function openCourse(slug) {
  const course = getCourse(slug);
  Object.assign(state, { course: slug, units: [], calculator: '', kind: '', completed: 'all', result: 'all', limit: null, random: false });
  limitInput.value = '';
  limitToggleLabel.textContent = 'Question Limit';
  limitToggle.classList.remove('is-set');
  $('crumbCourse').textContent = course.name;
  $('courseTitle').textContent = course.name;
  $('practiceAllBtn').disabled = true;
  $('practiceAllDesc').textContent = '';
  $('mcqSources').hidden = true;
  $('unitList').innerHTML = '<p class="ap-hub-empty">Loading questions…</p>';
  renderPill();
  await ensureBank(slug);
  if (state.course !== slug) return;
  if (!banks[slug]) {
    $('unitList').innerHTML = '<p class="ap-hub-empty">Could not load this question bank.</p>';
    return;
  }
  renderFilters();
  renderAll();
  renderSources(slug);
}
function start(units) {
  if (!state.course || !matching(state.course, units).length) return;
  const url = playerUrl({ ...state, units });
  if (window.KorahTransitions?.go) window.KorahTransitions.go(url); else location.href = url;
}

// Loads a course's bank once; a failure is remembered as null so a tile does not retry.
const loading = {};
function ensureBank(slug) {
  progress[slug] = loadProgress(slug);
  return loading[slug] ||= loadBank(slug).then(bank => { banks[slug] = bank; }).catch(error => { console.error('[AP MCQ]', slug, error); banks[slug] = null; });
}

// ── All resources ──
// One card per thing a course offers. Cards with data-tab switch tabs; the rest open their own page.
function resourceCard({ id, tab: to, href, icon, tone, title, desc }) {
  const tag = to ? 'button' : 'a';
  return `<${tag} class="ap-all-card" style="--acc-fill: var(--fill-${tone})" data-res="${id}" ${to ? `type="button" data-tab="${to}"` : `href="${href}"`}>
    <span class="ap-all-icon material-icons-round" aria-hidden="true">${icon}</span>
    <span class="ap-all-text"><b>${title}</b><span>${desc}</span><small></small></span>
  </${tag}>`;
}
async function renderResources(slug) {
  const group = (name, cards) => `<h2>${name}</h2><div class="ap-all-grid">${cards.map(resourceCard).join('')}</div>`;
  $('allPanel').innerHTML = group('Practice', [
    { id: 'questions', tab: 'questions', icon: 'quiz', tone: 'blue', title: 'Question bank', desc: 'Multiple choice practice by unit' },
    { id: 'frqs', href: `./frqs.html?course=${slug}`, icon: 'edit_note', tone: 'pink', title: 'Free response', desc: 'Written questions with AI grading' },
    // Calculus AB is the only course with a mock exam (data/manifest.json).
    ...(slug === 'ap-calculus-ab' ? [{ id: 'exams', href: './exams.html', icon: 'timer', tone: 'red', title: 'Mock exams', desc: 'Full-length timed exams' }] : []),
  ]) + group('Learn', [
    { id: 'guides', tab: 'guides', icon: 'menu_book', tone: 'amber', title: 'Study guides', desc: 'Short guides with examples and tips' },
    ...(hasLessons(slug) ? [{ id: 'lessons', tab: 'lessons', icon: 'co_present', tone: 'orange', title: 'Lessons', desc: 'Step-by-step voiced lessons' }] : []),
    { id: 'flashcards', tab: 'flashcards', icon: 'style', tone: 'teal', title: 'Flashcards', desc: 'Key terms and skills for every subunit' },
    { id: 'cheatsheets', tab: 'cheatsheets', icon: 'summarize', tone: 'green', title: 'Cheatsheets', desc: 'One-page summaries for quick review' },
    { id: 'make', tab: 'make', icon: 'add_circle', tone: 'blue', title: 'Make your own', desc: 'Turn your notes into flashcards or a guide' },
  ]);
  const [topics, lessons] = await Promise.all([
    loadContent(slug),
    hasLessons(slug) ? fetch(`./data/${slug}/lessons/index.json`).then(r => r.json()).catch(() => null) : null,
    ensureBank(slug),
  ]);
  if (state.course !== slug) return;
  const count = (id, n, word) => {
    const el = $('allPanel').querySelector(`[data-res="${id}"] small`);
    if (el) el.textContent = n ? `${n} ${word}${n === 1 ? '' : 's'}` : 'Coming soon';
  };
  if (banks[slug]) count('questions', banks[slug].questions.length, 'question');
  if (lessons) count('lessons', lessons.lessons.length, 'lesson');
  count('guides', topics.filter(t => t.guide).length, 'study guide');
  count('flashcards', topics.reduce((n, t) => n + t.decks.length, 0), 'deck');
  count('cheatsheets', topics.filter(t => t.sheet).length, 'cheatsheet');
}
$('allPanel').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) goTab(b.dataset.tab); });

// ── Tabs ──
const panelId = t => t === 'all' ? 'allPanel' : t === 'questions' ? 'questionsPanel' : 'learnPanel';
function showTab(name) {
  leaveStudy();
  tab = name;
  $('courseTabs').querySelectorAll('[data-tab]').forEach(b => {
    const on = b.dataset.tab === name;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-selected', on);
    b.tabIndex = on ? 0 : -1;
    if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  ['allPanel', 'questionsPanel', 'learnPanel'].forEach(id => { $(id).hidden = id !== panelId(name); });
  $('learnPanel').setAttribute('aria-labelledby', `tab-${name}`);
  if (panelId(name) === 'learnPanel') showLearn(getCourse(state.course), name);
  renderPill();
}
// Replaces the hash without a hashchange, so the picked units stay and Back returns to the hub.
function goTab(name) {
  history.replaceState(null, '', `#${state.course}${name === 'all' ? '' : `/${name}`}`);
  tellSidebar();
  const dir = Math.sign(TABS.indexOf(name) - TABS.indexOf(tab));
  if (!dir) return showTab(name);
  const panelFor = t => $(panelId(t)), was = $(`tab-${tab}`).getBoundingClientRect();
  swap($('courseView'), panelFor(tab), () => { showTab(name); return panelFor(name); }, slide(dir));
  // The line under the tabs slides over from the old tab.
  const now = $(`tab-${name}`).getBoundingClientRect();
  if (!noMotion.matches) $(`tab-${name}`).animate({ transform: [`translateX(${was.left - now.left}px) scaleX(${was.width / now.width})`, 'none'] }, { duration: SLIDE_MS, easing: EASE, pseudoElement: '::after' });
}
$('courseTabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) goTab(b.dataset.tab); });
$('courseTabs').addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const tabs = tabsFor(state.course);
  goTab(tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length]);
  $(`tab-${tab}`).focus();
});
window.addEventListener('korahApTab', e => goTab(e.detail));

// Slides between the hub and a course. The bank loads behind it (see
// openCourse), so nothing waits. The first page load has nothing to slide from.
let shown = null, scrolls = {};  // the view on screen, and how far down the others were
// Tells the sidebar which Learn page is open; changing the address by code sends no event.
const tellSidebar = () => window.dispatchEvent(new Event('korahApRoute'));
function route() {
  tellSidebar();
  const { view, slug, topic, tab: hashTab } = readHash();
  const scroller = document.querySelector('.ap-page'), from = shown, show = $(VIEWS[view]);
  if (from === 'guide' && view === 'guide') return showGuide(getCourse(slug), topic);  // slides on its own
  const order = Object.keys(VIEWS), dir = from ? Math.sign(order.indexOf(view) - order.indexOf(from)) || 1 : 0;
  const update = () => {
    if (from) scrolls[from] = scroller.scrollTop;
    if (from === 'guide') leaveGuide();
    // Back/forward to another view while the popup is open closes it without counting as a skip.
    if (view !== 'hub' && classesDialog.open) { draft.routedAway = true; classesDialog.close(); }
    if (view !== 'course') { leaveStudy(); state.course = null; state.units = []; renderPill(); }
    order.forEach(v => { $(VIEWS[v]).hidden = v !== view; });
    if (view === 'hub') { maybeAutoOpen(); setsLearned().then(n => { $('hubLearned').textContent = n; }); }
    if (view === 'subjects') {
      $('subjectsCrumb').textContent = $('subjectsTitle').textContent = SUBJECT_PAGES[slug].title;
      $('subjectsDesc').textContent = SUBJECT_PAGES[slug].desc;
      $('subjectsList').innerHTML = COURSES.map(c => courseCard(c, `#${c.slug}/${slug}`)).join('');
    }
    if (view === 'course') {
      openCourse(slug);
      loadContent(slug);  // so the Learn tabs are ready to slide in
      $('tab-lessons').hidden = !hasLessons(slug);
      renderResources(slug);
      showTab(hashTab);
    }
    if (view === 'guide') showGuide(getCourse(slug), topic);
    if (from) scroller.scrollTop = dir < 0 ? scrolls[view] || 0 : 0;
    return show;
  };
  shown = view;
  if (from) { show.classList.remove('is-entering'); return swap(show.parentElement, $(VIEWS[from]), update, slide(dir)); }
  update();
  show.classList.add('is-entering');
}

// ── Events ──
$('unitList').addEventListener('click', e => {
  const course = getCourse(state.course);
  if (!course) return;
  if (e.target.closest('[data-select-all]')) state.units = state.units.length === course.units.length ? [] : course.units.map((_, i) => i + 1);
  else {
    const unit = Number(e.target.closest('[data-select-unit]')?.dataset.selectUnit);
    if (!unit) return;
    state.units = state.units.includes(unit) ? state.units.filter(u => u !== unit) : [...state.units, unit];
  }
  renderAll();
});
limitInput.addEventListener('input', () => {
  const parsed = Number(limitInput.value.trim());
  state.limit = Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  limitToggleLabel.textContent = state.limit !== null ? `Limit: ${state.limit}` : 'Question Limit';
  limitToggle.classList.toggle('is-set', state.limit !== null);
});
limitToggle.addEventListener('click', () => {
  const willOpen = !limitDropdown.classList.contains('is-open');
  limitDropdown.classList.toggle('is-open', willOpen);
  limitToggle.classList.toggle('is-open', willOpen);
  limitToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  if (willOpen) { closeMenus(); setTimeout(() => limitInput.focus(), 50); }
});
filtersToggle.addEventListener('click', () => {
  const willOpen = !filtersToggle.classList.contains('is-open');
  closeLimitMenu();
  if (willOpen) { filterRow.hidden = false; roll(filterRow); } else { closeMenus(); roll(filterRow, false, () => { filterRow.hidden = true; }); }
  filtersToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  filtersToggle.classList.toggle('is-open', willOpen);
});
filterRow.addEventListener('click', e => {
  if (e.target.closest('#resetFiltersBtn')) { Object.assign(state, { calculator: '', kind: '', completed: 'all', result: 'all' }); closeMenus(); renderAll(); return; }
  const option = e.target.closest('.sat-filter-option');
  if (option) {
    state[option.dataset.filter] = option.dataset.value;
    // A unit left with no matching questions cannot stay selected.
    state.units = state.units.filter(u => matching(state.course, [u]).length);
    closeMenus(); renderAll(); return;
  }
  const btn = e.target.closest('[data-filter-btn]');
  if (btn) {
    const dd = btn.closest('.sat-filter-dd'), willOpen = !dd.classList.contains('is-open');
    closeMenus();
    if (willOpen) { closeLimitMenu(); dd.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
  }
});
document.addEventListener('click', e => {
  if (!filterRow.contains(e.target) && !filtersToggle.contains(e.target)) closeMenus();
  if (!limitDropdown.contains(e.target)) closeLimitMenu();
});
$('practiceAllBtn').addEventListener('click', () => start([]));
hubPillRandomize.addEventListener('click', () => { state.random = !state.random; renderPill(); });
$('hubPillStart').addEventListener('click', () => start(state.units));

// A bare "#" link would be treated as a new page by page-transitions.js, so
// the breadcrumb clears the hash in place instead.
document.querySelectorAll('.ap-hub-crumb a').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  history.pushState(null, '', window.location.pathname + window.location.search);
  route();
}));

// Returning from the player via the back button restores this page from the
// back/forward cache, so re-read progress to refresh the unit rows.
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  COURSES.forEach(c => { progress[c.slug] = loadProgress(c.slug); });
  if (state.course && banks[state.course]) renderAll();
  renderStats();
});
window.addEventListener('hashchange', route);
COURSES.forEach(c => ensureBank(c.slug));
window.addEventListener('korahAPQuestionsReady', renderStats);
renderStats();
renderHub();
tickCountdown();
setInterval(tickCountdown, 1000);
route();
loadApClasses().then(data => { saved = data; renderCourses(); maybeAutoOpen(); });
