const {fronds}=require('../biology-illustrations.cjs');
const { text, math, label, arrow, rect, ellipse, path, axes, curve } = require('../helpers.cjs');

// Returns to the pond from 1.1: duckweed takes in water, carbon dioxide and the
// nitrate and phosphate that 1.1 left dissolved in the water. The phosphate
// experiment here comes back in 1.5 (phospholipids) and 1.6 (nucleic acids), and
// the sulfur tracer comes back in 1.7 (disulfide bridges).

// Draw several elements over the same words.
const mk = (ids, span) => ids.map(id => `[[${id}:${span}]]`).join('');

// The element table: four families down, six elements across.
const COLS = { C: 600, H: 690, O: 780, N: 870, P: 960, S: 1050 };
const ROWS = { carb: 180, lipid: 260, protein: 340, nucleic: 420 };
const NAMES = { carb: 'Carbohydrates', lipid: 'Lipids', protein: 'Proteins', nucleic: 'Nucleic acids' };
const head = Object.fromEntries(Object.entries(COLS).map(([el, x]) => [`hd-${el.toLowerCase()}`, label(x, 100, el, { anchor: 'middle', size: 30, color: 'ink' })]));
const names = Object.fromEntries(Object.entries(ROWS).map(([row, y]) => [`rn-${row}`, label(100, y, NAMES[row], { size: 28 })]));
const tick = (row, el, color, t = '✓') => ({ [`tk-${row}-${el.toLowerCase()}`]: label(COLS[el], ROWS[row], t, { anchor: 'middle', size: 30, color }) });
const cho = Object.assign({}, ...Object.keys(ROWS).flatMap(row => ['C', 'H', 'O'].map(el => tick(row, el, 'blue'))));
const nTicks = { ...tick('protein', 'N', 'teal'), ...tick('nucleic', 'N', 'teal') };
const sTicks = tick('protein', 'S', 'amber');
const pTicks = { ...tick('nucleic', 'P', 'pink'), ...tick('lipid', 'P', 'pink', '✓*') };

// Duckweed growth, illustrative: complete medium doubles every 2.5 days; without
// phosphate the fronds use stored phosphorus, then stall near 17.
const complete = t => 10 * 2 ** (t / 2.5);
const noP = t => 10 + 7 * (1 - Math.exp(-t / 3));

// Same flasks shown again when DNA comes up in 1.6.
function flask(x, id) {
  return {
    [id]: path(`M${x-26} 42 h52 q8 5 0 10 h-52 q-9 -5 0 -10 M${x-17} 52 v36 l-47 79 q-6 11 11 11 h106 q17 0 11 -11 l-47 -79 V52`,{color:'ink',width:3}),
    [id+'water']: path(`M${x-32} 121 q32 -6 64 0 l27 48 h-118 Z`,{color:'blue',fill:'blue',width:2}),
    [id+'plants']: path(Array.from({length:10},(_,i)=>`M${x-31+(i%5)*13} ${114+Math.floor(i/5)*8} a5 3 0 1 0 10 0 a5 3 0 1 0 -10 0`).join(' '),{color:'green',fill:'green',width:2}),
  };
}
module.exports = {
  slug: '1-2-elements-of-life',
  unit: 1,
  topic: '1.2',
  title: 'Elements of life',
  objectives: [
    { code: '1.2.A', statement: 'Describe the composition of macromolecules required by living organisms.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'Duckweed does not eat',
      say: `[[water:6]][[fr1:6]][[fr2:6]][[fr3:6]][[fr4:6]][[roots:12]][[ripples:8]]Let's go back to the pond. Floating on top is a carpet of tiny plants called duckweed.
        [[frondlabel:10]][[rootlabel:10]][[rootarrow:11]][[leafarrow:11]][[d1:14]]Each one is only a few millimetres across, and in good conditions a patch of it can double in a few days.
        [[d2:14]]Every new frond is made of new molecules, millions of them, built from scratch.
        [[d3:12]]But duckweed doesn't eat anything. So where do all those atoms come from?`,
      draw: {
        water: path('M180 330 Q250 318 320 330 T460 330 T600 330 T740 330 T880 330 T1020 330', { color: 'blue', width: 4 }),
        fr1: ellipse(470, 318, 60, 24, { focus:true, color: 'green', fill: 'green' }),
        fr2: ellipse(565, 312, 48, 15, { color: 'green', fill: 'green' }),
        fr3: ellipse(720, 320, 64, 18, { color: 'green', fill: 'green' }),
        fr4: ellipse(810, 314, 44, 14, { color: 'green', fill: 'green' }),
        ripples: path('M273 347 q45 -6 106 1 M361 375 q37 -4 59 0 M865 345 q64 -4 94 1 M748 386 q20 -4 42 0',{color:'blue',width:2}),
        roots: path('M470 336 C462 363 482 383 466 420 M565 327 C578 353 556 382 567 400 M720 338 C710 370 730 391 716 430 M810 328 Q801 361 813 395 M418 319 Q462 310 510 316 M481 315 l-16 -9 M531 312 Q558 306 599 312 M668 321 Q718 311 766 318 M737 317 l-18 -9 M780 314 q29 -8 59 0', { color: 'green', width: 2 }),
        frondlabel:label(360,198,'Floating frond',{anchor:'middle',color:'green'}), leafarrow:arrow(397,239,446,290),
        rootlabel:label(923,404,'Root',{anchor:'middle',color:'blue'}), rootarrow:arrow(878,420,822,386),
        d1: text(600, 470, 'A patch of duckweed can double in a few days', { anchor: 'middle', color: 'green' }),
        d2: text(600, 540, 'Every new frond is made of new molecules', { anchor: 'middle' }),
        d3: label(600, 620, 'Where do the atoms come from?', { anchor: 'middle', color: 'amber' }),
      },
    },
    {
      id: 'sources', kind: 'teach', role: 'idea', title: 'What the pond supplies',
      say: `[[sw:8]][[swl:8]]Start with what you already know. The water itself supplies hydrogen and oxygen.
        [[sc:10]][[scl:10]]Duckweed takes in carbon dioxide from the air. Through photosynthesis, that carbon becomes part of a sugar.
        [[sn:10]][[snl:10]]Remember those nitrate ions washed in by the rain? They carry nitrogen.
        [[sp:6]][[spl:6]]Phosphate carries phosphorus, [[ss:6]][[ssl:6]]and sulfate carries sulfur.
        [[duck:12]][[veins:12]][[waves:12]][[dl:12]][[in:12]]Duckweed takes all of these in. Atoms from its environment become the plant.
        [[>in]]That's a lot of names at once. [[>duck]]Pick one atom and trace it. Where did the carbon in [[>sc]]a new leaf come from? The carbon dioxide. [[>scl]]That's the kind of connection you're looking for.`,
      draw: {
        sw: math(120, 90, '\\mathrm{H_2O}', { size: 36, color: 'blue' }),
        swl: label(330, 96, 'water: H and O', { size: 26, color: 'muted' }),
        sc: math(120, 190, '\\mathrm{CO_2}', { size: 36, color: 'blue' }),
        scl: label(330, 196, 'carbon dioxide: C', { size: 26, color: 'muted' }),
        sn: math(120, 290, '\\mathrm{NO_3^{-}}', { size: 36, color: 'teal' }),
        snl: label(330, 296, 'nitrate: N', { size: 26, color: 'muted' }),
        sp: math(120, 390, '\\mathrm{PO_4^{3-}}', { size: 36, color: 'pink' }),
        spl: label(330, 396, 'phosphate: P', { size: 26, color: 'muted' }),
        ss: math(120, 490, '\\mathrm{SO_4^{2-}}', { size: 36, color: 'amber' }),
        ssl: label(330, 496, 'sulfate: S', { size: 26, color: 'muted' }),
        in: arrow(660, 300, 830, 300, { color: 'amber' }),
        ...fronds,
      },
    },
    {
      id: 'check-carbon', kind: 'check', role: 'idea', title: 'Predict: where does the carbon come from?',
      say: `[[cq:20]]Here's a prediction for you. Most of duckweed's dry mass is carbon compounds. Where does most of that carbon come from?`,
      draw: { cq: label(600, 60, 'Where does most of duckweed’s carbon come from?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'Carbon dioxide, taken in and built into sugar by photosynthesis' },
          { text: 'The mud at the bottom of the pond', misconception: 'Duckweed floats, and its roots mostly take up dissolved ions like nitrate and phosphate. Those carry nitrogen and phosphorus, not much carbon. Which source on the board actually contains carbon?' },
          { text: 'Sugar dissolved in the pond water', misconception: 'Plants make their own sugar rather than absorbing it. Think about which simple carbon-containing molecule is all around the plant.' },
          { text: 'Nitrate ions in the water', misconception: 'Check the formula: nitrate is nitrogen and oxygen. It brings nitrogen, but no carbon at all.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[cr1:14]]Carbon dioxide. Through photosynthesis, the plant builds carbon from the air into sugar.
          [[cr2:16]]The dissolved ions supply elements like nitrogen and phosphorus, but almost none of the carbon.`,
        draw: {
          cr1: label(600, 40, 'Carbon comes from CO₂, through photosynthesis', { color: 'green', anchor: 'middle' }),
          cr2: label(600, 110, 'Dissolved ions bring N, P and S, not carbon', { color: 'muted', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'families', kind: 'teach', role: 'idea', title: 'Four families of molecules',
      say: `${mk(Object.keys(head), 12)}Now let's sort these atoms into the molecules they build. Biology's big molecules come in four families.
        ${mk(Object.keys(names), 10)}Carbohydrates, lipids, proteins, and nucleic acids.
        ${mk(Object.keys(cho), 16)}Carbon, hydrogen and oxygen show up in every one of them. They're the most common elements in living things.
        [[chonote:14]]Carbon is the backbone. It can bond in chains and rings, which is how such big molecules are possible.`,
      draw: {
        ...head,
        ...names,
        ...cho,
        chonote: text(100, 500, 'C, H and O are in all four. Carbon forms the backbone.', { size: 26, color: 'blue' }),
      },
    },
    {
      id: 'extras', kind: 'teach', role: 'idea', title: 'Nitrogen, phosphorus and sulfur', keep: true,
      say: `${mk(Object.keys(nTicks), 16)}Nitrogen goes into proteins, as part of every amino acid, and into nucleic acids, as part of their bases.
        ${mk(Object.keys(sTicks), 14)}Here's a useful clue. Two amino acids, cysteine and methionine, contain sulfur. So some proteins contain sulfur, too.
        ${mk(Object.keys(pTicks), 16)}Phosphorus goes into nucleic acids, and into phospholipids, the lipids that build cell membranes.
        [[pnote:14]]And the carbohydrates we're tracking here, glucose and starch? They contain carbon, hydrogen and oxygen.`,
      draw: {
        ...nTicks,
        ...sTicks,
        ...pTicks,
        pnote: label(100, 570, '* phosphorus is in phospholipids, not all lipids', { size: 22, color: 'muted' }),
      },
    },
    {
      id: 'check-tracer', kind: 'check', role: 'idea', title: 'Follow the radioactive sulfur',
      say: `[[tq:22]]Suppose you add sulfate made with radioactive sulfur to the pond. A few days later, where in the duckweed would you find most of the radioactivity?`,
      draw: { tq: label(600, 60, 'Radioactive sulfur ends up mostly in…', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'Proteins' },
          { text: 'DNA', misconception: 'DNA contains phosphorus, not sulfur. If you wanted to tag DNA, which element would you label instead?' },
          { text: 'Starch', misconception: 'Starch is a carbohydrate, so it is only carbon, hydrogen and oxygen. Look at the sulfur column of the table.' },
          { text: 'Phospholipids', misconception: 'The name gives it away: phospholipids carry phosphorus. Which family has a tick under S?' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[tr1:12]]Of these choices, proteins contain sulfur-bearing amino acids. That's where we'd look for the label.
          [[tr2:26]]In an experiment with viruses, scientists used a similar trick, sulfur to tag protein and phosphorus to tag DNA, to work out which one carries genes. You'll meet that experiment later in the course.`,
        draw: {
          tr1: label(600, 40, 'Sulfur in cysteine and methionine', { color: 'green', anchor: 'middle' }),
          tr2: label(600, 110, 'S tags protein, P tags DNA', { color: 'muted', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'experiment', kind: 'teach', role: 'example', title: 'Testing it: does duckweed need phosphate?',
      say: `[[fa:12]][[fawater:12]][[fal:14]]How would you actually test whether duckweed needs phosphorus? Set up flasks of nutrient solution.
        [[fb:10]][[fbwater:10]][[fbl:10]]In half of them, leave out only the phosphate.
        [[faplants:7]][[fbplants:7]][[st:8]]Start every flask with ten fronds.
        [[iv:14]]The thing you change on purpose, phosphate or no phosphate, is the independent variable.
        [[dv:12]]What you measure, the number of fronds, is the dependent variable.
        [[ct:14]]Light, temperature, volume and starting number all stay the same. Those are your constants.
        [[ctrl:12]]The complete solution is your control, the baseline you compare against.
        [[rep:14]]And you'd run five flasks of each, so one odd flask can't fool you.`,
      draw: {
        ...flask(370,'fa'),
        fal: label(370, 187, 'complete nutrients', { anchor: 'middle', size: 26, color: 'blue' }),
        ...flask(830,'fb'),
        fbl: label(830, 187, 'same, minus phosphate', { anchor: 'middle', size: 26, color: 'pink' }),
        st: label(600, 240, 'Each flask starts with 10 fronds', { anchor: 'middle', size: 26, color: 'muted' }),
        iv: text(252, 320, 'Independent variable: phosphate present or absent', { size: 26 }),
        dv: text(252, 380, 'Dependent variable: number of fronds after 10 days', { size: 26 }),
        ct: text(252, 440, 'Constants: light, temperature, volume, starting fronds', { size: 26 }),
        ctrl: text(252, 500, 'Control: the complete solution', { size: 26, color: 'blue' }),
        rep: text(252, 560, 'Replication: 5 flasks of each', { size: 26, color: 'teal' }),
      },
    },
    {
      id: 'results', kind: 'teach', role: 'example', title: 'Reading the results',
      say: `[[gax:8]][[illus:8]]Here's what results like that could look like. These numbers are made up for practice, not from a real study.
        [[ca:10]][[ra:10]]With everything it needs, the duckweed doubles every few days, from ten fronds to about a hundred and sixty.
        [[cb:12]][[rb:12]]Without phosphate, it adds a few fronds, living off phosphorus it had already stored, and then it stalls.
        [[conc:16]]The one thing we changed made all the difference. So duckweed needs phosphate to keep growing. But why?`,
      draw: {
        gax: axes(100, 110, 520, 400, [0, 10], [0, 180], { xticks: [2, 4, 6, 8, 10], yticks: [40, 80, 120, 160], xlabel: 'day', ylabel: 'fronds' }),
        illus: label(700, 120, 'Illustrative data, not a real study', { size: 22, color: 'muted' }),
        ca: curve('gax', complete, { from: 0, to: 10, color: 'green' }),
        ra: label(700, 200, 'complete: 10 → about 160 fronds', { size: 26, color: 'green' }),
        cb: curve('gax', noP, { from: 0, to: 10, color: 'red' }),
        rb: label(700, 280, 'no phosphate: 10 → about 17', { size: 26, color: 'red' }),
        conc: text(700, 370, 'Without phosphate, growth stalls', { size: 26, color: 'blue', w: 440 }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'Now you explain: why did growth stop?',
      say: `[[eq:20]]Now you explain. Using what you know about which molecules contain phosphorus, why did the duckweed without phosphate stop making new fronds?`,
      draw: { eq: label(600, 60, 'Why does duckweed without phosphate stop growing?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'open',
        via: 'text',
        expected: 'New fronds need new cells. Building new cells requires new nucleic acids (DNA to copy for each new cell, and RNA), and new membranes made of phospholipids. Both nucleic acids and phospholipids contain phosphorus. Without phosphate the plant cannot build these molecules once its stored phosphorus runs out, so it cannot make new cells and growth stops. Mentioning that ATP also contains phosphate is a correct extra point.',
        criteria: [
          'Identifies that nucleic acids (DNA or RNA) contain phosphorus',
          'Identifies that phospholipids (cell membranes) contain phosphorus',
          'Connects the missing molecules to the plant being unable to build new cells or new fronds',
        ],
      },
      reveal: {
        say: `[[er1:14]]Every new frond needs new cells, and every new cell needs its own copy of DNA.
          [[er2:14]]DNA and RNA contain phosphorus. So do phospholipids, the main ingredient of membranes.
          [[er3:14]]No phosphate, no new nucleic acids or membranes. No new cells, so growth stops.`,
        draw: {
          er1: label(600, 40, 'New fronds need new cells', { color: 'blue', anchor: 'middle' }),
          er2: label(600, 110, 'DNA, RNA and phospholipids all contain P', { color: 'pink', anchor: 'middle' }),
          er3: label(600, 180, 'No phosphate: no new cells, no growth', { color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: phosphorus means DNA', dx: 231,
      say: `[[m0:16]]Here's a shortcut that goes wrong: if a molecule contains phosphorus, it must be DNA.
        [[m1:18]]You can see why people think it. Phosphorus is the classic DNA tag. But RNA has phosphorus too, and so do phospholipids.
        [[m2:16]]Nitrogen has the same problem. Both proteins and nucleic acids contain nitrogen. That clue alone can't tell them apart.
        [[m3:12]]In these examples, sulfur points to proteins. Remember cysteine and methionine?`,
      draw: {
        m0: text(80, 60, 'Mistake: "phosphorus means DNA"', { color: 'red', weight: 700, size: 34 }),
        m1: text(100, 160, 'Phosphorus: DNA, RNA and phospholipids', { size: 28, color: 'pink' }),
        m2: text(100, 250, 'Nitrogen: proteins and nucleic acids', { size: 28, color: 'teal' }),
        m3: label(100, 350, 'Sulfur in cysteine and methionine', { color: 'green' }),
      },
    },
    {
      id: 'exam-tip', kind: 'teach', role: 'exam-tip', title: 'AP exam tip', dx: 184,
      say: `[[x0:16]]Element questions on the exam usually come down to one move: match each element to the molecules that contain it.
        [[x1:10]]Carbon, hydrogen and oxygen are in all four families.
        [[x2:8]]Look for nitrogen in amino acids and nucleotide bases.
        [[x3:8]]Phosphorus means nucleic acids or phospholipids.
        [[x4:6]]Look for sulfur in certain amino acids.
        [[x5:18]]And when a question says describe, name the element and the molecule it ends up in. Which nutrient, and what can the cell build with it?`,
      draw: {
        x0: text(80, 60, 'AP exam: match element to molecule', { color: 'amber', weight: 700, size: 34 }),
        x1: text(100, 150, 'C, H, O: all four families', { size: 28 }),
        x2: text(100, 220, 'N: proteins, nucleic acids', { size: 28, color: 'teal' }),
        x3: text(100, 290, 'P: nucleic acids, phospholipids', { size: 28, color: 'pink' }),
        x4: text(100, 360, 'S: proteins', { size: 28, color: 'amber' }),
        x5: label(100, 450, 'Name the element and the molecule, not "nutrients"', { color: 'blue' }),
      },
    },
    {
      id: 'check-bloom', kind: 'check', role: 'idea', title: 'A new pond: fertilizer runoff',
      say: `[[bq:24]]Here's a different pond. Fertilizer from a nearby farm washes in, loading it with nitrate and phosphate. Within weeks the water turns green with algae. Which explanation fits best?`,
      draw: { bq: label(600, 60, 'Nitrate and phosphate in, algae explode. Why?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'Nitrogen and phosphorus were in short supply, so with more of them the algae could build the nucleic acids and proteins that new cells need' },
          { text: 'The fertilizer gives the algae carbon to make sugar', misconception: 'Nitrate and phosphate contain no carbon at all. Algae get their carbon the same way duckweed does. Which elements did the fertilizer actually add?' },
          { text: 'The algae burn nitrate and phosphate for energy', misconception: 'Algae get their energy from light. These ions are building materials, not fuel. What do algae build with nitrogen and phosphorus?' },
          { text: 'The extra ions make the water denser, so more algae float near the light', misconception: 'Dissolved ions change density only slightly. The algae are growing in number, which means they are building new cells. What do new cells need?' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[br1:18]]The algae were short of nitrogen and phosphorus. With more of both, they can build the nucleic acids and proteins that new cells need.
          [[br2:16]]That's called an algal bloom. Later in the course you'll see what it does to a pond's oxygen.`,
        draw: {
          br1: label(600, 40, 'N and P were limiting: more of both, more new cells', { color: 'green', anchor: 'middle' }),
          br2: label(600, 110, 'An algal bloom', { color: 'muted', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap, and how the pieces join', dx: 120,
      say: `[[s1:14]]Living things build their molecules from atoms they take in from the environment.
        [[s2:12]]Carbon, hydrogen and oxygen are in all four families of biological molecules.
        [[s3:18]]Nitrogen goes into proteins and nucleic acids, phosphorus into nucleic acids and phospholipids, and sulfur into proteins.
        [[s4:22]]So the duckweed has its atoms. But a starch grain or a protein is a long chain made of smaller pieces. How does a cell link small molecules into big ones?
        [[s5:14]]And when a pond snail eats the duckweed, how does it take them apart again?`,
      draw: {
        s1: text(80, 60, 'Atoms from the environment build new molecules', { size: 28 }),
        s2: text(80, 140, 'C, H, O: in all four families', { size: 28, color: 'blue', weight: 700 }),
        s3: text(80, 220, 'N: proteins, nucleic acids. P: nucleic acids, phospholipids. S: proteins.', { size: 28, w: 900 }),
        s4: text(80, 340, 'How does a cell join small pieces into big molecules?', { size: 28, color: 'green' }),
        s5: label(80, 430, 'Next: building and breaking big molecules', { color: 'teal' }),
      },
    },
  ],
};
