const { text, math, label, path } = require('../helpers.cjs');

// 1.3 ended on a puzzle: duckweed starch and duckweed cellulose are both chains of
// glucose, yet you digest one and not the other. This lesson answers it with
// shape: linear or branched, coiled or packed into fibres. The exercising student
// (glycogen) appears here and returns in 1.5 (fat) and 1.7 (hemoglobin).
// Per the CED exclusion, no specific molecular structures are drawn: glucose is a
// plain hexagon.

const mk = (ids, span) => ids.map(id => `[[${id}:${span}]]`).join('');
const r = Math.round;

// Hexagons at the given centres, joined by the given links (pairs of indexes).
function chainPath(centres, links, rad = 26) {
  const hex = ([x, y]) => 'M' + [0, 1, 2, 3, 4, 5].map(k => {
    const a = (Math.PI / 3) * k + Math.PI / 6;
    return `${r(x + rad * Math.cos(a))} ${r(y + rad * Math.sin(a))}`;
  }).join(' L') + ' Z';
  const link = ([a, b]) => {
    const [x1, y1] = centres[a], [x2, y2] = centres[b];
    const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    return `M${r(x1 + ux * rad)} ${r(y1 + uy * rad)} L${r(x2 - ux * rad)} ${r(y2 - uy * rad)}`;
  };
  return centres.map(hex).join(' ') + ' ' + links.map(link).join(' ');
}
const row = (x0, y, n, step) => Array.from({ length: n }, (_, i) => [x0 + i * step, y]);
const seq = n => Array.from({ length: n - 1 }, (_, i) => [i, i + 1]);

// Hook: a short starch chain, and three straight cellulose chains stacked.
const starchHook = row(220, 130, 5, 80);
const cellRows = [90, 160, 230].map(y => row(700, y, 5, 80));

// A linear chain, and a branched one with the same 10 glucose.
const linear = row(170, 140, 10, 96);
const branched = [...row(170, 380, 6, 96), [458, 470], [554, 470], [650, 470], [842, 470]];
const branchedLinks = [...seq(6), [2, 6], [6, 7], [7, 8], [5, 9]];

// Cellulose fibres: three straight chains with hydrogen bonds between them.
const fib = [120, 190, 260].map(y => row(240, y, 8, 100));
const hbonds = [];
for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
  const x = 240 + i * 100, y1 = [120, 190][k] + 28, y2 = [190, 260][k] - 28;
  for (let s = y1; s < y2; s += 7) hbonds.push(`M${x} ${s} L${x} ${Math.min(s + 3, y2)}`);
}

module.exports = {
  slug: '1-4-carbohydrates',
  unit: 1,
  topic: '1.4',
  title: 'Carbohydrates',
  objectives: [
    { code: '1.4.A', statement: 'Describe the structure and function of carbohydrates.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'Same glucose, different jobs',
      say: `[[st:10]][[stl:10]]Remember the puzzle from last time? The duckweed stores food as starch, a chain of glucose.
        [[c1:6]][[c2:6]][[c3:6]][[cel:6]][[links:10]]Its cell walls are made of cellulose. Also a chain of glucose.
        [[q1:12]]We can model both chains using dehydration synthesis. But look at how the glucose units connect.
        [[q2:14]]Yet you can digest starch, while cellulose passes straight through you.
        [[q3:10]]So what's actually different about them?`,
      draw: {
        st: path(chainPath(starchHook, seq(5), 24), { color: 'green', fill:'green',width: 3,focus:true }),
        stl: label(380, 180, 'starch: stored food', { anchor: 'middle', size: 26, color: 'green' }),
        c1: path(chainPath(cellRows[0], seq(5), 24), { color: 'teal', fill:'teal', width: 3 }),
        c2: path(chainPath(cellRows[1], seq(5), 24), { color: 'teal', fill:'teal', width: 3 }),
        c3: path(chainPath(cellRows[2], seq(5), 24), { color: 'teal', fill:'teal', width: 3 }),
        links: path(cellRows[0].map(([x]) => `M${x} 119 v3 m0 6 v3 M${x} 189 v3 m0 6 v3`).join(' '), {color:'blue',width:3}),
        cel: label(860, 280, 'cellulose: cell wall', { anchor: 'middle', size: 26, color: 'teal' }),
        q1: text(600, 360, 'Both built by dehydration synthesis', { anchor: 'middle' }),
        q2: text(600, 430, 'You digest starch. Cellulose passes through you.', { anchor: 'middle', color: 'blue' }),
        q3: label(600, 510, 'Same monomer. What’s different?', { anchor: 'middle', color: 'amber' }),
      },
    },
    {
      id: 'sugars', kind: 'teach', role: 'idea', title: 'Monosaccharides and polysaccharides',
      say: `[[g:8]][[gl:8]]Start with the monomer. Glucose is a simple sugar, a monosaccharide.
        [[gf:16]]Its formula is {C six H twelve O six|$\\mathrm{C_6H_{12}O_6}$}. See those three elements? Carbon, hydrogen and oxygen.
        [[others:12]]Fructose, the sugar in fruit, is another monosaccharide.
        [[poly:8]][[polyl:8]]Link many monosaccharides with covalent bonds, and you get a polysaccharide, a complex carbohydrate.
        [[what:18]]Starch, glycogen and cellulose are all polysaccharides made of glucose. What makes them different is how the chain is put together.
        [[>gl]]You don't have to memorize three structures right now. [[>poly]]Look for one difference. Does the chain branch, [[>what]]or does it run straight?`,
      draw: {
        g: path(chainPath([[200, 120]], [], 40), { color: 'green', fill:'green', width: 4 }),
        gl: label(270, 100, 'glucose: a monosaccharide', { size: 28, color: 'green' }),
        gf: math(270, 160, '\\mathrm{C_6H_{12}O_6}', { size: 34 }),
        others: label(270, 240, 'also: fructose, the sugar in fruit', { size: 26, color: 'muted' }),
        poly: path(chainPath(row(200, 360, 8, 96), seq(8), 26), { color: 'green', fill:'green', width: 3 }),
        polyl: label(170, 420, 'polysaccharide: many monosaccharides, covalently linked', { size: 26, color: 'blue' }),
        what: text(170, 500, 'Starch, glycogen, cellulose: all glucose. The difference is in how the chain is built.', { size: 26, w: 900 }),
      },
    },
    {
      id: 'shape', kind: 'teach', role: 'idea', title: 'Linear or branched',
      say: `[[lin:12]][[linl:12]]A polysaccharide can be one long unbranched chain, a linear polymer.
        [[br:12]][[brl:12]]Or chains can sprout off the side of other chains. That's a branched polymer.
        [[same:14]]Count them. Both have ten glucose units. Same monomer, same number, different shape.
        [[ends:16]]Notice one more thing. The linear chain has two ends. The branched one has several.`,
      draw: {
        lin: path(chainPath(linear, seq(10), 26), { color: 'teal', fill:'teal', width: 3 }),
        linl: label(170, 190, 'linear: one long chain', { size: 26, color: 'teal' }),
        br: path(chainPath(branched, branchedLinks, 26), { color: 'green', fill:'green', width: 3 }),
        brl: label(170, 260, 'branched: side chains off the main chain', { size: 26, color: 'green' }),
        same: label(600, 560, 'Both: 10 glucose. Different shape.', { anchor: 'middle', color: 'blue' }),
        ends: label(600, 630, 'Linear: 2 ends. Branched: many ends.', { anchor: 'middle', color: 'amber' }),
      },
    },
    {
      id: 'check-ends', kind: 'check', role: 'idea', title: 'Predict: which releases glucose faster?',
      say: `[[eq:26]]Try a prediction. Imagine an enzyme that removes one glucose unit at a time from a chain end. Which shape lets the cell release glucose faster?`,
      draw: { eq: label(600, 60, 'Enzymes snip glucose off chain ends. Which is faster?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'The branched polymer, because it has many ends that enzymes can work on at once' },
          { text: 'The linear polymer, because its chain is longer and holds more glucose', misconception: 'Both hold the same ten glucose units. The question is how many places an enzyme can start snipping. Count the ends.' },
          { text: 'Both release glucose at the same rate, because they contain the same monomer', misconception: 'Same monomer, but the enzymes can only work at ends. More ends means more enzymes snipping at the same time.' },
          { text: 'Neither, because glucose is released by dehydration synthesis', misconception: 'Releasing glucose breaks bonds, and breaking bonds uses water. Which reaction is that?' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[er1:16]]More branch ends give more enzymes a place to work at the same time.
          [[er2:12]]So branched storage polymers can release glucose quickly when it's needed.`,
        draw: {
          er1: label(600, 40, 'More ends let more enzymes work at once', { color: 'green', anchor: 'middle' }),
          er2: label(600, 110, 'Branched: fast glucose release', { color: 'blue', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'storage', kind: 'teach', role: 'example', title: 'Starch and glycogen: stored glucose', dx: 0,
      say: `[[s0:16]]Now the real molecules. Plants store glucose as starch, inside their cells. Our duckweed is packed with it.
        [[coil:14]][[s1:16]]Starch usually contains two polymers. Amylose is mostly unbranched and coils up. Amylopectin has branches.
        [[g0:16]]Animals store glucose as glycogen, mainly in the liver and the muscles. And glycogen is very highly branched.
        [[gly:15]][[g1:18]]Think about a runner at the start of a sprint. The muscles suddenly need glucose, fast.
        [[g2:18]]Each branch gives enzymes another end to work on. They release most units as glucose one phosphate, which muscle can use for fuel.`,
      draw: {
        coil:path('M726 112 c0 -52 49 -52 49 0 s-27 51 -27 0 s75 -52 75 0 s-27 51 -27 0 s75 -52 75 0 s-27 51 -27 0 s76 -52 76 0 s-27 51 -27 0 s76 -52 76 0',{color:'green',width:8}),
        gly:path(chainPath([...row(815,290,8,39),[893,251],[932,251],[971,251],[932,329],[971,329],[1010,329],[971,212],[1049,368]], [...seq(8),[1,8],[8,9],[9,10],[2,11],[11,12],[12,13],[9,14],[13,15]],12),{color:'amber',fill:'amber',width:3}),
        s0: text(100, 60, 'Starch: plants store glucose', { size: 32, weight: 700, color: 'green' }),
        s1: text(120, 130, 'amylose coils, amylopectin branches', { size: 26 }),
        g0: text(100, 230, 'Glycogen stores glucose in animals', { size: 32, weight: 700, color: 'amber' }),
        g1: text(120, 300, 'very highly branched', { size: 26 }),
        g2: text(120, 370, 'Many ends: glucose released fast when muscles need it', { size: 26, color: 'blue', w: 860 }),
      },
    },
    {
      id: 'check-runner', kind: 'check', role: 'idea', title: 'Fuel for a sprint',
      say: `[[rq:20]]A runner's leg muscles need glucose within seconds of starting a sprint. Which stored polymer do they break down?`,
      draw: { rq: label(600, 60, 'Which polymer feeds a sprinting muscle?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'Glycogen' },
          { text: 'Starch', misconception: 'Starch is how plants store glucose. Animal muscles store a different, more highly branched polymer.' },
          { text: 'Cellulose', misconception: 'Cellulose is structural, in plant cell walls, and humans cannot even digest it. Which polymer do animal cells store?' },
          { text: 'Glucose monomers stored loose in the muscle', misconception: 'Cells keep glucose in polymer form, ready to be broken down. Which polymer is built for fast release?' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[rr1:18]]Glycogen. Its many branch ends let enzymes release fuel quickly, right when the sprint starts.`,
        draw: { rr1: label(600, 40, 'Glycogen: highly branched, fast glucose', { color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'cellulose', kind: 'teach', role: 'idea', title: 'Cellulose: glucose built for strength',
      say: `${mk(['f1', 'f2', 'f3'], 14)}Now cellulose. Starch has alpha linkages. Cellulose has beta linkages. That change flips every other glucose unit and gives you a straight, unbranched chain.
        [[hb:14]]Straight chains can lie right alongside each other, and they hydrogen bond to their neighbours, chain to chain.
        [[fibre:14]]Thousands of those weak bonds add up to tough fibres. That's what makes a cell wall strong.
        [[digest:20]]And the enzymes that break starch don't fit cellulose's bonds. Your body doesn't make one that does, so cellulose passes through you as fibre.
        [[cows:14]]Cows and termites can live on it because microbes in their guts make the enzymes for them.`,
      draw: {
        f1: path(chainPath(fib[0], seq(8), 26), { color: 'teal', fill:'teal', width: 3 }),
        f2: path(chainPath(fib[1], seq(8), 26), { color: 'teal', fill:'teal', width: 3 }),
        f3: path(chainPath(fib[2], seq(8), 26), { color: 'teal', fill:'teal', width: 3 }),
        hb: path(hbonds.join(' '), { color: 'amber', width: 3 }),
        fibre: label(600, 330, 'Straight chains + hydrogen bonds = strong fibres', { anchor: 'middle', color: 'teal' }),
        digest: text(600, 410, 'Your enzymes don’t fit cellulose’s bonds: it passes through as fibre', { anchor: 'middle', size: 26, w: 1000 }),
        cows: label(600, 500, 'Cows and termites rely on gut microbes', { anchor: 'middle', size: 26, color: 'muted' }),
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: carbohydrates are just fuel', dx: 160,
      say: `[[m0:12]]When you hear carbohydrate, do you immediately think of energy?
        [[m1:16]]That makes sense. Sugar and starch really are fuel. But cellulose is a carbohydrate too, and its job is structure.
        [[m2:16]]In fact, cellulose is the most abundant organic molecule on Earth. Every plant cell wall is built from it.
        [[m3:12]]So when you describe a carbohydrate, say whether its job is storage or structure.`,
      draw: {
        m0: text(170, 60, 'Mistake: "carbohydrates are just fuel"', { color: 'red', weight: 700, size: 34 }),
        m1: text(190, 160, 'Starch, glycogen: storage', { size: 28, color: 'green' }),
        m2: text(190, 240, 'Cellulose: structure, in every plant cell wall', { size: 28, color: 'teal' }),
        m3: label(190, 340, 'Say storage or structure', { color: 'amber' }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'Now you explain: wall versus store',
      say: `[[eq:22]]Now you explain. Using structure, explain why cellulose makes a good cell wall, while starch makes a good food store for the duckweed.`,
      draw: { eq: label(600, 60, 'Why does cellulose suit a wall, and starch a food store?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'open',
        via: 'text',
        expected: 'Cellulose is made of straight, unbranched glucose chains that lie side by side and hydrogen bond to neighbouring chains, forming strong fibres that are hard to break down, which suits a rigid wall. Starch chains are coiled and partly branched, so enzymes can reach them and hydrolyze glucose off quickly when the plant needs energy, which suits storage. Saying "the bonds in cellulose link glucose in a different orientation" is a good extra detail.',
        criteria: [
          'Describes cellulose as straight or unbranched chains that pack together and hydrogen bond into strong fibres',
          'Describes starch as coiled or branched chains that enzymes can easily hydrolyze to release glucose',
          'Links each structure to its function: support for cellulose, energy storage for starch',
        ],
      },
      reveal: {
        say: `[[cr1:16]]Cellulose chains are straight, so they pack side by side and hydrogen bond into tough fibres. Good for a wall.
          [[cr2:16]]Starch chains are coiled and partly branched, so enzymes can hydrolyze glucose off them easily. Good for a store.`,
        draw: {
          cr1: label(600, 40, 'Cellulose: straight, bonded fibres: support', { color: 'teal', anchor: 'middle' }),
          cr2: label(600, 110, 'Starch: coiled, branched, easy to break: storage', { color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', kind: 'teach', role: 'exam-tip', title: 'AP exam tip', dx: 140,
      say: `[[x0:12]]For carbohydrates, the exam wants structure tied to function.
        [[x1:12]]Know the monomer, a monosaccharide, and how the chain is built, linear or branched.
        [[x2:18]]Then explain why that shape fits the job. Branched for fast release, straight and bonded for strength.
        [[x3:18]]Try covering the labels on the diagram. Could you still tell which polymer makes a good cell wall? Explain how you know.`,
      draw: {
        x0: text(80, 60, 'AP exam: structure → function', { color: 'amber', weight: 700, size: 34 }),
        x1: text(100, 150, 'Monomer: monosaccharide. Chain: linear or branched.', { size: 28 }),
        x2: text(100, 230, 'Branched: fast release. Straight and bonded: strength.', { size: 28, color: 'blue' }),
        x3: label(100, 330, 'No exact structures needed. Explain the shape.', { color: 'muted' }),
      },
    },
    {
      id: 'check-change', kind: 'check', role: 'idea', title: 'Predict a change',
      say: `[[cq:22]]Suppose a mutant animal builds its glycogen with far fewer branches than normal. What would you predict about its muscles during a sprint?`,
      draw: { cq: label(600, 60, 'Glycogen with far fewer branches: prediction?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'They would release glucose more slowly, because there are fewer branch ends for enzymes to work on' },
          { text: 'They would release glucose faster, because the chains are longer', misconception: 'Longer chains with fewer branches mean fewer ends. Think about the enzymes working at those ends.' },
          { text: 'No change, because the glycogen still contains the same glucose', misconception: 'The glucose is all still there, but how fast it can be released depends on shape. What does fewer branches do to the number of ends?' },
          { text: 'The glycogen would become cellulose and could not be broken down', misconception: 'Cellulose differs in how its glucose units are linked, not just in branching. Fewer branches makes slower glycogen, not cellulose.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[cr:18]]Fewer branches means fewer ends, so fewer enzymes can work at once. Glucose comes out more slowly, and the sprint suffers.`,
        draw: { cr: label(600, 40, 'Fewer branches → fewer ends → slower glucose', { color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap, and why water beads on a leaf', dx: 205,
      say: `[[s1:14]]Start with one glucose molecule. That's a monosaccharide. Link many together and you have a polysaccharide.
        [[s2:14]]A polysaccharide can be linear or branched, and its shape decides its job.
        [[s3:18]]Starch and glycogen store glucose. Glycogen's many branches release it fast. Cellulose's straight, bonded chains build strong walls.
        [[s4:20]]Here's the next question. Rain beads up on top of a duckweed frond instead of soaking in. And the runner stores far more energy as fat than as glycogen.
        [[s5:12]]What kind of molecule avoids water like that?`,
      draw: {
        s1: text(80, 60, 'Monosaccharides → polysaccharides', { size: 28 }),
        s2: text(80, 140, 'Linear or branched: shape decides the job', { size: 28, color: 'blue', weight: 700 }),
        s3: text(80, 220, 'Starch, glycogen: storage. Cellulose: structure.', { size: 28, color: 'green' }),
        s4: text(80, 310, 'Rain beads on a frond. Runners store fat.', { size: 28, color: 'teal' }),
        s5: label(80, 400, 'Next: molecules that avoid water', { color: 'amber' }),
      },
    },
  ],
};
