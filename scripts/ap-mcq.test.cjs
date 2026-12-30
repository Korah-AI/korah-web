const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const banks = ['ap-calculus-ab', 'ap-us-history'].map(slug => JSON.parse(fs.readFileSync(path.join(__dirname, '../korah-bot/ap/data', slug, 'mcqs.json'), 'utf8')));
const physics = JSON.parse(fs.readFileSync(path.join(__dirname, '../korah-bot/ap/data/ap-physics-1/mcqs.json'), 'utf8'));
const [biology, physicsC, physics2, psychology, precalc, chemistry, enviro, government] = ['ap-biology', 'ap-physics-c-mechanics', 'ap-physics-2', 'ap-psychology', 'ap-precalculus', 'ap-chemistry', 'ap-environmental-science', 'ap-us-government'].map(slug => JSON.parse(fs.readFileSync(path.join(__dirname, '../korah-bot/ap/data', slug, 'mcqs.json'), 'utf8')));
const api = import('../korah-bot/ap/js/mcq-bank.js');

test('each separate bank has 200 unique, complete questions divided evenly among its units', async () => {
  const { validateBank, COURSES } = await api;
  const allIds = new Set();
  for (const bank of banks) {
    validateBank(bank, bank.course);
    assert.equal(bank.questions.length, 200);
    assert.equal(new Set(bank.questions.map(q => q.stem)).size, bank.questions.length);
    const course = COURSES.find(c => c.slug === bank.course);
    const perUnit = course.units.map((_, i) => bank.questions.filter(q => q.unit === i + 1).length);
    assert.ok(Math.max(...perUnit) - Math.min(...perUnit) <= 1, 'questions are divided evenly among units: ' + perUnit);
    for (const q of bank.questions) {
      assert.ok(!allIds.has(q.id)); allIds.add(q.id);
      assert.ok(q.explanation.length > 40);
      if (bank.course === 'ap-us-history') { assert.ok(q.stimulus.text?.length > 100 || q.stimulus.figure); assert.ok(q.stimulus.attribution.length > 10); }
      for (const id of q.sourceIds) assert.equal(new URL(bank.sources[id].url).protocol, 'https:');
    }
    const counts = [0, 1, 2, 3].map(answer => bank.questions.filter(q => q.answer === answer).length);
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 2, 'answers are spread evenly across A–D');
  }
});

test('math is typeset as LaTeX and every unit has figure-based questions', () => {
  const [calc, history] = banks;
  for (const q of calc.questions) for (const text of [q.stem, q.explanation, ...q.choices]) {
    assert.equal(text.split('\\(').length, text.split('\\)').length, q.id + ': unbalanced math delimiters');
    assert.doesNotMatch(text, /[²³√∫→≤≥≠≈ˣ′∞π]|\^\(/, q.id + ': plain-text math');
  }
  assert.ok(calc.questions.every(q => (q.stem + q.choices.join('')).includes('\\(')));
  for (let unit = 1; unit <= 8; unit++) assert.ok(calc.questions.filter(q => q.unit === unit && q.figure).length >= 2);
  for (let unit = 1; unit <= 9; unit++) assert.equal(history.questions.filter(q => q.unit === unit && q.stimulus.figure).length, 3);
  for (const q of [...calc.questions, ...history.questions]) {
    const figure = q.figure || q.stimulus?.figure;
    if (!figure) continue;
    assert.ok(figure.alt.length > 20);
    if (figure.svg) { assert.match(figure.svg, /^<svg[^>]+role="img"/); assert.doesNotMatch(figure.svg, /<script|\son\w+=|href=/i); }
    else assert.ok(figure.table.rows.every(row => row.length === figure.table.headers.length));
  }
});

test('unit, calculator and progress filters intersect; empty filters restore the entire course', async () => {
  const { filterQuestions, unitStats } = await api;
  const [calc, history] = banks;
  const subset = filterQuestions(calc, { units: [6], calculator: 'calculator' });
  assert.equal(subset.length, 7);
  assert.ok(subset.every(q => q.unit === 6 && q.calculator === 'calculator'));
  for (let unit = 1; unit <= 8; unit++) for (const calculator of ['calculator', 'non-calculator']) assert.ok(filterQuestions(calc, { units: [unit], calculator }).length >= 4);
  assert.equal(filterQuestions(calc, { units: [2, 6] }).length, calc.questions.filter(q => q.unit === 2 || q.unit === 6).length);
  assert.equal(filterQuestions(calc).length, calc.questions.length);
  assert.equal(filterQuestions(history, { units: [9], calculator: 'calculator' }).length, 22);
  const [right, wrong] = calc.questions, progress = { [right.id]: right.answer, [wrong.id]: (wrong.answer + 1) % 4 };
  assert.deepEqual(filterQuestions(calc, { completed: 'completed' }, progress).map(q => q.id), [right.id, wrong.id]);
  assert.equal(filterQuestions(calc, { completed: 'incomplete' }, progress).length, calc.questions.length - 2);
  assert.deepEqual(filterQuestions(calc, { result: 'correct' }, progress).map(q => q.id), [right.id]);
  assert.deepEqual(filterQuestions(calc, { result: 'incorrect' }, progress).map(q => q.id), [wrong.id]);
  assert.deepEqual(unitStats(calc, calc.questions, progress)[0], { total: 25, attempts: 2, correct: 1 });
});

test('session URLs round-trip, ignore invalid values, and honor limit and shuffle', async () => {
  const { playerUrl, parseSession, buildSession } = await api;
  const url = playerUrl({ course: 'ap-calculus-ab', units: [6, 2], calculator: 'calculator', limit: 5, random: true });
  assert.equal(url, './mcq-player.html?course=ap-calculus-ab&units=2%2C6&calculator=calculator&limit=5&random=1');
  const session = parseSession(url.split('?')[1]);
  assert.deepEqual(session, { course: 'ap-calculus-ab', units: [2, 6], topics: [], calculator: 'calculator', kind: '', completed: 'all', result: 'all', limit: 5, random: true });
  const picked = buildSession(banks[0], session, {}, () => 0.5);
  assert.equal(picked.length, 5);
  assert.ok(picked.every(q => [2, 6].includes(q.unit) && q.calculator === 'calculator'));
  assert.equal(parseSession('course=../secrets'), null);
  assert.deepEqual(parseSession('course=ap-us-history&units=0,3,99,x&calculator=calculator&limit=-4&result=maybe'), { course: 'ap-us-history', units: [3], topics: [], calculator: '', kind: '', completed: 'all', result: 'all', limit: null, random: false });
  assert.equal(buildSession(banks[1], parseSession('course=ap-us-history'), {}).length, banks[1].questions.length);
});

test('every question is in one subunit, and picked subunits survive the session URL', async () => {
  const { bankTopics, loadSubunits, getCourse, filterQuestions, playerUrl, parseSession, buildSession } = await api;
  const read = async url => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(path.join(__dirname, '../korah-bot/ap', url), 'utf8')) });
  for (const original of [...banks, physics, biology, physicsC, physics2, psychology, precalc, chemistry, enviro, government]) {
    const bank = await loadSubunits({ ...original }, read);
    const topics = bankTopics(bank).filter(t => t.ids.length), units = new Set((bank.subunits || []).map(s => s.unit));
    assert.equal(!bank.subunits, !!getCourse(bank.course).noSubunits);
    assert.equal(bank.subunits?.length, getCourse(bank.course).subtopics, bank.course + ': subtopics in COURSES');
    assert.equal(new Set(topics.map(t => t.key)).size, topics.length);
    assert.deepEqual(topics.flatMap(t => t.ids).sort(), bank.questions.map(q => q.id).sort());
    // Only units without subunits fall back to one row, so a new skill must be added to question-subunits.json.
    assert.deepEqual(topics.filter(t => t.key.endsWith('.0') && units.has(t.unit)), []);
    const [a, b] = [topics[0], topics.at(-1)];
    const session = parseSession(playerUrl({ course: bank.course, topics: [a.key, b.key] }).split('?')[1]);
    assert.deepEqual(session.topics, [a.key, b.key]);
    assert.equal(buildSession(bank, session).length, a.ids.length + b.ids.length);
    assert.equal(filterQuestions(bank, { topics: ['99.0'] }).length, 0);
  }
  assert.deepEqual(parseSession('course=ap-us-history&topics=1.0,x,2').topics, ['1.0']);
});

test('progress survives unavailable or corrupt storage', async () => {
  const { loadProgress, saveProgress } = await api;
  const data = new Map(), storage = { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  saveProgress('ap-calculus-ab', { a: 1 }, storage);
  assert.deepEqual(loadProgress('ap-calculus-ab', storage), { a: 1 });
  assert.deepEqual(loadProgress('ap-us-history', storage), {});
  data.set('korah_ap_mcq_progress_ap-us-history', '{not json');
  assert.deepEqual(loadProgress('ap-us-history', storage), {});
  assert.doesNotThrow(() => saveProgress('ap-us-history', {}, { setItem() { throw new Error('quota'); } }));
  assert.deepEqual(loadProgress('ap-us-history', { getItem() { throw new Error('blocked'); } }), {});
});

test('mixed-course and malformed banks are rejected, and foreign questions never pass filtering', async () => {
  const { validateBank, filterQuestions } = await api;
  const bad = structuredClone(banks[0]);
  bad.questions.push(banks[1].questions[0]);
  assert.throws(() => validateBank(bad, bad.course));
  assert.equal(filterQuestions(bad).length, banks[0].questions.length);
  assert.throws(() => validateBank(banks[0], 'ap-us-history'));
  const duplicate = structuredClone(banks[0]); duplicate.questions.push(duplicate.questions[0]);
  assert.throws(() => validateBank(duplicate, duplicate.course));
  const broken = structuredClone(banks[0]); broken.questions[0].answer = 4;
  assert.throws(() => validateBank(broken, broken.course));
  const scripted = structuredClone(banks[0]); scripted.questions.find(q => q.figure?.svg).figure.svg = '<svg onload="alert(1)"></svg>';
  assert.throws(() => validateBank(scripted, scripted.course));
  const bare = structuredClone(banks[1]); delete bare.questions[0].stimulus.text;
  assert.throws(() => validateBank(bare, bare.course));
});

test('loader only requests the selected course and rejects missing data or invalid slugs', async () => {
  const { loadBank } = await api;
  const calls = [];
  const result = await loadBank('ap-us-history', async url => { calls.push(url); return { ok: true, json: async () => banks[1] }; });
  assert.deepEqual(calls, ['./data/ap-us-history/mcqs.json']);
  assert.equal(result.course, 'ap-us-history');
  await assert.rejects(loadBank('../other', () => { throw new Error('must not fetch'); }), /Unknown course/);
  await assert.rejects(loadBank('ap-calculus-ab', async () => ({ ok: false })), /unavailable/);
  await assert.rejects(loadBank('ap-us-history', async () => ({ ok: true, json: async () => banks[0] })), /Invalid course/);
});

test('the build script reproduces the committed banks', () => {
  const slugs = ['ap-calculus-ab', 'ap-us-history', 'ap-physics-1', 'ap-biology', 'ap-physics-c-mechanics', 'ap-physics-2', 'ap-psychology', 'ap-precalculus', 'ap-chemistry', 'ap-environmental-science', 'ap-us-government'], before = [...banks, physics, biology, physicsC, physics2, psychology, precalc, chemistry, enviro, government].map(b => JSON.stringify(b));
  require('node:child_process').execFileSync(process.execPath, [path.join(__dirname, 'ap-mcq-build/build.cjs')], { stdio: 'ignore' });
  const after = slugs.map(slug => JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname, '../korah-bot/ap/data', slug, 'mcqs.json'), 'utf8'))));
  assert.deepEqual(after, before);
});

test('the AP Physics 1 bank has 200 questions, split evenly between conceptual and quantitative, with figures', async () => {
  const { validateBank, COURSES, filterQuestions, playerUrl, parseSession, buildSession } = await api;
  validateBank(physics, 'ap-physics-1');
  const course = COURSES.find(c => c.slug === 'ap-physics-1'), qs = physics.questions;
  assert.equal(qs.length, 200);
  assert.equal(new Set(qs.map(q => q.stem)).size, 200);
  assert.equal(qs.filter(q => q.kind === 'conceptual').length, qs.filter(q => q.kind === 'quantitative').length, 'conceptual and quantitative counts match');
  assert.ok(qs.every(q => !banks.some(b => b.questions.some(o => o.id === q.id))));
  const perUnit = course.units.map((_, i) => qs.filter(q => q.unit === i + 1).length);
  assert.ok(Math.max(...perUnit) - Math.min(...perUnit) <= 1, 'questions are divided evenly among units: ' + perUnit);
  const counts = [0, 1, 2, 3].map(answer => qs.filter(q => q.answer === answer).length);
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 2);
  for (const kind of ['conceptual', 'quantitative']) {
    for (let unit = 1; unit <= 8; unit++) assert.ok(filterQuestions(physics, { units: [unit], kind }).length >= 6, 'unit ' + unit + ' has ' + kind + ' questions');
  }
  assert.ok(qs.filter(q => q.figure).length >= 60);
  for (let unit = 1; unit <= 8; unit++) assert.ok(qs.filter(q => q.unit === unit && q.figure).length >= 4, 'unit ' + unit + ' has figure questions');
  for (const q of qs) {
    assert.ok(q.explanation.length > 60);
    if (q.figure) { assert.ok(q.figure.alt.length > 20); assert.match(q.figure.svg, /^<svg[^>]+role="img"/); assert.doesNotMatch(q.figure.svg, /<script|\son\w+=|href=/i); assert.doesNotMatch(q.figure.svg, /NaN|undefined/); }
    for (const text of [q.stem, q.explanation, ...q.choices]) {
      assert.equal(text.split('\\(').length, text.split('\\)').length, q.id + ': unbalanced math delimiters');
      assert.doesNotMatch(text, /[²³√→≤≥≈θμωρ]|\^\(/, q.id + ': plain-text math');
    }
  }
  // The type filter is physics-only, and it travels in the session URL.
  assert.equal(filterQuestions(physics, { kind: 'conceptual' }).length + filterQuestions(physics, { kind: 'quantitative' }).length, 200);
  assert.equal(filterQuestions(banks[0], { kind: 'conceptual' }).length, banks[0].questions.length);
  const session = parseSession(playerUrl({ course: 'ap-physics-1', units: [5], kind: 'conceptual' }).split('?')[1]);
  assert.equal(session.kind, 'conceptual');
  assert.ok(buildSession(physics, session).every(q => q.unit === 5 && q.kind === 'conceptual'));
  assert.equal(parseSession('course=ap-physics-1&kind=essay&calculator=calculator').kind, '');
  assert.equal(parseSession('course=ap-calculus-ab&kind=conceptual').kind, '');
  // Course separation: a bank is rejected under another course's slug or with a missing type.
  assert.throws(() => validateBank(physics, 'ap-calculus-ab'));
  const untyped = structuredClone(physics); delete untyped.questions[0].kind;
  assert.throws(() => validateBank(untyped, 'ap-physics-1'));
  const typed = structuredClone(banks[0]); typed.questions[0].kind = 'conceptual';
  assert.throws(() => validateBank(typed, 'ap-calculus-ab'));
});

test('the AP Biology and AP Physics C: Mechanics banks each have 200 balanced, figure-rich questions', async () => {
  const { validateBank, COURSES, filterQuestions, parseSession } = await api;
  const seen = new Set([...banks, physics].flatMap(b => b.questions.map(q => q.id)));
  for (const [bank, minFigures] of [[biology, 100], [physicsC, 45]]) {
    validateBank(bank, bank.course);
    const course = COURSES.find(c => c.slug === bank.course), qs = bank.questions;
    assert.equal(qs.length, 200);
    assert.equal(new Set(qs.map(q => q.stem)).size, 200);
    for (const q of qs) { assert.ok(!seen.has(q.id)); seen.add(q.id); }
    const perUnit = course.units.map((_, i) => qs.filter(q => q.unit === i + 1).length);
    assert.ok(Math.max(...perUnit) - Math.min(...perUnit) <= 1, bank.course + ' units: ' + perUnit);
    const counts = [0, 1, 2, 3].map(answer => qs.filter(q => q.answer === answer).length);
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 2);
    assert.ok(qs.filter(q => q.figure).length >= minFigures);
    for (let unit = 1; unit <= course.units.length; unit++) assert.ok(qs.filter(q => q.unit === unit && q.figure).length >= 2, bank.course + ' unit ' + unit + ' has figure questions');
    for (const q of qs) {
      assert.ok(q.explanation.length > 60);
      if (q.figure) {
        assert.ok(q.figure.alt.length > 20);
        if (q.figure.svg) { assert.match(q.figure.svg, /^<svg[^>]+role="img"/); assert.doesNotMatch(q.figure.svg, /<script|\son\w+=|href=/i); assert.doesNotMatch(q.figure.svg, /NaN|undefined/); }
        else assert.ok(q.figure.table.rows.every(row => row.length === q.figure.table.headers.length));
      }
      for (const text of [q.stem, q.explanation, ...q.choices]) assert.equal(text.split('\\(').length, text.split('\\)').length, q.id + ': unbalanced math delimiters');
    }
    for (const url of Object.values(bank.sources).map(s => s.url)) assert.equal(new URL(url).protocol, 'https:');
  }
  // Physics C carries the conceptual/quantitative tag; Biology does not.
  assert.ok(biology.questions.every(q => q.kind === undefined));
  assert.equal(filterQuestions(biology, { kind: 'conceptual' }).length, 200);
  assert.equal(parseSession('course=ap-biology&kind=conceptual').kind, '');
  assert.ok(filterQuestions(physicsC, { kind: 'conceptual' }).length >= 55);
  assert.equal(filterQuestions(physicsC, { kind: 'conceptual' }).length + filterQuestions(physicsC, { kind: 'quantitative' }).length, 200);
  for (const q of physicsC.questions) for (const text of [q.stem, q.explanation, ...q.choices]) assert.doesNotMatch(text, /[²³√→≤≥≈θμωρ∫]|\^\(/, q.id + ': plain-text math');
  assert.throws(() => validateBank(biology, 'ap-physics-c-mechanics'));
  assert.throws(() => validateBank(physicsC, 'ap-physics-1'));
});

test('the AP Physics 2 and AP Psychology banks each have 200 balanced, figure-rich questions', async () => {
  const { validateBank, COURSES, filterQuestions, parseSession, unitLabel } = await api;
  const seen = new Set([...banks, physics, biology, physicsC].flatMap(b => b.questions.map(q => q.id)));
  for (const [bank, minFigures] of [[physics2, 80], [psychology, 60]]) {
    validateBank(bank, bank.course);
    const course = COURSES.find(c => c.slug === bank.course), qs = bank.questions;
    assert.equal(qs.length, 200);
    assert.equal(new Set(qs.map(q => q.stem)).size, 200);
    for (const q of qs) { assert.ok(!seen.has(q.id)); seen.add(q.id); }
    const perUnit = course.units.map((_, i) => qs.filter(q => q.unit === i + 1).length);
    assert.ok(Math.max(...perUnit) - Math.min(...perUnit) <= 1, bank.course + ' units: ' + perUnit);
    const counts = [0, 1, 2, 3].map(answer => qs.filter(q => q.answer === answer).length);
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 2);
    assert.ok(qs.filter(q => q.figure).length >= minFigures);
    for (let unit = 1; unit <= course.units.length; unit++) assert.ok(qs.filter(q => q.unit === unit && q.figure).length >= 8, bank.course + ' unit ' + unit + ' has figure questions');
    for (const q of qs) {
      assert.ok(q.explanation.length > 60, q.id + ': explanation');
      if (q.figure) {
        assert.ok(q.figure.alt.length > 20);
        if (q.figure.svg) { assert.match(q.figure.svg, /^<svg[^>]+role="img"/); assert.doesNotMatch(q.figure.svg, /<script|\son\w+=|href=/i); assert.doesNotMatch(q.figure.svg, /NaN|undefined/); }
        else assert.ok(q.figure.table.rows.every(row => row.length === q.figure.table.headers.length));
      }
      for (const text of [q.stem, q.explanation, ...q.choices]) assert.equal(text.split('\\(').length, text.split('\\)').length, q.id + ': unbalanced math delimiters');
    }
    for (const url of Object.values(bank.sources).map(s => s.url)) assert.equal(new URL(url).protocol, 'https:');
  }
  // Physics 2 mixes conceptual and quantitative questions in every unit and typesets all math.
  for (const kind of ['conceptual', 'quantitative']) for (let unit = 1; unit <= 7; unit++) assert.ok(filterQuestions(physics2, { units: [unit], kind }).length >= 10, 'Physics 2 unit ' + unit + ' has ' + kind + ' questions');
  for (const q of physics2.questions) for (const text of [q.stem, q.explanation, ...q.choices]) assert.doesNotMatch(text, /[²³√→≤≥≈θμωρλΩ°∫]|\^\(/, q.id + ': plain-text math');
  // Physics 2 keeps the College Board's unit numbers, 9–15.
  const p2 = COURSES.find(c => c.slug === 'ap-physics-2');
  assert.equal(unitLabel(p2, 1), 'Unit 9: Thermodynamics');
  assert.equal(unitLabel(p2, 7), 'Unit 15: Modern Physics');
  assert.equal(unitLabel(COURSES.find(c => c.slug === 'ap-psychology'), 5), 'Unit 5: Mental and Physical Health');
  // Psychology has no question-type filter.
  assert.ok(psychology.questions.every(q => q.kind === undefined));
  assert.equal(parseSession('course=ap-psychology&kind=conceptual').kind, '');
  assert.equal(parseSession('course=ap-physics-2&kind=quantitative').kind, 'quantitative');
  assert.throws(() => validateBank(psychology, 'ap-physics-2'));
  assert.throws(() => validateBank(physics2, 'ap-physics-1'));
});

// Independently recalculate every calculator answer: midpoint quadrature,
// Newton iteration, and centered finite differences (rather than the
// Simpson quadrature / bisection used when authoring the answer key).
const integral = (f, a, b) => { const n = 20000, h = (b-a)/n; let s=0; for(let i=0;i<n;i++) s+=f(a+(i+.5)*h); return s*h; };
const derivative = (f,x) => (f(x+1e-5)-f(x-1e-5))/2e-5;
const root = (f,x) => { for(let i=0;i<20;i++) x-=f(x)/derivative(f,x); return x; };
const num = text => Number(text.replace(/\\[()]/g, ''));
test('all 50 calculator answer keys agree with independent numerical calculations', () => {
  const expectations = [
    4*Math.log(2),
    root(x=>Math.cos(x)-x/2,1),
    Math.exp(.3),
    2-Math.log(3),
    Math.log(3)/Math.cos(1),
    derivative(x=>x*x*Math.sin(x),1.7),
    (Math.log(10)-Math.log(2))/2,
    (x=>Math.sqrt(x)+Math.cos(x)-x*derivative(t=>Math.sqrt(t)+Math.cos(t),x))(2),
    root(x=>derivative(t=>t**3-Math.exp(t),x)-2,1.5),
    Math.sqrt((Math.exp(2)-1)/6),
    derivative(x=>Math.log(3+Math.sin(x*x)),1.2),
    1/derivative(y=>Math.cbrt(y+Math.cos(y)),1),
    1/derivative(x=>x**3+2*x+Math.exp(x),root(x=>x**3+2*x+Math.exp(x)-4,.7)),
    derivative(x=>Math.atan(Math.exp(x)),.5),
    (f=>(f(1+1e-4)-2*f(1)+f(1-1e-4))/1e-8)(x=>Math.sin(Math.exp(x))),
    derivative(t=>20+30*Math.exp(-.24*t),5),
    root(t=>Math.sin(t)-.2*t,2.5),
    derivative(t=>40+4*Math.sin(t)+t**3/3,1.3),
    Math.log(1.7)**2,
    derivative(t=>t*Math.cos(t*t/3),2),
    derivative(t=>500/(1+4*Math.exp(-.3*t)),5),
    root(x=>Math.cos(x)-x/3,1),
    Math.sqrt(6),
    Math.log(3),
    ((x)=>x*x+Math.exp(-x))(root(x=>2*x-Math.exp(-x),.35)),
    root(x=>Math.exp(-x)-.2*x,1.3),
    root(x=>derivative(t=>t*Math.log(t+1),x)-Math.log(4),1.3),
    integral(x=>Math.exp(-x*x),0,2),
    12+integral(t=>4+Math.sin(t*t),0,3),
    7*Math.log(7)-2*Math.log(2)-5,
    derivative(x=>integral(t=>Math.sin(t*t),0,x*x),1.4),
    .5*[.25,.75,1.25,1.75].reduce((s,x)=>s+Math.exp(-x*x),0),
    50+80*(1-Math.exp(-.6))-18,
    root(k=>integral(x=>Math.exp(-x*x),0,k)-.5,.5),
    100*Math.exp(-.17*8),
    root(t=>20+60*Math.exp(-.12*t)-45,7),
    Math.sqrt(4+2*Math.sin(1.2)),
    40*Math.exp(.035*18),
    Math.log(.5)/(Math.log(.7)/6),
    20+70*(5/7)**(12/5),
    Math.sqrt(26/3),
    25000*Math.exp(.5)-20000,
    integral(x=>Math.exp(-x)-x*x,0,root(x=>Math.exp(-x)-x*x,.7)),
    integral(t=>Math.abs(Math.sin(t)-.3),0,Math.PI),
    integral(x=>Math.sqrt(1+x**3),0,2)/2,
    Math.PI*integral(x=>Math.exp(-2*x*x),0,1),
    9*Math.PI/2+8,
    integral(x=>Math.abs(Math.cos(x)-.2*x),0,3),
    integral(x=>Math.sin(x)-x*x,0,root(x=>Math.sin(x)-x*x,.9)),
    Math.PI*integral(x=>Math.log(x)**2,1,3),
  ];
  const questions=banks[0].questions.filter(q=>q.calculator==='calculator');
  assert.equal(questions.length,expectations.length);
  questions.forEach((q,i)=>{
    assert.ok(Math.abs(num(q.choices[q.answer])-expectations[i])<=.00051, `${q.id}: expected ${expectations[i]}, got ${q.choices[q.answer]}`);
    q.choices.forEach((c,j)=>{if(j!==q.answer) assert.ok(Math.abs(num(c)-expectations[i])>.001, `${q.id}: ambiguous distractor`);});
  });
});

test('the AP Precalculus bank has 200 questions over the three exam units, with calculator and no-calculator questions in each', async () => {
  const { validateBank, COURSES, filterQuestions } = await api;
  validateBank(precalc, 'ap-precalculus');
  const course = COURSES.find(c => c.slug === 'ap-precalculus'), qs = precalc.questions;
  assert.equal(course.units.length, 3);
  assert.equal(qs.length, 200);
  assert.equal(new Set(qs.map(q => q.stem)).size, 200);
  const seen = new Set([...banks, physics, biology, physicsC, physics2, psychology].flatMap(b => b.questions.map(q => q.id)));
  for (const q of qs) assert.ok(!seen.has(q.id));
  const perUnit = [1, 2, 3].map(u => qs.filter(q => q.unit === u).length);
  assert.ok(Math.max(...perUnit) - Math.min(...perUnit) <= 1, 'units: ' + perUnit);
  const counts = [0, 1, 2, 3].map(answer => qs.filter(q => q.answer === answer).length);
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 2);
  for (let unit = 1; unit <= 3; unit++) {
    assert.ok(filterQuestions(precalc, { units: [unit], calculator: 'calculator' }).length >= 15, 'unit ' + unit + ' calculator questions');
    assert.ok(filterQuestions(precalc, { units: [unit], calculator: 'non-calculator' }).length >= 40, 'unit ' + unit + ' no-calculator questions');
    assert.ok(qs.filter(q => q.unit === unit && q.figure).length >= 10, 'unit ' + unit + ' figure questions');
  }
  assert.ok(qs.every(q => q.kind === undefined));
  for (const q of qs) {
    assert.ok(q.explanation.length > 60, q.id + ': explanation');
    if (q.figure) {
      assert.ok(q.figure.alt.length > 20);
      if (q.figure.svg) { assert.match(q.figure.svg, /^<svg[^>]+role="img"/); assert.doesNotMatch(q.figure.svg, /<script|\son\w+=|href=/i); assert.doesNotMatch(q.figure.svg, /NaN|undefined/); }
      else assert.ok(q.figure.table.rows.every(row => row.length === q.figure.table.headers.length));
    }
    for (const text of [q.stem, q.explanation, ...q.choices]) {
      assert.equal(text.split('\\(').length, text.split('\\)').length, q.id + ': unbalanced math delimiters');
      assert.doesNotMatch(text, /[²³√∫→≤≥≠≈ˣ′∞πθ]|\^\(/, q.id + ': plain-text math');
    }
  }
  assert.throws(() => validateBank(precalc, 'ap-calculus-ab'));

  // Every calculator key, recomputed independently in bank order (unit 1, then 2, then 3).
  const fit = (xs, ys, deg) => {
    const n = deg + 1, A = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => xs.reduce((t, x) => t + x ** (i + j), 0)));
    const b = [...Array(n)].map((_, i) => xs.reduce((t, x, k) => t + ys[k] * x ** i, 0));
    for (let c = 0; c < n; c++) for (let r = c + 1; r < n; r++) { const m = A[r][c] / A[c][c]; for (let k = c; k < n; k++) A[r][k] -= m * A[c][k]; b[r] -= m * b[c]; }
    const x = Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) x[r] = (b[r] - A[r].slice(r + 1).reduce((t, a, k) => t + a * x[r + 1 + k], 0)) / A[r][r];
    return x;
  };
  const ev = (c, x) => c.reduce((t, a, i) => t + a * x ** i, 0);
  const signChanges = (g, a, b) => { let n = 0, prev = g(a); for (let i = 1; i <= 100000; i++) { const v = g(a + (b - a) * i / 100000); if (prev * v < 0) n++; prev = v; } return n; };
  const expFit = (xs, ys, x) => { const c = fit(xs, ys.map(Math.log), 1); return Math.exp(c[0] + c[1] * x); };
  const expectations = [
    root(x => x ** 3 - 2 * x - 5, 2),
    (g => g(root(x => derivative(g, x), 0.2)))(x => 0.5 * x ** 4 - 3 * x * x + x),
    root(x => x ** 4 - 3 * x * x - 2 * x - 1, 2),
    ev(fit([0, 1, 2, 3, 4], [3.1, 4.9, 9.2, 15.1, 22.8], 2), 5),
    fit([2, 4, 6, 8, 10], [5.1, 8.8, 13.2, 16.4, 20.9], 1)[1],
    root(x => x ** 3 - 1.2 * x * x - 1.4, 1.7),
    (Math.sqrt(28) - Math.sqrt(2)) / 2,
    root(x => x ** 3 - 5 * x + 1, 2.1) - root(x => x ** 3 - 5 * x + 1, 0.2),
    root(x => x * x - 3 - Math.sqrt(x + 5), 2.4),
    2 * Math.sqrt(64 - 27) / 3,
    root(x => x ** 3 + 2 * x - 4, 1.2),
    (20 + 30 - Math.sqrt(20 * 20 - 20 * 30 + 30 * 30)) / 6,
    Math.cbrt(16) + 8 / Math.cbrt(4),
    (6 + Math.sqrt(48)) / 6,
    ev(fit([0, 1, 2, 3, 4, 5], [2.0, 1.1, 2.9, 8.2, 17.8, 33.1], 3), 6),
    root(x => x ** 5 - 3 * x + 1, 0.3),
    ((2.7 ** 3 - 2.7) - (1.2 ** 3 - 1.2)) / 1.5,
    (g => g(root(x => 4 * x ** 3 - 6 * x * x - 1, 1.6)))(x => x ** 4 - 2 * x ** 3 - x + 3),
    signChanges(x => x ** 5 - 4 * x ** 3 + x + 1, -5, 5),
    (3 + Math.sqrt(26)) / 2,
    root(x => 2 ** x - x - 3, 2.4),
    expFit([0, 1, 2, 3, 4], [12, 17, 25, 37, 54], 6),
    Math.log(8000 / 5000) / 0.04,
    6 * Math.log(2) / Math.log(200 / 140),
    1 + Math.sqrt(10),
    root(x => Math.log(x) - 3 + x, 2.2),
    root(x => Math.exp(x / 2) - x * x, 8.6),
    Math.log(3.5) / 0.08,
    Math.log(2) / (12 * Math.log(1 + 0.06 / 12)),
    1 + Math.ceil(Math.log(1000 / 8) / Math.log(1.5)),
    (c => c[0] + c[1] * Math.log(30))(fit([1, 2, 4, 8, 16].map(Math.log), [3.0, 5.1, 7.4, 9.3, 11.6], 1)),
    3 * Math.log(3) / 4,
    root(x => Math.exp(x) + x - 3, 0.8),
    Math.log(2) / Math.log(1.07),
    Math.exp(0.35 * 4 + 1.2),
    (Math.log(3) + 2 * Math.log(5)) / Math.log(5 / 3),
    20 * (20 / 6),
    root(x => Math.log(x) - x + 2, 3.1),
    100 * (1 - Math.exp(-0.2)),
    expFit([0, 2, 4, 6, 8], [500, 410, 330, 272, 220], 10),
    Math.PI - Math.asin(0.3),
    root(x => 2 * Math.cos(x) - x, 1),
    12 - 12 * Math.acos(-0.375) / Math.PI,
    2 + 3 * Math.cos(2),
    Math.abs(3 * Math.sin(2.2)),
    4 * Math.cos(2.3),
    Math.PI + Math.atan(2.5),
    (3 * Math.sin(2) + 2 - 3 * Math.sin(0.5) - 0.5) / 1.5,
    4 * Math.acos(-0.4) / Math.PI,
    Math.PI - Math.acos(0.6),
    1 / Math.cos(1.2),
    7 * Math.PI / 6,
    root(x => Math.tan(x) - x, 4.49),
    12 + 2.4 * Math.sin(2 * Math.PI * 92 / 365),
    root(x => Math.cos(x) - Math.sin(x - 0.5), 1),
    1 / Math.sin(0.4),
    3 * Math.cos(1.4) * Math.cos(0.7),
    Math.atan(3 / 4) / 2,
    Math.PI - 2 * Math.asin(0.7),
    (Math.asin(0.6) + Math.asin(0.2)) / 3,
  ];
  const calc = qs.filter(q => q.calculator === 'calculator');
  assert.equal(calc.length, expectations.length);
  calc.forEach((q, i) => {
    assert.ok(Math.abs(num(q.choices[q.answer]) - expectations[i]) <= 0.00051, q.id + ': expected ' + expectations[i] + ', got ' + q.choices[q.answer]);
    q.choices.forEach((c, j) => { if (j !== q.answer) assert.ok(Math.abs(num(c) - expectations[i]) > 0.001, q.id + ': ambiguous distractor'); });
  });
});

test('the AP Chemistry, AP Environmental Science, and AP U.S. Government banks each have 200 balanced questions', async () => {
  const { validateBank, COURSES, filterQuestions, parseSession } = await api;
  const seen = new Set([...banks, physics, biology, physicsC, physics2, psychology, precalc].flatMap(b => b.questions.map(q => q.id)));
  for (const [bank, unitCount, minFigures] of [[chemistry, 9, 45], [enviro, 9, 45], [government, 5, 25]]) {
    validateBank(bank, bank.course);
    const course = COURSES.find(c => c.slug === bank.course), qs = bank.questions;
    assert.equal(course.units.length, unitCount);
    assert.equal(qs.length, 200);
    assert.equal(new Set(qs.map(q => q.stem)).size, 200);
    for (const q of qs) { assert.ok(!seen.has(q.id)); seen.add(q.id); }
    const perUnit = course.units.map((_, i) => qs.filter(q => q.unit === i + 1).length);
    assert.ok(Math.max(...perUnit) - Math.min(...perUnit) <= 1, bank.course + ' units: ' + perUnit);
    const counts = [0, 1, 2, 3].map(answer => qs.filter(q => q.answer === answer).length);
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 2);
    assert.ok(qs.filter(q => q.figure).length >= minFigures, bank.course + ' figures');
    for (let unit = 1; unit <= unitCount; unit++) assert.ok(qs.filter(q => q.unit === unit && q.figure).length >= 2, bank.course + ' unit ' + unit + ' has figure questions');
    for (const q of qs) {
      assert.ok(q.explanation.length > 60, q.id + ': explanation');
      if (q.figure) {
        assert.ok(q.figure.alt.length > 20);
        if (q.figure.svg) { assert.match(q.figure.svg, /^<svg[^>]+role="img"/); assert.doesNotMatch(q.figure.svg, /<script|\son\w+=|href=/i); assert.doesNotMatch(q.figure.svg, /NaN|undefined/); }
        else assert.ok(q.figure.table.rows.every(row => row.length === q.figure.table.headers.length));
      }
      for (const text of [q.stem, q.explanation, ...q.choices]) {
        assert.equal(text.split('\\(').length, text.split('\\)').length, q.id + ': unbalanced math delimiters');
        // Formulas and math are typeset: no plain-text subscripts, arrows, or Greek letters, and no leftover ce{…} notation.
        assert.doesNotMatch(text.replace(/\\\([\s\S]*?\\\)/g, ''), /[²³√→⇌≤≥≈θμλΔ°₀-₉]|\bm?ce\{/, q.id + ': plain-text math or formula');
      }
    }
    for (const url of Object.values(bank.sources).map(x => x.url)) assert.equal(new URL(url).protocol, 'https:');
  }
  // Chemistry uses the conceptual/quantitative filter, with a substantial share of each.
  assert.equal(filterQuestions(chemistry, { kind: 'conceptual' }).length + filterQuestions(chemistry, { kind: 'quantitative' }).length, 200);
  assert.ok(filterQuestions(chemistry, { kind: 'quantitative' }).length >= 80);
  for (let unit = 1; unit <= 9; unit++) assert.ok(filterQuestions(chemistry, { units: [unit], kind: 'quantitative' }).length >= 4, 'chemistry unit ' + unit + ' quantitative');
  assert.ok([enviro, government].every(b => b.questions.every(q => q.kind === undefined)));
  assert.equal(parseSession('course=ap-us-government&kind=conceptual').kind, '');
  // Government covers the four foundational documents added for 2026–27.
  const govText = government.questions.map(q => q.stem + ' ' + q.choices.join(' ') + ' ' + q.explanation).join(' ');
  for (const doc of ['Emancipation Proclamation', 'Federalist No. 39', 'Gettysburg Address', 'Wealth of Nations']) assert.ok(govText.includes(doc), 'covers ' + doc);
  assert.throws(() => validateBank(chemistry, 'ap-physics-2'));
  assert.throws(() => validateBank(government, 'ap-us-history'));
});
