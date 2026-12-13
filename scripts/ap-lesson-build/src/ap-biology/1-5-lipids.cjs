const { text, math, label, rect, ellipse, path, line } = require('../helpers.cjs');

// 1.4 ended with rain beading on a duckweed frond and a runner who stores more
// energy as fat than as glycogen. This lesson explains water-avoiding molecules
// from water's polarity (1.1), builds a fat by dehydration synthesis (1.3), and
// uses the phosphorus from 1.2 for phospholipid heads. The pond's fish in winter
// carry the prediction check. 1.6 picks up the other phosphorus molecule, DNA.

const mk = (ids, span) => ids.map(id => `[[${id}:${span}]]`).join('');
const r = Math.round;

// A fatty acid tail as a zigzag of carbon bonds. dir is the main direction in
// degrees (0 = right, 90 = down). With kinkAt set, the chain turns by kinkTurn
// degrees at that bond, which is drawn double (returned as `double`).
function tail(x0, y0, n, { dir = 0, kinkAt = -1, kinkTurn = 35, step = 30, amp = 9 } = {}) {
  let a = (dir * Math.PI) / 180, bx = x0, by = y0;
  const pts = [];
  let dbl = null;
  for (let i = 0; i <= n; i++) {
    if (i === kinkAt) a += (kinkTurn * Math.PI) / 180;
    const nx = -Math.sin(a), ny = Math.cos(a), s = i % 2 ? amp : -amp;
    pts.push([r(bx + nx * s), r(by + ny * s)]);
    bx += Math.cos(a) * step; by += Math.sin(a) * step;
  }
  if (kinkAt > 0) {
    const [p, q] = [pts[kinkAt - 1], pts[kinkAt]];
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]), ox = -(q[1] - p[1]) / d * 8, oy = (q[0] - p[0]) / d * 8;
    dbl = `M${r(p[0] + ox + (q[0] - p[0]) * 0.2)} ${r(p[1] + oy + (q[1] - p[1]) * 0.2)} L${r(q[0] + ox - (q[0] - p[0]) * 0.2)} ${r(q[1] + oy - (q[1] - p[1]) * 0.2)}`;
  }
  return { d: 'M' + pts.map(p => p.join(' ')).join(' L'), double: dbl, end: pts[pts.length - 1] };
}

// Circles as one path (for droplets and phospholipid heads).
const circles = (pts, rad) => pts.map(([x, y]) => `M${x - rad} ${y} a${rad} ${rad} 0 1 0 ${2 * rad} 0 a${rad} ${rad} 0 1 0 ${-2 * rad} 0`).join(' ');

// Saturated versus unsaturated tails.
const sat = tail(150, 150, 12);
const unsat = tail(150, 330, 12, { kinkAt: 6 });

// Packing: straight tails stack tightly; kinked tails cannot.
const packed = [0, 1, 2, 3, 4].map(i => tail(140, 110 + i * 34, 9, { step: 30, amp: 8 }).d).join(' ');
const loose = [[650, 100, 25], [690, 190, -30], [640, 280, 30], [700, 360, -25]]
  .map(([x, y, t]) => tail(x, y, 9, { kinkAt: 4, kinkTurn: t, step: 30, amp: 8 }).d).join(' ');

// The fat: glycerol and three fatty acids.
const fa = [190, 270, 350].map(y => tail(300, y, 13, { step: 30, amp: 9 }));

// The bilayer.
const HX = Array.from({ length: 15 }, (_, i) => 250 + i * 50);
const topHeads = HX.map(x => [x, 240]);
const botHeads = HX.map(x => [x, 460]);
const tails = HX.flatMap(x => [`M${x - 6} 256 L${x - 6} 340 M${x + 6} 256 v48 l10 12 v24`, `M${x - 6} 444 L${x - 6} 360 M${x + 6} 444 v-48 l10 -12 v-24`]).join(' ');

module.exports = {
  slug: '1-5-lipids',
  unit: 1,
  topic: '1.5',
  title: 'Lipids',
  objectives: [
    { code: '1.5.A', statement: 'Describe the structure and function of lipids.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'Why rain beads on duckweed',
      say: `[[frond:8]][[veins:10]]Look closely at a duckweed frond after rain. [[drops:10]]The water doesn't soak in. It sits on top in round beads.
        [[wax:12]]The frond's surface is coated in a thin waxy layer.
        [[run:18]]Meanwhile our runner is carrying several times more energy stored as fat than as glycogen.
        [[q:16]]Wax and body fat look nothing alike, but they're in the same family. What makes these molecules avoid water?`,
      draw: {
        frond: path('M292 226 C375 155 730 147 903 220 Q784 322 456 280 Q334 260 292 226 Z',{color:'green',fill:'green'}),
        veins: path('M301 226 Q553 216 888 222 M441 223 Q486 190 546 178 M557 222 Q649 181 710 182 M686 222 Q768 199 801 199 M415 223 Q469 255 561 277 M558 222 Q650 264 748 258 M704 223 Q764 243 812 243',{color:'green',width:2}),
        drops: path(circles([[470, 156], [585, 148], [700, 153], [790, 166]], 22), { color: 'blue',fill:'blue', width: 3,focus:true }),
        wax: label(600, 320, 'waxy surface: water beads up', { anchor: 'middle', size: 26, color: 'green' }),
        run: text(600, 400, 'A runner stores far more energy as fat than as glycogen', { anchor: 'middle', color: 'amber', w: 1000 }),
        q: label(600, 490, 'What makes a molecule avoid water?', { anchor: 'middle', color: 'blue' }),
      },
    },
    {
      id: 'nonpolar', kind: 'teach', role: 'idea', title: 'Nonpolar means hydrophobic',
      say: `[[w:14]]Remember why water is polar. Oxygen pulls the shared electrons harder than hydrogen does.
        [[hc:12]][[carbons:14]][[hcl:12]]Now look at a chain of carbons with hydrogens all along it, like the tails in fats and waxes.
        [[ch:18]]Carbon and hydrogen share their electrons almost equally. That leaves very little charge separation. Overall, the chain is nonpolar.
        [[nob:16]]That means water can't form hydrogen bonds with it. Water molecules stay bonded to each other instead.
        [[hp:14]]Molecules like this are called hydrophobic, water fearing. Lipids are typically nonpolar and hydrophobic.
        [[>hp]]If the word hydrophobic is throwing you off, [[>w]]think about oil in a glass of water. [[>hc]]The oil gathers into drops. [[>nob]]That's the behavior we're trying to explain.`,
      draw: {
        w: text(185, 60, 'Water: polar. O pulls electrons, so δ− and δ+', { size: 28, color: 'blue' }),
        carbons:path(circles(Array.from({length:17},(_,i)=>[225+i*30,191+(i%2)*18]),6),{color:'ink',fill:'ink',paint:'shell',width:2}),
        hc: path(tail(225, 200, 16).d, { color: 'ink', width: 4 }),
        hcl: label(755, 185, 'C–H chain', { size: 28, color: 'ink' }),
        ch: text(185, 280, 'C and H share electrons almost equally: little charge separation', { size: 28, w: 900 }),
        nob: text(185, 390, 'Water can’t hydrogen bond to it, so water sticks to itself', { size: 28, color: 'teal', w: 900 }),
        hp: label(185, 490, 'Lipids: nonpolar, hydrophobic', { color: 'green' }),
      },
    },
    {
      id: 'fat', kind: 'teach', role: 'idea', title: 'Building a fat', dx: -38,
      say: `[[gl:10]][[gll:10]]Let's build a fat molecule, a triglyceride. What do we need? One glycerol,
        ${mk(['fa1', 'fa2', 'fa3'], 12)}[[fal:12]]and three fatty acids. Each fatty acid has a hydrocarbon chain with a carboxyl group at one end.
        [[ester:13]][[how:16]]They're joined by the same reaction the duckweed used to build starch, dehydration synthesis.
        [[wout:16]]Each fatty acid that joins releases one water.
        [[store:18]]Oxidizing those hydrogen-rich chains releases a lot of energy. Gram for gram, fat stores about twice the energy of carbohydrate.`,
      draw: {
        gl: rect(200,150,70,240,{color:'amber',fill:'amber',r:24}),
        ester:path('M270 181 H300 M270 261 H300 M270 341 H300',{color:'teal',width:7}),
        gll: label(235, 410, 'glycerol', { anchor: 'middle', size: 26, color: 'amber' }),
        fa1: path(fa[0].d, { color: 'ink', width: 4 }),
        fa2: path(fa[1].d, { color: 'ink', width: 4 }),
        fa3: path(fa[2].d, { color: 'ink', width: 4 }),
        fal: label(500, 410, 'three fatty acids', { anchor: 'middle', size: 26 }),
        how: text(760, 160, 'Joined by dehydration synthesis', { size: 26, color: 'blue', w: 380 }),
        wout: label(760, 260, 'one H₂O per fatty acid', { size: 26, color: 'blue' }),
        store: text(600, 480, 'Fat stores about twice the energy of carbohydrate, per gram', { anchor: 'middle', size: 26, color: 'green', w: 1000 }),
      },
    },
    {
      id: 'check-waters', kind: 'check', role: 'idea', title: 'Count the waters again',
      say: `[[cq:16]]Quick one, using last lesson. How many water molecules are released when one fat is built?`,
      draw: { cq: label(600, 60, 'Glycerol + 3 fatty acids: how many H₂O released?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: '3' },
          { text: '4', misconception: 'There are four pieces, but count the bonds. Each fatty acid makes one bond to glycerol.' },
          { text: '1', misconception: 'One water is released per bond formed. How many fatty acids attach to the glycerol?' },
          { text: '0, because fats are hydrophobic', misconception: 'Being hydrophobic is about the finished molecule. Building it is still dehydration synthesis, which releases water at every bond.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[wr:14]]Three bonds to glycerol, one water each. Three waters.`,
        draw: { wr: math(600, 40, '\\text{glycerol} + 3\\ \\text{fatty acids} \\to \\text{fat} + 3\\ \\mathrm{H_2O}', { size: 32, color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'saturation', kind: 'teach', role: 'idea', title: 'Saturated and unsaturated',
      say: `[[s1:10]][[s1l:10]]Fatty acids come in two kinds. This one has only single bonds between its carbons.
        [[s1t:14]]It holds as many hydrogens as it possibly can, so it's called saturated. And it's straight.
        [[u1:10]][[u1d:10]]This one has a double bond between two of its carbons.
        [[u1t:14]]Here it's a cis double bond. See the kink? A trans double bond would leave the chain much straighter. Fewer hydrogens, so it's unsaturated.
        [[more:16]]More cis double bonds usually give you more kinks. The more double bonds, the more unsaturated the fatty acid.`,
      draw: {
        s1: path(sat.d, { color: 'amber', width: 4 }),
        s1l: label(560, 135, 'saturated', { size: 28, color: 'amber' }),
        s1t: text(560, 190, 'only single bonds: straight', { size: 26, color: 'muted', w: 560 }),
        u1: path(unsat.d, { color: 'teal', width: 4 }),
        u1d: path(unsat.double, { color: 'red', width: 4 }),
        u1t: text(560, 330, 'cis double bond → kinked, unsaturated', { size: 26, color: 'teal', w: 560 }),
        more: label(600, 520, 'More double bonds = more unsaturated', { anchor: 'middle', color: 'blue' }),
      },
    },
    {
      id: 'packing', kind: 'teach', role: 'example', title: 'Why butter is solid and oil is runny',
      say: `[[pk:14]][[pkl:14]]Here's why that kink matters. Straight saturated tails can stack neatly, side by side, close together.
        [[pkt:14]]Packed that tightly, they hold each other in place. That's a fat like butter, solid at room temperature.
        [[ls:12]][[lsl:12]]Kinked unsaturated tails can't pack like that. They keep bumping apart.
        [[lst:14]]So they slide past each other easily. That's an oil like olive oil, liquid at room temperature.
        [[rule:14]]For tails of similar length, more cis double bonds usually lower the melting point.`,
      draw: {
        pk: path(packed, { color: 'amber', width: 4 }),
        pkl: label(260, 300, 'saturated: tightly packed', { anchor: 'middle', size: 26, color: 'amber' }),
        pkt: text(260, 350, 'solid: butter', { anchor: 'middle', size: 26, w: 400 }),
        ls: path(loose, { color: 'teal', width: 4 }),
        lsl: label(800, 430, 'unsaturated: kinks keep them apart', { anchor: 'middle', size: 26, color: 'teal' }),
        lst: text(800, 480, 'liquid: olive oil', { anchor: 'middle', size: 26, w: 400 }),
        rule: label(600, 580, 'Similar tail length + more cis double bonds → lower melting point', { anchor: 'middle', color: 'blue' }),
      },
    },
    {
      id: 'check-liquid', kind: 'check', role: 'idea', title: 'Which fat is most liquid?',
      say: `[[lq:20]]Compare three fats with equal chain lengths. Assume all the double bonds are cis. Which one is most likely to be liquid at room temperature?`,
      draw: { lq: label(600, 60, 'Which fat is most liquid at room temperature?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'Fat C: fatty acids with three double bonds each' },
          { text: 'Fat A: fatty acids with no double bonds', misconception: 'No double bonds means saturated, straight tails that pack tightly. That points to a solid. Which fat has the most kinks?' },
          { text: 'Fat B: fatty acids with one double bond each', misconception: 'One kink loosens the packing a little. Another fat has more double bonds, and so more kinks.' },
          { text: 'All three are equally liquid, because they’re all fats', misconception: 'They are all fats, but the number of double bonds changes how tightly the tails can pack.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[lr:18]]Three cis double bonds give the most kinks. Those tails pack loosely, so fat C has the lowest melting point.`,
        draw: { lr: label(600, 40, 'Most cis bonds → loosest packing → lowest melting point', { color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'roles', kind: 'teach', role: 'idea', title: 'What lipids do', dx: 60,
      say: `[[f0:16]]Lipids aren't just fats. Fats store energy, help cells function, and in mammals they insulate the body.
        [[f1:14]]A beaver in our pond in January stays warm under a thick layer of fat.
        [[st0:18]]Steroids are lipids built from carbon rings. Many are hormones that steer growth, development, metabolism and homeostasis.
        [[ch0:16]]Cholesterol is a steroid too. It gives animal cell membranes essential structural stability.
        [[ph0:16]]And phospholipids are the lipids that membranes are actually made from. That's the one to look at next.`,
      draw: {
        f0: text(100, 60, 'Fats: energy storage, cell function, insulation', { size: 28, color: 'amber', weight: 700, w: 900 }),
        f1: label(120, 140, 'a beaver’s fat keeps it warm in winter', { size: 26, color: 'muted' }),
        st0: text(100, 230, 'Steroids: hormones for growth, development, metabolism, homeostasis', { size: 28, color: 'pink', weight: 700, w: 900 }),
        ch0: text(100, 350, 'Cholesterol: stability in animal cell membranes', { size: 28, color: 'teal', weight: 700, w: 900 }),
        ph0: text(100, 440, 'Phospholipids: build the membrane itself', { size: 28, color: 'blue', weight: 700, w: 900 }),
      },
    },
    {
      id: 'phospholipid', kind: 'teach', role: 'idea', title: 'Phospholipids build a bilayer',
      say: `[[h1:12]][[h1t:12]]A phospholipid has two fatty acid tails, which are hydrophobic,
        [[h1h:12]][[h1l:12]]and a head containing a phosphate group, the phosphorus from lesson one point two. The head is polar, so it's hydrophilic.
        [[wt:10]][[wb:10]]So what happens when you put lots of them in water, with water on both sides?
        ${mk(['tophead', 'bothead', 'tails'], 16)}The heads face outward, into the water. The tails tuck inward, hiding from water in the middle.
        [[name:12]]Two layers, back to back. A lipid bilayer, the basic structure of every cell membrane.`,
      draw: {
        h1h: path(circles([[150, 60]], 22), { color: 'blue', fill:'blue', width: 4 }),
        h1t: path('M143 82 L143 160 M157 82 L157 160', { color: 'amber', width: 4 }),
        h1l: text(200, 40, 'polar phosphate head: hydrophilic', { size: 24, color: 'blue', w: 360 }),
        h1: label(200, 120, 'two tails: hydrophobic', { size: 24, color: 'amber' }),
        wt: label(720, 175, 'water', { size: 26, color: 'blue', anchor: 'middle' }),
        tophead: path(circles(topHeads, 16), { color: 'blue', fill:'blue', width: 3 }),
        tails: path(tails, { color: 'amber', width: 3 }),
        bothead: path(circles(botHeads, 16), { color: 'blue', fill:'blue', width: 3 }),
        wb: label(720, 495, 'water', { size: 26, color: 'blue', anchor: 'middle' }),
        name: label(600, 570, 'Lipid bilayer: heads out, tails in', { anchor: 'middle', color: 'green' }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'Now you explain: the bilayer',
      say: `[[eq:20]]Now you explain. Why do phospholipids arrange themselves into a bilayer when they're surrounded by water? You can write it, or sketch it.`,
      draw: { eq: label(600, 60, 'Why do phospholipids form a bilayer in water?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'open',
        via: 'either',
        expected: 'Each phospholipid has a polar, hydrophilic phosphate head and two nonpolar, hydrophobic fatty acid tails. The heads interact with water (they can hydrogen bond or attract the polar water molecules), while the tails cannot, so water excludes them. In water on both sides, the phospholipids form two layers with heads facing the water on the outside and tails pointing inward toward each other, away from water. A labelled sketch of heads out, tails in, with water on both sides is equivalent.',
        criteria: [
          'States that the phosphate heads are polar or hydrophilic and interact with water',
          'States that the fatty acid tails are nonpolar or hydrophobic and are kept away from water',
          'Describes the arrangement: two layers, heads facing water on both sides, tails pointing inward together',
        ],
      },
      reveal: {
        say: `[[br1:12]]The heads are polar, so they sit happily in the water.
          [[br2:14]]Grouping the nonpolar tails together limits how much of their surface touches water.
          [[br3:14]]With water on both sides, two layers do that beautifully. Heads out, tails in.`,
        draw: {
          br1: label(600, 40, 'Polar heads face the water', { color: 'blue', anchor: 'middle' }),
          br2: label(600, 110, 'Nonpolar tails hide together inside', { color: 'amber', anchor: 'middle' }),
          br3: label(600, 180, 'Water on both sides: two layers', { color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: lipids repel water', dx: 130,
      say: `[[m0:12]]People often say lipids repel water, as if something pushes the water away.
        [[m1:18]]It's a natural way to put it, since oil and water really do separate. But nothing is actually repelling anything.
        [[m2:18]]Water molecules are strongly attracted to each other through hydrogen bonds. Nonpolar molecules can't join in, so they get squeezed out together.
        [[m3:14]]So the better explanation is about water's attraction to itself, the same cohesion from lesson one point one.`,
      draw: {
        m0: text(80, 60, 'Mistake: "lipids repel water"', { color: 'red', weight: 700, size: 34 }),
        m1: text(100, 160, 'Oil and water separate, but nothing is repelling', { size: 28, color: 'muted' }),
        m2: text(100, 240, 'Water hydrogen bonds to itself and squeezes nonpolar molecules out together', { size: 28, color: 'blue', w: 840 }),
        m3: label(100, 360, 'Explain it with water’s cohesion', { color: 'green' }),
      },
    },
    {
      id: 'check-cold', kind: 'check', role: 'idea', title: 'Predict: fish in a frozen pond',
      say: `[[fq:28]]In winter, the fish under our pond's ice live in water near zero degrees. Their cell membranes still need to stay flexible, not stiff. What would you predict about the fatty acids in their membranes?`,
      draw: { fq: label(600, 60, 'Cold-water fish membranes: which fatty acids?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'More unsaturated fatty acids, because their kinks keep the tails from packing tightly in the cold' },
          { text: 'More saturated fatty acids, because straight tails pack together for warmth', misconception: 'Tightly packed straight tails are what make butter solid. In the cold that would stiffen the membrane. What keeps tails from packing?' },
          { text: 'More cholesterol and no phospholipids', misconception: 'Every cell membrane is built from a phospholipid bilayer. Cholesterol adds stability but cannot replace it.' },
          { text: 'No difference, because temperature does not affect lipids', misconception: 'Temperature affects how tightly tails pack, which is why butter melts on a warm day. Which kind of fatty acid stays fluid when cold?' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[cr1:18]]Unsaturated fatty acids. Their kinks stop the tails packing tightly, so the membrane stays fluid even near freezing.
          [[cr2:12]]Same reason olive oil stays liquid while butter goes solid.`,
        draw: {
          cr1: label(600, 40, 'More unsaturated: kinks keep membranes fluid in the cold', { color: 'green', anchor: 'middle' }),
          cr2: label(600, 110, 'Same reason oil stays liquid', { color: 'muted', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', kind: 'teach', role: 'exam-tip', title: 'AP exam tip', dx: 264,
      say: `[[x0:14]]Lipid questions on the exam often ask you to predict what a change would do. Build the chain of reasoning one link at a time.
        [[x1:14]]Change in double bonds, then the shape of the tails, then how tightly they pack.
        [[x2:12]]Then the result: solid or liquid, stiff or fluid.
        [[x3:12]]Then what that means for the organism.
        [[x4:12]]Skipping straight from double bonds to the organism usually loses points.`,
      draw: {
        x0: text(80, 60, 'AP exam: predict in links', { color: 'amber', weight: 700, size: 34 }),
        x1: text(100, 150, 'double bonds → tail shape → packing', { size: 28 }),
        x2: text(100, 220, '→ solid or liquid, stiff or fluid', { size: 28 }),
        x3: text(100, 290, '→ effect on the organism', { size: 28, color: 'green' }),
        x4: label(100, 380, 'Don’t skip the middle links', { color: 'red' }),
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap, and the other phosphorus molecule', dx: 140,
      say: `[[s1:12]]Lipids are typically nonpolar and hydrophobic.
        [[s2:18]]Saturated fatty acids have only single bonds and pack tightly. Cis double bonds add kinks, which loosen packing and help membranes stay fluid.
        [[s3:18]]Fats store energy and insulate, steroids act as hormones, cholesterol steadies animal membranes, and phospholipids form the bilayer.
        [[s4:22]]Now think back to the duckweed with no phosphate. We've found one reason it stopped growing: no phospholipids for new membranes.
        [[s5:14]]But phosphorus also goes into DNA. What does DNA actually look like, and how does it store anything?`,
      draw: {
        s1: text(80, 60, 'Lipids: nonpolar, hydrophobic', { size: 28 }),
        s2: text(80, 140, 'Saturated tails pack closely. Cis double bonds add kinks.', { size: 28, color: 'blue', w: 900 }),
        s3: text(80, 250, 'Fats, steroids, cholesterol, phospholipids', { size: 28, color: 'green', weight: 700 }),
        s4: text(80, 330, 'No phosphate: no phospholipids, and no new DNA', { size: 28, color: 'pink' }),
        s5: label(80, 420, 'Next: how DNA is built', { color: 'amber' }),
      },
    },
  ],
};
