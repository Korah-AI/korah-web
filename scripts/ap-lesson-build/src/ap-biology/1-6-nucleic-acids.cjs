const {twistedDNA}=require('../biology-illustrations.cjs');
const { text, math, label, arrow, rect, path } = require('../helpers.cjs');

// 1.5 ended by asking about the other phosphorus molecule from 1.2: DNA, which
// every new duckweed cell needs a copy of. This lesson builds a nucleotide, a
// strand with 5' and 3' ends, and the antiparallel double helix held by the
// hydrogen bonds promised in 1.1. Unit 6 (6.3 transcription) reuses the
// 5'/3' and pairing rules. Per the CED exclusion, nucleotides are drawn as plain
// shapes: a circle (phosphate), a pentagon (sugar) and a box (base).

const mk = (ids, span) => ids.map(id => `[[${id}:${span}]]`).join('');
const r = Math.round;

// The sequence is board lettering so it remains readable without a math engine.
const sampleDNA = {};
[...'ATGGCATTCGAC'].forEach((base,i)=>{
  const x=270+56*i, color={A:'green',T:'red',G:'amber',C:'blue'}[base];
  sampleDNA['tile'+i]=rect(x-24,309,48,65,{color,fill:color,r:8,width:2});
  sampleDNA['base'+i]=label(x,319,base,{anchor:'middle',size:34,color});
});
sampleDNA.more=label(960,316,'…',{anchor:'middle',size:36});

const circle = (x, y, rad) => `M${x - rad} ${y} a${rad} ${rad} 0 1 0 ${2 * rad} 0 a${rad} ${rad} 0 1 0 ${-2 * rad} 0`;
const pent = (x, y, rad) => 'M' + [0, 1, 2, 3, 4].map(k => {
  const a = -Math.PI / 2 + (2 * Math.PI / 5) * k;
  return `${r(x + rad * Math.cos(a))} ${r(y + rad * Math.sin(a))}`;
}).join(' L') + ' Z';
const box = (x, y, w, h) => `M${x} ${y} h${w} v${h} h${-w} Z`;

// One strand, read down the board: phosphate, sugar, base on each row.
const SY = [130, 230, 330, 430];
const strandP = SY.map(y => circle(420, y, 22)).join(' ');
const strandS = SY.map(y => pent(510, y, 32)).join(' ');
const strandB = SY.map(y => box(560, y - 24, 90, 48)).join(' ');
const strandLinks = SY.map((y, i) => `M442 ${y} L478 ${y}` + (i < SY.length - 1 ? ` M505 ${y + 32} L432 ${SY[i + 1] - 18}` : '')).join(' ') + SY.map(y => ` M542 ${y} L560 ${y}`).join('');
const LETTERS = ['A', 'T', 'G', 'C'];

// The double helix, drawn as a flat ladder. Left strand 5' at the top.
const LY = [140, 230, 320, 410];
const PAIRS = [['A', 'T'], ['C', 'G'], ['G', 'C'], ['T', 'A']];
const leftP = LY.map(y => circle(250, y, 20)).join(' ');
const leftS = LY.map(y => pent(330, y, 28)).join(' ');
const leftB = LY.map(y => box(375, y - 22, 120, 44)).join(' ');
const leftL = LY.map((y, i) => `M270 ${y} L302 ${y} M358 ${y} L375 ${y}` + (i < 3 ? ` M326 ${y + 28} L258 ${LY[i + 1] - 18}` : '')).join(' ');
const rightP = LY.map(y => circle(950, y, 20)).join(' ');
const rightS = LY.map(y => pent(870, y, 28)).join(' ');
const rightB = LY.map(y => box(705, y - 22, 120, 44)).join(' ');
const rightL = LY.map((y, i) => `M930 ${y} L898 ${y} M842 ${y} L825 ${y}` + (i > 0 ? ` M874 ${y - 28} L942 ${LY[i - 1] + 18}` : '')).join(' ');
const hbonds = LY.flatMap((y,i)=>(i===0||i===3?[-6,6]:[-11,0,11]).map(dy=>[0,1,2,3,4,5,6].map(k=>`M${505+k*28} ${y+dy} h16`).join(' '))).join(' ');
const pairLetters = Object.assign({}, ...PAIRS.flatMap(([a, b], i) => [
  { [`la${i}`]: label(435, LY[i] - 16, a, { anchor: 'middle', size: 26, color: 'green' }) },
  { [`ra${i}`]: label(765, LY[i] - 16, b, { anchor: 'middle', size: 26, color: 'green' }) },
]));

const up = cells => cells.map(c => /^[A-Z]$/.test(c) ? `\\mathrm{${c}}` : c).join('&');
const seqTable = (top, bottom, color = 'ink') => math(600, 0, `\\begin{array}{c|cccccc|c}${up(top)}\\\\${up(bottom)}\\end{array}`, { size: 34, anchor: 'middle', color });

module.exports = {
  slug: '1-6-nucleic-acids',
  unit: 1,
  topic: '1.6',
  title: 'Nucleic acids',
  objectives: [
    { code: '1.6.A', statement: 'Describe the structure and function of DNA and RNA.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'Four letters, copied every time',
      say: `[[flask:9]][[solution:10]][[fl:12]]Back to the duckweed that ran out of phosphate. It stopped making new fronds.
        [[cells:14]]Every new frond needs new cells, and every new cell needs its own complete copy of the plant's DNA.
        ${mk(Object.keys(sampleDNA),14)}That DNA holds the plant's instructions, written in an alphabet of just four letters.
        [[q:20]]So how can four letters store instructions? And how does a cell copy them accurately, over and over? It starts with what the molecule is made of.`,
      draw: {
        flask: path('M313 45 h60 q9 3 0 9 h-60 q-9 -5 0 -9 M324 54 v46 l-46 86 q-6 15 11 15 h108 q19 0 12 -15 l-47 -86 V54 M383 144 h-12 M392 163 h-12 M400 181 h-12',{color:'ink',width:3}),
        solution: path('M310 137 Q341 128 377 137 L403 189 Q404 195 396 195 H291 Q282 195 285 189 Z',{color:'blue',fill:'blue',width:2}),
        fl: label(679, 105, 'no phosphate → no new fronds', { anchor: 'middle', size: 30, color: 'pink' }),
        cells: text(600, 240, 'Each new cell needs a full copy of the DNA', { anchor: 'middle' }),
        ...sampleDNA,
        q: label(600, 430, 'How do four letters store and copy instructions?', { anchor: 'middle', color: 'amber' }),
      },
    },
    {
      id: 'nucleotide', kind: 'teach', role: 'idea', title: 'A nucleotide has three parts',
      say: `[[ph:10]][[phl:10]]Nucleic acids are polymers, and their monomers are nucleotides. Each nucleotide has a phosphate group,
        [[su:8]][[sul:8]]a sugar with five carbons,
        [[ba:10]][[bal:10]]and a nitrogenous base. Which part varies along the strand? The base. That's how the sequence carries information.
        [[links:10]]All three are covalently bonded together into one unit.
        [[sugars:22]]The sugar comes in two versions. DNA uses deoxyribose, which is where the D in DNA comes from. RNA uses ribose.
        [[pchk:14]]And there's the phosphate. That's why the duckweed couldn't copy its DNA without it.
        [[>su]]Let's take that one piece at a time. [[>sul]]Can you find the sugar? Now look for what's attached to it. [[>ph]]A phosphate and a base. [[>ba]]That's one complete nucleotide.`,
      draw: {
        ph: path(circle(300, 200, 40), { color: 'pink', fill:'pink', width: 4 }),
        phl: label(300, 270, 'phosphate', { anchor: 'middle', size: 26, color: 'pink' }),
        su: path(pent(500, 205, 58), { color: 'blue', fill:'blue', width: 4 }),
        sul: label(500, 285, 'five-carbon sugar', { anchor: 'middle', size: 26, color: 'blue' }),
        ba: path(box(640, 160, 200, 90), { color: 'green', fill:'green', width: 4 }),
        bal: label(740, 270, 'nitrogenous base', { anchor: 'middle', size: 26, color: 'green' }),
        links: path('M340 200 L444 200 M556 205 L640 205', { color: 'ink', width: 4 }),
        sugars: text(600, 360, 'DNA: deoxyribose. RNA: ribose.', { anchor: 'middle', size: 28, color: 'blue', w: 1000 }),
        pchk: label(600, 440, 'Phosphate: why DNA needs phosphorus', { anchor: 'middle', size: 26, color: 'pink' }),
      },
    },
    {
      id: 'bases', kind: 'teach', role: 'idea', title: 'Five bases, two alphabets', dx: 125,
      say: `[[b0:12]]There are five nitrogenous bases to know. Adenine, thymine, guanine, cytosine, and uracil.
        [[b1:14]]DNA uses A, T, G and C. Those are the four letters in the duckweed's DNA.
        [[b2:14]]RNA uses A, U, G and C. Uracil takes the place of thymine.
        [[b3:18]]The information is in the order of the bases along the strand. Change the order, and you change the message.`,
      draw: {
        b0: text(100, 60, 'adenine (A), thymine (T), guanine (G), cytosine (C), uracil (U)', { size: 28, w: 900 }),
        b1: label(100, 170, 'DNA: A, T, G, C', { size: 32, color: 'blue' }),
        b2: label(100, 250, 'RNA: A, U, G, C', { size: 32, color: 'teal' }),
        b3: text(100, 350, 'The information is the sequence of bases', { size: 28, color: 'green', weight: 700 }),
      },
    },
    {
      id: 'strand', kind: 'teach', role: 'idea', title: 'A strand with two different ends', dx: -104,
      say: `[[sp:12]][[ss:12]][[sb:12]]${mk(LETTERS.map((_, i) => `sl${i}`), 12)}Now link nucleotides into a strand. Here are four, reading A, T, G, C.
        [[slinks:16]]Follow the phosphate. It links two neighboring sugars through a covalent bond called a phosphodiester bond.
        [[bb:14]]That makes a sugar-phosphate backbone, with the bases sticking out to the side.
        [[e5:14]]See that phosphate at the top? Here it's attached to carbon five of the sugar. That's the five prime end.
        [[e3:16]]At the bottom, the sugar has a free hydroxyl group, O H. That's the three prime end.`,
      draw: {
        sp: path(strandP, { color: 'pink', fill:'pink', width: 3 }),
        ss: path(strandS, { color: 'blue', fill:'blue', width: 3 }),
        sb: path(strandB, { color: 'green', fill:'green', width: 3 }),
        ...Object.fromEntries(LETTERS.map((l, i) => [`sl${i}`, label(605, SY[i] - 16, l, { anchor: 'middle', size: 26, color: 'green' })])),
        slinks: path(strandLinks, { color: 'ink', width: 3 }),
        bb: label(760, 250, 'sugar-phosphate backbone', { size: 26, color: 'muted' }),
        e5: label(420, 50, '5′ end (phosphate)', { anchor: 'middle', size: 28, color: 'pink' }),
        e3: label(510, 485, '3′ end (OH)', { anchor: 'middle', size: 28, color: 'blue' }),
      },
    },
    {
      id: 'growth', kind: 'teach', role: 'idea', title: 'Strands grow at the 3′ end', keep: true, dx: -104,
      say: `[[newn:12]][[newl:12]]When a cell builds a new strand, new nucleotides can only be added at one end.
        [[addarrow:14]]Each new nucleotide's phosphate bonds to that free O H at the three prime end.
        [[dir:18]]So nucleic acids are always built five prime to three prime. The strand gets longer at its three prime end.`,
      draw: {
        newn: path(circle(420, 600, 22) + ' ' + pent(510, 600, 32), { color: 'amber', width: 3 }),
        newl: label(600, 585, 'new nucleotide', { size: 26, color: 'amber' }),
        addarrow: arrow(450, 580, 495, 522, { color: 'amber', width: 3 }),
        dir: label(760, 350, 'built 5′ → 3′', { size: 30, color: 'green' }),
      },
    },
    {
      id: 'check-add', kind: 'check', role: 'idea', title: 'Where does the next one go?',
      say: `[[aq:22]]A strand reads five prime, A T G, three prime. The cell adds one more nucleotide. Where does it attach?`,
      draw: { aq: math(600, 60, "5'\\ \\mathrm{A\\,T\\,G}\\ 3'\\qquad +\\ \\text{one nucleotide}", { size: 38, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'At the 3′ end, bonded to the free OH on the sugar next to G' },
          { text: 'At the 5′ end, next to A', misconception: 'New nucleotides need a free OH to bond to. Which end has the OH: the 5′ phosphate end or the 3′ end?' },
          { text: 'At either end, whichever is closer', misconception: 'The two ends are chemically different. Only one of them has the free OH that a new phosphate can bond to.' },
          { text: 'In the middle, between T and G', misconception: 'The backbone is a continuous chain of covalent bonds. Strands only grow by adding to an end.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[ar1:16]]At the three prime end. The new phosphate bonds to the free O H on the last sugar, so the strand grows five prime to three prime.`,
        draw: { ar1: math(600, 40, "5'\\ \\mathrm{A\\,T\\,G}{-}\\mathbf{N}\\ 3'", { size: 38, color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'double', kind: 'teach', role: 'idea', title: 'Two strands, running opposite ways',
      say: `[[lp:10]][[ls:10]][[lb:10]][[ll:10]]DNA has two strands. Here's the first one, five prime at the top.
        [[rp:10]][[rs:10]][[rb:10]][[rl:10]]The second strand runs the other way, with its five prime end at the bottom.
        [[up:8]][[down:8]][[t5:8]][[b5:8]]We say the strands are antiparallel.
        ${mk(Object.keys(pairLetters), 14)}The bases point inward and pair up. A always pairs with T, and C always pairs with G.
        [[hb:16]]Each pair is held together by hydrogen bonds, the same kind of attraction we saw between water molecules.
        [[rungs:13]][[strandone:13]][[strandtwo:14]][[over:14]][[helix:16]]In real DNA, the whole ladder twists into a spiral. That's the double helix.`,
      draw: {
        lp: path(leftP, { color: 'pink', fill:'pink', width: 3 }),
        ls: path(leftS, { color: 'blue', fill:'blue', width: 3 }),
        lb: path(leftB, { color: 'green', fill:'green', width: 3 }),
        ll: path(leftL, { color: 'ink', width: 3 }),
        rp: path(rightP, { color: 'pink', fill:'pink', width: 3 }),
        rs: path(rightS, { color: 'blue', fill:'blue', width: 3 }),
        rb: path(rightB, { color: 'green', fill:'green', width: 3 }),
        rl: path(rightL, { color: 'ink', width: 3 }),
        down: arrow(170, 120, 170, 430, { color: 'amber', width: 3 }),
        t5: label(170, 70, '5′', { anchor: 'middle', size: 30, color: 'amber' }),
        up: arrow(1030, 430, 1030, 120, { color: 'amber', width: 3 }),
        b5: label(1030, 450, '5′', { anchor: 'middle', size: 30, color: 'amber' }),
        ...pairLetters,
        hb: path(hbonds, { color: 'amber', width: 3 }),
        ...twistedDNA(),
        helix: label(600, 500, 'Antiparallel, paired by hydrogen bonds, twisted into a double helix', { anchor: 'middle', size: 26, color: 'blue' }),
      },
    },
    {
      id: 'pairing', kind: 'teach', role: 'example', title: 'Worked example: the partner strand',
      say: `[[given:16]]Let's work one out. One duckweed DNA strand reads five prime, A T T G C A, three prime.
        [[pair:18]]Pair each base. A with T, T with A, G with C, C with G. Write them right underneath.
        [[ends:16]]Now the ends. The partner strand is antiparallel, so its three prime end sits under the five prime end.
        [[flip:20]]If you're asked to write it five prime to three prime, which is the convention, read it backwards: T G C A A T.`,
      draw: {
        given: math(600, 60, "\\text{given:}\\quad 5'\\ \\mathrm{A\\,T\\,T\\,G\\,C\\,A}\\ 3'", { size: 36, anchor: 'middle' }),
        pair: { ...seqTable(["5'", 'A', 'T', 'T', 'G', 'C', 'A', "3'"], ["\\,", 'T', 'A', 'A', 'C', 'G', 'T', "\\,"]), y: 160 },
        ends: { ...seqTable(["5'", 'A', 'T', 'T', 'G', 'C', 'A', "3'"], ["3'", 'T', 'A', 'A', 'C', 'G', 'T', "5'"], 'blue'), y: 320 },
        flip: math(600, 480, "\\text{partner, written } 5'\\to3':\\quad 5'\\ \\mathrm{T\\,G\\,C\\,A\\,A\\,T}\\ 3'", { size: 34, anchor: 'middle', color: 'green' }),
      },
    },
    {
      id: 'check-complement', kind: 'check', role: 'idea', title: 'Find the partner strand',
      say: `[[cq:16]]A DNA strand reads five prime, G G A T C, three prime. Which is its complementary strand?`,
      draw: { cq: math(600, 60, "5'\\ \\mathrm{G\\,G\\,A\\,T\\,C}\\ 3'\\quad\\text{partner?}", { size: 38, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: '3′ CCTAG 5′' },
          { text: '5′ CCTAG 3′', misconception: 'The bases are right, but the strands are antiparallel. The end opposite a 5′ end has to be a 3′ end.' },
          { text: '3′ CCUAG 5′', misconception: 'Uracil is in RNA. A DNA strand pairs A with T.' },
          { text: '3′ GGATC 5′', misconception: 'That copies the strand instead of pairing it. Each base pairs with its partner: G with C, A with T.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[cr1:14]]G pairs with C, A with T, T with A, C with G. That gives C C T A G.
          [[cr2:12]]And the partner runs the opposite way, three prime to five prime.`,
        draw: {
          cr1: { ...seqTable(["5'", 'G', 'G', 'A', 'T', 'C', '', "3'"], ["3'", 'C', 'C', 'T', 'A', 'G', '', "5'"], 'green'), y: 40 },
          cr2: label(600, 190, 'Complementary and antiparallel', { color: 'blue', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'rna', kind: 'teach', role: 'idea', title: 'How RNA is different', dx: 122,
      say: `[[r0:10]][[r0b:10]]RNA is built the same way, with a sugar-phosphate backbone and three prime and five prime ends. But there are three differences.
        [[r1:12]][[r1b:12]][[r1c:12]]First, the sugar. DNA has deoxyribose. RNA has ribose.
        [[r2:12]][[r2b:12]][[r2c:12]]Second, the bases. DNA uses thymine. RNA uses uracil, so in RNA, A pairs with U.
        [[r3:14]][[r3b:14]][[r3c:14]]Third, DNA is usually double stranded. RNA is usually a single strand.`,
      draw: {
        r0: label(420, 60, 'DNA', { size: 34, color: 'blue', anchor: 'middle' }),
        r0b: label(820, 60, 'RNA', { size: 34, color: 'teal', anchor: 'middle' }),
        r1: label(100, 150, 'sugar', { size: 28, color: 'muted' }),
        r1b: label(420, 150, 'deoxyribose', { size: 28, anchor: 'middle' }),
        r1c: label(820, 150, 'ribose', { size: 28, anchor: 'middle' }),
        r2: label(100, 230, 'bases', { size: 28, color: 'muted' }),
        r2b: label(420, 230, 'A, T, G, C', { size: 28, anchor: 'middle' }),
        r2c: label(820, 230, 'A, U, G, C', { size: 28, anchor: 'middle' }),
        r3: label(100, 310, 'strands', { size: 28, color: 'muted' }),
        r3b: label(420, 310, 'usually double', { size: 28, anchor: 'middle' }),
        r3c: label(820, 310, 'usually single', { size: 28, anchor: 'middle' }),
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: which bonds hold what?', dx: 130,
      say: `[[m0:14]]Here's a mix-up that costs points: saying hydrogen bonds hold each strand together.
        [[m1:16]]It's easy to blur, because both kinds of bond are in DNA. But they do different jobs.
        [[m2:16]]Along each strand, covalent bonds link sugar to phosphate. That backbone is strong.
        [[m3:20]]Between the two strands, hydrogen bonds hold the base pairs. They're weak one at a time, which is exactly why the strands can be pulled apart and copied.`,
      draw: {
        m0: text(80, 60, 'Mistake: "hydrogen bonds hold each strand together"', { color: 'red', weight: 700, size: 32, w: 900 }),
        m1: text(100, 160, 'Both bonds are in DNA, but they do different jobs', { size: 28, color: 'muted' }),
        m2: text(100, 240, 'Along each strand: covalent sugar–phosphate bonds', { size: 28, color: 'blue' }),
        m3: text(100, 320, 'Between strands: hydrogen bonds between base pairs, weak enough to separate for copying', { size: 28, color: 'green', w: 860 }),
      },
    },
    {
      id: 'check-virus', kind: 'check', role: 'idea', title: 'Now you explain: a mystery genome',
      say: `[[vq:22]]Now you explain. A virus found in pond water has a genome that's twenty four percent A, eighteen percent U, thirty percent G, and twenty eight percent C.
        [[vt:6]][[vq2:16]]Is it DNA or RNA? Single or double stranded? Use the data to justify both.`,
      draw: {
        vq: label(600, 50, 'Pond virus genome: DNA or RNA? Single or double?', { size: 32, anchor: 'middle' }),
        vt: math(600, 130, '\\begin{array}{cccc}\\mathrm{A}&\\mathrm{U}&\\mathrm{G}&\\mathrm{C}\\\\\\hline 24\\%&18\\%&30\\%&28\\%\\end{array}', { size: 34, anchor: 'middle' }),
        vq2: label(600, 270, 'Justify both answers with the data', { size: 26, color: 'amber', anchor: 'middle' }),
      },
      answer: {
        mode: 'open',
        via: 'text',
        expected: 'It is RNA, because it contains uracil (U) and no thymine (T). It is single stranded, because in a double-stranded molecule every A would be paired with a U and every G with a C, so A would equal U and G would equal C. Here A (24%) does not equal U (18%) and G (30%) does not equal C (28%), so the bases are not all paired. Either inequality is enough to justify single stranded.',
        criteria: [
          'Concludes RNA, citing the presence of uracil (or absence of thymine)',
          'Concludes single stranded',
          'Justifies single stranded using the data: A does not equal U, or G does not equal C, so the bases are not all paired',
        ],
      },
      reveal: {
        say: `[[xr1:12]]There's uracil and no thymine, so it's RNA.
          [[xr2:20]]If it were double stranded, every A would be paired with a U, so A and U would match. Twenty four and eighteen don't.
          [[xr3:8]]So it's single stranded RNA.`,
        draw: {
          xr1: label(600, 40, 'Uracil, no thymine → RNA', { color: 'teal', anchor: 'middle' }),
          xr2: math(600, 110, '\\mathrm{A}\\,24\\% \\ne \\mathrm{U}\\,18\\%\\;\\Rightarrow\\;\\text{not all paired}', { size: 32, anchor: 'middle' }),
          xr3: label(600, 200, 'Single-stranded RNA', { color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', kind: 'teach', role: 'exam-tip', title: 'AP exam tip', dx: 150,
      say: `[[x0:12]]Nucleic acid questions reward careful labelling. Always mark the five prime and three prime ends.
        [[x1:12]]Paired strands are complementary and antiparallel. Check both, every time.
        [[x2:10]]Watch for T versus U. That tells you DNA or RNA.
        [[x3:18]]And in double-stranded DNA, pairing means A equals T and G equals C. That's what lets you work out base percentages.`,
      draw: {
        x0: text(155, 60, 'AP exam: label 5′ and 3′', { color: 'amber', weight: 700, size: 34 }),
        x1: text(175, 150, 'Partner strands: complementary and antiparallel', { size: 28 }),
        x2: text(175, 220, 'T means DNA, U means RNA', { size: 28, color: 'teal' }),
        x3: text(175, 290, 'Double-stranded DNA: A = T and G = C', { size: 28, color: 'blue' }),
      },
    },
    {
      id: 'check-percent', kind: 'check', role: 'idea', title: 'Base percentages',
      say: `[[pq:18]]A sample of double-stranded duckweed DNA is twenty percent adenine. What percent is guanine?`,
      draw: { pq: label(600, 60, 'Double-stranded DNA: 20% A. What % G?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: '30%' },
          { text: '20%', misconception: 'Twenty percent is the thymine, because T pairs with A. Guanine pairs with cytosine. What is left for G and C together?' },
          { text: '60%', misconception: 'Sixty percent is G and C together. They pair one to one, so split it between them.' },
          { text: '80%', misconception: 'Eighty percent is everything except adenine, but that includes thymine. Pair A with T first.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[pr1:14]]A is twenty, so T is twenty too. That's forty percent.
          [[pr2:16]]The other sixty is G and C, in equal amounts. So thirty percent guanine.`,
        draw: {
          pr1: math(600, 40, '\\mathrm{A}=\\mathrm{T}=20\\%\\;\\Rightarrow\\;40\\%', { size: 34, anchor: 'middle' }),
          pr2: math(600, 130, '\\mathrm{G}+\\mathrm{C}=60\\%\\;\\Rightarrow\\;\\mathrm{G}=30\\%', { size: 34, color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap, and what the instructions are for', dx: 150,
      say: `[[s1:16]]A nucleotide is a phosphate, a five-carbon sugar and a nitrogenous base. The information is the sequence of bases.
        [[s2:16]]Strands have a five prime phosphate end and a three prime O H end, and they grow at the three prime end.
        [[s3:18]]DNA is an antiparallel double helix, with A paired to T and C to G by hydrogen bonds. RNA uses ribose and uracil, and is usually single stranded.
        [[s4:20]]So the duckweed's DNA is a long sequence of instructions. Within a protein-coding gene, the sequence specifies the order of amino acids in a protein.
        [[s5:16]]And remember the radioactive sulfur that ended up in proteins? What is a protein, and why does the order matter so much?`,
      draw: {
        s1: text(80, 60, 'Nucleotide: phosphate + sugar + base', { size: 28 }),
        s2: text(80, 140, '5′ phosphate end, 3′ OH end; grows at 3′', { size: 28, color: 'pink' }),
        s3: text(80, 220, 'DNA: antiparallel, A–T and C–G. RNA: ribose, U, single', { size: 28, color: 'blue', w: 900 }),
        s4: text(80, 330, 'DNA mostly spells out the order of amino acids', { size: 28, color: 'green' }),
        s5: label(80, 420, 'Next: proteins', { color: 'amber' }),
      },
    },
  ],
};
