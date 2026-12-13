const {globin}=require('../biology-illustrations.cjs');
const { text, math, label, arrow, rect, ellipse, path, line } = require('../helpers.cjs');

// The last Unit 1 lesson. 1.6 ended with DNA spelling out the order of amino
// acids, and with the radioactive sulfur from 1.2 that ended up in proteins.
// Sulfur returns as disulfide bridges; the runner from 1.1, 1.4 and 1.5 returns
// with hemoglobin (quaternary structure) and sickle cell (a predicted effect of
// one changed R group). Per the CED exclusion, amino acids are drawn generically.

const mk = (ids, span) => ids.map(id => `[[${id}:${span}]]`).join('');
const r = Math.round;
const circles = (pts, rad) => pts.map(([x, y]) => `M${x - rad} ${y} a${rad} ${rad} 0 1 0 ${2 * rad} 0 a${rad} ${rad} 0 1 0 ${-2 * rad} 0`).join(' ');

// Primary structure: a chain of beads coloured by R group type.
const TYPES = ['n', 'p', 'i', 'n', 'n', 'p', 'i', 'p', 'n', 'i', 'p', 'n'];
const BEADS = TYPES.map((t, i) => [160 + i * 80, 160 + (i % 2 ? 18 : -18)]);
const beadsOf = t => circles(BEADS.filter((_, i) => TYPES[i] === t), 26);
const beadLinks = BEADS.slice(1).map(([x, y], i) => `M${BEADS[i][0] + 24} ${BEADS[i][1]} L${x - 24} ${y}`).join(' ');

// Secondary structure: an alpha helix (a coil) and a beta sheet (zigzag strands).
const helix = (() => {
  const pts = [];
  for (let t = 0; t <= 6 * Math.PI; t += 0.2) pts.push([r(150 + t * 18 + 34 * Math.cos(t)), r(240 - 60 * Math.sin(t))]);
  return 'M' + pts.map(p => p.join(' ')).join(' L');
})();
const zig = (x0, y, n) => 'M' + Array.from({ length: n + 1 }, (_, i) => `${x0 + i * 40} ${y + (i % 2 ? 14 : -14)}`).join(' L');
const sheet = [150, 240, 330].map(y => zig(660, y, 10)).join(' ');
const sheetBonds = [[150, 240], [240, 330]].flatMap(([a, b]) =>
  [0, 2, 4, 6, 8, 10].map(i => `M${660 + i * 40} ${a + 22} L${660 + i * 40} ${a + 34} M${660 + i * 40} ${a + 46} L${660 + i * 40} ${a + 58} M${660 + i * 40} ${a + 70} L${660 + i * 40} ${b - 22}`)).join(' ');

// Tertiary structure: a folded chain with marks for each kind of interaction.
const fold = 'M220 210 C170 110 420 70 470 150 S640 250 570 340 S380 440 290 370 S150 300 220 210';

module.exports = {
  slug: '1-7-proteins',
  unit: 1,
  topic: '1.7',
  title: 'Proteins',
  objectives: [
    { code: '1.7.A', statement: 'Describe the structure and function of proteins.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'One change out of a hundred and fifty',
      say: `[[t1:16]]Remember the radioactive sulfur we added to the pond? It ended up in the duckweed's proteins.
        ${mk(['hb1', 'hb2', 'hb3', 'hb4'], 14)}[[hbl:14]]Now think about our runner. Oxygen reaches their muscles carried by a protein in red blood cells, hemoglobin.
        [[t2:20]]One chain in adult hemoglobin has a hundred and forty six amino acids. One specific substitution makes sickle hemoglobin. How can a change that small matter?
        [[q:16]]Think about what happens when oxygen runs low. To answer that, we need to know how a protein gets its shape.`,
      draw: {
        t1: text(600, 50, 'Radioactive sulfur ended up in proteins', { anchor: 'middle', color: 'amber' }),
        hb1: path('M485 190 c0 -27 23 -51 47 -39 c20 -22 67 8 61 37 q12 29 -20 36 q-23 26 -45 4 q-40 8 -43 -38 Z m20 -7 q15 -19 30 0 t31 -6 q4 28 -23 26 t-20 10',{ color: 'teal', fill: 'teal' }),
        hb2: path('M605 190 c0 -27 23 -51 47 -39 c20 -22 67 8 61 37 q12 29 -20 36 q-23 26 -45 4 q-40 8 -43 -38 Z m20 -7 q15 -19 30 0 t31 -6 q4 28 -23 26 t-20 10',{ color: 'blue', fill: 'blue' }),
        hb3: path('M485 290 c0 -27 23 -51 47 -39 c20 -22 67 8 61 37 q12 29 -20 36 q-23 26 -45 4 q-40 8 -43 -38 Z m20 -7 q15 -19 30 0 t31 -6 q4 28 -23 26 t-20 10',{ color: 'blue', fill: 'blue' }),
        hb4: path('M605 290 c0 -27 23 -51 47 -39 c20 -22 67 8 61 37 q12 29 -20 36 q-23 26 -45 4 q-40 8 -43 -38 Z m20 -7 q15 -19 30 0 t31 -6 q4 28 -23 26 t-20 10',{ color: 'teal', fill: 'teal' }),
        hbl: label(600, 350, 'hemoglobin', { anchor: 'middle', size: 26, color: 'muted' }),
        t2: text(600, 410, 'One substitution in the beta chain → sickle hemoglobin', { anchor: 'middle', w: 1000 }),
        q: label(600, 500, 'How does one change matter so much?', { anchor: 'middle', color: 'blue' }),
      },
    },
    {
      id: 'amino-acid', kind: 'teach', role: 'idea', title: 'An amino acid',
      say: `[[c:10]]Proteins are polymers, and their monomers are amino acids. Every amino acid has a central carbon.
        [[bl:12]][[am:12]][[aml:12]]On one side is an amine group, N H two. That's where the nitrogen from lesson one point two goes.
        [[br:6]][[cx:6]][[cxl:6]]On the other side is a carboxyl group, C O O H.
        [[bu:6]][[h:6]]There's a single hydrogen on top.
        [[bd:12]][[rg:12]][[rgl:12]]And at the bottom is the R group. That's the only part that changes from one amino acid to the next.
        [[twenty:14]]Cells use about twenty different amino acids, which means twenty different R groups.
        [[>twenty]]You can leave the twenty names for later. [[>rg]]For now, cover up the R group. [[>c]]See how the rest stays the same? [[>rgl]]That's the pattern that matters here.`,
      draw: {
        c: label(600, 228, 'C', { anchor: 'middle', size: 44 }),
        bl: line(570, 254, 480, 254, { width: 4 }),
        am: label(425, 232, 'H₂N', { anchor: 'middle', size: 36, color: 'blue' }),
        aml: label(425, 305, 'amine group', { anchor: 'middle', size: 24, color: 'blue' }),
        br: line(630, 254, 720, 254, { width: 4 }),
        cx: label(790, 232, 'COOH', { anchor: 'middle', size: 36, color: 'red' }),
        cxl: label(790, 305, 'carboxyl group', { anchor: 'middle', size: 24, color: 'red' }),
        bu: line(600, 220, 600, 182, { width: 4 }),
        h: label(600, 124, 'H', { anchor: 'middle', size: 36 }),
        bd: line(600, 294, 600, 340, { width: 4 }),
        rg: rect(560, 342, 80, 60, { color: 'amber', r: 8 }),
        rgl: label(600, 352, 'R', { anchor: 'middle', size: 34, color: 'amber' }),
        twenty: text(600, 440, 'R group: the part that varies. About 20 amino acids.', { anchor: 'middle', size: 26, color: 'amber', w: 1000 }),
      },
    },
    {
      id: 'r-groups', kind: 'teach', role: 'idea', title: 'Three kinds of R group',
      say: `[[g1:8]][[g1l:8]]R groups fall into three kinds. Some are nonpolar, so they're hydrophobic,
        [[g1t:12]]like the tails of a fat. They avoid water.
        [[g2:8]][[g2l:8]]Some are polar, so they're hydrophilic.
        [[g2t:12]]They can hydrogen bond, just like water does.
        [[g3:8]][[g3l:8]]And some are ionic. They carry a full positive or negative charge.
        [[g3t:12]]Opposite charges attract each other strongly.
        [[why:18]]Hold on to these three. How the R groups along a chain interact with each other is what decides the protein's shape.`,
      draw: {
        g1: path(circles([[250, 130]], 40), { color: 'amber', fill:'amber', width: 4 }),
        g1l: label(250, 190, 'nonpolar', { anchor: 'middle', size: 28, color: 'amber' }),
        g1t: text(250, 240, 'hydrophobic: avoids water', { anchor: 'middle', size: 24, w: 300 }),
        g2: path(circles([[600, 130]], 40), { color: 'blue', fill:'blue', width: 4 }),
        g2l: label(600, 190, 'polar', { anchor: 'middle', size: 28, color: 'blue' }),
        g2t: text(600, 240, 'hydrophilic: hydrogen bonds', { anchor: 'middle', size: 24, w: 300 }),
        g3: path(circles([[950, 130]], 40), { color: 'pink', fill:'pink', width: 4 }),
        g3l: label(950, 190, 'ionic', { anchor: 'middle', size: 28, color: 'pink' }),
        g3t: text(950, 240, 'charged: + attracts −', { anchor: 'middle', size: 24, w: 300 }),
        why: label(600, 360, 'R group interactions decide the shape', { anchor: 'middle', color: 'green' }),
      },
    },
    {
      id: 'peptide', kind: 'teach', role: 'idea', title: 'The peptide bond',
      say: `[[a1:10]][[a2:10]]Here are two amino acids, with R groups one and two.
        [[oh:16]]The carboxyl group of the first loses an O H, and the amine group of the second loses an H.
        [[w:12]]That's a water molecule. It's dehydration synthesis, the same reaction as before.
        [[prod:12]][[pb:12]][[pbl:12]]The two join by a covalent bond called a peptide bond.
        [[chain:22]]Keep adding amino acids, each one to the carboxyl end, and you get a long chain called a polypeptide. A protein is one or more polypeptides, folded up.`,
      draw: {
        a1: math(330, 60, '\\mathrm{H_2N{-}\\underset{R_1}{C}{-}COOH}', { size: 36, anchor: 'middle' }),
        a2: math(870, 60, '\\mathrm{H_2N{-}\\underset{R_2}{C}{-}COOH}', { size: 36, anchor: 'middle' }),
        oh: text(600, 180, '−OH from the carboxyl, −H from the amine', { anchor: 'middle', size: 26, color: 'red' }),
        w: math(600, 240, '\\to\\ \\mathrm{H_2O}\\ \\text{released}', { size: 32, anchor: 'middle', color: 'blue' }),
        prod: math(600, 330, '\\mathrm{H_2N{-}\\underset{R_1}{C}{-}CO{-}NH{-}\\underset{R_2}{C}{-}COOH}', { size: 38, anchor: 'middle' }),
        pb: arrow(600, 470, 600, 405, { color: 'green' }),
        pbl: label(600, 480, 'peptide bond', { anchor: 'middle', size: 28, color: 'green' }),
        chain: text(600, 560, 'Many amino acids: a polypeptide. A protein: one or more folded polypeptides.', { anchor: 'middle', size: 26, w: 1000 }),
      },
    },
    {
      id: 'check-peptide', kind: 'check', role: 'idea', title: 'Which groups bond?',
      say: `[[pq:16]]When two amino acids are joined, which groups react to form the peptide bond?`,
      draw: { pq: label(600, 60, 'Which groups form a peptide bond?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'The carboxyl group of one amino acid and the amine group of the next' },
          { text: 'The R groups of the two amino acids', misconception: 'R groups interact later, when the chain folds. The bond that builds the chain links the groups every amino acid has in common. Which two are on the ends?' },
          { text: 'The two carboxyl groups', misconception: 'One group gives up an OH and the other gives up an H. Only one of the two must lose the H.' },
          { text: 'The central carbons, bonding directly', misconception: 'The central carbons stay bonded to their four groups. The new bond forms between the end groups.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[pr1:16]]The carboxyl of one and the amine of the next. Water leaves, and the peptide bond joins them.`,
        draw: { pr1: label(600, 40, 'Carboxyl + amine → peptide bond + H₂O', { color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'primary', kind: 'teach', role: 'idea', title: 'Primary structure: the sequence',
      say: `[[links:8]][[bn:8]][[bp:8]][[bi:8]]Here's a short polypeptide. Each bead is an amino acid, coloured by its kind of R group.
        [[seq:16]]The exact order of amino acids is the protein's primary structure. It's held together by peptide bonds.
        [[dna:18]]And the order comes straight from the DNA. That's what the sequence of bases we saw last lesson is spelling out.
        [[key:18]]The sequence determines which R groups are available to interact. How they interact also depends on the surroundings.`,
      draw: {
        links: path(beadLinks, { color: 'ink', width: 3 }),
        bn: path(beadsOf('n'), { color: 'amber', width: 4 }),
        bp: path(beadsOf('p'), { color: 'blue', width: 4 }),
        bi: path(beadsOf('i'), { color: 'pink', width: 4 }),
        seq: label(600, 250, 'Primary structure: the sequence of amino acids', { anchor: 'middle', color: 'blue' }),
        dna: text(600, 330, 'The sequence is set by the DNA', { anchor: 'middle', size: 26, color: 'teal' }),
        key: label(600, 410, 'Sequence decides the final shape', { anchor: 'middle', color: 'green' }),
      },
    },
    {
      id: 'secondary', kind: 'teach', role: 'idea', title: 'Secondary structure: coils and sheets',
      say: `[[hx:12]][[hxl:12]]Next, stretches of the chain fold into regular local shapes. One is a coil, the alpha helix.
        [[sh:12]][[shl:12]]Another is a set of strands lying side by side, folded like a fan. That's a beta pleated sheet.
        [[sb:16]]Both are held by hydrogen bonds between atoms of the backbone, the repeating part of the chain.
        [[notr:14]]Not the R groups. That's what makes it secondary structure.`,
      draw: {
        hx: path(helix, { color: 'teal', width: 4 }),
        hxl: label(330, 330, 'alpha helix', { anchor: 'middle', size: 28, color: 'teal' }),
        sh: path(sheet, { color: 'blue', width: 4 }),
        shl: label(860, 380, 'beta pleated sheet', { anchor: 'middle', size: 28, color: 'blue' }),
        sb: path(sheetBonds, { color: 'amber', width: 3 }),
        notr: text(600, 460, 'Held by hydrogen bonds between backbone atoms, not R groups', { anchor: 'middle', size: 26, color: 'amber', w: 1000 }),
      },
    },
    {
      id: 'tertiary', kind: 'teach', role: 'idea', title: 'Tertiary structure: the whole fold',
      say: `[[fold:14]]Then the whole chain folds up into one three-dimensional shape. That's tertiary structure, and the R groups drive it.
        [[foldpath:12]][[core:10]][[t1:10]]Nonpolar R groups cluster in the middle, away from water. Those are hydrophobic interactions.
        [[hbm:10]][[t2:10]]Polar R groups form hydrogen bonds with each other.
        [[ion:10]][[t3:10]]Charged R groups with opposite charges form ionic interactions.
        [[ss:12]][[t4:12]]Two cysteine side chains can form a covalent link between their sulfur atoms, a disulfide bridge.
        [[back:14]]Remember the labeled sulfur? Some of it can end up in cysteines that form these bridges.`,
      draw: {
        fold: path(fold, { color: 'ink',fill:'teal',width:5 }),
        foldpath:path('M238 204 C240 165 284 116 329 141 S308 215 292 196 S334 155 358 184 S462 195 486 217 S484 325 451 300 S414 350 368 326 S319 336 297 307',{color:'teal',width:6}),
        core: path(circles([[360, 230], [410, 270], [350, 290]], 14), { color: 'amber', fill:'amber', width: 4 }),
        t1: text(658, 80, 'hydrophobic interactions: nonpolar R groups inside', { size: 24, color: 'amber', w: 460 }),
        hbm: path('M240 285 L260 300 M268 306 L288 321', { color: 'blue', width: 4 }),
        t2: text(658, 180, 'hydrogen bonds between polar R groups', { size: 24, color: 'blue', w: 460 }),
        ion: path(circles([[505, 245], [540, 280]], 10), { color: 'pink', fill:'pink', width: 4 }),
        t3: text(658, 270, 'ionic interactions between charged R groups', { size: 24, color: 'pink', w: 460 }),
        ss: line(405, 135, 440, 185, { color: 'green', width: 5 }),
        t4: text(658, 360, 'disulfide bridges between cysteines', { size: 24, color: 'green', w: 460 }),
        back: label(600, 470, 'The sulfur from 1.2: disulfide bridges', { anchor: 'middle', color: 'teal' }),
      },
    },
    {
      id: 'quaternary', kind: 'teach', role: 'example', title: 'Quaternary structure: hemoglobin', dx: -82,
      say: `${mk(['q1', 'q2', 'q3', 'q4'], 14)}Some proteins are made of more than one polypeptide. Hemoglobin has four, fitted together.
        [[ql:16]]The way separate polypeptides interact and fit together is the quaternary structure.
        [[levels:22]]So that's four levels. Sequence, local coils and sheets, the whole fold, and how chains fit together. All four determine what a protein can do.
        [[fn:14]]For hemoglobin, that's picking up oxygen in the lungs and letting it go in the runner's muscles.`,
      draw: {
        q1: globin(330,180,'teal'),
        q2: globin(490,180,'blue'),
        q3: globin(330,320,'blue'),
        q4: globin(490,320,'teal'),
        ql: text(640, 140, 'Quaternary: several polypeptides fitted together', { size: 26, color: 'blue', w: 480 }),
        levels: text(640, 250, 'Primary, secondary, tertiary, quaternary: all four determine function', { size: 26, color: 'green', w: 480 }),
        fn: text(640, 370, 'Hemoglobin: carries oxygen to muscles', { size: 26, color: 'muted', w: 480 }),
      },
    },
    {
      id: 'check-levels', kind: 'check', role: 'idea', title: 'Name the level',
      say: `[[lq:18]]Hydrogen bonds between backbone atoms coil part of a chain into an alpha helix. Which level of structure is that?`,
      draw: { lq: label(600, 60, 'Backbone hydrogen bonds form an alpha helix. Which level?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'Secondary structure' },
          { text: 'Primary structure', misconception: 'Primary structure is the sequence, held by peptide bonds. A helix is a fold, held by hydrogen bonds.' },
          { text: 'Tertiary structure', misconception: 'Tertiary structure comes from R group interactions across the whole chain. This one involves only backbone atoms, in one local stretch.' },
          { text: 'Quaternary structure', misconception: 'Quaternary structure needs more than one polypeptide. A helix forms within a single chain.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[lr:16]]Secondary. Local folding held by hydrogen bonds between backbone atoms, not R groups.`,
        draw: { lr: label(600, 40, 'Secondary: backbone hydrogen bonds, local folds', { color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'sickle', kind: 'teach', role: 'example', title: 'Worked example: sickle cell hemoglobin', dx: 70,
      say: `[[n1:14]]Now we can answer the opening question. At position six of the usual beta chain, glutamate has a negatively charged side chain.
        [[n2:14]]In sickle hemoglobin, valine takes its place. Valine has a nonpolar side chain.
        [[n3:20]]That nonpolar R group sits on the outside of the protein, where it makes a sticky, hydrophobic patch.
        [[n4:18]]When oxygen is low, hemoglobin molecules stick to each other by those patches and form long stiff fibres.
        [[rc:8]][[hollow:8]][[rim:9]][[sc:10]][[strands:12]][[n5:15]]The fibres bend the red blood cells into sickle shapes, which can block small blood vessels.
        [[n6:12]]One changed R group, a changed shape, a changed function.`,
      draw: {
        n1: text(100, 50, 'Usual beta chain: glutamate at position 6', { size: 28, color: 'blue' }),
        n2: text(100, 120, 'Sickle hemoglobin: nonpolar valine at position 6', { size: 28, color: 'red' }),
        n3: text(100, 190, 'Nonpolar on the surface: a sticky hydrophobic patch', { size: 28, w: 640 }),
        n4: text(100, 290, 'Low oxygen: hemoglobin clumps into stiff fibres', { size: 28, w: 640 }),
        rc: ellipse(880, 149, 85, 71, { color:'red',fill:'red',paint:'coral' }),
        hollow: ellipse(880,149,41,32,{color:'red',fill:'red',paint:'blush',width:2}),
        rim: path('M813 135 Q827 97 871 94 M831 113 L843 106',{highlight:true,width:5}),
        sc: path('M786 363 C822 230 945 252 983 386 Q884 299 786 363 Z', {color:'red',fill:'red',paint:'coral',width:4}),
        strands: path('M815 333 Q875 247 953 346 M825 335 Q880 274 944 343 M839 333 Q884 296 928 337',{color:'red',width:2}),
        n5: text(100, 390, 'Red blood cells sickle and block small vessels', { size: 28, color: 'red', w: 640 }),
        n6: label(100, 490, 'R group → shape → function', { color: 'green' }),
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: peptide bonds hold the shape', dx: 150,
      say: `[[m0:12]]A common mistake is saying that peptide bonds hold a protein in its folded shape.
        [[m1:16]]It sounds reasonable, since peptide bonds are the protein's main bonds. But they only make the chain, the primary structure.
        [[m2:20]]The folded shape is held by hydrogen bonds, hydrophobic interactions, ionic interactions and disulfide bridges, mostly between R groups.
        [[m3:12]]So say which interactions you mean when you explain a shape.`,
      draw: {
        m0: text(80, 60, 'Mistake: "peptide bonds hold the shape"', { color: 'red', weight: 700, size: 34 }),
        m1: text(100, 160, 'Peptide bonds: the chain itself (primary)', { size: 28, color: 'muted' }),
        m2: text(100, 240, 'The fold: hydrogen bonds, hydrophobic and ionic interactions, disulfide bridges', { size: 28, color: 'blue', w: 840 }),
        m3: label(100, 360, 'Name the interaction', { color: 'green' }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'Now you explain: predict a change',
      say: `[[eq:24]]Now you explain. Deep inside an enzyme, an amino acid with a nonpolar R group is replaced by one with an ionic R group. Predict how this could affect the enzyme, and explain why.`,
      draw: { eq: label(600, 60, 'Inside an enzyme: nonpolar R group → ionic. Predict and explain.', { size: 30, anchor: 'middle' }) },
      answer: {
        mode: 'open',
        via: 'text',
        expected: 'The primary structure changes. Nonpolar R groups inside the protein cluster away from water through hydrophobic interactions, which help hold the tertiary structure. A charged (ionic) R group in that spot does not fit those hydrophobic interactions and would be drawn toward water or other charges, so the chain may fold differently. A different three-dimensional shape (for example at the active site) can reduce or destroy the enzyme’s function. Predicting that new ionic interactions form and change the shape is also acceptable, as long as the effect is explained through shape.',
        criteria: [
          'Identifies the change from a nonpolar (hydrophobic) R group to a charged (ionic, hydrophilic) R group',
          'Explains that this disrupts the interactions that hold the fold, such as hydrophobic interactions inside the protein, so the tertiary structure or shape changes',
          'Predicts that the changed shape reduces or changes the enzyme’s function',
        ],
      },
      reveal: {
        say: `[[er1:14]]Inside, nonpolar R groups cluster away from water. That helps hold the fold.
          [[er2:14]]A charged R group there doesn't fit, so the chain can fold into a different shape.
          [[er3:12]]A different shape can mean the enzyme works poorly, or not at all.`,
        draw: {
          er1: label(600, 40, 'Hydrophobic interactions hold the core', { color: 'amber', anchor: 'middle' }),
          er2: label(600, 110, 'A charged R group disrupts the fold', { color: 'pink', anchor: 'middle' }),
          er3: label(600, 180, 'Different shape: reduced or lost function', { color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', kind: 'teach', role: 'exam-tip', title: 'AP exam tip', dx: 213,
      say: `[[x0:14]]Protein prediction questions follow one chain of reasoning. Use every link.
        [[x1:12]]Which amino acid changed, and how its R group's property changed.
        [[x2:10]]Which interactions that breaks or creates.
        [[x3:8]]How the shape changes.
        [[x4:10]]And what that does to the function.
        [[x5:16]]A sentence like the protein changes shape, with no reason given, usually doesn't earn the point.`,
      draw: {
        x0: text(80, 60, 'AP exam: R group → shape → function', { color: 'amber', weight: 700, size: 34 }),
        x1: text(100, 150, '1. Which R group property changed', { size: 28 }),
        x2: text(100, 220, '2. Which interactions break or form', { size: 28 }),
        x3: text(100, 290, '3. How the shape changes', { size: 28 }),
        x4: text(100, 360, '4. What happens to the function', { size: 28, color: 'green' }),
        x5: label(100, 450, 'Give the reason for the shape change', { color: 'red' }),
      },
    },
    {
      id: 'check-sulfur', kind: 'check', role: 'idea', title: 'Back to the sulfur',
      say: `[[sq:18]]Which interaction in a protein's tertiary structure depends on R groups that contain sulfur?`,
      draw: { sq: label(600, 60, 'Which interaction needs sulfur?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'Disulfide bridges' },
          { text: 'Hydrophobic interactions', misconception: 'Those come from nonpolar R groups clustering away from water. They don’t need any particular element. Which interaction is named after sulfur?' },
          { text: 'Peptide bonds', misconception: 'Peptide bonds join every amino acid to the next, through the amine and carboxyl groups. No sulfur is involved.' },
          { text: 'Hydrogen bonds', misconception: 'Hydrogen bonds involve partly charged hydrogens, as in water. The sulfur interaction is a covalent link between two R groups.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[sr:16]]Disulfide bridges. The sulfur atoms of two cysteine side chains form a covalent bond. That's one place our label could end up.`,
        draw: { sr: label(600, 40, 'Disulfide bridge: S–S between two R groups', { color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap, and on to cells', dx: 150,
      say: `[[s1:16]]Amino acids have an amine group, a carboxyl group, a hydrogen and an R group around a central carbon. Peptide bonds link them.
        [[s2:16]]R groups are nonpolar, polar or ionic, and their interactions decide the shape.
        [[s3:20]]Primary is the sequence. Secondary is backbone hydrogen bonding. Tertiary is the whole fold. Quaternary is several chains together. All four set the function.
        [[s4:22]]You've now met all four families of molecules in our pond. But in the duckweed they don't float around loose. They're organised into cells.
        [[s5:12]]That's where the next unit begins: inside the cell.`,
      draw: {
        s1: text(80, 60, 'Amino acids, joined by peptide bonds', { size: 28 }),
        s2: text(80, 140, 'R groups: nonpolar, polar, ionic', { size: 28, color: 'amber', weight: 700 }),
        s3: text(80, 220, 'Primary, secondary, tertiary, quaternary: shape sets function', { size: 28, color: 'blue', w: 900 }),
        s4: text(80, 330, 'All four families, organised into cells', { size: 28, color: 'green' }),
        s5: label(80, 420, 'Next unit: inside the cell', { color: 'teal' }),
      },
    },
  ],
};
