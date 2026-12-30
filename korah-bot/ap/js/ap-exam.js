// Timed mock exam. Uses the question bank player's markup and css, and its answer rows,
// Mark for Review and navigator (player-ui.js). It keeps its own state and never loads
// mcq-bank.js, so nothing here reads or writes question bank progress.
import { escape, clock, NEXT_LABEL, answerRows, paintReview, createNavigator } from './player-ui.js';
import { closeDialog } from './ap-motion.js';

const { formatDuration, examUrl } = window.KorahAP;
const core = window.KorahAPCore;
const $ = id => document.getElementById(id);
const submitDialog = $('submit-dialog'), transitionDialog = $('transition-dialog');
// answers: question id -> choice key. eliminated: question id -> { choice index: true }
const state = { exam: null, examPath: '', partIndex: 0, index: 0, answers: new Map(), flagged: {}, eliminated: {}, deadline: 0, warned: false, startedAt: 0, timerId: null, submitted: false };

function show(id) {
  ['loading-view', 'preexam-view', 'player-view', 'complete-view'].forEach(view => { $(view).hidden = view !== id; });
}

const part = () => state.exam.parts[state.partIndex];
const question = () => part().questions[state.index];
const calculatorRule = p => p.calculator === 'prohibited' ? 'No calculator' : `Calculator ${p.calculator}`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const figures = q => (q.assets || []).map(a => `<figure class="ap-figure"><img src="${escape(new URL(a.path, state.examPath).href)}" alt="${escape(a.alt)}"></figure>`).join('');

async function loadJson(url) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
}

async function loadExam() {
  const id = new URLSearchParams(location.search).get('exam') || 'calc-ab-mock-1';
  const manifest = await loadJson('./data/manifest.json');
  const entry = manifest.exams.find(e => e.id === id);
  if (!entry) return showError('We couldn’t find this exam', 'Pick a class on the AP hub to see its practice tests.');
  state.exam = await loadJson(entry.path);
  state.examPath = new URL(entry.path, location.href);

  document.title = `${state.exam.title} | Korah`;
  $('pre-course').textContent = entry.courseTitle;
  $('pre-title').textContent = entry.title;
  document.querySelectorAll('[data-exams-link]').forEach(a => { a.href = `./home.html#${entry.course}/tests`; });
  $('pre-parts').innerHTML = state.exam.parts.map((p, i) => `<div class="k-cell ${['k-blue', 'k-pink', 'k-green'][i % 3]}">
    <div class="k-num">${escape(p.title)}</div>
    <div class="k-label">${plural(p.questions.length, 'question')}, ${formatDuration(p.durationSec)}<br>${calculatorRule(p)}</div>
  </div>`).join('');
  show('preexam-view');
}

function showError(title, body) {
  $('loading-view').innerHTML = `<div role="alert"><h1>${title}</h1><p>${body}</p></div><div class="ap-exam-actions"><a class="sat-button sat-button-primary" href="./home.html">Back to the AP hub</a></div>`;
}

function startPart(index) {
  state.startedAt ||= Date.now();
  state.partIndex = index;
  state.deadline = Date.now() + part().durationSec * 1000;
  state.warned = false;
  $('time-warning').textContent = '';
  $('part-label').textContent = part().title;
  $('calculatorChipLabel').textContent = calculatorRule(part());
  show('player-view');
  goTo(0);
  tick();
  state.timerId = setInterval(tick, 1000);
}

function tick() {
  const remaining = core.remainingSeconds(state.deadline, Date.now());
  $('timer').textContent = clock(remaining);
  $('timer').classList.toggle('is-low', remaining <= 300);
  // Latched, not an equality check: a throttled background tab can skip
  // straight past the 300 second mark.
  if (remaining <= 300 && !state.warned) {
    state.warned = true;
    $('time-warning').textContent = 'Five minutes left in this part.';
  }
  if (remaining <= 0) finishPart(true);
}

function render() {
  const q = question(), total = part().questions.length;
  $('questionNumber').textContent = state.index + 1;
  $('questionStem').innerHTML = figures(q) + `<p>${escape(q.stem)}</p>`;
  $('answerChoices').innerHTML = answerRows(q.choices.map(c => c.text), { selected: q.choices.findIndex(c => c.key === state.answers.get(q.id)), eliminated: state.eliminated[q.id] });
  paintReview(!!state.flagged[q.id]);
  $('prevQuestionBtn').style.display = state.index === 0 ? 'none' : '';
  $('nextQuestionBtn').innerHTML = state.index === total - 1 ? 'Submit part' : NEXT_LABEL;
  $('qNavCounterText').textContent = `Question ${state.index + 1} of ${total}`;
  nav.refresh();
}

function goTo(index) {
  if (index < 0 || index >= part().questions.length) return;
  state.index = index;
  render();
  $('playerScroll').scrollTop = 0;
}

const nav = createNavigator({
  getQuestions: () => part().questions, getIndex: () => state.index, isFlagged: q => state.flagged[q.id], goTo, graded: false,
  status: q => state.answers.has(q.id) ? 'attempted' : 'unanswered',
});

function requestSubmit() {
  const left = part().questions.filter(q => !state.answers.has(q.id)).length;
  $('dialog-copy').textContent = `${left ? `${plural(left, 'question')} unanswered.` : 'Every question is answered.'} You can't change your answers after you submit.`;
  submitDialog.showModal();
}

function finishPart(timedOut) {
  clearInterval(state.timerId);
  state.timerId = null;
  submitDialog.close();
  nav.close();
  const next = state.exam.parts[state.partIndex + 1];
  if (!next) return submitExam(timedOut);
  $('transition-title').textContent = timedOut ? `Time is up for ${part().title}` : `${part().title} submitted`;
  $('transition-copy').textContent = `Your answers are locked. ${next.title} has ${plural(next.questions.length, 'question')} in ${formatDuration(next.durationSec)}. ${calculatorRule(next)}. The timer starts when you do.`;
  $('start-next-part').textContent = `Start ${next.title}`;
  transitionDialog.showModal();
}

function submitExam(timedOut) {
  state.submitted = true;
  const grade = core.gradeExam(state.exam, state.answers);
  const predicted = core.predictedScore(state.exam.curve, grade.rawScore);
  const units = core.unitBreakdown(state.exam, state.answers);
  show('complete-view');
  window.scrollTo(0, 0);
  renderResults(grade, predicted, units, timedOut);
  persistAttempt(grade, predicted, units, timedOut);
}

// Unit labels are only needed once the exam is over, so they are not part of
// the exam payload. Fall back to the raw unit id if the catalog is missing.
async function unitLabels() {
  try {
    const catalog = await loadJson('./data/course-catalog.json');
    return Object.fromEntries((catalog.courses?.[state.exam.course]?.units || []).map(unit => [unit.id, unit.label]));
  } catch (error) {
    console.warn('[AP exam] unit labels unavailable', error);
    return {};
  }
}

async function renderResults(grade, predicted, units, timedOut) {
  const stat = (value, label) => `<div><div class="k-num">${value}</div><div class="k-label">${label}</div></div>`;
  $('results-title').textContent = timedOut ? 'Time is up. Exam submitted.' : 'Exam submitted';
  $('results-score').innerHTML = stat(predicted ?? '–', 'Predicted AP score') + stat(`${grade.rawScore}/${grade.total}`, 'Correct') + stat(`${grade.answered}/${grade.total}`, 'Answered');
  $('results-retake').href = examUrl(state.exam.id);

  const labels = await unitLabels();
  $('results-units').innerHTML = units.map(row => {
    const percent = Math.round((row.correct / row.total) * 100);
    return `<div class="ap-exam-row ${percent < 60 ? 'k-red' : 'k-green'}">
      <div class="ap-exam-line"><span>${escape(labels[row.unit] || row.unit)}</span><b>${row.correct}/${row.total}</b></div>
      <div class="ap-exam-bar"><i style="width:${percent}%"></i></div>
    </div>`;
  }).join('');

  let number = 0;
  $('results-review').innerHTML = state.exam.parts.flatMap(p => p.questions.map(q => {
    const given = state.answers.get(q.id), correct = given === q.answer;
    const choice = key => `${escape(key)}. ${escape(q.choices.find(c => c.key === key)?.text)}`;
    number += 1;
    return `<details class="ap-exam-row">
      <summary class="ap-exam-line">
        <i class="material-icons-round ${correct ? 'is-right' : 'is-wrong'}" aria-hidden="true">${correct ? 'check_circle' : 'cancel'}</i>
        <span><b>Question ${number}</b><small>${escape(p.title)}, ${escape(labels[q.unit] || q.unit)}</small></span>
        <span>${correct ? 'Correct' : given ? 'Missed' : 'Not answered'}</span>
      </summary>
      <div class="ap-exam-review">
        ${figures(q)}
        <p>${escape(q.stem)}</p>
        ${given && !correct ? `<p><b>Your answer:</b> ${choice(given)}</p>` : ''}
        <p><b>Correct answer:</b> ${choice(q.answer)}</p>
        <p>${escape(q.explanation)}</p>
      </div>
    </details>`;
  })).join('');
}

function renderAttempts(attempts, currentId) {
  $('results-attempts').innerHTML = attempts.map(attempt => `<div class="ap-exam-row ap-exam-line">
    <span>${attempt.id === currentId ? 'This attempt' : new Date(attempt.ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
    <b>${attempt.rawScore}/${attempt.total}${attempt.predictedScore ? `, AP ${attempt.predictedScore}` : ''}</b>
  </div>`).join('');
}

async function persistAttempt(grade, predicted, units, timedOut) {
  const note = $('results-save-note');
  try {
    const analytics = await (window.KorahAPAnalyticsReady || Promise.resolve(null));
    if (!analytics) {
      note.textContent = 'Sign in to save your attempts.';
      $('results-attempts').innerHTML = '<p>Your attempts show here when you are signed in.</p>';
      return;
    }
    const attemptId = await analytics.recordAttempt({
      examId: state.exam.id,
      course: state.exam.course,
      title: state.exam.title,
      rawScore: grade.rawScore,
      total: grade.total,
      answered: grade.answered,
      predictedScore: predicted,
      units: Object.fromEntries(units.map(row => [row.unit, { correct: row.correct, total: row.total }])),
      answers: Object.fromEntries(state.answers),
      timedOut,
      elapsedSec: Math.round((Date.now() - state.startedAt) / 1000),
    });
    note.textContent = 'Saved to your account.';
    renderAttempts(await analytics.getAttempts(state.exam.id), attemptId);
  } catch (error) {
    console.error('[AP exam] could not save attempt', error);
    note.classList.add('is-wrong');
    note.textContent = 'Your score could not be saved. The results below are still complete.';
    $('results-attempts').innerHTML = '<p>Your past attempts could not be loaded.</p>';
  }
}

// ── Events ──
$('start-exam').addEventListener('click', () => startPart(0));
$('answerChoices').addEventListener('click', e => {
  const elim = e.target.closest('[data-elim]'), answer = e.target.closest('[data-answer]');
  if (!elim && !answer) return;
  const q = question(), i = Number(elim ? elim.dataset.elim : answer.dataset.answer), map = state.eliminated[q.id] ||= {};
  if (elim) {
    map[i] = !map[i];
    if (map[i] && state.answers.get(q.id) === q.choices[i].key) state.answers.delete(q.id);
  } else {
    state.answers.set(q.id, q.choices[i].key);
    map[i] = false;
  }
  render();
});
$('inlineReviewBtn').addEventListener('click', () => { const id = question().id; state.flagged[id] = !state.flagged[id]; render(); });
$('prevQuestionBtn').addEventListener('click', () => goTo(state.index - 1));
$('nextQuestionBtn').addEventListener('click', () => { if (state.index < part().questions.length - 1) goTo(state.index + 1); else requestSubmit(); });
document.addEventListener('keydown', e => {
  if (!state.timerId || e.altKey || e.ctrlKey || e.metaKey || submitDialog.open) return;
  if (e.key === 'ArrowRight') goTo(state.index + 1);
  if (e.key === 'ArrowLeft') goTo(state.index - 1);
});
$('submit-part').addEventListener('click', requestSubmit);
$('cancel-submit').addEventListener('click', () => closeDialog(submitDialog));
submitDialog.addEventListener('cancel', e => { e.preventDefault(); closeDialog(submitDialog); });  // Esc
$('confirm-submit').addEventListener('click', () => finishPart(false));
// Esc is ignored here. Browsers close the dialog anyway on a second Esc, so the next
// part starts on close, however that happens, and the student is never left without one.
transitionDialog.addEventListener('cancel', e => e.preventDefault());
transitionDialog.addEventListener('close', () => startPart(state.partIndex + 1));
$('start-next-part').addEventListener('click', () => transitionDialog.close());
window.addEventListener('beforeunload', e => { if (state.startedAt && !state.submitted) { e.preventDefault(); e.returnValue = ''; } });

loadExam().catch(error => {
  console.error('[AP exam]', error);
  showError('We couldn’t load this exam', 'Check your connection and reload the page.');
});
