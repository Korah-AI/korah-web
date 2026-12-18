// Compiles authored lessons into the published lesson format (formatVersion 1):
//   node scripts/ap-lesson-build/compile.cjs [course]
//
// Sources live in src/<course>/<slug>.cjs (or .json drafts from draft.cjs). In a
// source beat, narration marks when things happen instead of counting words:
//   [[id]]     start drawing element `id` at the next word, for 4 words
//   [[id:7]]   ... for 7 words
//   [[>id]]    point at element `id` at the next word
// A part may set dx to move all of its elements sideways (to centre a section).
// Elements are given in the beat's `draw` object, keyed by id. An element with
// `on: '<axes id>'` uses that axes' math coordinates; `curve` and `area` take a
// function `f` (and `g` for an area's lower edge) sampled into SVG paths.
//
// Output: korah-bot/ap/data/<course>/lessons/<slug>.json and index.json. Narration
// already voiced by voice.cjs is kept when its text has not changed; anything else
// gets estimated timing until voice.cjs runs again.
//
// Every choice check has four options. A source that writes only three gets its
// fourth from fourth-options/<course>.json, keyed "<slug>/<beat id>" with
// [text, misconception]; the correct answer is then placed in a slot chosen from
// that key so answers spread across A to D.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { parseSay, estimateTiming, validateLesson, segmentsOf, FORMAT_VERSION } = require('../../korah-bot/ap/js/lesson-format.js');

const { choiceSpeech } = require('../../korah-bot/ap/js/lesson-speech.js');
const SRC = path.join(__dirname, 'src');
const DATA = path.join(__dirname, '../../korah-bot/ap/data');
const MARKER = /\[\[(>)?([a-z0-9-]+)(?::(\d+))?\]\]/g;
const DEFAULT_SPAN = 4;

const textHash = spoken => crypto.createHash('sha1').update(spoken).digest('hex').slice(0, 12);
const wordCount = text => (text.trim() ? parseSay(text).words.length : 0);
const round = n => Math.round(n * 10) / 10;

// Math coordinates -> board coordinates for an axes element.
function mapper(ax) {
  const [x0, x1] = ax.xr, [y0, y1] = ax.yr;
  return {
    X: v => round(ax.x + ((v - x0) / (x1 - x0)) * ax.w),
    Y: v => round(ax.y + ax.h - ((v - y0) / (y1 - y0)) * ax.h),
  };
}

// Moves an element dx to the right. Elements placed on axes move with their axes.
const PATH_X = { M: [0], L: [0], T: [0], H: [0], C: [0, 2, 4], S: [0, 2], Q: [0, 2], A: [5], V: [] };
const PATH_N = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
function shiftPath(d, dx) {
  const out = [];
  let first = true;
  for (const [, cmd, args] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const nums = (args.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || []).map(Number);
    const abs = cmd === cmd.toUpperCase() || (first && cmd === 'm');
    const C = cmd.toUpperCase(), n = PATH_N[C];
    if (abs && n) nums.forEach((v, i) => { if (PATH_X[C].includes(i % n)) nums[i] = round(v + dx); });
    out.push(cmd + nums.join(' '));
    first = false;
  }
  return out.join(' ');
}
function shift(el, dx) {
  if (!dx || el.on) return el;
  const out = { ...el };
  for (const k of ['x', 'x1', 'x2', 'cx']) if (k in out) out[k] += dx;
  if (out.d) out.d = shiftPath(out.d, dx);
  return out;
}

function sample(f, from, to, n, m) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n, y = f(x);
    pts.push(Number.isFinite(y) ? [m.X(x), m.Y(y)] : null);
  }
  return pts;
}

function compileElement(el, axes, where) {
  const { on, ...rest } = el;
  if (el.type === 'axes') {
    const m = mapper(el), inX = v => v >= el.xr[0] && v <= el.xr[1], inY = v => v >= el.yr[0] && v <= el.yr[1];
    const { xr, yr, xticks = [], yticks = [], ...base } = rest;
    return {
      ...base,
      originX: inX(0) ? m.X(0) : el.x,
      originY: inY(0) ? m.Y(0) : el.y + el.h,
      xticks: xticks.map(t => ({ at: m.X(typeof t === 'object' ? t.v : t), label: String(typeof t === 'object' ? t.label : t) })),
      yticks: yticks.map(t => ({ at: m.Y(typeof t === 'object' ? t.v : t), label: String(typeof t === 'object' ? t.label : t) })),
    };
  }
  if (!on) {
    if (el.type === 'curve' || el.type === 'area') throw new Error(`${where}: a ${el.type} needs on: '<axes id>'`);
    return rest;
  }
  const ax = axes[on];
  if (!ax) throw new Error(`${where}: no axes "${on}"`);
  const m = mapper(ax), out = { ...rest };
  if (el.type === 'curve') {
    const pts = sample(el.f, el.from ?? ax.xr[0], el.to ?? ax.xr[1], el.n || 96, m);
    let d = '', pen = false;
    for (const p of pts) {
      if (!p) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${p[0]} ${p[1]} `;
      pen = true;
    }
    const { f, from, to, n, ...keep } = out;
    return { ...keep, type: 'path', d: d.trim() };
  }
  if (el.type === 'area') {
    const from = el.from, to = el.to, n = el.n || 64, g = el.g || (() => 0);
    const top = sample(el.f, from, to, n, m), bottom = sample(g, from, to, n, m).reverse();
    const d = [...top, ...bottom].map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ') + ' Z';
    const { f, g: _g, from: _a, to: _b, n: _n, ...keep } = out;
    return { color: keep.fill || 'blue', ...keep, type: 'path', d, fill: keep.fill || 'blue', soft: true };
  }
  for (const [kx, ky] of [['x', 'y'], ['x1', 'y1'], ['x2', 'y2']]) {
    if (kx in out) out[kx] = m.X(out[kx]);
    if (ky in out) out[ky] = m.Y(out[ky]);
  }
  return out;
}

// One spoken part (a beat's main part or a check's reveal).
function compilePart(src, axes, where, oldAudio) {
  const markers = [];
  let plain = '', last = 0;
  for (const m of src.say.matchAll(MARKER)) {
    plain += src.say.slice(last, m.index);
    last = m.index + m[0].length;
    markers.push({ point: !!m[1], id: m[2], span: m[3] ? Number(m[3]) : null, at: wordCount(plain) });
  }
  plain = (plain + src.say.slice(last)).replace(/\s+/g, ' ').trim();
  const { words } = parseSay(plain);
  const defs = src.draw || {};
  const used = new Set();
  const draw = markers.filter(m => !m.point).map(m => {
    if (!defs[m.id]) throw new Error(`${where}: [[${m.id}]] has no element in draw`);
    if (used.has(m.id)) throw new Error(`${where}: [[${m.id}]] is drawn twice`);
    used.add(m.id);
    if (m.at >= words.length) throw new Error(`${where}: [[${m.id}]] comes after the last word`);
    const untilWord = Math.min(words.length, m.at + (m.span || DEFAULT_SPAN));
    // A single narration marker can draw a layered specimen in pen order.
    const layers = [defs[m.id]].flat(Infinity);
    return layers.map((layer,i)=>({
      id: i ? m.id+'-detail-'+i : m.id,
      atWord: m.at + Math.floor(i*(untilWord-m.at-1)/layers.length),
      untilWord, el: compileElement(shift(layer, src.dx), axes, `${where} ${m.id}`)
    }));
  }).flat().sort((a,b)=>a.atWord-b.atWord);
  for (const id of Object.keys(defs)) if (!used.has(id)) throw new Error(`${where}: element "${id}" is never drawn`);
  const cues = markers.filter(m => m.point).map(m => ({ atWord: Math.min(m.at, words.length - 1), point: m.id }));
  const hash = textHash(words.join(' '));
  const audio = oldAudio && oldAudio.url && oldAudio.textHash === hash ? oldAudio : { ...estimateTiming(words), textHash: hash, estimated: true };
  return { say: plain, draw, cues, audio };
}

function compileLesson(src, old) {
  // Every axes in the lesson, so any beat can plot on axes drawn earlier.
  const axes = {};
  const allParts = src.beats.flatMap(b => [b, ...(b.reveal ? [b.reveal] : [])]);
  for (const p of allParts) for (const [id, el] of Object.entries(p.draw || {})) if (el.type === 'axes') axes[id] = shift(el, p.dx);
  const oldAudio = {};
  if (old) for (const s of segmentsOf(old)) oldAudio[s.key] = s.audio;

  const beats = src.beats.map((b, i) => {
    const where = `${src.slug} beats[${i}] (${b.id})`;
    const { say, draw, reveal, dx, ...meta } = b;
    const out = { ...meta, ...compilePart(b, axes, where, oldAudio[b.id]) };
    if (b.kind === 'check') out.reveal = compilePart(b.reveal, axes, where + '.reveal', oldAudio[b.id + ':reveal']);
    if (b.answer?.mode === 'choice') {
      const prior = old?.beats.find(item => item.id === b.id)?.answer?.options;
      out.answer = { ...b.answer, options: b.answer.options.map(option => {
        // Match by text: options can change position when a fourth is added.
        const audio = prior?.find(p => p.text === option.text)?.audio;
        return audio?.url && option.misconception && audio.textHash === textHash(choiceSpeech(option))
          ? { ...option, audio } : option;
      }) };
    }
    return out;
  });
  const { beats: _b, ...head } = src;
  return { formatVersion: FORMAT_VERSION, ...head, board: src.board || { width: 1200, height: 800 }, beats };
}

function summary(lesson) {
  const segs = segmentsOf(lesson);
  const ms = segs.reduce((t, s) => t + s.audio.durationMs, 0);
  return {
    slug: lesson.slug, unit: lesson.unit, topic: lesson.topic, title: lesson.title,
    objectives: lesson.objectives.map(o => o.code),
    minutes: Math.max(1, Math.round(ms / 60000 + lesson.beats.filter(b => b.kind === 'check').length * 0.75)),
    beats: lesson.beats.length,
    checks: lesson.beats.filter(b => b.kind === 'check').length,
    voiced: segs.every(s => s.audio.url),
  };
}

function loadSource(file) {
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  delete require.cache[require.resolve(file)];
  return require(file);
}

const OPTIONS = 4;

// Adds the reviewed fourth option to three-option checks and moves the answer to a
// slot derived from the key. Returns new beats; the source module is left untouched.
function withFourthOptions(src, extras, used) {
  return src.beats.map(b => {
    if (b.answer?.mode !== 'choice' || b.answer.options.length >= OPTIONS) return b;
    const key = `${src.slug}/${b.id}`, extra = extras[key];
    if (!extra) return b;
    used.add(key);
    const { options, answerIndex } = b.answer;
    const wrong = options.filter((_, k) => k !== answerIndex);
    wrong.push({ text: extra[0], misconception: extra[1] });
    const slot = parseInt(textHash(key), 16) % OPTIONS;
    wrong.splice(slot, 0, options[answerIndex]);
    return { ...b, answer: { ...b.answer, options: wrong, answerIndex: slot } };
  });
}

function compileCourse(course) {
  const dir = path.join(SRC, course), out = path.join(DATA, course, 'lessons');
  const files = fs.readdirSync(dir).filter(f => /\.(cjs|json)$/.test(f)).sort();
  const extrasFile = path.join(__dirname, 'fourth-options', course + '.json');
  const extras = fs.existsSync(extrasFile) ? JSON.parse(fs.readFileSync(extrasFile, 'utf8')) : {};
  const used = new Set();
  fs.mkdirSync(out, { recursive: true });
  const lessons = [], problems = [];
  for (const f of files) {
    const src = loadSource(path.join(dir, f));
    const target = path.join(out, src.slug + '.json');
    const old = fs.existsSync(target) ? JSON.parse(fs.readFileSync(target, 'utf8')) : null;
    let lesson;
    try { lesson = compileLesson({ course, ...src, beats: withFourthOptions(src, extras, used) }, old); } catch (e) { problems.push(`${f}: ${e.message}`); continue; }
    const errors = validateLesson(lesson);
    for (const b of lesson.beats) {
      if (b.answer?.mode === 'choice' && b.answer.options.length !== OPTIONS)
        errors.push(`${b.id}: a choice check needs ${OPTIONS} options (add one to fourth-options/${course}.json)`);
    }
    if (errors.length) { problems.push(...errors.map(e => `${f}: ${e}`)); continue; }
    fs.writeFileSync(target, JSON.stringify(lesson, null, 1) + '\n');
    lessons.push(summary(lesson));
  }
  for (const key of Object.keys(extras)) {
    if (!used.has(key)) problems.push(`fourth-options/${course}.json: "${key}" matches no three-option check`);
  }
  lessons.sort((a, b) => a.unit - b.unit || a.topic.localeCompare(b.topic, undefined, { numeric: true }));
  fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({ formatVersion: FORMAT_VERSION, course, lessons }, null, 2) + '\n');
  return { lessons, problems };
}

if (require.main === module) {
  const only = process.argv[2];
  const courses = only ? [only] : fs.readdirSync(SRC).filter(d => fs.statSync(path.join(SRC, d)).isDirectory());
  let failed = false;
  for (const course of courses) {
    const { lessons, problems } = compileCourse(course);
    console.log(`${course}: ${lessons.length} lesson(s) compiled`);
    for (const l of lessons) console.log(`  ${l.topic} ${l.slug}  ${l.beats} beats, ${l.checks} checks, ~${l.minutes} min${l.voiced ? '' : '  (not voiced yet)'}`);
    for (const p of problems) { console.error('  ERROR ' + p); failed = true; }
  }
  process.exit(failed ? 1 : 0);
}

module.exports = { compileLesson, compileCourse, textHash, summary };
