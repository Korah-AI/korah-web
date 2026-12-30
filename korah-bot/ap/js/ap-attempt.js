/**
 * AP attempt — the state machine behind ap/attempt.html.
 *
 * States (single page, sections toggled):
 *   pre        -> time, points and calculator rule, Start button (no question yet)
 *   active     -> timer running, prompt stays on screen, typed box + photo upload
 *   transcribe -> thumbnails + editable transcription, Confirm and grade
 *   grading    -> spinner while KorahAPGrader works
 *   feedback   -> score card, rubric points, priority fix, sample comparison
 *
 * Timer: reuses KorahTimer (app/timer-manager.js) for start + persistence.
 * KorahTimer clamps remaining at 0 and resets startedAt on completion, so we
 * keep our own attemptStartAt to compute a real timeSpentSec that can run past
 * the allotted time. The timer never hard-locks; it turns red and counts up.
 *
 * Photos: downscaled client-side (longest edge ~2000px, JPEG 0.8) to stay well
 * under the 4.5MB /api/r cap. Tiny images are rejected up front; blurry ones
 * put up a warning but can be confirmed, because the transcription review step
 * is the real safety net.
 */

(function (global) {
  'use strict';

  const MAX_EDGE = 2000;
  const JPEG_QUALITY = 0.8;
  const BLUR_WARN = 24;
  const BLUR_BLOCK = 8;
  const TINY_EDGE = 150;

  const params = new URLSearchParams(location.search);
  const courseSlug = params.get('course') || '';
  const frqId = params.get('frq') || '';

  const state = {
    view: 'pre',
    frq: null,
    course: (window.KorahAP && window.KorahAP.getCourse && window.KorahAP.getCourse(courseSlug)) || null,
    images: [],          // { dataUrl, width, height, tiny, blur, page }
    typed: '',
    transcript: '',
    attemptStartAt: null,
    gradeResult: null,
    disputed: new Set(),
    savedAttemptId: null,
    saving: false,
  };

  const $ = (id) => document.getElementById(id);
  const views = { pre: 'view-pre', active: 'view-active', transcribe: 'view-transcribe', grading: 'view-grading', feedback: 'view-feedback' };

  /* ── Render helpers ────────────────────────────────────────────────────── */

  function el(id) { return $(id); }

  let editor = null;
  let answerEditor = null;

  function updateTranscriptCount() {
    const c = el('transcript-count');
    if (c) c.textContent = (editor ? editor.getValue().length : 0).toLocaleString() + ' / 20,000';
  }
  function updateAnswerCount() {
    const c = el('answer-count');
    if (c) c.textContent = (answerEditor ? answerEditor.getValue().length : 0).toLocaleString() + ' / 20,000';
  }
  function showView(name) {
    Object.keys(views).forEach((k) => { $(views[k]).hidden = k !== name; });
    state.view = name;
    if (name === 'active') window.scrollTo(0, 0);
  }

  function renderMath(container) {
    if (container && typeof renderMathInElement === 'function') {
      try {
        renderMathInElement(container, {
          delimiters: [
            { left: '\\(', right: '\\)', display: false },
            { left: '$$', right: '$$', display: true },
          ],
          throwOnError: false,
        });
      } catch (e) {
        console.warn('[KorahAP] katex render failed', e);
      }
    }
  }

  function safeHtml(text) {
    let html = String(text || '');
    if (window.DOMPurify) {
      html = window.DOMPurify.sanitize(html, { USE_PROFILES: { html: true, mathMl: true, svg: true } });
    }
    return html;
  }

  function esc(text) {
    return String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function formatTime(sec) {
    const m = Math.floor(Math.max(0, sec) / 60).toString().padStart(2, '0');
    const s = (Math.max(0, sec) % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  /* ── Prompt rendering ──────────────────────────────────────────────────── */

  function renderPrompt(frq) {
    const activePrompt = el('frq-active-prompt');
    document.title = `Korah AI | ${frq.title}`;

    $('ap-page-title').textContent = frq.title;
    $('ap-frq-breadcrumb').textContent = `${state.course.name}, ${window.KorahAP.frqLabel(frq).replace(/^M/, 'm')}`;

    const body = (p) => `
      ${safeHtml(p.prompt || '')}
      ${stimulusHtml(p)}
      ${(p.figures || []).map(figureHtml).join('')}
      ${(p.parts || []).map((part) => `
        <div class="ap-part-block">
          <span class="ap-part-label">${esc(part.label)}</span>
          <p class="ap-part-text">${safeHtml(part.text || '')}</p>
          ${(part.figures || []).map(figureHtml).join('')}
        </div>`).join('')}
      ${p.modeledOn && p.modeledOn.url ? `
        <p class="ap-frq-source">Original practice modeled on the
          <a href="${esc(p.modeledOn.url)}" target="_blank" rel="noopener">${esc(p.modeledOn.label)}</a>
          released by College Board.</p>` : ''}
    `;

    activePrompt.innerHTML = body(frq);
    renderMath(activePrompt);

    const points = countPoints(frq);
    el('pre-facts').textContent = `${frq.timeAllottedMin} minutes, ${points} point${points === 1 ? '' : 's'}, ${frq.calculatorAllowed ? 'calculator allowed' : 'no calculator'}`;
  }

  // The stimulus (source excerpts, data tables) as plain text. When its first paragraph
  // repeats the prompt, that paragraph is dropped so the prompt is not shown twice.
  // Stimuli marked display: false only describe figures for the grader.
  function stimulusHtml(frq) {
    const s = frq.stimulus;
    if (!s || !s.content || s.display === false) return '';
    let paras = String(s.content).split(/\n\s*\n/);
    const lead = String(frq.prompt || '').replace(/\\\(|\\\)/g, '').slice(0, 40);
    if (lead && paras[0].replace(/\\\(|\\\)/g, '').startsWith(lead)) paras = paras.slice(1);
    if (!paras.length) return '';
    return `<div class="ap-frq-stimulus">${paras.map((t) => `<p>${esc(t).replace(/\n/g, '<br/>')}</p>`).join('')}</div>`;
  }

  // A page-only figure: an SVG diagram or a data table, with its caption above.
  function figureHtml(f) {
    const caption = f.caption ? `<figcaption>${esc(f.caption)}</figcaption>` : '';
    const inner = f.table
      ? `<table class="ap-frq-table" aria-label="${esc(f.alt || f.caption)}">
          <thead><tr>${f.table.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${f.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>`
      : safeHtml(f.svg);
    return `<figure class="ap-frq-figure">${caption}${inner}</figure>`;
  }

  function countPoints(frq) {
    return (frq.parts || []).reduce((n, p) => n + (p.rubricPoints || []).length, 0);
  }

  /* ── Timer ─────────────────────────────────────────────────────────────── */

  function startAttemptClock() {
    if (!window.KorahTimer) return;
    state.attemptStartAt = Date.now();
    window.KorahTimer.start(state.frq.timeAllottedMin);
    // Its own tick: KorahTimer goes quiet at zero, and this clock counts past it.
    state.clockId = setInterval(tickClock, 1000);
    tickClock();
  }

  function tickClock() {
    const remaining = (state.frq.timeAllottedMin || 0) * 60 - timeSpentSec();
    const pill = el('timer-pill');
    pill.textContent = remaining < 0 ? `${formatTime(-remaining)} over` : formatTime(remaining);
    pill.classList.toggle('k-red', remaining < 0);
    pill.classList.toggle('k-blue', remaining >= 0);
  }

  function timeSpentSec() {
    if (!state.attemptStartAt) return 0;
    return Math.max(0, Math.floor((Date.now() - state.attemptStartAt) / 1000));
  }

  /* ── Image handling ────────────────────────────────────────────────────── */

  function processImage(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const tiny = img.width < TINY_EDGE || img.height < TINY_EDGE;
        const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
        URL.revokeObjectURL(url);
        resolve({ dataUrl, width: w, height: h, tiny, blur: computeBlur(canvas) });
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  function computeBlur(canvas) {
    try {
      const W = 96;
      const g = document.createElement('canvas');
      g.width = W;
      g.height = Math.max(1, Math.round(W * canvas.height / canvas.width));
      const gctx = g.getContext('2d');
      gctx.drawImage(canvas, 0, 0, g.width, g.height);
      const d = gctx.getImageData(0, 0, g.width, g.height).data;
      const n = g.width * g.height;
      const grey = new Float32Array(n);
      for (let i = 0; i < n; i++) grey[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
      const violet = new Float32Array(n);
      let mean = 0;
      for (let y = 0; y < g.height; y++) {
        for (let x = 0; x < g.width; x++) {
          const i = y * g.width + x;
          if (x <= 0 || y <= 0 || x >= g.width - 1 || y >= g.height - 1) { violet[i] = 0; continue; }
          violet[i] = 4 * grey[i] - grey[i - 1] - grey[i + 1] - grey[i - g.width] - grey[i + g.width];
          mean += violet[i];
        }
      }
      mean /= n;
      let variance = 0;
      for (let i = 0; i < n; i++) variance += (violet[i] - mean) * (violet[i] - mean);
      return variance / n;
    } catch (e) {
      return 100; // couldn't measure; assume fine
    }
  }

  function renderPhotoGrid() {
    const grid = el('photo-grid');
    if (state.images.length === 0) {
      grid.innerHTML = '';
      el('photo-drop').hidden = false;
      el('photo-warning').hidden = true;
      return;
    }
    el('photo-drop').hidden = true;
    let warn = null;
    grid.innerHTML = state.images.map((im, i) => {
      const tiny = im.tiny ? '<span class="ap-badge ap-badge-todo">Too small</span>' : '';
      return `
        <div class="ap-photo-thumb">
          <img src="${im.dataUrl}" alt="Page ${i + 1}"/>
          <button type="button" class="ap-photo-remove" data-remove="${i}" aria-label="Remove page ${i + 1}">&times;</button>
          <div class="ap-photo-page">Page ${i + 1}${im.blur < BLUR_BLOCK ? ', blurry' : ''}</div>
        </div>`;
    }).join('') + `
      <button type="button" class="ap-photo-drop" id="photo-drop-more"><span class="material-icons-round">add_a_photo</span> Add a page</button>`;

    const tinyCount = state.images.filter((i) => i.tiny).length;
    const blurLow = state.images.filter((i) => i.blur < BLUR_WARN);
    if (tinyCount > 0) {
      warn = 'Some pages are too small to read. Remove them and take the photo closer to the page.';
    } else if (blurLow.length > 0) {
      warn = 'Some pages look blurry. Retake them, or fix any mistakes in the next step.';
    }
    const w = el('photo-warning');
    w.hidden = !warn;
    w.innerHTML = warn
      ? `<span class="material-icons-round">warning</span><span>${warn}</span>`
      : '';
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    el('photo-feedback').textContent = 'Processing photos...';
    const results = await Promise.all(files.map(processImage));
    el('photo-feedback').textContent = '';
    let added = 0;
    results.forEach((r, i) => {
      if (!r) return;
      if (r.tiny) {
        el('photo-feedback').textContent = 'One photo was too small and was skipped. Bring the camera closer to the page.';
        return;
      }
      state.images.push(Object.assign(r, { page: state.images.length + 1 + i }));
      added++;
    });
    if (added) renderPhotoGrid();
  }

  function renderTranscription() {
    const strip = el('transcribe-thumbs');
    strip.innerHTML = state.images.map((im, i) =>
      `<img src="${im.dataUrl}" alt="Page ${i + 1}"/>`).join('');
    if (editor) editor.setValue(state.transcript);
    updateTranscriptCount();
    el('transcribe-note').textContent = state.images.length
      ? 'Fix anything we misread from your photos.'
      : 'Review your answer before grading.';
  }

  /* ── Feedback rendering ────────────────────────────────────────────────── */

  function renderFeedback(result) {
    const frq = state.frq;

    // Score head
    const head = el('feedback-head');
    const share = result.totalPoints ? result.score / result.totalPoints : 0;
    head.innerHTML = `
      <div class="ap-score-card k-cell ${share >= 0.7 ? 'k-green' : share >= 0.4 ? 'k-orange' : 'k-red'}">
        <div class="ap-score-big">${result.score}/${result.totalPoints}</div>
        <div class="ap-exam-text">
          <div class="ap-score-pips" aria-hidden="true">${result.verdicts.map((v) => `<i${v.earned ? ' class="is-earned"' : ''}></i>`).join('')}</div>
          <span>${esc(feedbackTimeLine())}</span>
          ${result.canned ? '<span>This is sample feedback. We could not reach the grader.</span>' : ''}
        </div>
      </div>`;

    // Rubric ledger
    const ledger = el('feedback-ledger');
    ledger.innerHTML = result.verdicts.map((v) => {
      const cls = v.earned ? 'earned' : 'missed';
      const icon = v.earned ? 'check' : 'close';
      const cat = state.course ? window.KorahAP.categoryLabel(courseSlug, v.category) : v.category;
      const note = v.earned
        ? (v.evidence ? `<div class="ap-ledger-note">You wrote “${esc(v.evidence)}”</div>` : '')
        : `<div class="ap-ledger-note">${esc(v.feedback || 'No feedback for this point.')}</div>`;
      const disputed = state.disputed.has(v.rubricPointId);
      return `
        <div class="ap-ledger-row ${cls}" data-point="${esc(v.rubricPointId)}">
          <span class="ap-ledger-status"><span class="material-icons-round" aria-label="${v.earned ? 'Earned' : 'Missed'}">${icon}</span></span>
          <div class="ap-ledger-body">
            <div class="ap-ledger-criterion">${esc(v.partLabel ? v.partLabel + ' ' : '')}${esc(v.criterion || v.rubricPointId)}</div>
            ${note}
            <div class="ap-ledger-foot"><span>${esc(cat)}</span>
              <button type="button" class="ap-dispute-btn${disputed ? ' is-disputed' : ''}" data-dispute="${esc(v.rubricPointId)}" aria-pressed="${disputed}">${disputed ? 'Flagged' : 'I disagree'}</button></div>
          </div>
        </div>`;
    }).join('');

    renderMath(ledger);

    /* Fix card */
    el('fix-text').innerHTML = safeHtml(result.priorityFix || '');
    renderMath(el('fix-text'));

    /* Sample comparison */
    el('compare-student').innerHTML = safeHtml(state.transcript || '');
    renderMath(el('compare-student'));
    el('compare-sample').innerHTML = safeHtml(frq.sampleResponse || 'This question has no sample answer yet.');
    renderMath(el('compare-sample'));

    el('btn-try-another').href = `./frqs.html?course=${encodeURIComponent(courseSlug)}`;
    el('btn-view-progress').href = `./progress.html?course=${encodeURIComponent(courseSlug)}`;

    showView('feedback');
    window.scrollTo(0, 0);
  }

  function feedbackTimeLine() {
    const allotted = (state.frq.timeAllottedMin || 0) * 60;
    const spent = timeSpentSec();
    const m = Math.floor(spent / 60);
    const s = spent % 60;
    return `You took ${m}:${s.toString().padStart(2, '0')} of ${state.frq.timeAllottedMin}:00`;
  }

  function bindFeedback() {
    el('feedback-ledger').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dispute]');
      if (!btn) return;
      const pointId = btn.getAttribute('data-dispute');
      if (state.disputed.has(pointId)) state.disputed.delete(pointId);
      else state.disputed.add(pointId);
      const on = state.disputed.has(pointId);
      btn.classList.toggle('is-disputed', on);
      btn.setAttribute('aria-pressed', on);
      btn.textContent = on ? 'Flagged' : 'I disagree';
      maybeSaveDisputes();
    });
  }

  function maybeSaveDisputes() {
    if (state.savedAttemptId && window.KorahAPProgress && window.KorahAPProgress.flagDisputed) {
      window.KorahAPProgress.flagDisputed(state.savedAttemptId, Array.from(state.disputed))
        .catch(() => {});
    }
  }

  /* ── Flow ──────────────────────────────────────────────────────────────── */

  async function submitAttempt() {
    const transcript = state.transcript || '';
    const payload = {
      frqId: state.frq.id,
      course: courseSlug,
      confirmedTranscript: transcript,
      rubricVerdicts: state.gradeResult.verdicts.map((v) => ({
        rubricPointId: v.rubricPointId,
        category: v.category,
        partLabel: v.partLabel,
        earned: v.earned,
        evidence: v.evidence,
        feedback: v.feedback,
      })),
      score: state.gradeResult.score,
      totalPoints: state.gradeResult.totalPoints,
      timeAllottedSec: (state.frq.timeAllottedMin || 0) * 60,
      timeSpentSec: timeSpentSec(),
      disputedPoints: Array.from(state.disputed),
      createdAt: new Date().toISOString(),
    };
    if (window.KorahAPProgress && window.KorahAPProgress.saveAttempt) {
      try {
        const ref = await window.KorahAPProgress.saveAttempt(payload);
        state.savedAttemptId = ref && ref.id ? ref.id : null;
      } catch (e) {
        console.warn('[KorahAP] attempt save failed (data stays visible, not stored):', e);
      }
    }
  }

  async function runGrade(transcript) {
    state.transcript = transcript;
    el('submit-panel').textContent = '';
    el('photo-feedback').textContent = '';
    showView('grading');
    try {
      const result = await window.KorahAPGrader.grade(state.frq, transcript, courseSlug);
      state.gradeResult = result;
      state.disputed = new Set();
      clearInterval(state.clockId);
      await submitAttempt();
      renderFeedback(result);
    } catch (e) {
      alertPanel('Grading failed. ' + (e && e.message ? e.message : 'Please try again.'));
      showView(state.images.length ? 'transcribe' : 'active');
    }
  }

  function alertPanel(message) {
    const w = el('photo-feedback');
    if (w) {
      w.textContent = message;
      w.hidden = false;
    }
    console.warn('[KorahAP] grading blocked:', message);
  }

  async function init() {
    if (!window.KorahAP) {
      $('ap-app-root').innerHTML = '<p class="ap-panel-empty">This page could not load. Refresh to try again.</p>';
      return;
    }

    if (!state.course) {
      $('ap-app-root').innerHTML = '<p class="ap-panel-empty">We do not have that course yet. <a href="./index.html">See all courses</a></p>';
      return;
    }

    // Mount the math-chip transcript editor + palette (correct-my-transcription).
    const editorHost = el('transcript-editor');
    if (editorHost && window.KorahMathEditor) {
      editor = window.KorahMathEditor.attach(editorHost, {
        value: state.transcript,
        onInput: updateTranscriptCount,
      });
      window.KorahMathEditor.attachPalette(el('math-palette-host'), editor);
      updateTranscriptCount();
    }

    // Phase 3: same editor/palette backs the typed answer box (typing state).
    // wrapMath wraps palette inserts in \(...\) so typed math renders as chips.
    const answerHost = el('answer-box');
    if (answerHost && window.KorahMathEditor) {
      answerEditor = window.KorahMathEditor.attach(answerHost, {
        value: state.typed,
        wrapMath: true,
        noun: 'answer',
        onInput: (s) => { state.typed = s; updateAnswerCount(); },
      });
      window.KorahMathEditor.attachPalette(el('answer-palette-host'), answerEditor);
      updateAnswerCount();
    }

    const frq = await window.KorahAP.getFrq(courseSlug, frqId);
    if (!frq) {
      $('ap-app-root').innerHTML = `<p class="ap-panel-empty">We could not find that question. <a href="./frqs.html?course=${encodeURIComponent(courseSlug)}">See all ${esc(state.course.name)} questions</a></p>`;
      return;
    }
    state.frq = frq;
    renderPrompt(frq);

    // restore a running timer in case of a mid-attempt reload
    if (window.KorahTimer) {
      const s = window.KorahTimer.getState();
      if (s && s.isRunning && s.startedAt) state.attemptStartAt = s.startedAt;
    }

    wireEvents();
    showView('pre');
  }

  function wireEvents() {
    el('btn-start').addEventListener('click', () => {
      startAttemptClock();
      showView('active');
      el('answer-box').focus();
    });

    // answer-box typing is handled by the math editor's onInput (state.typed).

    el('photo-input').addEventListener('change', (e) => {
      addFiles(e.target.files);
      e.target.value = '';
    });
    el('photo-drop-btn') && el('photo-drop-btn').addEventListener('click', () => el('photo-input').click());
    el('photo-drop') && el('photo-drop').addEventListener('click', () => el('photo-input').click());

    el('photo-grid').addEventListener('click', (e) => {
      if (e.target.closest('[data-remove]')) {
        const idx = Number(e.target.closest('[data-remove]').getAttribute('data-remove'));
        state.images.splice(idx, 1);
        renderPhotoGrid();
      } else if (e.target.closest('#photo-drop-more')) {
        el('photo-input').click();
      }
    });

    el('btn-submit').addEventListener('click', async () => {
      if (state.images.length) {
        el('submit-panel').textContent = 'Reading your photos...';
        try {
          const t = await window.KorahAPGrader.transcribe(state.frq, state.images.map((i) => i.dataUrl), courseSlug);
          state.transcript = t.transcript;
          renderTranscription();
          showView('transcribe');
          el('submit-panel').textContent = '';
        } catch (err) {
          el('submit-panel').textContent = 'Could not read the photos: ' + (err && err.message ? err.message : 'unknown error');
        }
      } else {
        const typed = (answerEditor ? answerEditor.getValue() : el('answer-box').textContent || '').trim();
        if (!typed) {
          el('submit-panel').textContent = 'Type an answer or add a photo first.';
          return;
        }
        const check = answerEditor ? answerEditor.validate() : { ok: true };
        if (!check.ok) {
          el('submit-panel').textContent = check.problems[0].message;
          return;
        }
        state.transcript = typed;
        await runGrade(typed);
      }
    });

    el('btn-confirm-transcript').addEventListener('click', () => {
      const edited = (editor ? editor.getValue() : '').trim();
      if (!edited) {
        el('submit-panel').textContent = 'There is nothing to grade yet.';
        return;
      }
      const check = editor ? editor.validate() : { ok: true };
      if (!check.ok) {
        el('submit-panel').textContent = check.problems[0].message;
        return;
      }
      runGrade(edited);
    });

    el('btn-retranscribe').addEventListener('click', () => {
      if (editor) editor.reset(state.transcript);
      updateTranscriptCount();
    });

    bindFeedback();
  }

  /* boot after korahReady so guest/signed setup and KorahDB are in place */
  function boot() {
    init();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : this);