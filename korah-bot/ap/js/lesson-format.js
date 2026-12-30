// Lesson format v1: parsing narration, word timing, and validation.
// Shared by the lesson player (browser), the build scripts (scripts/ap-lesson-build,
// loaded with require()) and the /api/ap/lesson function, so all three agree on
// how words are counted. No imports and no top-level await, on purpose.

export const FORMAT_VERSION = 1;
export const ELEMENT_TYPES = ['text', 'formula', 'label', 'line', 'arrow', 'rect', 'ellipse', 'path', 'axes', 'dot'];
export const COLORS = ['ink', 'muted', 'blue', 'green', 'red', 'amber', 'pink', 'teal'];
export const ROLES = ['hook', 'idea', 'example', 'mistake', 'exam-tip', 'recap'];
export const MAX_SILENT_WORDS = 12;
// Courses that have lessons; the hub chooser and lessons.html read this.
export const LESSON_PILOTS = [];
export const LESSON_EXPANSION = [
  'ap-precalculus','ap-physics-1','ap-environmental-science','ap-physics-c-mechanics',
  'ap-physics-2','ap-psychology','ap-us-government','ap-us-history',...LESSON_PILOTS
];
export const LESSON_COURSES = ['ap-biology', 'ap-calculus-ab', 'ap-chemistry', ...LESSON_EXPANSION];

// Parse narration. Math is written {spoken words|$latex$}: the voice reads the
// spoken words, captions show the math. Returns the spoken words and caption
// tokens; each token covers words from..to and shows `show` (math as \( \)).
export function parseSay(say) {
  if (typeof say !== 'string' || !say.trim()) throw new Error('says nothing');
  const words = [], tokens = [];
  let cur = '', show = '', start = 0;
  const flush = () => {
    if (!cur) return;
    words.push(cur);
    tokens.push({ from: start, to: words.length - 1, show });
    cur = ''; show = '';
  };
  for (let i = 0; i < say.length; i++) {
    const c = say[i];
    if (/\s/.test(c)) { flush(); continue; }
    if (!cur) start = words.length;
    if (c === '{') {
      let depth = 0, end = -1;
      for (let j = i; j < say.length; j++) {
        if (say[j] === '\\') { j++; continue; }
        if (say[j] === '{') depth++;
        else if (say[j] === '}' && --depth === 0) { end = j; break; }
      }
      if (end < 0) throw new Error('a { has no matching }');
      const inner = say.slice(i + 1, end), bar = inner.indexOf('|');
      if (bar < 0) throw new Error(`"{${inner}}" needs spoken words, a |, then $math$`);
      const spoken = inner.slice(0, bar).trim(), math = inner.slice(bar + 1).trim();
      if (!spoken) throw new Error(`"{${inner}}" has no spoken words`);
      if (spoken.includes('$')) throw new Error(`"{${inner}}" has math in its spoken words`);
      if (!/^\$[^$]+\$$/.test(math)) throw new Error(`"{${inner}}" must show exactly one $…$`);
      const parts = spoken.split(/\s+/);
      parts.forEach((p, k) => {
        if (k < parts.length - 1) { words.push(cur + p); cur = ''; }
        else cur += p;
      });
      show += `\\(${math.slice(1, -1)}\\)`;
      i = end;
      continue;
    }
    if (c === '$') throw new Error('math must be written {spoken words|$math$}');
    if (c === '}') throw new Error('a } has no matching {');
    cur += c; show += c;
  }
  flush();
  return { words, tokens, spoken: words.join(' ') };
}

const weight = w => 1 + 0.55 * w.replace(/[^\p{L}\p{N}]/gu, '').length + (/[.?!]$/.test(w) ? 3 : /[,;:]$/.test(w) ? 1.6 : 0);

// Estimated timing at a normal teaching pace, used before a beat is voiced.
export function estimateTiming(words) {
  const MS_PER_UNIT = 88, starts = [];
  let t = 0;
  for (const w of words) { starts.push(Math.round(t)); t += weight(w) * MS_PER_UNIT; }
  return { durationMs: Math.round(t + 250), wordStartsMs: starts };
}

// Spread a real clip's duration over its words (Gemini TTS gives no word timestamps).
export function spreadTiming(words, durationMs, leadMs = 120, tailMs = 250) {
  const ws = words.map(weight), total = ws.reduce((a, b) => a + b, 0);
  const span = Math.max(1, durationMs - leadMs - tailMs), starts = [];
  let acc = 0;
  for (const w of ws) { starts.push(Math.round(leadMs + (acc / total) * span)); acc += w; }
  return { durationMs: Math.round(durationMs), wordStartsMs: starts };
}

// The playable parts of a lesson, in order: each beat's main part, then a check's reveal.
export function segmentsOf(lesson) {
  const out = [];
  lesson.beats.forEach((beat, index) => {
    out.push({ key: beat.id, beatIndex: index, part: 'main', beat, say: beat.say, draw: beat.draw, cues: beat.cues, audio: beat.audio });
    if (beat.kind === 'check') out.push({ key: beat.id + ':reveal', beatIndex: index, part: 'reveal', beat, say: beat.reveal.say, draw: beat.reveal.draw, cues: beat.reveal.cues, audio: beat.reveal.audio });
  });
  return out;
}

// Element ids visible at the start of a beat: a beat with keep:true starts from
// the previous beat's board (including its reveal).
export function inheritedIds(lesson, index) {
  const ids = [];
  for (let i = index; i > 0 && lesson.beats[i].keep; i--) {
    const prev = lesson.beats[i - 1];
    ids.unshift(...prev.draw.map(d => d.id), ...(prev.kind === 'check' ? prev.reveal.draw.map(d => d.id) : []));
  }
  return ids;
}

function checkSpoken(part, path, err, { gapRule }) {
  let parsed;
  try { parsed = parseSay(part.say); } catch (e) { err(path + '.say: ' + e.message); return; }
  const n = parsed.words.length;
  if (!Array.isArray(part.draw) || !Array.isArray(part.cues)) { err(path + ': draw and cues must be arrays'); return; }
  part.draw.forEach((d, i) => {
    const p = `${path}.draw[${i}]`;
    if (!Number.isInteger(d.atWord) || d.atWord < 0 || d.atWord >= n) err(`${p}.atWord is outside the ${n} words`);
    if (!Number.isInteger(d.untilWord) || d.untilWord <= d.atWord || d.untilWord > n) err(`${p}.untilWord must be after atWord and at most ${n}`);
    if (!d.el || !ELEMENT_TYPES.includes(d.el.type)) err(`${p}.el.type must be one of ${ELEMENT_TYPES.join(', ')}`);
    else checkElement(d.el, p + '.el', err);
  });
  part.cues.forEach((c, i) => {
    if (!Number.isInteger(c.atWord) || c.atWord < 0 || c.atWord >= n) err(`${path}.cues[${i}].atWord is outside the ${n} words`);
  });
  if (part.audio) {
    const { wordStartsMs: s, durationMs } = part.audio;
    if (!Array.isArray(s) || s.length !== n) err(`${path}.audio has ${s?.length} times for ${n} words`);
    else {
      if (s.some((t, i) => i > 0 && t < s[i - 1])) err(`${path}.audio.wordStartsMs must not go backwards`);
      if (s.some(t => t > durationMs)) err(`${path}.audio.wordStartsMs runs past the audio`);
    }
  } else err(`${path}.audio is missing`);
  if (gapRule) {
    const busy = Array(n).fill(false);
    for (const d of part.draw) busy.fill(true, d.atWord, d.untilWord);
    for (const c of part.cues) if (c.atWord < n) busy[c.atWord] = true;
    let run = 0;
    busy.forEach((b, i) => {
      run = b ? 0 : run + 1;
      if (run === MAX_SILENT_WORDS + 1) err(`${path}: nothing is drawn or pointed at for over ${MAX_SILENT_WORDS} words (by word ${i})`);
    });
  }
}

function checkElement(el, p, err) {
  const num = k => { if (!Number.isFinite(el[k])) err(`${p}.${k} must be a number`); };
  if (el.color && !COLORS.includes(el.color)) err(`${p}.color must be one of ${COLORS.join(', ')}`);
  if (el.fill && el.fill !== 'none' && !COLORS.includes(el.fill)) err(`${p}.fill must be a palette colour`);
  switch (el.type) {
    case 'text': case 'label': num('x'); num('y'); if (!el.text) err(p + '.text is empty'); break;
    case 'formula': num('x'); num('y'); if (!el.latex) err(p + '.latex is empty'); break;
    case 'line': case 'arrow': ['x1', 'y1', 'x2', 'y2'].forEach(num); break;
    case 'rect': ['x', 'y', 'w', 'h'].forEach(num); break;
    case 'ellipse': ['cx', 'cy', 'rx', 'ry'].forEach(num); break;
    case 'path': if (typeof el.d !== 'string' || !/^M/.test(el.d)) err(p + '.d must be an SVG path starting with M'); break;
    case 'axes': ['x', 'y', 'w', 'h'].forEach(num); break;
    case 'dot': num('x'); num('y'); break;
  }
}

// Returns a list of problems; an empty list means the lesson is publishable.
export function validateLesson(lesson) {
  const errors = [], err = m => errors.push(m);
  if (lesson.formatVersion !== FORMAT_VERSION) err('formatVersion must be ' + FORMAT_VERSION);
  for (const k of ['course', 'slug', 'title', 'topic']) if (!lesson[k]) err(k + ' is missing');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(lesson.slug || '')) err('slug must be lowercase words joined by hyphens');
  if (!Number.isInteger(lesson.unit)) err('unit must be an integer');
  if (!Array.isArray(lesson.objectives) || !lesson.objectives.length) err('objectives are missing');
  if (!Array.isArray(lesson.beats) || !lesson.beats.length) { err('beats are missing'); return errors; }

  const beatIds = new Set();
  lesson.beats.forEach((beat, index) => {
    const path = `beats[${index}] (${beat.id})`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(beat.id || '')) err(path + ': id must be lowercase words joined by hyphens');
    if (beatIds.has(beat.id)) err(path + ': duplicate beat id');
    beatIds.add(beat.id);
    if (!beat.title) err(path + ': title is missing');
    if (!ROLES.includes(beat.role)) err(`${path}: role must be one of ${ROLES.join(', ')}`);
    if (index === 0 && beat.keep) err(path + ': the first beat cannot keep a previous board');
    if (beat.kind === 'teach') {
      checkSpoken(beat, path, err, { gapRule: true });
      if (!beat.draw?.length) err(path + ': a teach beat must draw something');
    } else if (beat.kind === 'check') {
      checkSpoken(beat, path, err, { gapRule: false });
      if (!beat.reveal) err(path + ': a check needs a reveal');
      else checkSpoken(beat.reveal, path + '.reveal', err, { gapRule: true });
      const a = beat.answer || {};
      if (a.mode === 'choice') {
        if (!Array.isArray(a.options) || a.options.length < 3 || a.options.length > 5) err(path + ': a choice check needs 3 to 5 options');
        else {
          if (!Number.isInteger(a.answerIndex) || a.answerIndex < 0 || a.answerIndex >= a.options.length) err(path + ': answerIndex is not one of the options');
          a.options.forEach((o, i) => {
            if (!o.text) err(`${path}: option ${i} has no text`);
            if (i !== a.answerIndex && !o.misconception) err(`${path}: wrong option ${i} needs a misconception`);
          });
        }
      } else if (a.mode === 'open') {
        if (!['text', 'board', 'either'].includes(a.via)) err(path + ': open answer via must be text, board or either');
        if (!a.expected) err(path + ': open answer needs expected');
        if (!Array.isArray(a.criteria) || !a.criteria.length || a.criteria.some(c => !c)) err(path + ': open answer needs at least one criterion');
      } else err(path + ': answer.mode must be choice or open');
    } else err(path + ': kind must be teach or check');
  });

  // Element ids unique within what can be on the board together; cues name visible elements.
  lesson.beats.forEach((beat, index) => {
    const parts = [beat, ...(beat.kind === 'check' && beat.reveal ? [beat.reveal] : [])];
    const seen = new Set(inheritedIds(lesson, index));
    parts.forEach((part, k) => {
      const path = `beats[${index}] (${beat.id})${k ? '.reveal' : ''}`;
      for (const d of part.draw || []) {
        if (seen.has(d.id)) err(`${path}: element id "${d.id}" is already on the board`);
        seen.add(d.id);
      }
      for (const c of part.cues || []) if (!seen.has(c.point)) err(`${path}: cue points at "${c.point}", which is not on the board`);
    });
  });

  // Detail floor.
  const checks = lesson.beats.filter(b => b.kind === 'check');
  if (lesson.beats.length < 10) err(`detail: needs at least 10 beats, has ${lesson.beats.length}`);
  if (checks.length < 3) err(`detail: needs at least 3 checks, has ${checks.length}`);
  if (!checks.some(b => b.answer?.mode === 'open')) err('detail: needs at least one open check');
  for (const role of ['hook', 'example', 'mistake', 'exam-tip', 'recap']) if (!lesson.beats.some(b => b.role === role)) err(`detail: needs a ${role} beat`);
  if (['ap-chemistry', ...LESSON_EXPANSION].includes(lesson.course) && lesson.beats.length < 11) err('detail: need at least 11 beats');
  if (LESSON_EXPANSION.includes(lesson.course) && checks.filter(b=>b.answer?.mode==='choice').length<2) err('detail: need two multiple-choice checks');
  if (['ap-calculus-ab','ap-chemistry', ...LESSON_EXPANSION].includes(lesson.course) && lesson.beats.filter(b => b.role === 'example').length < 2) err('detail: need at least 2 worked examples');
  return errors;
}

export function outcomeFrom(criteria) {
  const met = criteria.filter(c => c.met).length;
  return met === criteria.length ? 'understood' : met > 0 ? 'partial' : 'missed';
}
