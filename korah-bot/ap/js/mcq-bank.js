// Shared data layer for AP MCQ practice: course catalog, bank loading and
// validation, filtering, and per-browser progress. Used by the bank page
// (mcq.js), the player (mcq-player.js), and scripts/ap-mcq.test.cjs.

// subtopics: how many subunits lessons/index.json lists, for the hub's course cards. ap-mcq.test.cjs checks it.
export const COURSES = [
  { slug: 'ap-calculus-ab', name: 'AP Calculus AB', tone: 'math', subtopics: 81, hasCalculator: true, numbered: true, noun: 'unit', units: ['Limits and Continuity', 'Differentiation: Definition and Fundamental Properties', 'Differentiation: Composite, Implicit, and Inverse Functions', 'Contextual Applications of Differentiation', 'Analytical Applications of Differentiation', 'Integration and Accumulation of Change', 'Differential Equations', 'Applications of Integration'] },
  { slug: 'ap-us-history', name: 'AP U.S. History', tone: 'english', noSubunits: true, hasCalculator: false, numbered: false, noun: 'period', units: ['Period 1: 1491–1607', 'Period 2: 1607–1754', 'Period 3: 1754–1800', 'Period 4: 1800–1848', 'Period 5: 1844–1877', 'Period 6: 1865–1898', 'Period 7: 1890–1945', 'Period 8: 1945–1980', 'Period 9: 1980–Present'] },
  // A calculator is allowed on every AP Physics 1 question, so the filter is by question type instead.
  { slug: 'ap-physics-1', name: 'AP Physics 1', tone: 'science', subtopics: 43, hasCalculator: false, hasKinds: true, numbered: true, noun: 'unit', units: ['Kinematics', 'Force and Translational Dynamics', 'Work, Energy, and Power', 'Linear Momentum', 'Torque and Rotational Dynamics', 'Energy and Momentum of Rotating Systems', 'Oscillations', 'Fluids'] },
  { slug: 'ap-biology', name: 'AP Biology', tone: 'life', subtopics: 60, hasCalculator: false, numbered: true, noun: 'unit', units: ['Chemistry of Life', 'Cells', 'Cellular Energetics', 'Cell Communication and Cell Cycle', 'Heredity', 'Gene Expression and Regulation', 'Natural Selection', 'Ecology'] },
  { slug: 'ap-physics-c-mechanics', name: 'AP Physics C: Mechanics', tone: 'mech', subtopics: 41, hasCalculator: false, hasKinds: true, numbered: true, noun: 'unit', units: ['Kinematics', 'Force and Translational Dynamics', 'Work, Energy, and Power', 'Linear Momentum', 'Torque and Rotational Dynamics', 'Energy and Momentum of Rotating Systems', 'Oscillations'] },
  // The College Board numbers AP Physics 2 units 9–15, continuing from AP Physics 1; questions store them as 1–7.
  { slug: 'ap-physics-2', name: 'AP Physics 2', tone: 'wave', subtopics: 46, hasCalculator: false, hasKinds: true, numbered: true, unitOffset: 8, noun: 'unit', units: ['Thermodynamics', 'Electric Force, Field, and Potential', 'Electric Circuits', 'Magnetism and Electromagnetism', 'Geometric Optics', 'Waves, Sound, and Physical Optics', 'Modern Physics'] },
  // Units 1–3 are the units assessed on the AP exam; unit 4 is not, so it has no questions.
  { slug: 'ap-precalculus', name: 'AP Precalculus', tone: 'trig', subtopics: 44, hasCalculator: true, numbered: true, noun: 'unit', units: ['Polynomial and Rational Functions', 'Exponential and Logarithmic Functions', 'Trigonometric and Polar Functions'] },
  // A calculator is allowed on the whole AP Chemistry exam, so the filter is by question type, as in physics.
  { slug: 'ap-chemistry', name: 'AP Chemistry', tone: 'chem', subtopics: 91, hasCalculator: false, hasKinds: true, numbered: true, noun: 'unit', units: ['Atomic Structure and Properties', 'Compound Structure and Properties', 'Properties of Substances and Mixtures', 'Chemical Reactions', 'Kinetics', 'Thermochemistry', 'Equilibrium', 'Acids and Bases', 'Thermodynamics and Electrochemistry'] },
  { slug: 'ap-environmental-science', name: 'AP Environmental Science', tone: 'earth', subtopics: 99, hasCalculator: false, numbered: true, noun: 'unit', units: ['The Living World: Ecosystems', 'The Living World: Biodiversity', 'Populations', 'Earth Systems and Resources', 'Land and Water Use', 'Energy Resources and Consumption', 'Atmospheric Pollution', 'Aquatic and Terrestrial Pollution', 'Global Change'] },
  { slug: 'ap-us-government', name: 'AP U.S. Government and Politics', tone: 'civic', subtopics: 60, hasCalculator: false, numbered: true, noun: 'unit', units: ['Foundations of American Democracy', 'Interactions Among Branches of Government', 'Civil Liberties and Civil Rights', 'American Political Ideologies and Beliefs', 'Political Participation'] },
  { slug: 'ap-psychology', name: 'AP Psychology', tone: 'mind', noSubunits: true, hasCalculator: false, numbered: true, noun: 'unit', units: ['Biological Bases of Behavior', 'Cognition', 'Development and Learning', 'Social Psychology and Personality', 'Mental and Physical Health'] },
];

export const KINDS = ['conceptual', 'quantitative'];
// "Unit 3: Work, Energy, and Power" for numbered courses; history periods already carry their number.
export const unitLabel = (course, unit) => course.numbered ? `Unit ${unit + (course.unitOffset || 0)}: ${course.units[unit - 1]}` : course.units[unit - 1];

export const getCourse = slug => COURSES.find(c => c.slug === slug) || null;

const isText = v => typeof v === 'string' && v.trim().length > 0;
// A figure is either inline SVG drawn by scripts/ap-mcq-build or a table of text cells.
function validFigure(f) {
  if (!f || !isText(f.alt)) return false;
  if (f.svg) return /^<svg[\s>]/.test(f.svg) && !/<script|\son\w+=|javascript:/i.test(f.svg);
  return Array.isArray(f.table?.headers) && Array.isArray(f.table?.rows) && f.table.rows.every(r => Array.isArray(r) && r.length === f.table.headers.length && r.every(isText));
}

export function validateBank(bank, slug) {
  const course = getCourse(slug);
  if (!course || bank.course !== slug || bank.schemaVersion !== 2 || !Array.isArray(bank.questions) || !bank.questions.length) throw new Error('Invalid course bank');
  const ids = new Set();
  bank.questions.forEach(q => {
    const ok = q.course === slug && q.id?.startsWith(slug + '-mcq-') && !ids.has(q.id)
      && Number.isInteger(q.unit) && q.unit >= 1 && q.unit <= course.units.length
      && isText(q.stem) && isText(q.explanation) && isText(q.skill)
      && Array.isArray(q.choices) && q.choices.length === 4 && new Set(q.choices).size === 4 && q.choices.every(isText)
      && Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3
      && q.sourceIds?.length && q.sourceIds.every(id => bank.sources?.[id])
      && (course.hasCalculator ? ['calculator', 'non-calculator'].includes(q.calculator) : q.calculator === null)
      && (course.hasKinds ? KINDS.includes(q.kind) : q.kind === undefined)
      && (q.figure === undefined || validFigure(q.figure))
      && (q.stimulus === undefined || (isText(q.stimulus.title) && isText(q.stimulus.attribution) && (isText(q.stimulus.text) || validFigure(q.stimulus.figure))));
    if (!ok) throw new Error('Invalid question: ' + q.id);
    ids.add(q.id);
  });
  return bank;
}

export async function loadBank(slug, fetcher = fetch) {
  if (!getCourse(slug)) throw new Error('Unknown course');
  const response = await fetcher(`./data/${slug}/mcqs.json`);
  if (!response.ok) throw new Error('Question bank unavailable');
  return validateBank(await response.json(), slug);
}

// Adds a course's subunits (lessons/index.json) to its bank. question-subunits.json lists what
// belongs to each one: question skills, or the ids of single questions, which win over skills.
export async function loadSubunits(bank, fetcher = fetch) {
  if (getCourse(bank.course).noSubunits) return bank;
  const [index, members] = await Promise.all(['lessons/index', 'question-subunits'].map(async file => {
    const response = await fetcher(`./data/${bank.course}/${file}.json`);
    if (!response.ok) throw new Error('Subunits unavailable');
    return response.json();
  }));
  bank.subunits = index.lessons.map(l => ({ key: l.topic, unit: l.unit, name: `${l.topic} ${l.title}`, members: members[l.topic] || [] }));
  return bank;
}

// The topics in a bank: its subunits, keyed like "1.1", with the ids of their questions.
// A unit without subunits is one topic, keyed like "6.0".
export function bankTopics(bank) {
  const topics = (bank.subunits || []).map(s => ({ ...s, ids: [] }));
  bank.questions.forEach(q => {
    const inUnit = topics.filter(t => t.unit === q.unit), whole = `${q.unit}.0`;
    let topic = inUnit.find(t => t.members.includes(q.id)) || inUnit.find(t => t.members.includes(q.skill)) || inUnit.find(t => t.key === whole);
    if (!topic) topics.push(topic = { key: whole, unit: q.unit, name: `All questions in this ${getCourse(bank.course).noun}`, members: [], ids: [] });
    topic.ids.push(q.id);
  });
  return topics;
}

// filters: { units: number[], topics: string[] (keys from bankTopics; load subunits first), calculator: '' | 'calculator' | 'non-calculator', kind: '' | 'conceptual' | 'quantitative',
//            completed: 'all' | 'completed' | 'incomplete', result: 'all' | 'correct' | 'incorrect' }
// progress: { [questionId]: chosenIndex } for answers the student has checked.
export function filterQuestions(bank, filters = {}, progress = {}) {
  const { units = [], topics = [], calculator = '', kind = '', completed = 'all', result = 'all' } = filters;
  const picked = topics.length && new Set(bankTopics(bank).filter(t => topics.includes(t.key)).flatMap(t => t.ids));
  const hasCalculator = !!getCourse(bank.course)?.hasCalculator, hasKinds = !!getCourse(bank.course)?.hasKinds;
  return bank.questions.filter(q => {
    if (q.course !== bank.course) return false;
    if (units.length && !units.includes(q.unit)) return false;
    if (picked && !picked.has(q.id)) return false;
    if (hasCalculator && calculator && q.calculator !== calculator) return false;
    if (hasKinds && kind && q.kind !== kind) return false;
    const done = Number.isInteger(progress[q.id]);
    if (completed === 'completed' && !done) return false;
    if (completed === 'incomplete' && done) return false;
    if (result === 'correct' && !(done && progress[q.id] === q.answer)) return false;
    if (result === 'incorrect' && !(done && progress[q.id] !== q.answer)) return false;
    return true;
  });
}

// Attempts and correct answers per unit, for the Progress and Accuracy columns.
export function unitStats(bank, questions, progress = {}) {
  const stats = getCourse(bank.course).units.map(() => ({ total: 0, attempts: 0, correct: 0 }));
  for (const q of questions) {
    const s = stats[q.unit - 1];
    s.total++;
    if (Number.isInteger(progress[q.id])) { s.attempts++; if (progress[q.id] === q.answer) s.correct++; }
  }
  return stats;
}

// ── Progress: checked answers, kept in this browser. For signed-in users the hub
// also copies their latest Firestore answers in (see renderStats in ap-home.js). ──
const progressKey = slug => `korah_ap_mcq_progress_${slug}`;
export function loadProgress(slug, storage = globalThis.localStorage) {
  try { const data = JSON.parse(storage?.getItem(progressKey(slug)) || '{}'); return data && typeof data === 'object' ? data : {}; }
  catch { return {}; }
}
export function saveProgress(slug, progress, storage = globalThis.localStorage) {
  try { storage?.setItem(progressKey(slug), JSON.stringify(progress)); } catch { /* storage full or blocked: practice still works */ }
}

// ── Session URL shared by the bank page and the player ──
export function playerUrl({ course, units = [], topics = [], calculator = '', kind = '', completed = 'all', result = 'all', limit = null, random = false }) {
  const p = new URLSearchParams({ course });
  if (units.length) p.set('units', [...units].sort((a, b) => a - b).join(','));
  if (topics.length) p.set('topics', topics.join(','));
  if (calculator) p.set('calculator', calculator);
  if (kind) p.set('kind', kind);
  if (completed !== 'all') p.set('completed', completed);
  if (result !== 'all') p.set('result', result);
  if (limit) p.set('limit', String(limit));
  if (random) p.set('random', '1');
  return `./mcq-player.html?${p}`;
}
// ?mode=saved or ?mode=errors is the signed-in user's saved or missed questions across every course.
export function parseSession(search) {
  const p = new URLSearchParams(search), course = getCourse(p.get('course'));
  if (['saved', 'errors'].includes(p.get('mode'))) return { mode: p.get('mode') };
  if (!course) return null;
  const pick = (key, allowed, fallback) => allowed.includes(p.get(key)) ? p.get(key) : fallback;
  const limit = Number(p.get('limit'));
  return {
    course: course.slug,
    units: (p.get('units') || '').split(',').map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= course.units.length),
    topics: (p.get('topics') || '').split(',').filter(t => /^\d+\.\d+$/.test(t)),
    calculator: course.hasCalculator ? pick('calculator', ['calculator', 'non-calculator'], '') : '',
    kind: course.hasKinds ? pick('kind', KINDS, '') : '',
    completed: pick('completed', ['completed', 'incomplete'], 'all'),
    result: pick('result', ['correct', 'incorrect'], 'all'),
    limit: Number.isInteger(limit) && limit > 0 ? limit : null,
    random: p.get('random') === '1',
  };
}
export function buildSession(bank, session, progress = {}, rng = Math.random) {
  let list = filterQuestions(bank, session, progress);
  if (session.random) { list = [...list]; for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } }
  return session.limit ? list.slice(0, session.limit) : list;
}
