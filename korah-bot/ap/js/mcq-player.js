// AP MCQ player. Same layout, markup and classes as the SAT player
// (sat/js/sat-player.js): a stimulus pane beside the question when there is one,
// lettered answer rows with eliminate buttons, Check, an explanation panel, and
// the footer question navigator. Questions come from this course's own JSON bank,
// or, for ?mode=saved|errors, from every course's bank.
import { COURSES, getCourse, unitLabel as courseUnitLabel, loadBank, loadSubunits, parseSession, buildSession, loadProgress, saveProgress } from './mcq-bank.js';
import { formatTime } from './ap-time.js';
import { closeDialog } from './ap-motion.js';
import { KEYS, escape, clock, NEXT_LABEL, answerRows, paintReview, createNavigator } from './player-ui.js';

const $ = id => document.getElementById(id);
const playerSplit = $('playerSplit'), passagePanel = $('passagePanel'), questionParagraph = $('questionParagraph');
const questionNumber = $('questionNumber'), questionDomain = $('questionDomain'), sessionFilterChips = $('sessionFilterChips');
const questionStemTitle = $('questionStemTitle'), questionStem = $('questionStem'), answerChoices = $('answerChoices');
const checkAnswerBtn = $('checkAnswerBtn'), feedbackPanel = $('feedbackPanel'), inlineReviewBtn = $('inlineReviewBtn');
const prevQuestionBtn = $('prevQuestionBtn'), nextQuestionBtn = $('nextQuestionBtn'), showExplanationBtn = $('showExplanationBtn');
const calculatorChip = $('calculatorChip'), calculatorChipLabel = $('calculatorChipLabel'), counterText = $('qNavCounterText');

const session = parseSession(location.search), course = session && getCourse(session.course);
const resultsBtn = $('resultsBtn'), resultsDialog = $('resultsDialog');
// times: question id -> seconds spent on it before Check, across every visit
const state = { index: 0, times: {}, answers: {}, checked: {}, flagged: {}, eliminated: {}, explain: false };
const banks = {}; // slug -> loaded bank; saved/errors sessions span several courses
let questions = [], loadState = 'loading';

function typeset(...elements) {
  if (!window.renderMathInElement) return;
  for (const el of elements) window.renderMathInElement(el, { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false });
}
// Figures are SVG drawn by scripts/ap-mcq-build, or tables of text cells.
function figureHtml(figure) {
  if (!figure) return '';
  if (figure.table) {
    const row = (cells, tag) => `<tr>${cells.map(c => `<${tag}>${escape(c)}</${tag}>`).join('')}</tr>`;
    return `<figure class="ap-figure"><table class="ap-figure-table" aria-label="${escape(figure.alt)}"><thead>${row(figure.table.headers, 'th')}</thead><tbody>${figure.table.rows.map(r => row(r, 'td')).join('')}</tbody></table></figure>`;
  }
  const svg = window.DOMPurify ? window.DOMPurify.sanitize(figure.svg, { USE_PROFILES: { svg: true } }) : figure.svg;
  return `<figure class="ap-figure">${svg}</figure>`;
}
function setPassage(html) {
  questionParagraph.innerHTML = html;
  questionParagraph.classList.toggle('is-hidden', !html);
  passagePanel.style.display = html ? 'flex' : 'none';
  playerSplit.classList.toggle('has-passage', !!html);
}
function setDomainLabel(text) {
  questionDomain.textContent = text;
  questionDomain.dataset.domain = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
const unitLabel = q => courseUnitLabel(getCourse(q.course), q.unit);

function showMessage(title, body, actions) {
  questionNumber.textContent = '—';
  setDomainLabel('');
  questionStemTitle.textContent = title;
  questionStemTitle.classList.remove('is-hidden');
  setPassage('');
  questionStem.textContent = body;
  answerChoices.innerHTML = actions;
  feedbackPanel.className = 'sat-feedback-panel is-hidden';
  calculatorChip.classList.add('is-hidden');
  for (const b of [inlineReviewBtn, prevQuestionBtn, nextQuestionBtn, checkAnswerBtn, showExplanationBtn, resultsBtn]) b.disabled = true;
  counterText.textContent = 'Question — of —';
}

function render() {
  if (loadState === 'loading') return showMessage('Loading questions…', 'Opening the question bank for this course.', '');
  if (loadState === 'error') return showMessage('We couldn’t load this question bank', 'Check your connection and try again.', '<button class="sat-button sat-button-primary" type="button" id="retryLoadBtn">Retry</button><a class="sat-button sat-button-ghost" href="./home.html">Back to bank</a>');
  if (loadState === 'unknown') return showMessage('Unknown course', 'Choose a course from the MCQ bank to start practicing.', '<a class="sat-button sat-button-primary" href="./home.html">Back to bank</a>');
  if (!questions.length && session.mode) return showMessage(session.mode === 'saved' ? 'No saved questions yet' : 'No recent errors', 'Questions you save with Mark for Review, or miss after Check, show up here when you are signed in.', '<a class="sat-button sat-button-primary" href="./home.html">Back to bank</a>');
  if (!questions.length) return showMessage('No questions matched this selection', 'Try other units or reset the filters.', '<a class="sat-button sat-button-primary" href="./home.html">Back to bank</a>');

  const q = questions[state.index], selected = state.answers[q.id], checked = !!state.checked[q.id];
  const correct = selected === q.answer, eliminated = state.eliminated[q.id] || {};
  document.body.dataset.tone = getCourse(q.course).tone; // colors the unit label to match the course tile
  questionNumber.textContent = state.index + 1;
  setDomainLabel(unitLabel(q));
  sessionFilterChips.innerHTML = `<span class="sat-filter-chip">${escape(q.skill)}</span>`;
  questionStemTitle.classList.add('is-hidden');

  // History stimuli open the passage pane, like SAT Reading. Math figures sit
  // inline above the stem, like SAT Math.
  const s = q.stimulus;
  setPassage(s ? `<h3 class="ap-stimulus-title">${escape(s.title)}</h3>${s.text ? `<blockquote class="ap-stimulus-text">“${escape(s.text)}”</blockquote>` : figureHtml(s.figure)}<p class="ap-stimulus-source">${s.text ? '— ' : 'Source: '}${escape(s.attribution)}</p>` : '');
  questionStem.innerHTML = figureHtml(q.figure) + `<p>${escape(q.stem)}</p>`;

  calculatorChip.classList.toggle('is-hidden', !q.calculator);
  if (q.calculator) {
    calculatorChipLabel.textContent = q.calculator === 'calculator' ? 'Calculator' : 'No calculator';
    calculatorChip.title = q.calculator === 'calculator' ? 'A graphing calculator is allowed on this question. Use radian mode.' : 'Answer this question without a calculator.';
  }

  answerChoices.innerHTML = answerRows(q.choices, { selected, eliminated, answer: checked ? q.answer : null });
  // Check sits inside the selected answer's row until the answer is graded.
  const selectedRow = !checked && Number.isInteger(selected) ? answerChoices.querySelector('.sat-answer-choice.is-selected')?.closest('.sat-answer-row') : null;
  (selectedRow || document.querySelector('.sat-check-row')).appendChild(checkAnswerBtn);
  checkAnswerBtn.classList.toggle('is-inline', !!selectedRow);
  checkAnswerBtn.classList.toggle('is-hidden', checked);
  checkAnswerBtn.disabled = !Number.isInteger(selected);

  if (checked || state.explain) {
    const links = q.sourceIds.map(id => banks[q.course].sources[id]).filter(src => /^https:\/\//.test(src.url))
      .map(src => `<a href="${escape(src.url)}" target="_blank" rel="noopener noreferrer">${escape(src.title)}</a>`).join(' · ');
    feedbackPanel.className = `sat-feedback-panel ${checked && !correct ? 'is-incorrect' : 'is-correct'}`;
    feedbackPanel.innerHTML = `<strong>${checked ? (correct ? 'Correct.' : `Correct answer: ${KEYS[q.answer]}.`) : 'Explanation preview.'}</strong>
      <div class="sat-feedback-body"><p>${escape(q.explanation)}</p><p class="ap-feedback-sources">${s ? 'Source' : 'Topic reference'}: ${links}</p></div>`;
  } else feedbackPanel.className = 'sat-feedback-panel is-hidden';

  inlineReviewBtn.disabled = false;
  paintReview(!!state.flagged[q.id]);
  showExplanationBtn.disabled = false;
  showExplanationBtn.classList.toggle('is-active', state.explain);
  prevQuestionBtn.disabled = false;
  prevQuestionBtn.style.display = state.index === 0 ? 'none' : '';
  nextQuestionBtn.disabled = false;
  resultsBtn.disabled = !hasResults();
  nextQuestionBtn.innerHTML = state.index === questions.length - 1 ? (hasResults() ? 'See results' : 'Back to Bank') : NEXT_LABEL;
  counterText.textContent = `Question ${state.index + 1} of ${questions.length}`;
  typeset(questionParagraph, questionStem, answerChoices, feedbackPanel);
  nav.refresh();
  if (q.id !== announcedId) { announcedId = q.id; window.dispatchEvent(new CustomEvent('korahAPQuestionChange')); }
}
// Read by mcq-ask-korah.js so Korah knows which question the student is on.
let announcedId = null;
window.KorahAPPlayer = { getCurrentQuestion: () => (loadState === 'ready' && questions[state.index] ? { course: getCourse(questions[state.index].course), unit: unitLabel(questions[state.index]), question: questions[state.index] } : null) };

function goTo(index) {
  if (index < 0 || index >= questions.length) return;
  state.index = index; state.explain = false;
  stopwatch.reset();
  render();
  $('playerScroll').scrollTop = 0;
}
const leave = () => { const home = './home.html' + (course ? '#' + course.slug + '/questions' : ''); if (window.KorahTransitions?.go) window.KorahTransitions.go(home); else location.href = home; };

// ── Stopwatch: time on the current question ──
const stopwatch = (() => {
  const display = $('playerTimer'), pauseIcon = $('pauseIcon'), playIcon = $('playIcon');
  let seconds = 0, running = true;
  const paint = () => { display.textContent = clock(seconds); };
  setInterval(() => {
    if (!running || loadState !== 'ready' || document.hidden || resultsDialog.open) return;
    seconds++; paint();
    const q = questions[state.index];
    if (q && !state.checked[q.id]) state.times[q.id] = (state.times[q.id] || 0) + 1;
  }, 1000);
  $('pauseStopwatchBtn').addEventListener('click', () => { running = !running; pauseIcon.classList.toggle('is-hidden', !running); playIcon.classList.toggle('is-hidden', running); });
  return { reset() { seconds = 0; paint(); }, get seconds() { return seconds; } };
})();

// ── Results: score and time for the questions checked in this session ──
const hasResults = () => Object.keys(state.checked).length > 0;
function openResults() {
  const rows = questions.map((q, i) => ({ q, i, seconds: state.times[q.id] || 0, correct: state.answers[q.id] === q.answer })).filter(r => state.checked[r.q.id]);
  if (!rows.length) return;
  const correct = rows.filter(r => r.correct).length, total = rows.reduce((sum, r) => sum + r.seconds, 0);
  const average = list => formatTime(list.reduce((sum, r) => sum + r.seconds, 0) / list.length);
  const left = questions.length - rows.length;
  const notes = [];
  if (correct && correct < rows.length) notes.push(`You spent about ${average(rows.filter(r => r.correct))} on questions you got right and ${average(rows.filter(r => !r.correct))} on ones you missed.`);
  if (left) notes.push(`${left} not answered yet.`);
  const stat = (value, label) => `<div><b>${value}</b>${label}</div>`;
  resultsDialog.innerHTML = `
    <h2 id="resultsTitle" tabindex="-1" autofocus>Your results</h2>
    <div class="ap-res-score">${stat(`${Math.round(correct / rows.length * 100)}%`, 'correct')}${stat(`${correct}/${rows.length}`, 'questions')}${stat(formatTime(total), 'time spent')}${stat(formatTime(total / rows.length), 'per question')}</div>
    ${notes.length ? `<p class="ap-res-note">${notes.join(' ')}</p>` : ''}
    <h3>Time on each question</h3>
    <div class="ap-res-list">${rows.map(r => `<button type="button" data-result="${r.i}">
      <span class="material-icons-round ${r.correct ? 'is-right' : 'is-wrong'}" aria-hidden="true">${r.correct ? 'check_circle' : 'cancel'}</span>
      <span><b>Question ${r.i + 1}</b><small>${r.correct ? 'Correct' : 'Missed'} · ${escape(r.q.skill)}</small></span>
      <span>${formatTime(r.seconds)}</span></button>`).join('')}</div>
    <div class="ap-res-actions"><button class="sat-button sat-button-ghost" type="button" data-result="close">${left ? 'Keep practicing' : 'Review questions'}</button><button class="sat-button sat-button-primary" type="button" data-result="leave">Back to Bank</button></div>`;
  resultsDialog.showModal();
}
resultsBtn.addEventListener('click', openResults);
resultsDialog.addEventListener('click', e => {
  const target = e.target.closest('[data-result]')?.dataset.result;
  if (!target) return;
  if (target === 'leave') return leave();
  if (target !== 'close') goTo(Number(target));
  closeDialog(resultsDialog);
});
resultsDialog.addEventListener('cancel', e => { e.preventDefault(); closeDialog(resultsDialog); });  // Esc

// ── Footer question navigator ──
const nav = createNavigator({
  getQuestions: () => questions, getIndex: () => state.index, isFlagged: q => state.flagged[q.id], goTo, graded: true,
  status: q => !Number.isInteger(state.answers[q.id]) ? 'unanswered' : !state.checked[q.id] ? 'attempted' : state.answers[q.id] === q.answer ? 'correct' : 'incorrect',
});

// ── Events ──
answerChoices.addEventListener('click', e => {
  if (e.target.closest('#retryLoadBtn')) return load();
  const q = questions[state.index];
  if (!q || state.checked[q.id] || e.target.closest('#checkAnswerBtn')) return;
  const elim = e.target.closest('[data-elim]'), answer = e.target.closest('[data-answer]');
  if (elim) {
    const i = Number(elim.dataset.elim), map = state.eliminated[q.id] ||= {};
    map[i] = !map[i];
    if (map[i] && state.answers[q.id] === i) delete state.answers[q.id];
  } else if (answer) {
    const i = Number(answer.dataset.answer);
    state.answers[q.id] = i;
    if (state.eliminated[q.id]) state.eliminated[q.id][i] = false;
  } else return;
  render();
});
checkAnswerBtn.addEventListener('click', () => {
  const q = questions[state.index];
  if (!q || !Number.isInteger(state.answers[q.id]) || state.checked[q.id]) return;
  state.checked[q.id] = true;
  const progress = loadProgress(q.course);
  progress[q.id] = state.answers[q.id];
  saveProgress(q.course, progress);
  // Signed-in users also get the attempt in Firestore, which feeds the hub stats.
  window.KorahAPQuestions?.recordAttempt({ questionId: q.id, course: q.course, skillCd: String(q.unit), domain: unitLabel(q), correct: state.answers[q.id] === q.answer, choice: state.answers[q.id], timeSpent: stopwatch.seconds })
    .catch(e => console.warn('[AP MCQ] recordAttempt failed', e));
  render();
  feedbackPanel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
});
// Mark for Review is also the Save button: signed-in users get it as a Firestore bookmark.
inlineReviewBtn.addEventListener('click', () => {
  const q = questions[state.index];
  if (!q) return;
  state.flagged[q.id] = !state.flagged[q.id];
  window.KorahAPQuestions?.saveBookmark(q.id, state.flagged[q.id], { skillCd: String(q.unit), domain: unitLabel(q) })
    .catch(e => console.warn('[AP MCQ] saveBookmark failed', e));
  render();
});
showExplanationBtn.addEventListener('click', () => { if (questions[state.index]) { state.explain = !state.explain; render(); } });
prevQuestionBtn.addEventListener('click', () => goTo(state.index - 1));
nextQuestionBtn.addEventListener('click', () => {
  if (state.index < questions.length - 1) goTo(state.index + 1);
  else if (hasResults()) openResults();
  else leave();
});
document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, [contenteditable]') || e.altKey || e.ctrlKey || e.metaKey || loadState !== 'ready' || resultsDialog.open) return;
  if (e.key === 'ArrowRight' && state.index < questions.length - 1) goTo(state.index + 1);
  if (e.key === 'ArrowLeft') goTo(state.index - 1);
});

// mcq-player.html creates window.KorahAPQuestions after sign-in and fires
// korahAPQuestionsReady either way; guests resolve to null.
const questionsApi = new Promise(resolve => {
  if (window.KorahAPQuestions) return resolve(window.KorahAPQuestions);
  window.addEventListener('korahAPQuestionsReady', () => resolve(window.KorahAPQuestions || null), { once: true });
});

// Saved or missed question ids, looked up across every course's bank.
async function loadSavedOrErrors() {
  document.title = `Korah AI — ${session.mode === 'saved' ? 'Saved Questions' : 'Recent Errors'}`;
  const api = await questionsApi;
  if (!api) return [];
  const ids = session.mode === 'saved' ? (await api.getBookmarks()).map(b => b.questionId) : await api.getErrorIds();
  const byId = new Map();
  await Promise.all(COURSES.map(c => loadBank(c.slug).then(b => { banks[c.slug] = b; b.questions.forEach(q => byId.set(q.id, q)); }).catch(() => {})));
  return ids.map(id => byId.get(id)).filter(Boolean);
}

async function load() {
  if (!course && !session?.mode) { loadState = 'unknown'; return render(); }
  loadState = 'loading'; render();
  try {
    if (session.mode) questions = await loadSavedOrErrors();
    else {
      document.title = `Korah AI — ${course.name} MCQ Practice`;
      banks[course.slug] = await loadBank(course.slug);
      if (session.topics.length) await loadSubunits(banks[course.slug]);
      questions = buildSession(banks[course.slug], session, loadProgress(course.slug));
    }
    loadState = 'ready';
  } catch (error) {
    console.error('[AP MCQ]', error);
    loadState = 'error';
  }
  state.index = 0;
  render();
  // Questions the user already saved open with Mark for Review on.
  const api = await questionsApi;
  if (!api || loadState !== 'ready') return;
  try {
    (await api.getBookmarks()).forEach(b => { state.flagged[b.questionId] = true; });
    render();
  } catch (e) { console.warn('[AP MCQ] bookmarks unavailable', e); }
}
load();
