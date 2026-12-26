
const h = require('../src/helpers.cjs');
const art = require('./scenes.cjs');
const guided = require('./guided.cjs');
const fs = require('node:fs');
const path = require('node:path');
const specialPath = path.join(__dirname, '../src/chemistry-special.cjs');
const specials = fs.existsSync(specialPath) ? require(specialPath) : {};

const sentence = s => /[.?!]$/.test(s) ? s : s + '.';
const count = s => s.trim().split(/\s+/).length;
const marker = (id, s) => '[[' + id + ':' + Math.max(1, count(s)) + ']]' + s;
const note = (s, y = 46, color = 'ink', size = 31) =>
  h.text(600, y, s, {anchor: 'middle', color, size, w: 975});
const eq = (s, y, color = 'blue') =>
  h.math(600, y, s, {anchor: 'middle', color, size: s.length > 95 ? 24 : s.length > 60 ? 27 : 32, w: 1035});
const rich = s => s.startsWith('$') && s.endsWith('$') ? '\\(' + s.slice(1, -1) + '\\)' : s;
const board = (s, y, color) =>
  s.startsWith('$') && s.endsWith('$') ? eq(s.slice(1, -1), y, color) : note(s, y, color);

function page(id, description, item = description) {
  return {say: marker(id, description), draw: {[id]: board(item, 56, 'blue')}};
}
function named(id, role, title, part) {
  return {id, role, title, kind: 'teach', ...part};
}
function sketch(view, stages, sample) {
  const draw = {};
  const talk = stages.map((line, i) => {
    const spoken = sentence(line);
    const span = count(spoken);
    let words = spoken.split(/\s+/);
    const layer = view.layers[i] || [];
    // Markers prepend to each word. Preserve paint order when strokes share a cue.
    layer.slice().reverse().forEach((element, index) => {
      const j = layer.length - 1 - index;
      const id = 'pen-' + i + '-' + j;
      const k = Math.floor(j / layer.length * Math.max(1, span - 3));
      draw[id] = element;
      const duration = Math.max(3,Math.ceil(span/layer.length));
      words[k] = '[[' + id + ':'+Math.min(span-k,duration)+']]' + words[k];
    });
    return words.join(' ');
  });
  for (let i = stages.length; i < view.layers.length; i++) {
    view.layers[i].forEach((element, j) => {
      const id = 'pen-' + i + '-' + j;
      draw[id] = element;
      talk[talk.length - 1] = '[[' + id + ':3]]' + talk[talk.length - 1];
    });
  }
  const [i,j] = view.focus || [view.layers.length - 1, 0];
  const key = 'pen-' + i + '-' + j;
  if (!draw[key]) throw Error('Invalid focus for ' + view.caption);
  draw.caption = note(view.caption, 494, 'teal', 26);
  const half = Math.min(295, Math.max(62, view.caption.length * 6.4));
  draw.underline = h.path('M' + (600 - half) + ' 547 Q600 540 ' + (600 + half) + ' 546', {color: 'teal', width: 3});
  draw.given = board(sample.equation[0],580,'blue');
  const tail = talk.pop().split(' ');
  const last = Math.max(1,tail.length-4);
  tail[0]='[[caption:'+Math.min(last,6)+']]' + tail[0];
  tail[last]='[[given:4]][[>'+key+']][[underline:'+Math.min(4,tail.length-last)+']]' + tail[last];
  talk.push(tail.join(' '));
  return {say: talk.join(' '), draw};
}
function worked(sample) {
  const draw = {};
  const say = sample.steps.map((speech, i) => {
    const key = 'step-' + i;
    const color = ['blue', 'ink', 'teal'][i];
    draw[key] = board(sample.equation[i], 46 + i * 150, color);
    return marker(key, sentence(speech));
  });
  say[2]='[[>step-2]]'+say[2];
  return {say: say.join(' '), draw};
}
function check(id, sample, slot, reveal) {
  const options = sample.options.map(([text, misconception]) =>
    misconception ? {text: rich(text), misconception} : {text: rich(text)});
  options.splice(slot, 0, options.shift());
  return {
    id, kind: 'check', role: 'idea', title: sample.title,
    ...page('question', sample.question),
    answer: {mode: 'choice', answerIndex: slot, options},
    reveal,
  };
}
function makeLesson(d, adjacent) {
  const [first, second] = d.examples;
  const [unit, num] = d.topic.split('.').map(Number);
  const chosen = specials[d.topic]?.({art, cases: d.examples}) ||
    d.examples.map(sample => art.from(sample.scene, sample.label));
  const explanation = [d.claim, d.why].map(sentence).join(' ');
  const ask = sentence(d.open.question) + ' Give one piece of evidence for your claim.';
  const beats = [
    named('open', 'hook', 'Start with a question', page('hook', d.hook)),
    named('model', 'idea', first.label, sketch(chosen[0], guided[d.topic][0],first)),
    named('principle', 'idea', 'Name the rule', {
      say: marker('claim', sentence(d.claim)) + ' ' + marker('reason', sentence(d.why)),
      draw: {claim: board(d.rule, 54, 'blue'), reason: note(d.why, 232, 'ink', 27)},
    }),
    named('first', 'example', 'Work the first case', worked(first)),
    check('check-one', first, (num + unit) % 3, {
      say: marker('answer', sentence(first.feedback)) + ' ' + marker('test',sentence(first.check)),
      draw: {answer: board(first.options[0][0], 53, 'teal'),test:note(first.check,210,'ink',27)},
    }),
    named('watch', 'mistake', 'Check the assumption', page('pitfall', sentence(d.trap))),
    named('compare', 'idea', second.label, sketch(chosen[1], guided[d.topic][1],second)),
    check('check-two', second, (num + unit + 1) % 3, worked(second)),
    named('second', 'example', 'Check the second case', {
      say: marker('result', sentence(second.feedback)) + ' [[>verify]]' + marker('verify', sentence(second.check)),
      draw: {result: board(second.equation[2], 56, 'blue'), verify: note(second.check, 218, 'teal', 28)},
    }),
    named('method', 'exam-tip', 'Make the evidence clear', page('tip', sentence(d.tip))),
    {
      id: 'transfer', role: 'idea', kind: 'check', title: 'Explain your reasoning',
      ...page('question', ask),
      answer: {mode: 'open', via: 'either', expected: d.open.answer, criteria: d.open.criteria},
      reveal: page('model', d.open.answer),
    },
    named('recap', 'recap', 'Connect what you know', {
      say: marker('summary', explanation) + ' ' + marker('connection', sentence(adjacent)),
      draw: {summary: board(d.rule, 48, 'blue'), connection: note(adjacent, 220, 'teal', 28)},
    }),
  ];
  if(d.topic==='8.4'){
    beats.splice(3,0,named('excess','example','What if the acid runs out?',worked({
      steps:[
        'Before we count the buffer particles, try an extreme case. Mix ten milliliters of point one molar hydrochloric acid with twenty milliliters of point one molar sodium hydroxide.',
        'We have one millimole of acid and two of base. They react one for one. Cross out a millimole on each side. What is left?',
        'One millimole of hydroxide remains in thirty milliliters. That gives about zero point zero three three molar hydroxide. At twenty five degrees Celsius, the pH is about twelve point five two. A basic result makes sense because the base was in excess.'
      ],
      equation:[
        '$n_{\\rm H^+}=1.0\\,\\mathrm{mmol},\\quad n_{\\rm OH^-}=2.0\\,\\mathrm{mmol}$',
        '$\\mathrm{H^++OH^-\\to H_2O}\\qquad 2.0-1.0=1.0\\,\\mathrm{mmol}$',
        '$[\\mathrm{OH^-}]=\\frac{1.0}{30.0}\\,\\mathrm M\\quad \\mathrm{pH}\\approx12.52$'
      ]
    })));
  }
  return {unit, topic: d.topic, title: d.title, slug: d.slug, objectives: [{code: d.topic, statement: d.objective}], beats};
}

module.exports = {makeLesson};
