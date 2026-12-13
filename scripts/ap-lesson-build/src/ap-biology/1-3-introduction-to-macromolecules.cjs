const { text, math, label, arrow, rect, ellipse, line, path } = require('../helpers.cjs');

// The pond again (see ../../BIOLOGY-UNIT-1.md). 1.2 ended with two questions:
// how does duckweed join small molecules into big ones, and how does a pond snail
// that eats the duckweed take them apart? Duckweed builds starch from glucose by
// dehydration synthesis; the snail digests it by hydrolysis. 1.4 asks why the
// same glucose also builds tough cellulose.

const mk = (ids, span) => ids.map(id => `[[${id}:${span}]]`).join('');

// A generic monomer block, with an optional label inside.
const block = (x, y, color, w = 230) => rect(x, y, w, 110, { color, fill:color, r: 24 });
const inside = (x, y, t, color) => label(x, y + 40, t, { anchor: 'middle', size: 26, color });

// Five linked glucose blocks for the polymerization beat.
const CHAIN = [260, 400, 540, 680, 820];
const chain = Object.fromEntries(CHAIN.map((x, i) => [`c${i + 1}`, path(`M${x} 150 l30 -41 h60 l30 41 -30 41 h-60Z`,{color:'green',fill:'green',width:3})]));
const GAPS = [390, 530, 670, 810];
const bonds = Object.fromEntries(GAPS.map((x, i) => [`b${i + 1}`, line(x - 10, 150, x + 10, 150, { color: 'green', width: 6 })]));
const waters = Object.fromEntries(GAPS.map((x, i) => [`w${i + 1}`, label(x, 225, 'H₂O', { anchor: 'middle', size: 24, color: 'blue' })]));

module.exports = {
  slug: '1-3-introduction-to-macromolecules',
  unit: 1,
  topic: '1.3',
  title: 'Introduction to macromolecules',
  objectives: [
    { code: '1.3.A', statement: 'Describe the chemical reactions that build and break biological macromolecules.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'A snail eats the duckweed', dx: 70,
      say: `[[snail:10]]There's a snail in our pond, slowly grazing on the duckweed. [[poly:12]]Inside the duckweed are long chains like this one, made of sugar.
        [[down:10]][[downl:10]]The snail's gut chops those chains into single sugar units it can absorb.
        [[mono:8]]Here are the pieces.
        [[up:12]][[upl:12]]Meanwhile the duckweed is doing the opposite, joining sugar units into new chains to store.
        [[q:16]]Same pieces, two directions. So what actually happens at the point where two units join or come apart?`,
      draw: {
        snail: path('M183 132 C162 79 245 65 244 117 C244 145 197 141 198 114 C199 92 230 100 222 118 Q217 125 211 117 M178 130 Q155 150 131 150 Q275 162 273 140 Q270 119 256 129 L239 137 M255 129 l-7 -21 m20 20 l7 -19 M246 106 l2 1 M275 107 l2 1', {color:'ink',width:3}),
        poly: path(Array.from({length:6},(_,i)=>`M${335+100*i} 115 l18 -31 h36 l18 31 -18 31 h-36 Z`+(i<5?' m72 0 h28':'')).join(' '), {color:'green',fill:'green',focus:true}),
        down: arrow(520, 180, 520, 320, { color: 'red' }),
        downl: label(300, 235, 'snail digests', { size: 26, color: 'red' }),
        mono: path(Array.from({length:6},(_,i)=>`M${284+112*i} ${390+(i%2?9:-9)} l18 -31 h36 l18 31 -18 31 h-36 Z`).join(' '), {color:'green',fill:'green'}),
        up: arrow(680, 320, 680, 180, { color: 'blue' }),
        upl: label(720, 235, 'duckweed builds', { size: 26, color: 'blue' }),
        q: text(600, 490, 'What happens where two units join, or split?', { anchor: 'middle', color: 'amber' }),
      },
    },
    {
      id: 'terms', kind: 'teach', role: 'idea', title: 'Monomers and polymers',
      say: `[[t0:14]]Let's give those pieces names. A single unit is a monomer. A long chain of them is a polymer.
        [[t1:14]]Glucose is a monomer. Link lots of glucose together and you get polymers like starch.
        [[t2:10]]Amino acids are the monomers that build proteins.
        [[t3:12]]And nucleotides are the monomers that build nucleic acids, DNA and RNA.
        [[t4:22]]Fats are built with the same kind of reaction you're about to see, from glycerol and fatty acids, but they aren't long repeating chains.
        [[t5:12]]Big molecules like these are called macromolecules. Macro just means large.
        [[>t0]]If monomer and polymer keep getting mixed up, picture one bead. [[>t1]]That's your monomer. [[>t2]]Thread a whole string of them together, and [[>t3]]you've got a model of a polymer.`,
      draw: {
        t0: text(170, 60, 'monomer: one unit     polymer: a chain of them', { size: 30, weight: 700, color: 'blue' }),
        t1: text(190, 150, 'glucose → starch, cellulose, glycogen', { size: 28, color: 'green' }),
        t2: text(190, 220, 'amino acids → proteins', { size: 28, color: 'pink' }),
        t3: text(190, 290, 'nucleotides → nucleic acids (DNA, RNA)', { size: 28, color: 'teal' }),
        t4: text(190, 370, 'fats: glycerol + fatty acids, joined the same way, but not a repeating chain', { size: 26, color: 'amber', w: 900 }),
        t5: label(190, 480, 'macromolecule = large biological molecule', { color: 'muted' }),
      },
    },
    {
      id: 'check-predict', kind: 'check', role: 'idea', title: 'Predict: what has to leave?',
      say: `[[pq:16]][[ma:6]][[mb:6]][[aoh:6]][[bh:6]]Here are two monomers about to be joined. One has an O H group on its end. The other has an H.
        [[pq2:16]]To form a covalent bond between them, those two pieces come off. Together, what do they make?`,
      draw: {
        pq: label(600, 30, 'Predict: what do the −OH and −H make together?', { size: 32, anchor: 'middle' }),
        ma: block(160, 120, 'blue'),
        aoh: label(400, 158, 'OH', { size: 30, color: 'red' }),
        bh: label(775, 158, 'H', { size: 30, color: 'red' }),
        mb: block(810, 120, 'teal'),
        pq2: label(600, 290, 'Hint: count the atoms', { size: 26, color: 'muted', anchor: 'middle' }),
      },
      answer: {
        mode: 'choice',
        options: [
          { text: 'A water molecule, H₂O' },
          { text: 'A molecule of oxygen gas, O₂', misconception: 'Count the atoms: one O from the OH, and two H in total. That is not two oxygens. What molecule has two hydrogens and one oxygen?' },
          { text: 'Nothing leaves. The monomers just stick together', misconception: 'Sticking without losing anything sounds like a hydrogen bond. A covalent bond forms by rearranging atoms, and the OH and H end up somewhere. Where?' },
          { text: 'A carbon atom from each monomer', misconception: 'The carbon skeletons stay intact; that is what the polymer is made of. Look only at the two pieces drawn in red.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[pr1:14]]One oxygen and two hydrogens. That's a water molecule.
          [[pr2:12]]In this model, joining the two monomers releases one water molecule.`,
        draw: {
          pr1: math(600, 40, '\\mathrm{OH + H \\to H_2O}', { size: 40, color: 'green', anchor: 'middle' }),
          pr2: label(600, 140, 'Each new bond releases one water', { color: 'blue', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'dehydration', kind: 'teach', role: 'idea', title: 'Dehydration synthesis',
      say: `${mk(['da', 'dal', 'doh', 'db', 'dbl', 'dh'], 12)}Let's watch it happen. A hydroxyl group, O H, comes off one monomer, and a hydrogen comes off the other.
        [[rm:12]][[out:12]][[wat:12]]Those leave together as a water molecule.
        ${mk(['p1', 'p1l', 'p2', 'p2l', 'bondm'], 16)}As those groups leave, a new covalent bond forms between the two monomers. Follow that line.
        [[name:16]]Because a water is lost, it's called dehydration synthesis. Dehydration, losing water. Synthesis, building something.`,
      draw: {
        da: block(160, 120, 'blue'),
        dal: inside(275, 120, 'monomer', 'blue'),
        doh: label(400, 158, 'OH', { size: 30, color: 'red' }),
        dh: label(775, 158, 'H', { size: 30, color: 'red' }),
        db: block(810, 120, 'teal'),
        dbl: inside(925, 120, 'monomer', 'teal'),
        rm: ellipse(590, 175, 240, 55, { color: 'amber' }),
        out: arrow(590, 235, 590, 300, { color: 'amber' }),
        wat: math(590, 305, '\\mathrm{H_2O}', { size: 36, color: 'blue', anchor: 'middle' }),
        p1: block(370, 430, 'blue'),
        p1l: inside(485, 430, 'monomer', 'blue'),
        p2: block(600, 430, 'teal'),
        p2l: inside(715, 430, 'monomer', 'teal'),
        bondm: line(600, 440, 600, 530, { color: 'green', width: 8 }),
        name: label(600, 580, 'Dehydration synthesis: lose a water, gain a bond', { anchor: 'middle', color: 'green' }),
      },
    },
    {
      id: 'polymerization', kind: 'teach', role: 'example', title: 'Worked example: building a chain',
      say: `${mk(Object.keys(chain), 12)}Now the duckweed does that over and over. Here are five glucose units in a row.
        ${mk(Object.keys(bonds), 10)}How many bonds hold them together? Count the joins. Four.
        ${mk(Object.keys(waters), 12)}And every bond released one water. So five monomers gave off four water molecules.
        [[rule:16]]In general, linking n monomers into one chain releases n minus one waters, one for each bond.
        [[term:12]]Linking many monomers this way is called polymerization.`,
      draw: {
        ...chain,
        ...bonds,
        ...waters,
        rule: math(600, 300, 'n\\text{ monomers}\\;\\longrightarrow\\;n-1\\text{ bonds},\\;n-1\\ \\mathrm{H_2O}', { size: 34, anchor: 'middle' }),
        term: label(600, 410, 'Polymerization: linking many monomers', { anchor: 'middle', color: 'green' }),
      },
    },
    {
      id: 'check-count', kind: 'check', role: 'idea', title: 'Count the waters',
      say: `[[cq:16]]The duckweed links ten glucose units into one short chain. How many water molecules are released?`,
      draw: { cq: label(600, 60, '10 glucose in one chain: how many H₂O released?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: '9' },
          { text: '10', misconception: 'Water comes off once per bond, not once per monomer. In the five-unit chain there were four joins. How many joins does a chain of ten have?' },
          { text: '11', misconception: 'That is more waters than there are monomers. Count the joins between neighbouring units.' },
          { text: '0', misconception: 'Building a polymer is dehydration synthesis, and every bond formed releases a water. How many bonds form?' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[cr1:16]]Ten units in a row have nine joins between them. One water per bond, so nine waters.`,
        draw: { cr1: math(600, 40, '10\\text{ monomers}\\;\\to\\;9\\text{ bonds}\\;\\to\\;9\\ \\mathrm{H_2O}', { size: 34, color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'hydrolysis', kind: 'teach', role: 'idea', title: 'Hydrolysis: how the snail takes it apart',
      say: `${mk(['h1', 'h1l', 'h2', 'h2l'], 12)}Now back to the snail. In its gut there's a piece of starch chain, two glucose units joined by a covalent bond.
        [[hw:10]][[hwa:10]]Digestion adds a water molecule right at that bond.
        [[split1:12]][[split2:12]]The water splits. Its hydrogen goes onto one monomer,
        ${mk(['q1', 'q1l', 'qh'], 8)}${mk(['q2', 'q2l', 'qoh'], 8)}and its hydroxyl group goes onto the other. The bond breaks, and the units come apart.
        [[hname:16]]That's hydrolysis. Hydro, water. Lysis, splitting. Water is used to split the bond.`,
      draw: {
        h1: block(370, 70, 'blue'),
        h1l: inside(485, 70, 'glucose', 'blue'),
        h2: block(600, 70, 'blue'),
        h2l: inside(715, 70, 'glucose', 'blue'),
        hwa: arrow(600, 250, 600, 195, { color: 'amber' }),
        hw: math(600, 258, '+\\ \\mathrm{H_2O}', { size: 34, color: 'blue', anchor: 'middle' }),
        split1: arrow(470, 200, 300, 380, { color: 'amber' }),
        split2: arrow(730, 200, 900, 380, { color: 'amber' }),
        q1: block(120, 400, 'blue'),
        q1l: inside(235, 400, 'glucose', 'blue'),
        qh: label(360, 438, 'H', { size: 30, color: 'red' }),
        q2: block(850, 400, 'blue'),
        q2l: inside(965, 400, 'glucose', 'blue'),
        qoh: label(780, 438, 'HO', { size: 30, color: 'red' }),
        hname: label(600, 580, 'Hydrolysis: add a water, break a bond', { anchor: 'middle', color: 'green' }),
      },
    },
    {
      id: 'compare', kind: 'teach', role: 'example', title: 'Two reactions, side by side', dx: 30,
      say: `[[l0:6]][[r0:6]]Let's put the two reactions side by side.
        [[l1:8]][[r1:8]]One releases a water. The other uses one up.
        [[l2:8]][[r2:8]]One forms a covalent bond. The other breaks one.
        [[l3:10]][[r3:10]]One builds polymers from monomers. The other breaks polymers back into monomers.
        [[l4:10]][[r4:10]]In our pond, the duckweed storing starch, and the snail digesting it.
        [[mirror:12]]In this simplified model, the two reactions are exact opposites. Track the water and you'll see why.`,
      draw: {
        l0: label(150, 60, 'Dehydration synthesis', { size: 32, color: 'blue' }),
        r0: label(650, 60, 'Hydrolysis', { size: 32, color: 'teal' }),
        l1: text(150, 150, 'water released', { size: 26 }),
        r1: text(650, 150, 'water used', { size: 26 }),
        l2: text(150, 220, 'covalent bond formed', { size: 26 }),
        r2: text(650, 220, 'covalent bond broken', { size: 26 }),
        l3: text(150, 290, 'monomers → polymer', { size: 26 }),
        r3: text(650, 290, 'polymer → monomers', { size: 26 }),
        l4: text(150, 360, 'duckweed storing starch', { size: 26, color: 'green' }),
        r4: text(650, 360, 'snail digesting starch', { size: 26, color: 'green' }),
        mirror: label(600, 460, 'Exact reverses of each other', { anchor: 'middle', color: 'amber' }),
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: hydrolysis is not dissolving', dx: 108,
      say: `[[m0:14]]A common mix-up: hydrolysis just means something dissolving in water.
        [[m1:18]]It's an understandable guess, since both involve water. But think back to the salt in the pond. Water surrounded the ions and held them apart.
        [[m2:12]]No covalent bonds broke, and the water molecules stayed whole.
        [[m3:16]]In hydrolysis, a covalent bond between monomers is broken, and the water itself is split and becomes part of the products.`,
      draw: {
        m0: text(80, 60, 'Mistake: "hydrolysis = dissolving"', { color: 'red', weight: 700, size: 34 }),
        m1: text(100, 160, 'Dissolving: water surrounds ions or molecules', { size: 28, color: 'blue' }),
        m2: text(100, 230, 'No covalent bonds break. Water stays whole.', { size: 28, color: 'muted' }),
        m3: text(100, 330, 'Hydrolysis: a covalent bond breaks, and the water is split into −H and −OH on the products', { size: 28, color: 'green', w: 840 }),
      },
    },
    {
      id: 'check-diagram', kind: 'check', role: 'idea', title: 'Read the diagram',
      say: `[[dq:20]]Here's a reaction written out. A and B stand for two monomers. Which process does this diagram show?`,
      draw: { dq: math(600, 60, '\\mathrm{A{-}B}\\;+\\;\\mathrm{H_2O}\\;\\longrightarrow\\;\\mathrm{A{-}OH}\\;+\\;\\mathrm{H{-}B}', { size: 40, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'Hydrolysis' },
          { text: 'Dehydration synthesis', misconception: 'Look at which side the water is on. In dehydration synthesis water is a product. Here it goes in, and the A–B bond comes apart.' },
          { text: 'A hydrogen bond forming between A and B', misconception: 'A and B start out joined and end up separate. That is a covalent bond breaking, not a weak attraction forming.' },
          { text: 'A and B dissolving in water', misconception: 'Dissolving leaves water whole. Here the water is split, with −OH on A and −H on B.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[dr1:14]]Water goes in on the left, and the bond between A and B breaks.
          [[dr2:12]]The water's pieces end up on the two products. That's hydrolysis.`,
        draw: {
          dr1: label(600, 40, 'Water is a reactant, and the A–B bond breaks', { color: 'blue', anchor: 'middle' }),
          dr2: label(600, 110, '−OH on A, −H on B: hydrolysis', { color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'Now you explain: the snail’s meal',
      say: `[[eq:20]]Now you explain. The snail swallows duckweed starch, but it can only absorb single glucose units. Describe how its digestion gets from one to the other.
        [[eq2:10]]You can write it, or draw it on the board.`,
      draw: {
        eq: label(600, 50, 'How does the snail turn starch into glucose?', { size: 32, anchor: 'middle' }),
        eq2: label(600, 125, 'Write it, or draw the reaction', { size: 26, color: 'amber', anchor: 'middle' }),
      },
      answer: {
        mode: 'open',
        via: 'either',
        expected: 'Digestion uses hydrolysis. A water molecule is added at each covalent bond between glucose units in the starch. The water is split: its hydrogen goes onto one glucose and its hydroxyl (OH) goes onto the other, so the bond breaks. Repeating this at every bond releases individual glucose monomers the snail can absorb. It is the reverse of the dehydration synthesis the duckweed used to build the starch. A drawing such as glucose–glucose + H₂O → glucose–OH + H–glucose shows the same thing.',
        criteria: [
          'Names hydrolysis (or describes water being used to break the bonds)',
          'States that a water molecule is added at the covalent bond between monomers, with H going to one monomer and OH to the other',
          'States that the bonds break to release individual glucose monomers',
        ],
      },
      reveal: {
        say: `[[er1:12]]Digestion is hydrolysis. A water is added at each bond between glucose units.
          [[er2:14]]The hydrogen goes on one glucose, the hydroxyl on the other, and the bond breaks.
          [[er3:16]]Repeat at every bond, and the chain falls apart into single glucose, ready to absorb. It's the duckweed's reaction, run backwards.`,
        draw: {
          er1: label(600, 40, 'Hydrolysis: add water at each bond', { color: 'blue', anchor: 'middle' }),
          er2: math(600, 110, '\\text{glc}{-}\\text{glc} + \\mathrm{H_2O} \\to \\text{glc}{-}\\mathrm{OH} + \\mathrm{H}{-}\\text{glc}', { size: 30, anchor: 'middle' }),
          er3: label(600, 200, 'Every bond broken: single glucose', { color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', kind: 'teach', role: 'exam-tip', title: 'AP exam tip', dx: 130,
      say: `[[x0:14]]When a diagram shows two subunits joining or splitting, where should you look? Find the water first.
        [[x1:10]]Water on the reactant side? Hydrolysis. A bond is being broken.
        [[x2:12]]Water on the product side? Dehydration synthesis. A bond is being formed.
        [[x3:16]]And if you're asked how many waters, count the bonds, not the monomers.
        [[x4:16]]When you describe either reaction, say where the H and the OH go. That shows how you know which reaction occurred.`,
      draw: {
        x0: text(80, 60, 'AP exam: find the water first', { color: 'amber', weight: 700, size: 34 }),
        x1: text(100, 150, 'Water in (reactant): hydrolysis, bond broken', { size: 28, color: 'teal' }),
        x2: text(100, 220, 'Water out (product): dehydration synthesis, bond formed', { size: 28, color: 'blue' }),
        x3: text(100, 290, 'Count bonds, not monomers: n monomers, n − 1 waters', { size: 28 }),
        x4: label(100, 380, 'Say where the −H and −OH go', { color: 'green' }),
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap, and a puzzle about glucose', dx: 120,
      say: `[[s1:16]]Many macromolecules are polymers. Their monomers are joined by covalent bonds. Remember the exception? Fats aren't polymers.
        [[s2:18]]Dehydration synthesis removes an H from one monomer and an OH from the other, releasing water and forming a bond.
        [[s3:16]]Hydrolysis adds water across a bond, putting an H on one side and an OH on the other, and breaking it.
        [[s4:22]]Now here's a puzzle. The duckweed's starch is a chain of glucose. Its cell walls are made of cellulose, and that's a chain of glucose too.
        [[s5:20]]You can digest starch easily, but cellulose passes straight through you as fibre. How can the same monomer build such different things?`,
      draw: {
        s1: text(80, 60, 'Polymers: monomers joined by covalent bonds', { size: 28 }),
        s2: text(80, 140, 'Dehydration synthesis: −H and −OH removed, water out, bond formed', { size: 28, color: 'blue', w: 900 }),
        s3: text(80, 260, 'Hydrolysis: water in, −H and −OH added, bond broken', { size: 28, color: 'teal', w: 900 }),
        s4: text(80, 360, 'Starch and cellulose: both chains of glucose', { size: 28, color: 'green' }),
        s5: label(80, 450, 'Next: one monomer, very different polymers', { color: 'amber' }),
      },
    },
  ],
};
