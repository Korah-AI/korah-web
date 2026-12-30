// The Learn tabs on the AP course page: Lessons, Study guides, Flashcards, Cheatsheets and
// Make your own. ap-home.js owns the tab bar and calls showLearn(course, tab).
// Frontend only: nothing here calls an API. Sets are saved by ap-sets-store.js.
import { unitLabel } from './mcq-bank.js';
import { loadApSets, saveApSets, loadApDone, saveApDone } from './ap-sets-store.js';
import { loadContent, esc, icon, rich, typeset, blocks } from './ap-learn-content.js';
import { formatTime } from './ap-time.js';
import { loadLessons } from './lesson-catalog.js';
import { noMotion, slide, swap, roll, closeDialog } from './ap-motion.js';

const TYPES = {
  cards: { tab: 'flashcards', name: 'Flashcards', one: 'flashcard set', icon: 'style' },
  guide: { tab: 'guides', name: 'Study guide', one: 'study guide', icon: 'menu_book' },
};
const MAX_FILE = 500000; // bytes

const panel = document.getElementById('learnPanel');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

let sets = [];
let topics = [], done = {};  // Korah's subunits for this course, and the student's progress on them
let lessons = [];        // the course's lessons with the student's progress, for the Lessons tab
let picked = new Set();  // unit numbers ticked in Flashcards, to study their decks together
let course = null, tab = '';
let open = new Set();   // expanded unit numbers
let form = null;        // the Make your own form: { id, type, unit, title, text, hint }
let asking = '';        // id of the set waiting for a delete confirmation
let focusNext = '';      // what to focus once the next tab is drawn
let study = null;       // the open set: { set, cards, queue, flipped, done, ms, since }, see startStudy()
const ready = loadApSets().then(list => { sets = list; });

const blankForm = (type = 'cards', unit = 0) => ({ id: '', type, unit, title: '', text: '', hint: '' });
const shortUnit = unit => unit ? `${course.noun[0].toUpperCase()}${course.noun.slice(1)} ${unit + (course.unitOffset || 0)}` : `All ${course.noun}s`;

// ── Turning a student's text into cards or sections ──
// One card per line: a term, then a tab, " - ", ": " or a comma, then the definition.
export function parseCards(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const cards = lines.map(line => {
    const quoted = line.match(/^"((?:[^"]|"")*)"\s*,\s*(.+)$/);
    if (quoted) return { front: quoted[1].replace(/""/g, '"').trim(), back: quoted[2].replace(/^"(.*)"$/, '$1').replace(/""/g, '"').trim() };
    const cut = line.match(/\t/) || line.match(/\s[-–—]\s|:\s|,/);
    return cut ? { front: line.slice(0, cut.index).trim(), back: line.slice(cut.index + cut[0].length).trim() } : null;
  }).filter(c => c && c.front && c.back);
  return { cards, skipped: lines.length - cards.length };
}
// A line that starts with # begins a new section.
export function parseGuide(text) {
  const sections = [];
  text.split(/\r?\n/).forEach(line => {
    const heading = line.match(/^#+\s+(.+)/);
    if (heading) sections.push({ title: heading[1].trim(), body: [] });
    else if (line.trim()) {
      if (!sections.length) sections.push({ title: '', body: [] });
      sections.at(-1).body.push(line.trim());
    }
  });
  return sections;
}
const countLabel = s => s.type === 'cards' ? plural(parseCards(s.text).cards.length, 'card') : plural(parseGuide(s.text).length, 'section');

// ── Study guides and Flashcards: one template, only the words change ──
function setRow(s) {
  if (asking === s.id) return `
    <div class="ap-learn-set" role="group" aria-label="Delete ${esc(s.title)}">
      <span class="ap-learn-set-name">Delete "${esc(s.title)}"? You can't undo this.</span>
      <button class="ap-cls-btn ghost" type="button" data-do="keep" data-id="${esc(s.id)}">Keep</button>
      <button class="ap-cls-btn danger" type="button" data-do="delete" data-id="${esc(s.id)}">Delete</button>
    </div>`;
  return `
    <div class="ap-learn-set">
      <button class="ap-learn-set-name" type="button" data-do="study" data-id="${esc(s.id)}">${icon(TYPES[s.type].icon)}<span>${esc(s.title)}<small>${countLabel(s)}${s.seconds ? ` · ${formatTime(s.seconds)} studied` : ''}${s.learned ? ' · Learned' : ''}</small></span></button>
      <button class="ap-cls-btn ghost" type="button" data-do="edit" data-id="${esc(s.id)}" aria-label="Edit ${esc(s.title)}">${icon('edit')}Edit</button>
      <button class="ap-cls-btn ghost" type="button" data-do="ask" data-id="${esc(s.id)}" aria-label="Delete ${esc(s.title)}">${icon('delete')}Delete</button>
    </div>`;
}
// Korah's own content: a guide or some decks per subunit.
const deckSet = d => { const id = `${course.slug}/cards/${d.id}`; return { id, korah: true, type: 'cards', title: d.title, cards: d.cards, ...done[id] }; };
const findSet = id => sets.find(s => s.id === id) || topics.flatMap(t => t.decks).map(deckSet).find(s => s.id === id);
const ring = pct => `<span class="ap-ring" style="--done: ${pct}%" role="img" aria-label="${pct}% done"></span>`;
const lessonRow = l => `<div class="ap-learn-set"><a class="ap-learn-set-name" href="./lesson.html?course=${course.slug}&lesson=${esc(l.slug)}"${window.KorahLessonProgress ? '' : ' data-requires-auth'}>${ring(l.pct)}<span>${esc(l.topic)} ${rich(l.title)}<small>${l.minutes} min · ${plural(l.checks, 'check')} · ${l.voiced ? 'Narrated' : 'Captions'}${l.finished ? ' · Finished' : ''}</small></span></a></div>`;
function topicRows(t, type) {
  const name = `${esc(t.topic)} ${rich(t.title)}`, sample = t.sample ? ' · Sample' : '';
  const row = (tag, attrs, title, small) => `<div class="ap-learn-set"><${tag} class="ap-learn-set-name" ${attrs}><span>${title}<small>${small}</small></span></${tag}></div>`;
  if (type === 'guide' && t.guide) return row('a', `href="#${course.slug}/guides/${esc(t.topic)}"`, name, `${plural(t.guide.sections.length, 'section')}${done[`${course.slug}/guide/${t.topic}`]?.learned ? ' · Finished' : ''}${sample}`);
  if (type === 'cards' && t.decks.length) return t.decks.map(deckSet).map(s => row('button', `type="button" data-do="study" data-id="${esc(s.id)}"`, rich(s.title), `${name} · ${plural(s.cards.length, 'card')}${s.seconds ? ` · ${formatTime(s.seconds)} studied` : ''}${s.learned ? ' · Learned' : ''}${sample}`)).join('');
  return `<p class="ap-learn-soon"><span>${name}</span>Coming soon</p>`;
}
// One row per unit that rolls open. type is 'guide', 'cards' or 'lesson'.
function unitsView(type) {
  const T = TYPES[type];  // lessons have none: students can't make them
  const mine = sets.filter(s => s.course === course.slug && s.type === type);
  const row = unit => {
    const items = mine.filter(s => s.unit === unit), subs = topics.filter(t => t.unit === unit), on = open.has(unit);
    const taught = type === 'lesson' ? lessons.filter(l => l.unit === unit) : [];
    const title = unit ? unitLabel(course, unit) : `All ${course.noun}s`;
    const total = type === 'cards' ? unitDecks(unit).length : type === 'lesson' ? taught.length : items.length + subs.filter(t => t.guide).length;
    const count = total ? plural(total, { cards: 'deck', guide: 'guide', lesson: 'lesson' }[type]) : 'Coming soon';
    const ticked = picked.has(unit);
    const lead = type === 'lesson' ? ring(Math.round(taught.filter(l => l.finished).length / (total || 1) * 100))
      : type === 'cards' ? `<button class="sat-check${ticked ? ' is-active' : ''}" type="button" role="checkbox" aria-checked="${ticked}" aria-label="Select ${title}" data-do="pick" data-id="${unit}"${total ? '' : ' disabled'}></button>` : '';
    return `<div class="ap-hub-unit${on ? ' is-open' : ''}">
      <div class="ap-hub-unit-row">${lead}<button class="ap-hub-unit-main" type="button" data-do="unit" data-id="${unit}" aria-expanded="${on}">
        <span class="ap-hub-unit-title">${title}${type === 'cards' ? '' : `<small>${subs.length ? `<span>${plural(subs.length, 'subunit')}</span>` : ''}<span>${count}</span></small>`}</span>
        ${type === 'cards' ? `<span class="ap-learn-count">${count}</span>` : ''}
        <span class="material-icons-round ap-learn-caret" aria-hidden="true">expand_more</span>
      </button></div>
      ${on ? `<div class="ap-learn-unit-body">
        ${type === 'lesson' ? taught.map(lessonRow).join('') : `${subs.map(t => topicRows(t, type)).join('')}
        ${subs.length && items.length ? '<h3>Made by you</h3>' : ''}${items.map(setRow).join('') || (subs.length ? '' : `<p class="ap-learn-note">No ${T.one}s for this ${unit ? course.noun : 'class'} yet.</p>`)}
        <button class="ap-cls-btn ghost" type="button" data-do="new" data-id="${type}|${unit}">${icon('add')}Make a ${T.one}</button>`}
      </div>` : ''}
    </div>`;
  };
  return `<div class="ap-units">${course.units.map((_, i) => row(i + 1)).join('')}${mine.some(s => !s.unit) ? row(0) : ''}</div>`;
}

// ── Studying the decks of the ticked units together ──
const cardsOf = s => s.cards || (s.type === 'cards' ? parseCards(s.text).cards : []);
const unitDecks = unit => [...topics.filter(t => t.unit === unit).flatMap(t => t.decks).map(deckSet), ...sets.filter(s => s.course === course.slug && s.type === 'cards' && s.unit === unit)];
// What the bar at the bottom of the page shows while units are ticked (ap-home.js draws it).
export function deckPick() {
  if (study || !picked.size) return null;
  const parts = [...picked].sort((a, b) => a - b).flatMap(unitDecks), cards = parts.flatMap(p => cardsOf(p).map(c => ({ ...c, from: p.id })));
  if (!cards.length) return null;
  const name = plural(parts.length, 'deck');
  return {
    label: `${name} selected · ${plural(cards.length, 'card')}`,
    start: () => { picked.clear(); openSet(parts.length === 1 ? parts[0] : { id: 'mix', korah: true, type: 'cards', title: name, parts, cards }); },
  };
}

// ── Cheatsheets: a grid of small pages per unit; clicking one opens it full size ──
// The small page and the big one are the same HTML. Its sizes are in em, so it scales with the text.
const sheetDialog = document.getElementById('sheetDialog');
const sheetPage = t => `<div class="ap-sheet"><p class="ap-sheet-title"><small>${course.name}</small>${esc(t.topic)} ${rich(t.sheet.title)}</p><div class="ap-sheet-cols">${t.sheet.sections.map(s => `<section><h2>${rich(s.title)}</h2>${blocks(s.blocks)}</section>`).join('')}</div></div>`;
function sheetsView() {
  const card = t => {
    const name = `<span class="ap-sheet-name">${esc(t.topic)} ${rich(t.title)}${t.sheet && t.sample ? '<small>Sample</small>' : ''}</span>`;
    return t.sheet ? `<button class="ap-sheet-card" type="button" data-do="sheet" data-id="${esc(t.topic)}" aria-label="${esc(t.topic)} ${esc(t.title)}"><span class="ap-sheet-thumb" inert>${sheetPage(t)}</span>${name}</button>`
      : `<div class="ap-sheet-card"><span class="ap-sheet-thumb is-empty">Coming soon</span>${name}</div>`;
  };
  return `<div class="ap-sheets">${course.units.map((_, i) => {
    const subs = topics.filter(t => t.unit === i + 1);
    return `<section><h3>${unitLabel(course, i + 1)}</h3>${subs.some(t => t.sheet) ? `<div class="ap-sheet-grid">${subs.map(card).join('')}</div>` : `<p class="ap-learn-note">Cheatsheets for this ${course.noun} are coming soon.</p>`}</section>`;
  }).join('')}</div>`;
}
sheetDialog.addEventListener('click', e => { if (e.target === sheetDialog || e.target.closest('[data-close]')) closeDialog(sheetDialog); });
sheetDialog.addEventListener('cancel', e => { e.preventDefault(); closeDialog(sheetDialog); });

// ── Make your own ──
const chips = (key, options) => options.map(([value, label]) => {
  const on = form[key] === value;
  return `<button class="ap-cls-chip${on ? ' is-on' : ''}" type="button" data-do="set" data-id="${key}|${value}" aria-pressed="${on}">${label}</button>`;
}).join('');
function textStatus() {
  if (!form.text.trim()) return form.type === 'cards' ? 'One card per line, like: mitosis - cell division that makes two identical cells' : 'Start a line with # to begin a new section.';
  if (form.type === 'guide') return `${plural(parseGuide(form.text).length, 'section')} found.`;
  const { cards, skipped } = parseCards(form.text);
  return `${plural(cards.length, 'card')} found.${skipped ? ` ${plural(skipped, 'line')} skipped: put a dash, colon or comma between the term and the definition.` : ''}`;
}
function makeView() {
  const mine = sets.filter(s => s.course === course.slug);
  return `<form id="learnForm" class="ap-learn-form" novalidate>
      <div class="ap-cls-q" role="group" aria-label="What do you want to make?"><h3>What do you want to make?</h3><div class="ap-cls-chips">${chips('type', Object.entries(TYPES).map(([k, t]) => [k, t.name]))}</div></div>
      <div class="ap-cls-q"><h3><label for="learnTitle">Title</label></h3><input class="ap-learn-input" id="learnTitle" type="text" maxlength="80" autocomplete="off" placeholder="Unit 1 review" value="${esc(form.title)}"></div>
      <div class="ap-cls-q" role="group" aria-label="What is it for?"><h3>What is it for?</h3><div class="ap-cls-chips">${chips('unit', [0, ...course.units.map((_, i) => i + 1)].map(u => [u, shortUnit(u)]))}</div></div>
      <div class="ap-cls-q"><h3><label for="learnText">Your notes</label></h3>
        <label class="ap-learn-drop" id="learnDrop">${icon('upload_file')}<span><b>Upload a file</b> or drop it here</span><small>Text files: .txt, .md or .csv</small><input id="learnFile" type="file" accept=".txt,.md,.csv,.tsv"></label>
        <textarea class="ap-learn-input" id="learnText" rows="8" placeholder="Or type or paste your notes here" aria-describedby="learnStatus">${esc(form.text)}</textarea>
        <p class="ap-learn-note" id="learnStatus" aria-live="polite">${esc(textStatus())}</p>
      </div>
      ${form.hint ? `<p class="ap-cls-hint" role="alert">${esc(form.hint)}</p>` : ''}
      <div class="ap-learn-actions">${form.id ? '<button class="ap-cls-btn ghost" type="button" data-do="cancel">Cancel</button>' : ''}<button class="ap-cls-btn" type="submit" data-do="submit">${form.id ? 'Save changes' : 'Create'}</button></div>
    </form>
    <div class="ap-learn-mine"><h3>Made by you</h3>${mine.map(setRow).join('') || '<p class="ap-learn-note">Your flashcards and study guides for this class will show up here.</p>'}</div>`;
}

// ── Studying a set ──
// Cards wait in a queue. "I know it" takes a card out; "Not yet" sends it to the
// back, so it keeps coming around until the student knows it.
function startStudy(set, cards = []) {
  study = { set, cards: cards.map(({ front, back, from }) => ({ front, back, from, ms: 0, tries: 0, known: false })), flipped: false, done: false, ms: 0, since: Date.now() };
  study.queue = [...study.cards];
}
// Adds the time since the last call to the set, and to the card on screen.
function clock() {
  if (!study || study.done) return;
  const now = Date.now(), ms = study.since ? now - study.since : 0;
  study.ms += ms;
  if (study.queue[0]) study.queue[0].ms += ms;
  study.since = document.hidden ? 0 : now;  // time in another browser tab does not count
}
document.addEventListener('visibilitychange', clock);

// Adds the study time not saved yet to the set. extra: other fields to change with it.
let saving = null;
function saveTime(extra = {}) {
  clock();
  if (study.set.parts) return saving = saveParts(extra);
  const { set, ms, savedMs = 0 } = study;
  study.savedMs = ms;
  study.before ??= done[set.id]?.seconds || 0;  // a Korah deck: the time from earlier visits
  saving = set.korah ? saveApDone(set.id, { seconds: Math.round(study.before + ms / 1000), ...extra }).then(async ok => { done = await loadApDone(); return ok; }) : commit(sets.map(s => s.id === set.id ? { ...s, seconds: Math.round((s.seconds || 0) + (ms - savedMs) / 1000), ...extra } : s), () => {});
  return saving;
}
// Several decks studied together: each one gets the time spent on its own cards.
async function saveParts(extra) {
  const changes = study.set.parts.map(p => {
    const ms = study.cards.filter(c => c.from === p.id).reduce((n, c) => n + c.ms, 0);
    return { id: p.id, korah: p.korah, fields: { seconds: Math.round((findSet(p.id)?.seconds || 0) + ms / 1000), ...extra } };
  });
  for (const c of changes.filter(c => c.korah)) await saveApDone(c.id, c.fields);
  done = await loadApDone();
  const own = changes.filter(c => !c.korah);
  return !own.length || commit(sets.map(s => ({ ...s, ...own.find(c => c.id === s.id)?.fields })), () => {});
}
// Closes the open set, keeping its time. ap-home.js calls this when the tab or page changes.
export function leaveStudy() {
  if (study && !study.done) saveTime();
  study = null;
  if (sheetDialog.open) sheetDialog.close();
}

async function endStudy() {
  const passed = study.cards.every(c => c.known) && !study.partial;  // true for guides, which have no cards
  const saved = saveTime(passed ? { learned: Date.now() } : {});
  screen(1, () => { study.done = true; render('#learnStudyTitle'); });
  await saved;
}

const cardText = text => study.set.korah ? rich(text) : esc(text);
const stat = (value, label) => `<div><b>${value}</b>${label}</div>`;
function resultsView() {
  const { set, cards, ms } = study;
  if (set.type === 'guide') return `<div class="ap-learn-score">${stat(formatTime(ms / 1000), 'time spent')}${stat(parseGuide(set.text).length, 'sections read')}</div>
    <div class="ap-learn-actions"><button class="ap-cls-btn ghost" type="button" data-do="restart">Read again</button><button class="ap-cls-btn" type="button" data-do="exit">Done</button></div>`;
  const seen = cards.filter(c => c.tries), known = cards.filter(c => c.known), tricky = cards.filter(c => c.tries > 1 || (c.tries && !c.known));
  const note = c => !c.known ? 'Not yet' : c.tries === 1 ? 'First try' : `${c.tries} tries`;
  return `<div class="ap-learn-score">${stat(`${known.length}/${cards.length}`, 'cards known')}${stat(formatTime(ms / 1000), 'time spent')}${stat(formatTime(ms / 1000 / Math.max(1, seen.length)), 'per card')}${stat(seen.filter(c => c.known && c.tries === 1).length, 'known first try')}</div>
    <div class="ap-learn-mine"><h3>Time on each card</h3>${[...seen].sort((a, b) => b.ms - a.ms).map(c => `<div class="ap-learn-missed ap-learn-timed"><b>${cardText(c.front)}</b><span>${note(c)}</span><span>${formatTime(c.ms / 1000)}</span></div>`).join('')}</div>
    <div class="ap-learn-actions"><button class="ap-cls-btn ghost" type="button" data-do="restart">Start over</button>${tricky.length ? '<button class="ap-cls-btn ghost" type="button" data-do="tricky">Practice tricky cards</button>' : ''}<button class="ap-cls-btn" type="button" data-do="exit">Done</button></div>`;
}
function studyView() {
  const { set, cards, queue, flipped, done } = study;
  const head = `<div class="ap-learn-head"><button class="ap-cls-btn ghost" type="button" data-do="exit">${icon('arrow_back')}Back</button><h2 id="learnStudyTitle" tabindex="-1">${done ? 'Your results: ' : ''}${esc(set.title)}</h2></div>`;
  if (done) return head + resultsView();
  if (set.type === 'guide') return `${head}<article class="ap-learn-guide">${parseGuide(set.text).map(s => `${s.title ? `<h3>${esc(s.title)}</h3>` : ''}${s.body.map(p => `<p>${esc(p)}</p>`).join('')}`).join('')}</article>
    <div class="ap-learn-actions"><button class="ap-cls-btn success" type="button" data-do="finish">${icon('check')}I finished this guide</button></div>`;
  const card = queue[0], known = cards.length - queue.length;
  return `${head}
    <div class="ap-learn-progress"><div class="sat-progress-track"><span class="sat-progress-fill" style="width:${known / cards.length * 100}%"></span></div><span>${known} of ${cards.length} known</span></div>
    <button class="ap-learn-card${flipped ? ' is-flipped' : ''}" type="button" data-do="flip" aria-live="polite"><small>${flipped ? 'Definition' : 'Term'}${card.tries ? ' · Back again' : ''}</small><span>${cardText(flipped ? card.back : card.front)}</span><small>${flipped ? 'Tap to see the term' : 'Tap to see the definition'}</small></button>
    <div class="ap-learn-ask" role="group" aria-labelledby="learnAsk"><h3 id="learnAsk">Do you know this one?</h3>
      <div class="ap-learn-rate"><button class="ap-cls-btn danger" type="button" data-do="rate" data-id="0">Not yet</button><button class="ap-cls-btn success" type="button" data-do="rate" data-id="1">I know it</button></div>
      <p class="ap-learn-note">Cards you don't know yet will come back around.</p></div>
    ${cards.some(c => c.tries) ? '<div class="ap-learn-actions"><button class="ap-cls-btn ghost" type="button" data-do="finish">Stop and see results</button></div>' : ''}`;
}

// ── Rendering and events ──
function render(focus) {
  panel.innerHTML = study ? studyView() : tab === 'make' ? makeView() : tab === 'cheatsheets' ? sheetsView() : unitsView({ guides: 'guide', lessons: 'lesson', flashcards: 'cards' }[tab]);
  if (study?.set.korah || tab === 'cheatsheets') typeset(panel);
  if (focus) panel.querySelector(focus)?.focus({ preventScroll: true });
  window.dispatchEvent(new Event('korahApPick'));
}
// Slides to another screen inside the tab: a set, its results, or back to the list.
const screen = (dir, update) => swap(panel.parentElement, panel, () => { update(); return panel; }, slide(dir));

// The next flashcard fades in slowly while the last one slides away: right if they knew it, left if not.
const nextCard = knew => ({
  out: [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${knew ? 5 : -5}rem)`, offset: 0.4 }, { opacity: 0 }],
  in: [{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 0, transform: 'scale(0.96)', offset: 0.25 }, { opacity: 1, transform: 'none' }],
  timing: { duration: 600, easing: 'cubic-bezier(.33, 1, .68, 1)' },
});
const tilt = deg => `perspective(160rem) rotateX(${deg}deg)`;
const FLIP = {
  out: [{ opacity: 1, transform: tilt(0) }, { opacity: 1, transform: tilt(-90), offset: 0.5 }, { opacity: 0, transform: tilt(-90), offset: 0.5 }, { opacity: 0, transform: tilt(-90) }],
  in: [{ opacity: 0, transform: tilt(90) }, { opacity: 0, transform: tilt(90), offset: 0.5 }, { opacity: 1, transform: tilt(90), offset: 0.5 }, { opacity: 1, transform: tilt(0) }],
  timing: { duration: 420, easing: 'ease-in-out' },
};
function changeCard(motion) {
  const bar = () => panel.querySelector('.sat-progress-fill'), was = bar().style.width;
  swap(panel, panel.querySelector('.ap-learn-card'), () => { render('[data-do="flip"]'); return panel.querySelector('.ap-learn-card'); }, motion);
  if (!noMotion.matches && bar().style.width !== was) bar().animate({ width: [was, bar().style.width] }, { duration: 400, easing: 'ease-out' });
}
const setBox = selector => panel.querySelector(selector)?.closest('.ap-learn-set');
const fadeIn = el => { if (!noMotion.matches) el?.animate({ opacity: [0, 1] }, { duration: 220, easing: 'ease-out' }); };
// Redraws the form with its message rolling open.
function showHint(focus) { render(focus); roll(panel.querySelector('.ap-cls-hint')); }

export async function showLearn(nextCourse, nextTab) {
  if (course !== nextCourse) { open = new Set(); picked = new Set(); form = blankForm(); panel.innerHTML = ''; }
  if (nextTab === 'lessons' && tab !== nextTab) panel.innerHTML = '';
  course = nextCourse; tab = nextTab; asking = '';
  if (form.id) form = blankForm();  // leaving an edit drops it
  const content = loadContent(course.slug), waiting = setTimeout(() => { panel.innerHTML = '<p class="ap-hub-empty">Loading…</p>'; }, 150);
  await ready;
  await saving;
  // Signed-in students get their progress; without it the links are gated for guests.
  const list = nextTab === 'lessons' ? loadLessons(nextCourse, window.KorahLessonProgress) : [];
  const [found, progress, taught] = await Promise.all([content, loadApDone(), list]);
  clearTimeout(waiting);
  if (course !== nextCourse || tab !== nextTab) return;
  topics = found; done = progress; lessons = taught;
  render(focusNext);
  focusNext = '';
}
// Sign-in can finish after the tab is drawn; draw it again with the student's progress.
window.addEventListener('korahAPQuestionsReady', () => { if (tab === 'lessons' && !panel.hidden) showLearn(course, tab); });
const goTab = name => window.dispatchEvent(new CustomEvent('korahApTab', { detail: name }));

function openSet(set) { screen(1, () => { startStudy(set, cardsOf(set)); render('#learnStudyTitle'); }); }
async function commit(next, onSaved) {
  if (!await saveApSets(next)) return false;
  sets = next;
  onSaved();
  return true;
}
async function submit() {
  const type = form.type, title = form.title.trim();
  form.hint = !title ? 'Give it a title.' : !form.text.trim() ? 'Add your notes or upload a file.'
    : type === 'cards' && !parseCards(form.text).cards.length ? 'No cards found. Put each card on its own line, like: term - definition'
    : type === 'guide' && !parseGuide(form.text).length ? 'Add some notes first.' : '';
  if (form.hint) return showHint(!title ? '#learnTitle' : '#learnText');
  // Changing the notes makes the set new again; a new title or unit does not.
  const old = sets.find(s => s.id === form.id);
  const learned = old && old.type === type && old.text === form.text ? old.learned || 0 : 0;
  const seconds = old?.seconds || 0;
  const set = { id: form.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, course: course.slug, unit: form.unit, type, title, text: form.text, learned, seconds, updatedAt: Date.now() };
  const next = form.id ? sets.map(s => s.id === set.id ? set : s) : [set, ...sets];
  const ok = await commit(next, () => {
    form = blankForm(type);
    open.add(set.unit);
    focusNext = `[data-do="study"][data-id="${set.id}"]`;
    goTab(TYPES[type].tab);
  });
  if (!ok) { form.hint = "Your browser couldn't save this. Delete an old set and try again."; showHint('[data-do="submit"]'); }
}

const ACTIONS = {
  unit(id) {
    const u = Number(id), button = `[data-do="unit"][data-id="${id}"]`, box = () => panel.querySelector(button).closest('.ap-hub-unit');
    asking = '';
    if (open.delete(u)) {
      box().classList.remove('is-open');
      panel.querySelector(button).setAttribute('aria-expanded', 'false');
      const body = box().querySelector('.ap-learn-unit-body');
      body.inert = true;
      return roll(body, false, () => body.remove());
    }
    open.add(u);
    render(button);
    roll(box().querySelector('.ap-learn-unit-body'));
    if (!noMotion.matches) box().querySelector('.ap-learn-caret').animate({ transform: ['none', 'rotate(180deg)'] }, { duration: 200, easing: 'ease' });
  },
  new(id) { const [type, unit] = id.split('|'); form = { ...blankForm(type, Number(unit)), text: form.text, title: form.title }; focusNext = '#learnTitle'; goTab('make'); },
  set(id) { const [key, value] = id.split('|'); form[key] = key === 'unit' ? Number(value) : value; form.hint = ''; render(`[data-do="set"][data-id="${id}"]`); },
  edit(id) { const s = sets.find(x => x.id === id); focusNext = '#learnTitle'; goTab('make'); form = { id, type: s.type, unit: s.unit, title: s.title, text: s.text, hint: '' }; panel.scrollIntoView(); },
  cancel() { screen(-1, () => { form = blankForm(); render('#learnTitle'); }); },
  ask(id) { asking = id; render('[data-do="keep"]'); fadeIn(setBox('[data-do="keep"]')); },
  keep(id) { asking = ''; render(`[data-do="ask"][data-id="${id}"]`); fadeIn(setBox(`[data-do="ask"][data-id="${id}"]`)); },
  delete(id) {
    asking = '';
    if (form.id === id) form = blankForm();
    const box = setBox(`[data-do="delete"][data-id="${id}"]`);
    box.inert = true;
    commit(sets.filter(s => s.id !== id), () => roll(box, false, () => { if (box.isConnected) render('button'); }));
  },
  pick(id) { const u = Number(id); if (!picked.delete(u)) picked.add(u); render(`[data-do="pick"][data-id="${id}"]`); },
  study(id) { openSet(findSet(id)); },
  async exit() { const { id } = study.set; leaveStudy(); await saving; screen(-1, () => render(`[data-do="study"][data-id="${id}"]`)); },
  flip() { study.flipped = !study.flipped; changeCard(FLIP); },
  rate(id) {
    clock();
    const card = study.queue.shift();
    card.tries++;
    card.known = id === '1';
    if (!card.known) study.queue.push(card);
    study.flipped = false;
    if (!study.queue.length) return endStudy();
    changeCard(nextCard(card.known));
  },
  sheet(id) {
    const t = topics.find(x => x.topic === id);
    sheetDialog.innerHTML = `<div class="ap-guide-chapters-head"><h2 id="sheetTitle">Cheatsheet</h2><button class="ap-cls-x" type="button" data-close aria-label="Close">${icon('close')}</button></div><div class="ap-sheet-full">${sheetPage(t)}</div>`;
    typeset(sheetDialog);
    sheetDialog.showModal();
  },
  finish: endStudy,
  restart() { openSet(study.set); },
  // Only some of the cards, so finishing them does not mark the whole set as learned.
  tricky() {
    const wholeSetKnown = study.cards.every(c => c.known) && !study.partial;
    screen(1, () => {
      startStudy(study.set, study.cards.filter(c => c.tries > 1 || (c.tries && !c.known)));
      study.partial = !wholeSetKnown;
      render('[data-do="flip"]');
    });
  },
};
panel.addEventListener('click', e => {
  const btn = e.target.closest('[data-do]');
  if (btn && btn.dataset.do !== 'submit') ACTIONS[btn.dataset.do](btn.dataset.id);
});
panel.addEventListener('submit', e => { e.preventDefault(); submit(); });
panel.addEventListener('input', e => {
  if (e.target.id === 'learnTitle') form.title = e.target.value;
  if (e.target.id === 'learnText') { form.text = e.target.value; panel.querySelector('#learnStatus').textContent = textStatus(); }
});

// Uploading fills the notes box, so students can check the text before they create the set.
async function readFile(file) {
  if (!file) return;
  const target = form;
  let text = '', hint = '';
  if (!/\.(txt|md|csv|tsv)$/i.test(file.name)) hint = "That file type doesn't work yet. Copy the text out of it and paste it in the box.";
  else if (file.size > MAX_FILE) hint = 'That file is too big. Use one under 500 KB.';
  else {
    try { text = await file.text(); } catch { hint = "Couldn't read that file. Try again or paste the text."; }
    if (!hint && !text.trim()) hint = 'That file is empty.';
  }
  if (form !== target || !panel.querySelector('#learnForm')) return;  // left the form while it was loading
  form.hint = hint;
  if (!hint) {
    form.text = form.text.trim() ? `${form.text.trimEnd()}\n${text}` : text;
    if (!form.title.trim()) form.title = file.name.replace(/\.[^.]+$/, '').slice(0, 80);
  }
  showHint('#learnText');
}
panel.addEventListener('change', e => { if (e.target.id === 'learnFile') readFile(e.target.files[0]); });
['dragover', 'dragleave', 'drop'].forEach(type => panel.addEventListener(type, e => {
  const drop = e.target.closest('#learnDrop');
  if (!drop) return;
  e.preventDefault();
  drop.classList.toggle('is-over', type === 'dragover');
  if (type === 'drop') readFile(e.dataTransfer.files[0]);
}));
