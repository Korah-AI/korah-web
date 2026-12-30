// AP hub: course tiles at "#", and the MCQ topic picker for a course at
// "#<course-slug>", which opens on All resources; the other tabs are at "#<course-slug>/<tab>". Courses, banks, and progress come from mcq-bank.js (see
// docs/ap-mcq-bank.md); the Start buttons hand the selection to mcq-player.html.
import { COURSES, getCourse, unitLabel, loadBank, loadSubunits, bankTopics, filterQuestions, loadProgress, saveProgress, playerUrl } from './mcq-bank.js';
import { loadApClasses, saveApClasses } from './ap-classes-store.js';
import { showLearn, leaveStudy, deckPick } from './ap-learn.js';
import { showGuide, leaveGuide } from './ap-guide.js';
import { loadContent, esc, icon } from './ap-learn-content.js';
import { EASE, SLIDE_MS, noMotion, slide, swap, roll, closeDialog } from './ap-motion.js';
import { LESSON_COURSES, LESSON_PILOTS } from './lesson-format.js';

const EXAM_START = new Date(2027, 4, 3);
const COURSE_ICONS = { 'ap-calculus-ab': 'calculate', 'ap-us-history': 'history_edu', 'ap-physics-1': 'speed', 'ap-biology': 'biotech', 'ap-physics-c-mechanics': 'bolt', 'ap-physics-2': 'waves', 'ap-psychology': 'psychology', 'ap-precalculus': 'functions', 'ap-chemistry': 'science', 'ap-environmental-science': 'eco', 'ap-us-government': 'account_balance' };

const $ = (id) => document.getElementById(id);
const SVG = (body, extra = '') => `<svg class="sat-ico ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ICONS = {
  calculator: SVG('<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8.01" y2="11"/><line x1="12" y1="11" x2="12.01" y2="11"/><line x1="16" y1="11" x2="16.01" y2="11"/><line x1="8" y1="16" x2="8.01" y2="16"/><line x1="12" y1="16" x2="12.01" y2="16"/><line x1="16" y1="16" x2="16.01" y2="16"/>'),
  status: SVG('<circle cx="12" cy="12" r="9"/><polyline points="8 12 11 15 16 9"/>'),
  kind: SVG('<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 1 7 7c0 2.4-1.2 4.5-3 5.7V17a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-2.3C6.2 13.5 5 11.4 5 9a7 7 0 0 1 7-7z"/>'),
  caret: SVG('<polyline points="6 9 12 15 18 9"/>', 'sat-caret'),
  check: SVG('<polyline points="20 6 9 17 4 12"/>', 'sat-filter-check'),
  order: SVG('<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>'),
  limit: SVG('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>'),
  reset: SVG('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'),
};
const FILTERS = [
  { key: 'calculator', label: 'Calculator', calculatorOnly: true, options: [{ value: '', label: 'All questions' }, { value: 'non-calculator', label: 'No calculator' }, { value: 'calculator', label: 'Calculator' }] },
  { key: 'kind', label: 'Question type', kindsOnly: true, options: [{ value: '', label: 'All questions' }, { value: 'conceptual', label: 'Conceptual' }, { value: 'quantitative', label: 'Calculation' }] },
  { key: 'status', label: 'Status', options: [{ value: '', label: 'All questions' }, { value: 'incomplete', label: 'Not completed' }, { value: 'completed', label: 'Completed' }, { value: 'correct', label: 'Correct' }, { value: 'incorrect', label: 'Incorrect' }] },
  { key: 'order', label: 'Order', options: [{ value: '', label: 'In order' }, { value: 'random', label: 'Random order' }] },
];

const banks = {};      // slug -> validated bank, or null when it failed to load
const progress = {};   // slug -> { questionId: chosenIndex }
const NO_FILTERS = { calculator: '', kind: '', status: '', order: '', limit: null };
const state = { course: null, topics: [], ...NO_FILTERS };  // topics: the picked ones, by key (see bankTopics)

const filterRow = $('filterRow'), hubPill = $('hubPill');

// "#ap-biology/flashcards" -> { slug, tab }. No tab, or an unknown one, means All resources.
const TABS = ['all', 'questions', 'tests', 'guides', 'lessons', 'flashcards', 'frqs', 'cheatsheets', 'make'];
let tab = 'all';
// Study materials with no content or saving yet (#124). They show blurred under a "Coming soon!" note.
// Take a name out of this list to open it.
const SOON = ['guides', 'flashcards', 'cheatsheets', 'make'];
// The words after the class name in the page title.
const TAB_TITLES = { all: 'study resources', questions: 'practice questions', tests: 'practice tests', frqs: 'free response', guides: 'study guides', lessons: 'lessons', flashcards: 'flashcards', cheatsheets: 'cheatsheets' };
// One page that lists every class, for each of these. Only the words change.
const SUBJECT_PAGES = {
  subjects: { title: 'AP subjects', desc: 'Every AP class on Korah. Pick one to see its study resources.' },
  questions: { title: 'Question bank', desc: 'Practice questions for every unit. Pick a class to start practicing.' },
  guides: { title: 'Study guides', desc: 'Short guides for every subunit, with examples and tips. Pick a class to start reading.' },
  lessons: { title: 'Lessons', desc: 'Short lessons that teach each subunit step by step. Pick a class to start learning.', },
  flashcards: { title: 'Flashcards', desc: 'Learn the key terms and skills for every subunit. Pick a class to start practicing.' },
  cheatsheets: { title: 'Cheatsheets', desc: 'One-page summaries of every subunit for quick review. Pick a class to see them.' },
};
const VIEWS = { hub: 'hubView', subjects: 'subjectsView', course: 'courseView', guide: 'guideView' };  // from the top level down
// The address: #subjects, #guides, #ap-biology, #ap-biology/flashcards or #ap-biology/guides/1.1
function readHash() {
  const [slug, name, topic] = location.hash.slice(1).split('/');
  const view = SUBJECT_PAGES[slug] ? 'subjects' : !getCourse(slug) ? 'hub' : name === 'guides' && topic && !SOON.includes(name) ? 'guide' : 'course';
  return { view, slug, topic, tab: tabsFor(slug).includes(name) ? name : 'all' };
}
// Courses without voiced lessons have no Lessons tab.
const hasLessons = slug => LESSON_COURSES.includes(slug) && !LESSON_PILOTS.includes(slug);
const tabsFor = slug => TABS.filter(t => t !== 'lessons' || hasLessons(slug));

const activeFilters = () => FILTERS.filter(f => (!f.calculatorOnly || getCourse(state.course)?.hasCalculator) && (!f.kindsOnly || getCourse(state.course)?.hasKinds));
const accClass = pct => (pct >= 60 ? 'is-good' : pct >= 35 ? 'is-mid' : 'is-low');
// The filters as mcq-bank.js and the player know them.
const session = topics => ({
  course: state.course, topics, calculator: state.calculator, kind: state.kind, limit: state.limit, random: state.order === 'random',
  completed: ['completed', 'incomplete'].includes(state.status) ? state.status : 'all',
  result: ['correct', 'incorrect'].includes(state.status) ? state.status : 'all',
});
const matching = (slug, topics = []) => banks[slug] ? filterQuestions(banks[slug], session(topics), progress[slug]) : [];

// ── Hub ──
function renderHub() {
  const hour = new Date().getHours();
  $('hubGreeting').textContent = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  $('hubName').textContent = localStorage.getItem('korah_first_name') || 'guest';
  $('hubExamTitle').textContent = `${EXAM_START.getFullYear()} exams start ${EXAM_START.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`;
  $('hubExamDate').textContent = EXAM_START.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

// ── My classes ──
// The student's picks and setup answers (ap-classes-store.js). Picked courses
// show under "My AP subjects"; with none picked, the hub shows every course.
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
        <div class="ap-hub-course-name">${c.name}<span class="ap-hub-course-meta">${c.subtopics ? `${c.subtopics} subtopics · ` : ''}${c.units.length} ${c.noun}s</span></div>
      </div>
      <span class="ap-hub-course-open">Open <span class="material-icons-round">chevron_right</span></span>
    </a>`;
function renderCourses() {
  const mine = saved.courses.map(getCourse).filter(Boolean);
  $('hubMineTitle').textContent = mine.length ? 'My AP subjects' : 'AP subjects';
  $('hubEditClasses').textContent = mine.length ? 'Edit classes' : 'Choose classes';
  $('hubMore').hidden = !mine.length || mine.length === COURSES.length;
  $('hubMine').innerHTML = (mine.length ? mine : COURSES).map(c => courseCard(c)).join('');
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
  // Safari does not focus a clicked button, so focus goes back by hand.
  const refocus = () => { if (!d?.routedAway) d?.opener?.focus(); };
  if (!d) return;
  if (d.done) return refocus();
  if (d.routedAway) { if (!d.editing) autoOpened = false; return; }  // first time, left for a course: open again on the hub
  if (d.editing) return refocus();
  const courses = d.step === 'ask' ? d.courses : [];
  saveApClasses({ courses, answers: answeredOnly(courses, d.answers) }).then(data => { saved = data; renderCourses(); refocus(); });
});
$('hubEditClasses').addEventListener('click', e => openClasses(e.currentTarget));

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

// ── Filters ──
const dropdown = (key, label, menu, attrs = '') => `
    <div class="sat-filter-dd" data-filter="${key}">
      <button class="sat-filter-btn" type="button" data-filter-btn="${key}" aria-haspopup="true" aria-expanded="false">${ICONS[key]}<span class="sat-filter-btn-label">${label}</span>${ICONS.caret}</button>
      <div class="sat-filter-menu"${attrs}>${menu}</div>
    </div>`;
function renderFilters() {
  filterRow.innerHTML = activeFilters().map(f => dropdown(f.key, f.label, f.options.map(o => `<button class="sat-filter-option" type="button" role="menuitemradio" data-filter="${f.key}" data-value="${o.value}"><span class="sat-filter-option-label">${o.label}</span>${ICONS.check}</button>`).join(''), ` role="menu" aria-label="${f.label}"`)).join('')
    + dropdown('limit', 'Limit', '<label class="ap-limit-label" for="limitInput">Number of questions</label><input id="limitInput" type="text" inputmode="numeric" class="sat-limit-input" autocomplete="off" placeholder="No limit">')
    + `<button id="resetFiltersBtn" class="sat-reset-filters" type="button" hidden>${ICONS.reset}<span>Reset</span></button>`;
}
// A dropdown that is set shows its choice in place of its name.
function updateFilterUI() {
  const show = (key, name, choice) => {
    const btn = filterRow.querySelector(`[data-filter-btn="${key}"]`);
    btn.querySelector('.sat-filter-btn-label').textContent = choice || name;
    btn.setAttribute('aria-label', choice ? `${name}: ${choice}` : name);
    btn.classList.toggle('is-active', !!choice);
  };
  activeFilters().forEach(f => {
    filterRow.querySelectorAll(`.sat-filter-option[data-filter="${f.key}"]`).forEach(opt => {
      opt.classList.toggle('is-selected', opt.dataset.value === state[f.key]);
      opt.setAttribute('aria-checked', opt.dataset.value === state[f.key]);
    });
    show(f.key, f.label, state[f.key] && f.options.find(o => o.value === state[f.key]).label);
  });
  show('limit', 'Limit', state.limit && `Limit: ${state.limit}`);
  $('resetFiltersBtn').hidden = !filterRow.querySelector('.is-active');
}
// Closes the filters and the three-dots menu in the tab bar.
function closeMenus() {
  $('courseView').querySelectorAll('.sat-filter-dd.is-open').forEach(dd => {
    dd.classList.remove('is-open');
    dd.querySelector('[data-filter-btn]').setAttribute('aria-expanded', 'false');
  });
}

// ── Topic picker ──
const closedUnits = new Set();
let topics = [];  // the course's topics that match the filters, with the student's results
function renderTopics() {
  const course = getCourse(state.course), done = progress[course.slug];
  const found = new Map(matching(course.slug).map(q => [q.id, q]));
  topics = bankTopics(banks[course.slug]).map(t => {
    const questions = t.ids.map(id => found.get(id)).filter(Boolean), checked = questions.filter(q => Number.isInteger(done[q.id]));
    return { ...t, total: questions.length, checked: checked.length, correct: checked.filter(q => done[q.id] === q.answer).length };
  }).filter(t => t.total);
  const row = t => {
    const accuracy = t.checked ? Math.round(t.correct / t.checked * 100) : null;
    return `<button class="ap-mcq-row" type="button" role="checkbox" data-topic="${t.key}">
      <span class="sat-check"></span><span class="ap-mcq-name">${esc(t.name)}</span>
      <span class="ap-mcq-progress" data-tip="${t.checked} completed · ${t.total - t.checked} unanswered (${t.total} total)"><span class="sat-progress-track"><span class="sat-progress-fill" style="width:${t.checked / t.total * 100}%"></span></span></span>
      <span class="ap-mcq-frac">${t.checked}/${t.total}</span>
      <span class="ap-mcq-acc">${accuracy === null ? '–' : `<span class="sat-acc-dot ${accClass(accuracy)}"></span>${accuracy}%`}</span>
    </button>`;
  };
  $('unitList').innerHTML = topics.length ? `<div class="ap-mcq-head"><span>Topic</span><span>Progress</span><span>Accuracy</span></div>${course.units.map((_, i) => {
    const unit = i + 1, rows = topics.filter(t => t.unit === unit), label = unitLabel(course, unit), open = !closedUnits.has(unit);
    return rows.length ? `<section class="ap-mcq-unit${open ? ' is-open' : ''}">
      <div class="ap-mcq-unit-head"><h2>${label}</h2><button class="ap-mcq-all" type="button" data-select-unit="${unit}"></button>
        <button class="ap-mcq-toggle" type="button" data-toggle-unit="${unit}" aria-expanded="${open}" aria-label="${label}">${icon('expand_more')}</button></div>
      <div class="ap-mcq-topics"${open ? '' : ' hidden'}>${rows.map(row).join('')}</div>
    </section>` : '';
  }).join('')}` : '';
  $('practiceAllDesc').textContent = topics.length ? `${topics.length} topic${topics.length === 1 ? '' : 's'} match${topics.length === 1 ? 'es' : ''} your filters.` : 'No questions match your filters. Reset them to see every topic.';
  $('practiceAllBtn').disabled = !topics.length;
  updatePicks();
}
const unitKeys = unit => topics.filter(t => t.unit === unit).map(t => t.key);
const allPicked = keys => keys.every(k => state.topics.includes(k));
// Marks the picked topics without redrawing the list, so focus stays where it was.
function updatePicks() {
  $('unitList').querySelectorAll('[data-topic]').forEach(b => {
    const on = state.topics.includes(b.dataset.topic);
    b.setAttribute('aria-checked', on);
    b.firstElementChild.classList.toggle('is-active', on);
  });
  $('unitList').querySelectorAll('[data-select-unit]').forEach(b => { b.textContent = allPicked(unitKeys(Number(b.dataset.selectUnit))) ? 'Clear all' : 'Select all'; });
  renderPill();
}
// The bar at the bottom: picked topics in the question bank, or picked decks in Flashcards.
function topicPick() {
  const n = state.topics.length;
  if (!n) return null;
  const count = matching(state.course, state.topics).length;
  return { label: `${n} topic${n === 1 ? '' : 's'} selected · ${count} question${count === 1 ? '' : 's'}`, start: () => start(state.topics) };
}
const currentPick = () => !state.course ? null : tab === 'questions' ? topicPick() : tab === 'flashcards' && !SOON.includes(tab) ? deckPick() : null;
function renderPill() {
  const pick = currentPick();
  hubPill.toggleAttribute('hidden', !pick);
  if (pick) $('hubPillCount').textContent = pick.label;
}
window.addEventListener('korahApPick', renderPill);
function renderSources(slug) {
  const bank = banks[slug];
  const html = bank ? Object.values(bank.sources).filter(s => /^https:\/\//.test(s.url))
    .map(s => `<p><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a> — ${esc(s.note)}</p>`).join('') : '';
  $('mcqSourceList').innerHTML = html;
  $('mcqSources').hidden = !html;
}
function renderAll() { updateFilterUI(); renderTopics(); }

async function openCourse(slug) {
  const course = getCourse(slug);
  Object.assign(state, { course: slug, topics: [], ...NO_FILTERS });
  closedUnits.clear();
  filterRow.innerHTML = '';
  $('crumbCourse').textContent = course.name;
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
function start(picked) {
  if (!state.course || !matching(state.course, picked).length) return;
  const url = playerUrl(session(picked));
  if (window.KorahTransitions?.go) window.KorahTransitions.go(url); else location.href = url;
}

// Loads a course's bank once; a failure is remembered as null so a tile does not retry.
const loading = {};
function ensureBank(slug) {
  progress[slug] = loadProgress(slug);
  return loading[slug] ||= loadBank(slug).then(bank => loadSubunits(bank)).then(bank => { banks[slug] = bank; }).catch(error => { console.error('[AP MCQ]', slug, error); banks[slug] = null; });
}

// ── All resources ──
// One tile per thing a course offers. Each switches to its tab.
// The pictures are flat shapes on a 72 by 72 grid, in one tone: .is-back is its dim shade,
// .is-cut is the tile's own colour, and everything else is the full tone.
const art = (tone, shapes) => `<svg class="ap-res-art tone-${tone}" viewBox="0 0 72 72" fill="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes}</svg>`;
const paper = '<rect class="is-back" x="18" y="13" width="32" height="44" rx="5"/><path class="is-line" d="M25 24h18M25 32h18M25 40h10"/>';
const badge = mark => `<circle class="is-ring" cx="49" cy="49" r="12"/>${mark}`;
const RES_ART = {
  questions: art('blue', '<rect class="is-back" x="16" y="17" width="30" height="38" rx="6" transform="rotate(-12 31 36)"/><rect class="is-ring" x="25" y="16" width="31" height="41" rx="6" transform="rotate(6 40 36)"/><path class="is-line is-cut" d="M36 31.5a5 5 0 1 1 7.4 4.4c-1.7 1-2.6 2-2.6 3.8M40.4 46v.1"/>'),
  tests: art('red', paper + badge('<path class="is-cut" d="m49 41.8 2.1 4.4 4.8.6-3.5 3.3.9 4.8-4.3-2.4-4.3 2.4.9-4.8-3.5-3.3 4.8-.6z"/>')),
  frqs: art('teal', paper + '<path class="is-ring" d="m36 54 1.6-7.2L52.8 31.6l5.6 5.6L43.2 52.4z"/>'),
  guides: art('amber', '<path d="M20 14h32a5 5 0 0 1 5 5v24L43 57H20a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5z"/><path class="is-back" d="M57 43H47a4 4 0 0 0-4 4v10z"/><path class="is-line is-cut" d="M24 25h24M24 33h24M24 41h11"/>'),
  lessons: art('orange', '<rect class="is-back" x="20" y="14" width="32" height="14" rx="5"/><rect class="is-ring" x="14" y="21" width="44" height="35" rx="6"/><path class="is-cut" d="M31.5 31.3v14.4a1.2 1.2 0 0 0 1.8 1l11.7-7.2a1.2 1.2 0 0 0 0-2l-11.7-7.2a1.2 1.2 0 0 0-1.8 1z"/>'),
  flashcards: art('pink', '<rect class="is-back" x="20" y="14" width="34" height="26" rx="5" transform="rotate(8 37 27)"/><rect class="is-ring" x="14" y="25" width="42" height="30" rx="6"/><path class="is-cut" d="M35 30.5c1.3 6 3.5 8.2 9.5 9.5-6 1.3-8.2 3.5-9.5 9.5-1.3-6-3.5-8.2-9.5-9.5 6-1.3 8.2-3.5 9.5-9.5z"/>'),
  cheatsheets: art('green', '<rect class="is-back" x="25" y="12" width="31" height="41" rx="6"/><rect class="is-ring" x="16" y="18" width="32" height="41" rx="6"/><path class="is-cut" d="M34.5 25 24.5 40.5h7L29.5 52l10-15.5h-7z"/>'),
  make: art('blue', paper + badge('<path class="is-line is-cut" d="M49 43.5v11M43.5 49h11"/>')),
};
const resourceTile = ({ id, title, desc }) => `<button class="ap-res" type="button" data-tab="${id}">
    ${RES_ART[id]}<span class="ap-res-text"><b>${title}</b><span>${desc}</span><small></small></span>
  </button>`;
// The mock exams listed in data/manifest.json, for every course.
let exams = null;
const loadExams = () => exams ??= fetch('./data/manifest.json').then(r => r.json()).then(m => m.exams).catch(() => []);
const duration = sec => [Math.floor(sec / 3600) && `${Math.floor(sec / 3600)} hr`, Math.round(sec % 3600 / 60) && `${Math.round(sec % 3600 / 60)} min`].filter(Boolean).join(' ');
async function renderTests(slug) {
  $('testsPanel').innerHTML = '';
  const list = (await loadExams()).filter(e => e.course === slug);
  if (state.course !== slug) return;
  $('testsPanel').innerHTML = list.length ? `<p class="ap-course-intro">Every test is the full multiple-choice section, with the same timing and calculator rules as the real exam.</p>
    <div class="ap-list">${list.map(e => `<div class="ap-list-row">
      <span class="ap-list-text"><b>${esc(e.title)}</b><span class="ap-test-meta">${icon('format_list_bulleted')}Multiple choice · ${e.questionCount} questions · ${duration(e.durationSec)}</span></span>
      <a class="ap-start" href="./exam.html?exam=${encodeURIComponent(e.id)}" aria-label="Start ${esc(e.title)}">Start${icon('chevron_right')}</a>
    </div>`).join('')}</div>` : '<p class="ap-course-intro">Practice tests for this class are coming soon.</p>';
}
// Free response questions, each with a link to its timer and grader (attempt.html).
// Signed-in students also see their latest score on the ones they have tried.
const frqs = {};
const loadFrqs = slug => frqs[slug] ??= fetch(`./data/${slug}/frqs.json`).then(r => r.json()).catch(() => []);
async function renderFrqs(slug) {
  $('frqsPanel').innerHTML = '';
  const [list, tried] = await Promise.all([loadFrqs(slug), window.KorahAPProgress?.getFrqAttemptCounts?.(slug).catch(() => null)]);
  if (state.course !== slug) return;
  const unit = slug === 'ap-us-history' ? 'SAQ' : 'FRQ';
  $('frqsPanel').innerHTML = list.length ? `<p class="ap-course-intro">Answer by hand or by typing, then get point-by-point feedback against the rubric.</p>
    <div class="ap-list">${list.map(f => {
      const last = tried?.get(f.id), points = f.parts.reduce((n, p) => n + p.rubricPoints.length, 0);
      return `<div class="ap-list-row">
        <span class="ap-list-text"><b>${esc(f.title)}</b><span>${esc(f.topic)}</span>
          <span>${f.modeledOn ? 'Modeled on ' : ''}${f.year} ${unit} ${f.questionNumber} · ${points} points · ${f.timeAllottedMin} min${getCourse(slug).hasCalculator ? ` · ${f.calculatorAllowed ? 'Calculator' : 'No calculator'}` : ''}${last ? ` · <b>Last score ${last.lastScore}/${last.totalPoints}</b>` : ''}</span></span>
        <a class="ap-start" href="./attempt.html?course=${slug}&frq=${encodeURIComponent(f.id)}" aria-label="Start ${esc(f.title)}">Start${icon('chevron_right')}</a>
      </div>`;
    }).join('')}</div>` : '<p class="ap-course-intro">Free response questions for this class are coming soon.</p>';
}
window.addEventListener('korahAPProgressReady', () => { if (state.course) renderFrqs(state.course); });
const soonNote = '<div class="ap-soon-note"><b>Coming soon!</b><span>We are still writing the study guides, flashcards and cheatsheets.</span></div>';
async function renderResources(slug) {
  const grid = (rows, attrs = '') => rows.length ? `<div class="ap-res-grid"${attrs}>${rows.map(resourceTile).join('')}</div>` : '';
  const group = (name, rows) => {
    const soon = rows.filter(r => SOON.includes(r.id));
    return `<h2>${name}</h2>${grid(rows.filter(r => !SOON.includes(r.id)))}${soon.length ? `<div class="ap-soon">${grid(soon, ' inert')}${soonNote}</div>` : ''}`;
  };
  $('allPanel').innerHTML = group('Practice', [
    { id: 'questions', title: 'Question bank', desc: 'Multiple choice practice by topic' },
    { id: 'tests', title: 'Practice tests', desc: 'Timed multiple-choice exams' },
    { id: 'frqs', title: 'Free response', desc: 'Written questions with AI grading' },
  ]) + group('Learn', [
    { id: 'guides', title: 'Study guides', desc: 'Short guides with examples and tips' },
    ...(hasLessons(slug) ? [{ id: 'lessons', title: 'Lessons', desc: 'Step-by-step voiced lessons' }] : []),
    { id: 'flashcards', title: 'Flashcards', desc: 'Key terms and skills for every subunit' },
    { id: 'cheatsheets', title: 'Cheatsheets', desc: 'One-page summaries for quick review' },
    { id: 'make', title: 'Make your own', desc: 'Turn your notes into flashcards or a guide' },
  ]);
  const [subunits, exams, frqList, lessons] = await Promise.all([
    loadContent(slug),
    loadExams(),
    loadFrqs(slug),
    hasLessons(slug) ? fetch(`./data/${slug}/lessons/index.json`).then(r => r.json()).catch(() => null) : null,
    ensureBank(slug),
  ]);
  if (state.course !== slug) return;
  const count = (id, n, word) => {
    const el = $('allPanel').querySelector(`[data-tab="${id}"] small`);
    if (el && !SOON.includes(id)) el.textContent = n ? `${n} ${word}${n === 1 ? '' : 's'}` : 'Coming soon';
  };
  if (banks[slug]) count('questions', banks[slug].questions.length, 'question');
  count('tests', exams.filter(e => e.course === slug).length, 'test');
  count('frqs', frqList.length, 'question');
  if (lessons) count('lessons', lessons.lessons.length, 'lesson');
  count('guides', subunits.filter(t => t.guide).length, 'study guide');
  count('flashcards', subunits.reduce((n, t) => n + t.decks.length, 0), 'deck');
  count('cheatsheets', subunits.filter(t => t.sheet).length, 'cheatsheet');
}
$('allPanel').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) goTab(b.dataset.tab); });

// ── Tabs ──
// The blurred page behind a locked tab: the class's real units, with nothing to open.
function renderSoon(course) {
  $('soonPanel').innerHTML = `<div class="ap-units" inert>${course.units.map((_, i) => `<div class="ap-hub-unit-row"><span class="ap-hub-unit-main"><span class="ap-hub-unit-title">${unitLabel(course, i + 1)}</span>${icon('expand_more')}</span></div>`).join('')}</div>${soonNote}`;
}
const panelId = t => SOON.includes(t) ? 'soonPanel' : ({ all: 'allPanel', questions: 'questionsPanel', tests: 'testsPanel', frqs: 'frqsPanel' }[t] || 'learnPanel');
// Free response, Cheatsheets and Make your own are in the three-dots menu, so its button stands for them in the bar.
const tabButton = t => $(`tab-${t}`).closest('.ap-tab-more') ? $('moreTabs') : $(`tab-${t}`);
function showTab(name) {
  leaveStudy();
  tab = name;
  closeMenus();
  $('courseTitle').textContent = [getCourse(state.course).name, TAB_TITLES[name]].filter(Boolean).join(' ');
  $('moreTabs').classList.toggle('is-on', tabButton(name) === $('moreTabs'));
  $('courseTabs').querySelectorAll('.sat-filter-option').forEach(b => {
    b.classList.toggle('is-selected', b.dataset.tab === name);
    b.setAttribute('aria-checked', b.dataset.tab === name);
  });
  $('courseTabs').querySelectorAll('[role="tab"]').forEach(b => {
    const on = b.dataset.tab === name;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-selected', on);
    b.tabIndex = on ? 0 : -1;
    if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  if (tabButton(name) === $('moreTabs')) $('tab-all').tabIndex = 0;  // keeps the tabs reachable with the Tab key
  ['allPanel', 'questionsPanel', 'testsPanel', 'frqsPanel', 'learnPanel', 'soonPanel'].forEach(id => { $(id).hidden = id !== panelId(name); });
  $('learnPanel').setAttribute('aria-labelledby', `tab-${name}`);
  $('soonPanel').setAttribute('aria-labelledby', `tab-${name}`);
  if (panelId(name) === 'learnPanel') showLearn(getCourse(state.course), name);
  renderPill();
}
// Replaces the hash without a hashchange, so the picked topics stay and Back returns to the hub.
function goTab(name) {
  history.replaceState(null, '', `#${state.course}${name === 'all' ? '' : `/${name}`}`);
  tellSidebar();
  const dir = Math.sign(TABS.indexOf(name) - TABS.indexOf(tab));
  if (!dir) return showTab(name);
  const panelFor = t => $(panelId(t)), was = tabButton(tab).getBoundingClientRect();
  swap($('courseView'), panelFor(tab), () => { showTab(name); return panelFor(name); }, slide(dir));
  // The line under the tabs slides over from the old tab.
  const now = tabButton(name).getBoundingClientRect();
  if (!noMotion.matches) tabButton(name).animate({ transform: [`translateX(${was.left - now.left}px) scaleX(${was.width / now.width})`, 'none'] }, { duration: SLIDE_MS, easing: EASE, pseudoElement: '::after' });
}
$('courseTabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) goTab(b.dataset.tab); });
$('courseTabs').addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const tabs = tabsFor(state.course);
  goTab(tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length]);
  tabButton(tab).focus();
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
    if (view !== 'course') { leaveStudy(); state.course = null; state.topics = []; renderPill(); }
    order.forEach(v => { $(VIEWS[v]).hidden = v !== view; });
    if (view === 'hub') maybeAutoOpen();
    if (view === 'subjects') {
      $('subjectsCrumb').textContent = $('subjectsTitle').textContent = SUBJECT_PAGES[slug].title;
      $('subjectsDesc').textContent = SUBJECT_PAGES[slug].desc;
      $('subjectsList').innerHTML = COURSES.map(c => courseCard(c, slug === 'subjects' ? undefined : `#${c.slug}/${slug}`)).join('');
      const soon = SOON.includes(slug);
      $('subjectsList').inert = soon;
      $('subjectsWrap').classList.toggle('ap-soon', soon);
      $('subjectsWrap').querySelector('.ap-soon-note')?.remove();
      if (soon) $('subjectsWrap').insertAdjacentHTML('beforeend', soonNote);
    }
    if (view === 'course') {
      openCourse(slug);
      loadContent(slug);  // so the Learn tabs are ready to slide in
      $('tab-lessons').hidden = !hasLessons(slug);
      renderResources(slug);
      renderSoon(getCourse(slug));
      renderTests(slug);
      renderFrqs(slug);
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
  const topic = e.target.closest('[data-topic]')?.dataset.topic, all = e.target.closest('[data-select-unit]'), toggleUnit = e.target.closest('[data-toggle-unit]');
  if (topic) state.topics = state.topics.includes(topic) ? state.topics.filter(k => k !== topic) : [...state.topics, topic];
  if (all) {
    const keys = unitKeys(Number(all.dataset.selectUnit)), rest = state.topics.filter(k => !keys.includes(k));
    state.topics = allPicked(keys) ? rest : [...rest, ...keys];
  }
  if (toggleUnit) {
    const unit = Number(toggleUnit.dataset.toggleUnit), box = toggleUnit.closest('.ap-mcq-unit'), list = box.querySelector('.ap-mcq-topics'), open = closedUnits.delete(unit);
    if (!open) closedUnits.add(unit);
    box.classList.toggle('is-open', open);
    toggleUnit.setAttribute('aria-expanded', open);
    if (open) { list.hidden = false; roll(list); } else roll(list, false, () => { list.hidden = true; });
    return;
  }
  updatePicks();
});
filterRow.addEventListener('input', e => {
  const parsed = Number(e.target.value.trim());
  state.limit = Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  updateFilterUI();
});
filterRow.addEventListener('click', e => {
  const option = e.target.closest('.sat-filter-option');
  if (e.target.closest('#resetFiltersBtn')) { Object.assign(state, NO_FILTERS); $('limitInput').value = ''; }
  else if (option) state[option.dataset.filter] = option.dataset.value;
  else return;
  // A topic left with no matching questions cannot stay picked.
  state.topics = state.topics.filter(k => matching(state.course, [k]).length);
  closeMenus();
  renderAll();
});
$('courseView').addEventListener('click', e => {
  const btn = e.target.closest('[data-filter-btn]');
  if (!btn) return;
  const dd = btn.closest('.sat-filter-dd'), willOpen = !dd.classList.contains('is-open');
  closeMenus();
  dd.classList.toggle('is-open', willOpen);
  btn.setAttribute('aria-expanded', willOpen);
  if (willOpen) dd.querySelector('input')?.focus();
});
document.addEventListener('click', e => { if (!e.target.closest('.sat-filter-dd')) closeMenus(); });
$('practiceAllBtn').addEventListener('click', () => start([]));
$('hubPillStart').addEventListener('click', () => currentPick()?.start());

// A bare "#" link would be treated as a new page by page-transitions.js, so
// the breadcrumb clears the hash in place instead.
document.querySelectorAll('.ap-hub-crumb a').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  history.pushState(null, '', window.location.pathname + window.location.search);
  route();
}));

// Returning from the player via the back button restores this page from the
// back/forward cache, so re-read progress to refresh the topic rows.
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  COURSES.forEach(c => { progress[c.slug] = loadProgress(c.slug); });
  if (state.course && banks[state.course]) renderAll();
  if (state.course) renderFrqs(state.course);
  renderStats();
});
window.addEventListener('hashchange', route);
COURSES.forEach(c => ensureBank(c.slug));
window.addEventListener('korahAPQuestionsReady', renderStats);
renderStats();
renderHub();
route();
loadApClasses().then(data => { saved = data; renderCourses(); maybeAutoOpen(); });
