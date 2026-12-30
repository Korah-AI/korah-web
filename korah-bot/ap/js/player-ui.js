// Drawing shared by the question bank player (mcq-player.js) and the mock exam (ap-exam.js):
// answer rows, Mark for Review, the clock and the footer question navigator.
const $ = id => document.getElementById(id);
export const KEYS = ['A', 'B', 'C', 'D'];

export const NEXT_LABEL = 'Next<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-left: 6px;"><polyline points="9 18 15 12 9 6"/></svg>';
export const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clock = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

// choices are strings; selected and answer are indexes. Passing answer grades and locks the rows.
export function answerRows(choices, { selected, eliminated = {}, answer = null }) {
  const checked = answer !== null;
  return choices.map((choice, i) => {
    const classes = ['sat-answer-choice'];
    if (eliminated[i]) classes.push('is-eliminated');
    if (selected === i) classes.push('is-selected');
    if (checked && i === answer) classes.push('is-correct');
    else if (checked && selected === i) classes.push('is-incorrect');
    return `<div class="sat-answer-row">
      <button class="${classes.join(' ')}" type="button" data-answer="${i}" aria-pressed="${selected === i}"${checked ? ' disabled' : ''}><span class="sat-answer-key">${KEYS[i]}</span><span class="ap-choice-text">${escape(choice)}</span></button>
      <button class="sat-elim-btn${eliminated[i] ? ' is-active' : ''}" type="button" data-elim="${i}" title="Eliminate this choice" aria-label="Eliminate choice ${KEYS[i]}"${checked ? ' disabled' : ''}><span class="sat-elim-letter">${KEYS[i]}</span></button>
    </div>`;
  }).join('');
}

export function paintReview(flagged) {
  $('inlineReviewBtn').classList.toggle('is-active', flagged);
  $('inlineReviewBtn').setAttribute('aria-pressed', flagged ? 'true' : 'false');
  $('inlineReviewIcon').setAttribute('fill', flagged ? 'currentColor' : 'none');
}

// ── Footer question navigator ──
// getQuestions() and getIndex() read the page's state. status(q) is unanswered, attempted,
// correct or incorrect; the last two only show in the key when graded is true.
export function createNavigator({ getQuestions, getIndex, isFlagged, status, goTo, graded }) {
  const panel = $('qNavPanel'), trigger = $('playerCounter'), grid = $('qNavGrid'), stats = $('qNavStats');
  let isOpen = false;
  const flag = '<span class="q-pill-flag"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg></span>';
  function position() {
    if (window.innerWidth <= 480) { panel.style.removeProperty('--q-nav-bottom'); panel.style.removeProperty('--q-nav-left'); return; }
    const rect = trigger.getBoundingClientRect(), half = (panel.offsetWidth || Math.min(420, window.innerWidth - 32)) / 2;
    panel.style.setProperty('--q-nav-bottom', `${window.innerHeight - rect.top + 10}px`);
    panel.style.setProperty('--q-nav-left', `${Math.max(half + 12, Math.min(rect.left + rect.width / 2, window.innerWidth - half - 12))}px`);
  }
  function setOpen(open, returnFocus = false) {
    isOpen = open;
    if (open) { refresh(); position(); }
    panel.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    trigger.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    grid.querySelectorAll('.q-pill').forEach(p => p.setAttribute('tabindex', open ? '0' : '-1'));
    if (open) setTimeout(() => (grid.querySelector('.q-pill.is-current') || grid.querySelector('.q-pill'))?.focus(), 280);
    else if (returnFocus) trigger.focus();
  }
  function refresh() {
    const questions = getQuestions();
    if (!questions.length) return;
    if (grid.childElementCount !== questions.length) {
      stats.innerHTML = `${graded ? `
      <div class="q-stat-item"><div class="q-legend-icon-correct"><span class="material-icons-round">check</span></div>Correct</div>
      <div class="q-stat-item"><div class="q-legend-icon-incorrect"><span class="material-icons-round">close</span></div>Incorrect</div>` : ''}
      <div class="q-stat-item"><div class="q-legend-icon-flag"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.5"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg></div>Flagged</div>
      <div class="q-stat-item"><div class="q-legend-icon-attempted"></div>Attempted</div>
      <span class="q-stat-total">${questions.length} total</span>`;
      grid.innerHTML = '';
      questions.forEach((_, i) => {
        const pill = document.createElement('button');
        pill.type = 'button'; pill.className = 'q-pill'; pill.setAttribute('role', 'listitem'); pill.tabIndex = -1;
        pill.addEventListener('click', () => { goTo(i); setOpen(false); });
        grid.appendChild(pill);
      });
    }
    grid.querySelectorAll('.q-pill').forEach((pill, i) => {
      const q = questions[i], current = i === getIndex();
      pill.className = `q-pill is-${status(q)}${current ? ' is-current' : ''}`;
      pill.setAttribute('aria-label', `Question ${i + 1}${current ? ', current' : ''}, ${status(q)}${isFlagged(q) ? ', flagged for review' : ''}`);
      pill.innerHTML = String(i + 1) + (isFlagged(q) ? flag : '');
    });
  }
  trigger.addEventListener('click', () => setOpen(!isOpen));
  document.addEventListener('keydown', e => { if (isOpen && e.key === 'Escape') setOpen(false, true); });
  document.addEventListener('pointerdown', e => { if (isOpen && !panel.contains(e.target) && !trigger.contains(e.target)) setOpen(false); });
  window.addEventListener('resize', () => { if (isOpen) position(); }, { passive: true });
  return { refresh, close: () => setOpen(false) };
}
