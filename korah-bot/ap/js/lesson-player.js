// Lesson player for ap/lesson.html?course=<slug>&lesson=<slug>.
// The whole lesson lives on one board that grows downward: each beat draws
// below the last, and check answers, Korah's feedback, explanations and
// "Ask Korah" replies appear inline on the board where they happen.
// Recordings, Korah speech or a caption clock drive the drawing. Choice checks are graded here;
// open checks and questions go to /api/ap/lesson.
import { prepareBoard, createBoard, createPad, renderRich } from './lesson-board.js';
import { createNarrator, narrationMode, recordingUrl, recordingTime } from './lesson-voice.js';
import { captions } from './lesson-captions.js';
import { parseSay, LESSON_EXPANSION } from './lesson-format.js';
import { createInk } from './lesson-ink.js';
import { roundMarker } from './round-marker.js';
import { acknowledgement } from './lesson-encouragement.js';
import { getCourse, unitLabel } from './mcq-bank.js';
import { korahFrame } from './korah-motion.js';

const API = '/api/ap/lesson';
const TONES = { math: 'blue', life: 'green' };
const RANK = { missed: 0, partial: 1, understood: 2 };
const RATES = [1, 1.25, 1.5, 0.75];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (name, cls = '') => `<span class="material-icons-round ${cls}" aria-hidden="true">${name}</span>`;
const div = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
const outcomeLabel = o => ({ understood: 'Understood', partial: 'Partly there', missed: 'Review this' }[o] || '');
const smooth = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

export async function startLessonPlayer({ courseSlug, lessonSlug, progress }) {
  const course = getCourse(courseSlug);
  const base = `./data/${courseSlug}/lessons/`;
  const praiseVersions = {};
  const [lesson, index] = await Promise.all([
    fetch(base + lessonSlug + '.json', {cache:'no-cache'}).then(r => (r.ok ? r.json() : null)).catch(() => null),
    fetch(base + 'index.json', {cache:'no-cache'}).then(r => (r.ok ? r.json() : null)).catch(() => null),
  ]);
  if (!course || !lesson) {
    $('lpTitle').textContent = 'Lesson not found';
    return;
  }

  // ── Page frame ────────────────────────────────────────────────────────────
  const mode = narrationMode(lesson.beats);
  const captionOnly = mode === 'Captions';
  if (!captionOnly) {
    fetch('./data/encouragement/versions.json', {cache:'no-cache'})
      .then(r => r.ok ? r.json() : {}).then(v => Object.assign(praiseVersions, v)).catch(() => {});
  }
  const tone = TONES[course.tone] || 'blue';
  const page = document.querySelector('.ap-page');
  page.style.setProperty('--acc', `var(--tone-${tone})`);
  page.style.setProperty('--acc-fill', `var(--fill-${tone})`);
  document.title = `Korah AI — ${lesson.title}`;
  $('lpClose').href = `./lessons.html?course=${courseSlug}`;
  $('chat-title').textContent = lesson.title;
  $('lpKorah').innerHTML = korahFrame('Welcome', 0);
  $('lpKicker').textContent = `${course.name} · ${unitLabel(course, lesson.unit)} · Topic ${lesson.topic}`;
  $('lpTitle').textContent = lesson.title;
  $('lpObjectives').innerHTML = lesson.objectives.map(o => `<li><strong>${esc(o.code)}</strong> ${renderRich(o.statement)}</li>`).join('');
  // The stage is laid out behind the start screen, because drawings are measured as they are built.
  $('lpStage').hidden = false;
  $('lpStage').inert = true;

  const beats = lesson.beats;
  const boardEl = $('lpBoard');
  await prepareBoard(boardEl,lesson);
  const sketch = boardEl.classList.contains('lb-sketch');
  if (sketch) {
    boardEl.before($('lpCaption'));
    $('lpCaption').classList.add('lp-phrase');
  }
  const board = createBoard(boardEl,stop);
  function react(name) {
    if(cur) board.react(cur.handle.section,name);
  }
  createInk(boardEl, $('lpTools'), page);
  const audio = new Audio();
  audio.preload = 'auto';

  const narrator = createNarrator(courseSlug, lessonSlug);
  let sound = localStorage.getItem('korah_lesson_voice') !== 'off';
  let pendingReveal = false, speaking = false, revision = 0;
  function syncVoice() {
    audio.muted = !sound;
    $('lpVoice').innerHTML = icon(sound ? 'volume_up' : 'volume_off');
    $('lpVoice').setAttribute('aria-pressed', sound);
    $('lpVoice').title = sound ? 'Mute narration' : 'Enable narration';
  }
  syncVoice();
  function fallback() {
    speaking = false;
    clockStart = performance.now() - t / rate;
    applyCc(true);
    $('lpVoice').title = 'Narration unavailable. Showing captions.';
  }
  function readReply(text, after = () => {}, audioData) {
    stop();
    const reply = text.trim();
    if (!sound || !reply || audioData === null) return after();
    pendingReveal = after === play;
    if (audioData) {
      narrator.speak('', rate, after, after, 0, {}, 'data:audio/wav;base64,' + audioData);
    } else {
      // Offline development can still use the existing local voice worker.
      narrator.speak(reply, rate, after, after);
    }
  }
  // Reuse the exact response in this tab. Replaying never requests a new grade,
  // explanation or voice generation.
  function addReplay(container, audioData) {
    if (!audioData) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lp-btn ghost lp-reply-replay';
    button.innerHTML = icon('replay') + 'Replay Korah';
    button.onclick = () => {
      stop();
      narrator.speak('', rate, () => {}, () => {}, 0, {}, 'data:audio/wav;base64,' + audioData);
    };
    container.append(button);
  }

  const saved = (await progress?.get(courseSlug, lessonSlug).catch(() => null)) || null;
  const checks = Object.fromEntries(Object.entries(saved?.checks || {}).map(([id, c]) => [id, { ...c, resolved: true }]));
  let furthest = saved?.furthestBeat || 0;
  let finished = saved?.status === 'finished';
  let cur = null;        // { i, part, handle, starts, dur, tokens }
  let t = 0, playing = false, clockStart = 0, raf = 0, rate = 1, advanceTimer = 0, follow = true;

  // Per beat: { title, section, main, answer, pad, revealSection, reveal, tail }.
  // tail is the last board node that belongs to the beat, so later nodes go after it.
  const nodes = beats.map(() => ({}));
  const tailBefore = i => { for (let k = i - 1; k >= 0; k--) if (nodes[k].tail) return nodes[k].tail; return null; };
  const place = (node, after) => (after ? after.after(node) : boardEl.prepend(node));

  // ── Building the board ────────────────────────────────────────────────────
  function ensure(i, part) {
    const n = nodes[i], beat = beats[i];
    if (!n.main) {
      const prev = i > 0 ? nodes[i - 1] : null;
      if (beat.keep && prev?.main) {
        n.section = prev.revealSection || prev.section;
        n.tail = prev.tail;
      } else {
        n.title = div('lb-beat-title' + (beat.kind === 'check' ? ' is-check' : ''),
          `${beat.kind === 'check' ? icon('quiz') : `<span class="lb-beat-num">${i + 1}</span>`}<span>${beat.kind === 'check' ? 'Your turn' : esc(beat.title)}</span>`);
        n.title.dataset.beat = i;
        if (beat.kind !== 'check') roundMarker(n.title.lastElementChild, i);
        place(n.title, tailBefore(i));
        n.section = board.newSection(n.title);
        n.tail = n.section.svg;
      }
      n.main = board.addPart(n.section, beat.draw, beat.cues, beat.kind === 'check');
      if (beat.kind === 'check') {
        n.answer = div('lb-answer');
        n.answer.dataset.beat = i;
        n.tail.after(n.answer);
        n.tail = n.answer;
        renderCheck(i);
      }
    }
    if (part === 'reveal' && !n.reveal) {
      n.revealSection = board.newSection(n.tail);
      n.reveal = board.addPart(n.revealSection, beat.reveal.draw, beat.reveal.cues);
      // The check's buttons follow the explanation, at the bottom of the check.
      const actions = n.answer.querySelector('.lp-check-actions');
      actions.classList.add('is-after');
      n.revealSection.svg.after(actions);
      n.tail = actions;
    }
  }

  // ── Following the drawing ─────────────────────────────────────────────────
  function bringIntoView(node, edge = 'bottom') {
    if (!follow || !node) return;
    const r = node.getBoundingClientRect();
    // The caption sticks to the top of the page, below the progress bar on phones.
    const top = page.getBoundingClientRect().top + 16 + (sketch ? $('lpCaption').offsetHeight + parseFloat(getComputedStyle($('lpCaption')).top) : 0);
    const bottom = $('lpDock').getBoundingClientRect().top - 24;
    let dy = 0;
    if (edge === 'top' || r.top < top) dy = r.top - top;
    else if (r.bottom > bottom) dy = Math.min(r.bottom - bottom, r.top - top);
    // Absolute target: a second call mid-scroll replaces the first instead of stopping short.
    if (Math.abs(dy) > 2) page.scrollTo({ top: page.scrollTop + dy, behavior: smooth() });
  }
  const setFollow = on => { follow = on; $('lpFollow').hidden = on; };
  ['wheel', 'touchmove'].forEach(ev => page.addEventListener(ev, () => { if (playing) setFollow(false); }, { passive: true }));
  $('lpFollow').addEventListener('click', () => {
    setFollow(true);
    bringIntoView(cur.part === 'main' ? (nodes[cur.i].title || nodes[cur.i].section.svg) : nodes[cur.i].revealSection.svg, 'top');
  });

  // ── Progress rail (jump to any part already reached) ─────────────────────
  // Teach parts are bars, checks are question marks that turn into their result,
  // and a flag marks the end of the lesson.
  const CHECK_ICONS = { understood: 'check_circle', partial: 'adjust', missed: 'cancel' };
  function renderTrack() {
    $('lpTrack').innerHTML = beats.map((b, i) => {
      const o = checks[b.id]?.outcome;
      const done = i < cur.i || finished;
      const cls = ['lp-seg', b.kind === 'check' && 'is-check', done && 'is-done', i === cur.i && !finished && 'is-current', o && `is-${o}`].filter(Boolean).join(' ');
      const mark = b.kind === 'check' ? icon(CHECK_ICONS[o] || 'help_outline') : '<i></i>';
      const label = b.kind === 'check' ? `Check: ${b.title}` : b.title;
      return `<button type="button" class="${cls}" data-beat="${i}" title="${esc(label)}" aria-label="${esc(label)}" ${i > furthest ? 'disabled' : ''}>${mark}</button>`;
    }).join('') + `<span class="lp-seg is-end${finished ? ' is-done' : ''}" title="End of the lesson">${icon(finished ? 'flag' : 'outlined_flag')}</span>`;
    $('lpPct').textContent = `${finished ? 100 : Math.round((cur.i / beats.length) * 100)}%`;
  }
  $('lpTrack').addEventListener('click', e => {
    const b = e.target.closest('[data-beat]');
    if (b && !b.disabled) { setFollow(true); load(+b.dataset.beat, 'main', true); }
  });

  // ── Captions ──────────────────────────────────────────────────────────────
  function renderCaption() {
    if (sketch) {
      cur.caption=captions($('lpCaption'),cur.tokens,cur.starts,renderRich);
      return;
    }
    $('lpCaption').innerHTML = cur.tokens.map((tk, k) => `<span class="lp-word" data-k="${k}">${renderRich(tk.show)}</span>`).join(' ');
    $('lpCaption').scrollTop = 0;
  }
  function updateCaption() {
    if (cur.caption) return cur.caption(t);
    const box = $('lpCaption'), spans = box.children;
    let last = null;
    cur.tokens.forEach((tk, k) => {
      const said = t >= (cur.starts[tk.from] ?? 0);
      spans[k]?.classList.toggle('is-said', said);
      if (said) last = spans[k];
    });
    if (last && last.offsetTop + last.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = last.offsetTop - 4;
  }

  // ── Playback ──────────────────────────────────────────────────────────────
  function load(i, part = 'main', autoplay = false) {
    stop();
    clearTimeout(advanceTimer);
    const beat = beats[i];
    ensure(i, part);
    const n = nodes[i];
    const seg = part === 'main' ? beat : beat.reveal;
    const handle = part === 'main' ? n.main : n.reveal;
    // Leaving a part early still leaves it fully drawn, so the board never has gaps.
    if (cur && cur.handle !== handle) cur.handle.finish();
    handle.reset();
    const beatChanged = cur?.i !== i;
    cur = { i, part, handle, ...parseSay(seg.say), starts: seg.audio.wordStartsMs, dur: seg.audio.durationMs };
    const expressions = {hook:'Welcome',idea:'Explaining',example:'Reading',mistake:'Surprised','exam-tip':'Idea',recap:'Proud'};
    react(part==='reveal' ? 'Explaining' : beat.kind==='check' ? 'Curious' : expressions[beat.role] || 'Explaining');
    t = 0;
    renderCaption();
    updateCaption();
    const source = recordingUrl(base, seg.audio);
    if (source) audio.src = source;
    else audio.removeAttribute('src');
    if (beatChanged) {
      furthest = Math.max(furthest, i);
      progress?.save(courseSlug, lessonSlug, { beat: i, furthestBeat: furthest, beats: beats.length, title: lesson.title, ...(saved?.status === 'finished' ? {} : { status: 'started' }) }).catch(() => {});
    }
    boardEl.querySelectorAll('.lb-beat-title.is-current').forEach(x => x.classList.remove('is-current'));
    (n.title || nodes.slice(0, i).reverse().find(x => x.title)?.title)?.classList.add('is-current');
    renderTrack();
    syncButtons();
    bringIntoView(part === 'main' ? (n.title || n.section.svg) : n.revealSection.svg, 'top');
    if (autoplay) play();
  }

  const voiced = () => Boolean(audio.getAttribute('src'));
  const onDraw = g => bringIntoView(g);
  function tick() {
    if (speaking) t = Math.min(cur.dur - 1, narrator.progress() * cur.dur);
    else t = voiced() ? recordingTime(audio, cur.dur) : (performance.now() - clockStart) * rate;
    $('lpPlay').classList.toggle('is-loading', Boolean(speaking && narrator.loading()));
    cur.handle.update(t, cur.starts, cur.dur, onDraw);
    updateCaption();
    if (t >= cur.dur || (voiced() && audio.ended)) return ended();
    raf = requestAnimationFrame(tick);
  }
  function narrate() {
    clockStart = performance.now() - t / rate;
    if (!sound || captionOnly) return applyCc(true);
    speaking = true;
    narrator.speak(cur.spoken, rate, ended, fallback, t / cur.dur, { beatId: beats[cur.i].id, part: cur.part });
  }
  function play() {
    if (!cur || playing) return;
    if (t >= cur.dur) { load(cur.i, cur.part, true); return; }
    stop();
    playing = true;
    $('lpStart').hidden = true;
    $('lpStage').inert = false;
    if (voiced()) {
      audio.playbackRate = rate;
      const id = revision;
      audio.play().catch(() => {
        if (id !== revision) return;
        audio.removeAttribute('src');
        narrate();
      });
    } else narrate();
    raf = requestAnimationFrame(tick);
    syncButtons();
  }
  function stop() {
    pendingReveal = false;
    revision++;
    clearTimeout(advanceTimer);
    narrator.cancel();
    $('lpPlay').classList.remove('is-loading');
    speaking = false;
    playing = false;
    cancelAnimationFrame(raf);
    audio.pause();
    syncButtons();
  }
  function ended() {
    stop();
    t = cur.dur;
    cur.handle.finish();
    updateCaption();
    const beat = beats[cur.i];
    if (beat.kind === 'check' && cur.part === 'main') {
      react('Listening');
      const a = nodes[cur.i].answer;
      bringIntoView(a);
      a.querySelector('textarea')?.focus({ preventScroll: true });
    } else if (beat.kind === 'teach') {
      if (cur.i === beats.length - 1) finish();
      else if ($('lpAuto').checked) advanceTimer = setTimeout(() => load(cur.i + 1, 'main', true), 900);
    } else bringIntoView(boardEl.querySelector(`.lp-check-actions[data-beat="${cur.i}"]`));
    syncButtons();
  }

  // ── Controls ──────────────────────────────────────────────────────────────
  const blocked = () => beats[cur.i].kind === 'check' && !checks[beats[cur.i].id]?.resolved;
  function syncButtons() {
    if (!cur) return;
    $('lpPlay').innerHTML = icon(playing ? 'pause' : t >= cur.dur ? 'replay' : 'play_arrow');
    $('lpPlay').setAttribute('aria-label', playing ? 'Pause' : 'Play');
    $('lpPrev').disabled = cur.i === 0;
    $('lpNext').disabled = cur.i === beats.length - 1 || blocked();
    $('lpNext').title = blocked() ? 'Answer the check to continue' : 'Next part';
    // Only the current check offers Continue.
    boardEl.querySelectorAll('.lp-act-next').forEach(b => { b.hidden = +b.dataset.beat !== cur.i; });
  }
  const toggle = () => (playing ? stop() : play());
  const next = () => { if (!$('lpNext').disabled) { setFollow(true); load(cur.i + 1, 'main', true); } };
  const prev = () => { if (cur.i > 0) { setFollow(true); load(cur.i - 1, 'main', true); } };
  window.addEventListener('pagehide', stop);
  $('lpVoice').addEventListener('click', () => {
    sound = !sound;
    localStorage.setItem('korah_lesson_voice', sound ? 'on' : 'off');
    syncVoice();
    narrator.cancel();
    speaking = false;
    if (pendingReveal) play();
    else if (playing && !voiced()) narrate();
  });
  $('lpPlay').addEventListener('click', toggle);
  $('lpNext').addEventListener('click', next);
  $('lpPrev').addEventListener('click', prev);
  $('lpReplay').addEventListener('click', () => { setFollow(true); load(cur.i, cur.part, true); });
  $('lpRate').addEventListener('click', () => {
    rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    $('lpRate').textContent = `${rate}×`;
    narrator.setRate(rate);
    if (!speaking && playing && !voiced()) clockStart = performance.now() - t / rate;
    audio.playbackRate = rate;
  });
  const ccKey = 'korah_lesson_captions';
  const applyCc = on => { $('lpCaption').hidden = !on; $('lpCc').setAttribute('aria-pressed', on); };
  applyCc(sketch ? localStorage.getItem(ccKey)!=='off' : localStorage.getItem(ccKey)==='on');
  $('lpCc').addEventListener('click', () => {
    const on = $('lpCaption').hidden;
    localStorage.setItem(ccKey, on ? 'on' : 'off');
    applyCc(on);
  });
  document.addEventListener('keydown', e => {
    if (e.target.closest?.('textarea, input, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ' ' && e.target.closest?.('button')) return;
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); if ($('lpStart').hidden) toggle(); else begin(); }
    else if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
    else if (e.key === 'r') { setFollow(true); load(cur.i, cur.part, true); }
  });

  // ── Checks, inline on the board ───────────────────────────────────────────
  function record(beat, outcome, attempts) {
    const prevRec = checks[beat.id];
    const best = prevRec?.outcome && RANK[prevRec.outcome] > RANK[outcome] ? prevRec.outcome : outcome;
    checks[beat.id] = { attempts, outcome: best, at: Date.now(), resolved: true };
    progress?.save(courseSlug, lessonSlug, { checks: { [beat.id]: { attempts, outcome: best, at: Date.now() } } }).catch(() => {});
    renderTrack();
    syncButtons();
  }

  function doneActions(i) {
    const box = nodes[i].answer.querySelector('.lp-check-actions') || boardEl.querySelector(`.lp-check-actions[data-beat="${i}"]`);
    box.querySelectorAll('.lp-act-show').forEach(b => b.remove());
    if (box.querySelector('.lp-act-next')) return;
    box.insertAdjacentHTML('beforeend',
      `<button type="button" class="lp-btn ghost lp-act-reveal">${icon('replay')}Replay explanation</button>
       <button type="button" class="lp-btn lp-act-next" data-beat="${i}">Continue${icon('arrow_downward')}</button>`);
    box.querySelector('.lp-act-reveal').onclick = () => { setFollow(true); load(i, 'reveal', true); };
    box.querySelector('.lp-act-next').onclick = () => { setFollow(true); i === beats.length - 1 ? finish() : load(i + 1, 'main', true); };
  }

  function resolve(i, outcome, attempts, note, feedback = '', audioData, praise) {
    const beat = beats[i];
    record(beat, outcome, attempts);
    const a = nodes[i].answer;
    a.classList.add('is-done');
    a.querySelector('.lp-check-state').innerHTML = `<em class="is-${checks[beat.id].outcome}">${outcomeLabel(checks[beat.id].outcome)}</em>`;
    a.querySelectorAll('textarea, .lp-submit, .lp-pad-clear').forEach(x => (x.disabled = true));
    nodes[i].pad?.lock(true);
    if (note) { const fb = a.querySelector('.lp-feedback'); fb.innerHTML = note; fb.hidden = false; }
    doneActions(i);
    setFollow(true);
    load(i, 'reveal');
    react(praise || outcome==='understood' ? 'Celebrating' : 'Encouraging');
    if (sound && praise && !captionOnly) {
      pendingReveal = true;
      const revision = praiseVersions[praise.key] || beat.audio?.version || '1';
      narrator.speak('', rate, play, play, 0, {}, './data/encouragement/'+praise.key+'.mp3?v='+encodeURIComponent(revision));
      return;
    }
    readReply(feedback, play, audioData);
  }

  function renderCheck(i) {
    const beat = beats[i], a = beat.answer, box = nodes[i].answer;
    const done = checks[beat.id]?.resolved;
    let attempts = 0;
    box.innerHTML = `
      <div class="lp-check-state">${done ? `<em class="is-${checks[beat.id].outcome}">${outcomeLabel(checks[beat.id].outcome)}</em>` : ''}</div>
      <div class="lp-check-body"></div>
      <div class="lp-feedback" hidden></div>
      <div class="lp-check-actions" data-beat="${i}"></div>`;
    if (done) box.classList.add('is-done');
    const body = box.querySelector('.lp-check-body');
    const actions = box.querySelector('.lp-check-actions');
    const fb = box.querySelector('.lp-feedback');
    const addShow = handler => {
      if (actions.querySelector('.lp-act-show')) return;
      actions.insertAdjacentHTML('afterbegin', `<button type="button" class="lp-btn ghost lp-act-show">${icon('visibility')}Show answer</button>`);
      actions.querySelector('.lp-act-show').onclick = handler;
    };

    if (a.mode === 'choice') {
      // Unit 1 sources put every correct option first. Vary the order while
      // keeping the same letters on resume and the original indexes for audio.
      const order = a.options.map((_,k)=>k);
      // Shuffle display positions only. Original indices bind hints and recordings.
      if (LESSON_EXPANSION.includes(courseSlug)) {
        let seed=2166136261;
        for(const ch of courseSlug+'/'+lessonSlug+'/'+beat.id)
          seed=Math.imul(seed^ch.charCodeAt(0),16777619);
        for(let j=order.length-1;j>0;j--){
          seed^=seed<<13; seed^=seed>>>17; seed^=seed<<5;
          const k=(seed>>>0)%(j+1);
          [order[j],order[k]]=[order[k],order[j]];
        }
      } else if (courseSlug==='ap-biology' && lesson.unit===1) {
        let seed = 40; // Five each of A, B, C and D across the current 20 checks.
        for(const c of lessonSlug+beat.id) seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
        for(let j=order.length-1;j>0;j--) {
          const k=seed%(j+1);
          [order[j],order[k]]=[order[k],order[j]];
          seed=Math.floor(seed/(j+1));
        }
      }
      const right=order.indexOf(a.answerIndex);
      body.innerHTML = `<div class="lp-options">${order.map((k, pos) =>
        `<button type="button" class="lp-option" data-k="${k}"><span class="lp-letter">${'ABCDE'[pos]}</span><span>${renderRich(a.options[k].text)}</span></button>`).join('')}</div>`;
      const opts = [...body.querySelectorAll('.lp-option')];
      const markRight = () => { opts.forEach(o => (o.disabled = true)); opts[right].classList.add('is-right'); };
      if (done) { markRight(); doneActions(i); return; }
      opts.forEach(btn => btn.addEventListener('click', () => {
        const k = +btn.dataset.k;
        attempts++;
        if (k === a.answerIndex) {
          markRight();
          const praise=acknowledgement(courseSlug,lessonSlug,beat.id,attempts);
          resolve(i, attempts === 1 ? 'understood' : 'partial', attempts,
            `${icon('check_circle', 'is-good')}<span>${esc(praise.text)}</span>`, '', null, praise);
          return;
        }
        btn.classList.add('is-wrong');
        react('Encouraging');
        btn.disabled = true;
        const nextStep=attempts===1 ? 'Take another look at the diagram and try again.' :
          'You can try again, or choose “Show answer” and we’ll work through it together.';
        fb.innerHTML = `${icon('lightbulb', 'is-warn')}<span>${renderRich(a.options[k].misconception)} ${nextStep}</span>`;
        fb.hidden = false;
        stop();
        if (sound) {
          const recording = a.options[k].audio;
          const clip = recordingUrl(base, recording);
          if (clip || !captionOnly) narrator.speak('', rate, () => {}, () => {}, 0, { beatId: beat.id, option: k }, clip);
        }
        addShow(() => {
          markRight();
          resolve(i, 'missed', attempts, `${icon('info', 'is-info')}<span>The answer is ${'ABCDE'[right]}. Here is why.</span>`);
        });
        bringIntoView(actions);
      }));
      return;
    }

    // Open check: type, write on the board, or both.
    const canType = a.via !== 'board', canDraw = a.via !== 'text';
    body.innerHTML = `
      ${canType ? '<textarea class="lp-answer" rows="3" placeholder="Explain in your own words"></textarea>' : ''}
      ${canDraw ? `<div class="lp-pad-wrap">
          <svg class="lp-pad" aria-label="Writing space"></svg>
          <span class="lp-pad-hint">${canType ? 'Or write and sketch here' : 'Write and sketch your answer here'}</span>
          <button type="button" class="lp-pad-clear" aria-label="Clear writing">${icon('layers_clear')}</button>
        </div>` : ''}
      <div class="lp-open-row"><button type="button" class="lp-btn lp-submit">${icon('send')}Check my answer</button></div>
      <ul class="lp-criteria" hidden></ul>`;
    const padEl = body.querySelector('.lp-pad');
    const pad = padEl ? (nodes[i].pad = createPad(padEl)) : null;
    if (pad) {
      padEl.addEventListener('pointerdown', () => body.querySelector('.lp-pad-hint')?.remove(), { once: true });
      body.querySelector('.lp-pad-clear').onclick = () => pad.clear();
    }
    const submit = body.querySelector('.lp-submit');
    const textarea = body.querySelector('.lp-answer');
    if (done) {
      [textarea, submit, body.querySelector('.lp-pad-clear')].forEach(x => x && (x.disabled = true));
      pad?.lock(true);
      doneActions(i);
      return;
    }
    submit.onclick = async () => {
      const answer = textarea?.value.trim() || '';
      const ink = pad?.hasInk();
      if (!answer && !ink) { (textarea || padEl)?.focus?.(); return; }
      stop();
      const request = revision;
      attempts++;
      submit.disabled = true;
      react('Thinking');
      submit.innerHTML = `${icon('hourglass_top')}Checking`;
      fb.hidden = true;
      let v;
      try {
        const r = await fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'grade_check', audio: sound, course: courseSlug, slug: lessonSlug, beatId: beat.id, retry: attempts>1, answer, boardPng: ink ? pad.toPng() : undefined }),
        });
        v = await r.json();
        if (!r.ok) throw new Error(v.error || 'Grader error');
      } catch {
        react('Encouraging');
        fb.innerHTML = `${icon('error', 'is-bad')}<span>Korah could not check that right now. Try again, or show the answer.</span>`;
        fb.hidden = false;
        submit.disabled = false;
        submit.innerHTML = `${icon('send')}Check my answer`;
        addShow(() => resolve(i, 'missed', attempts, modelAnswer(a)));
        return;
      }
      if (checks[beat.id]?.resolved) return;
      if (request !== revision) {
        submit.disabled = false;
        submit.innerHTML = icon('send') + 'Check my answer';
        return;
      }
      const list = body.querySelector('.lp-criteria');
      list.innerHTML = v.criteria.map(c => `<li class="${c.met ? 'is-met' : ''}">${icon(c.met ? 'check_circle' : 'cancel')}<div><strong>${renderRich(c.criterion)}</strong><span>${renderRich(c.evidence)}</span></div></li>`).join('');
      list.hidden = false;
      const msg = `${renderRich(v.feedback)}${v.hint ? `<br><span class="lp-hint">${icon('lightbulb')}${renderRich(v.hint)}</span>` : ''}`;
      const explanation = [v.feedback, v.hint].filter(Boolean).join(' ');
      if (v.outcome === 'understood') {
        resolve(i, 'understood', attempts, `${icon('check_circle', 'is-good')}<span>${msg}</span>`, explanation, v.audio);
        addReplay(fb.lastElementChild, v.audio);
        return;
      }
      fb.innerHTML = `${icon(v.outcome === 'partial' ? 'adjust' : 'lightbulb', 'is-warn')}<span>${msg}</span>`;
      fb.hidden = false;
      submit.disabled = false;
      submit.innerHTML = `${icon('send')}Try again`;
      readReply(explanation, undefined, v.audio);
      react('Encouraging');
      addReplay(fb.lastElementChild, v.audio);
      addShow(() => resolve(i, v.outcome, attempts, modelAnswer(a)));
      bringIntoView(actions);
    };
  }
  const modelAnswer = a => `${icon('info', 'is-info')}<span><strong>Model answer.</strong> ${renderRich(a.expected)}</span>`;

  // ── Finish, at the bottom of the board ────────────────────────────────────
  function finish() {
    stop();
    react('Celebrating');
    finished = true;
    renderTrack();
    const counts = { understood: 0, partial: 0, missed: 0 };
    beats.filter(b => b.kind === 'check').forEach(b => { const o = checks[b.id]?.outcome; if (o) counts[o]++; });
    progress?.save(courseSlug, lessonSlug, { status: 'finished', beat: beats.length - 1, furthestBeat: beats.length - 1, finishedAt: progress.serverTimestamp() }).catch(() => {});
    const list = index?.lessons || [];
    const nextLesson = list[list.findIndex(l => l.slug === lessonSlug) + 1];
    boardEl.querySelector('.lb-finish')?.remove();
    const card = div('lb-finish', `
      ${icon('task_alt', 'lb-finish-icon')}
      <h2>Lesson complete</h2>
      <div class="lb-finish-stats">${[['understood', 'check_circle', 'Understood'], ['partial', 'adjust', 'Partly there'], ['missed', 'lightbulb', 'To review']]
        .map(([k, ic, label]) => `<div class="is-${k}">${icon(ic)}<strong>${counts[k]}</strong><span>${label}</span></div>`).join('')}</div>
      <div class="lb-finish-actions">
        ${nextLesson ? `<a class="lp-btn" href="?course=${courseSlug}&lesson=${nextLesson.slug}">Next: ${esc(nextLesson.title)}</a>` : ''}
        <a class="lp-btn ghost" href="./mcqs.html?course=${courseSlug}">Practice MCQs</a>
        <a class="lp-btn ghost" href="./lessons.html?course=${courseSlug}">All lessons</a>
      </div>`);
    boardEl.appendChild(card);
    setFollow(true);
    bringIntoView(card);
  }

  // ── Ask Korah: questions and answers land on the board ────────────────────
  const history = [];
  $('lpAskForm').addEventListener('submit', async e => {
    e.preventDefault();
    const input = $('lpAskInput');
    const question = input.value.trim();
    if (!question || input.disabled) return;
    stop();
    const request = revision;
    input.value = '';
    input.disabled = true;
    react('Thinking');
    const note = div('lb-note', `
      <div class="lb-note-q">${icon('person')}<span>${renderRich(question)}</span></div>
      <div class="lb-note-a">${icon('auto_awesome')}<span class="lp-typing">Thinking</span></div>`);
    const i = cur.i;
    nodes[i].tail.after(note);
    nodes[i].tail = note;
    setFollow(true);
    bringIntoView(note);
    const out = note.querySelector('.lb-note-a span:last-child');
    let text = '', audioData;
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'ask', audio: sound, course: courseSlug, slug: lessonSlug, beatIndex: i, question, history }),
      });
      if (!r.ok || !r.body) throw new Error();
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const events = buf.split('\n\n');
        buf = events.pop();
        for (const ev of events) {
          if (!ev.startsWith('data: ')) continue;
          const m = JSON.parse(ev.slice(6));
          if (m.mode === 'message') { text += m.text; out.className = ''; out.innerHTML = renderRich(text); bringIntoView(note); }
          else if (m.mode === 'done') audioData = m.audio;
          else if (m.mode === 'error') throw new Error(m.message);
        }
      }
      if (!text) throw new Error();
      addReplay(out, audioData);
      if (request === revision) {
        react('Idea');
        readReply(text, undefined, audioData);
      }
      history.push({ role: 'me', text: question }, { role: 'korah', text });
    } catch {
      if (request===revision) react('Encouraging');
      out.className = text ? '' : 'is-error';
      out.innerHTML = text ? renderRich(text) : 'Korah could not answer right now. Try again in a moment.';
    }
    input.disabled = false;
    input.focus();
  });
  $('lpAskInput').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('lpAskForm').requestSubmit(); }
  });

  // ── Start or resume ───────────────────────────────────────────────────────
  // Rebuild everything already covered, fully drawn, then stop at the resume point.
  let resumeAt = saved && saved.status !== 'finished' ? Math.min(saved.beat || 0, beats.length - 1) : 0;
  const firstOpen = beats.findIndex(b => b.kind === 'check' && !checks[b.id]?.resolved);
  if (firstOpen >= 0 && firstOpen < resumeAt) resumeAt = firstOpen;
  for (let k = 0; k < resumeAt; k++) {
    ensure(k, 'main');
    nodes[k].main.finish();
    if (beats[k].kind === 'check') { ensure(k, 'reveal'); nodes[k].reveal.finish(); }
  }
  load(resumeAt);
  $('lpStartLabel').textContent = resumeAt > 0 ? `Resume at "${beats[resumeAt].title}"` : 'Start lesson';
  $('lpStartOver').hidden = resumeAt === 0;
  $('lpMeta').textContent = `${beats.length} parts · ${beats.filter(b => b.kind === 'check').length} checks · about ${Math.max(1, Math.round(beats.reduce((s, b) => s + b.audio.durationMs + (b.reveal?.audio.durationMs || 0), 0) / 60000))} min · ${mode}`;
  $('lpStartActions').hidden = false;
  function begin() { play(); }
  $('lpStartBtn').addEventListener('click', begin);
  $('lpStartOver').addEventListener('click', () => { setFollow(true); load(0, 'main', true); });
}
