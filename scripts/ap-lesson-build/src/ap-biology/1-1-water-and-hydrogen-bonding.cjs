const { text, label, arrow, rect, ellipse, path } = require('../helpers.cjs');

// A water molecule: oxygen at (ox, oy) with two hydrogens at the real 104.5 degree
// angle. rot turns the molecule; at rot 0 the hydrogens point down.
const RO = 40, RH = 24, BOND = 96;
const r = Math.round;
function water(id, ox, oy, rot = 0) {
  const at = deg => {
    const a = ((90 + deg + rot) * Math.PI) / 180;
    return [r(ox + BOND * Math.cos(a)), r(oy + BOND * Math.sin(a))];
  };
  const h1 = at(52), h2 = at(-52);
  const bond = ([hx, hy]) => {
    const d = Math.hypot(hx - ox, hy - oy), ux = (hx - ox) / d, uy = (hy - oy) / d;
    return `M${r(ox + ux * RO)} ${r(oy + uy * RO)} L${r(hx - ux * RH)} ${r(hy - uy * RH)}`;
  };
  const els = {
    [`${id}-o`]: ellipse(ox, oy, RO, RO, { color: 'red', fill: 'red' }),
    [`${id}-ol`]: label(ox, oy - 17, 'O', { color: 'red', size: 24, anchor: 'middle' }),
    [`${id}-b`]: path(`${bond(h1)} ${bond(h2)}`, { color: 'muted', width: 5 }),
    [`${id}-h1`]: ellipse(h1[0], h1[1], RH, RH, { color: 'blue', fill: 'blue' }),
    [`${id}-h1l`]: label(h1[0], h1[1] - 15, 'H', { color: 'blue', size: 20, anchor: 'middle' }),
    [`${id}-h2`]: ellipse(h2[0], h2[1], RH, RH, { color: 'blue', fill: 'blue' }),
    [`${id}-h2l`]: label(h2[0], h2[1] - 15, 'H', { color: 'blue', size: 20, anchor: 'middle' }),
  };
  // Narration markers that draw the whole molecule over `span` words.
  const mk = span => Object.keys(els).map(k => `[[${k}:${span}]]`).join('');
  return { els, mk, o: [ox, oy], h1, h2 };
}

// A dotted line, for hydrogen bonds.
function dotted([x1, y1], [x2, y2]) {
  const n = 5, parts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 0.55) / n;
    parts.push(`M${r(x1 + (x2 - x1) * a)} ${r(y1 + (y2 - y1) * a)} L${r(x1 + (x2 - x1) * b)} ${r(y1 + (y2 - y1) * b)}`);
  }
  return path(parts.join(' '), { color: 'amber', width: 4 });
}
// The gap between a hydrogen and an oxygen, edge to edge.
function gap(h, o) {
  const d = Math.hypot(o[0] - h[0], o[1] - h[1]), ux = (o[0] - h[0]) / d, uy = (o[1] - h[1]) / d;
  return [[h[0] + ux * (RH + 4), h[1] + uy * (RH + 4)], [o[0] - ux * (RO + 4), o[1] - uy * (RO + 4)]];
}

// One molecule, then a neighbour off each hydrogen, oxygen first.
const m1 = water('w1', 360, 150);
const m2 = water('w2', 554, 301, -52);
const m3 = water('w3', 166, 301, 52);

module.exports = {
  slug: '1-1-water-and-hydrogen-bonding',
  unit: 1,
  topic: '1.1',
  title: 'Structure of water and hydrogen bonding',
  objectives: [
    { code: 'SYI-1.A', statement: 'Explain how the properties of water that result from its polarity and hydrogen bonding affect its biological function.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'A strange liquid',
      say: `[[sea:10]][[ice:10]]Most solids sink in their own liquid. Ice floats.
        [[q1:16]]Water climbs a hundred metres up the inside of a redwood tree, against gravity.
        [[q2:14]]And a pond in summer warms far more slowly than the air above it.
        [[q3:18]]These all trace back to one thing: the shape of a single water molecule, and the weak bonds it forms with its neighbours.`,
      draw: {
        sea: path('M260 300 Q330 285 400 300 T540 300 T680 300 T820 300 T940 300', { color: 'blue', width: 4 }),
        ice: rect(540, 230, 120, 100, { color: 'teal', fill: 'teal', r: 8 }),
        q1: text(600, 400, 'Water climbs up trees, against gravity', { anchor: 'middle', color: 'green' }),
        q2: text(600, 470, 'Ponds warm slowly', { anchor: 'middle', color: 'amber' }),
        q3: label(600, 560, 'Why? The shape of one molecule.', { anchor: 'middle', color: 'blue', size: 30 }),
      },
    },
    {
      id: 'polarity', kind: 'teach', role: 'idea', title: 'A polar molecule',
      say: `${m1.mk(18)}Here is one water molecule. Oxygen sits in the middle, bonded to two hydrogens by covalent bonds, where the atoms share electrons.
        [[e1:18]]But they do not share equally. Oxygen is more electronegative, so it pulls the shared electrons closer to itself.
        [[dm:14]]That gives oxygen a partial negative charge, [[dp1:6]][[dp2:6]]and each hydrogen a partial positive charge.
        [[e2:20]]The molecule is also bent, at about a hundred and four degrees, so the charges do not cancel out. Water is a polar molecule.`,
      draw: {
        ...m1.els,
        e1: text(720, 90, 'Oxygen pulls the shared electrons harder', { size: 26, w: 440 }),
        dm: label(360, 56, 'δ−', { color: 'red', size: 30, anchor: 'middle' }),
        dp1: label(m1.h1[0] - 58, m1.h1[1] - 20, 'δ+', { color: 'blue', size: 30, anchor: 'middle' }),
        dp2: label(m1.h2[0] + 58, m1.h2[1] - 20, 'δ+', { color: 'blue', size: 30, anchor: 'middle' }),
        e2: text(720, 200, 'Bent, so the charges do not cancel: a polar molecule', { size: 26, color: 'green', w: 440 }),
      },
    },
    {
      id: 'hydrogen-bonds', kind: 'teach', role: 'idea', title: 'Hydrogen bonds', keep: true,
      say: `${m2.mk(16)}Now bring in a neighbour. Its partly negative oxygen is drawn toward a partly positive hydrogen.
        [[hb1:16]]That attraction between molecules is a hydrogen bond. It is much weaker than a covalent bond.
        ${m3.mk(14)}[[hb2:14]]Each water molecule can hydrogen bond with up to four neighbours.
        [[hl:22]]In liquid water these bonds break and re-form constantly, trillions of times a second. That shifting network is behind every property in this lesson.`,
      draw: {
        ...m2.els,
        hb1: dotted(...gap(m1.h2, m2.o)),
        ...m3.els,
        hb2: dotted(...gap(m1.h1, m3.o)),
        hl: text(720, 330, 'Hydrogen bond: the δ+ H of one molecule attracted to the δ− O of another. Weak, always breaking and re-forming.', { size: 26, color: 'amber', w: 440 }),
      },
    },
    {
      id: 'check-hbond', kind: 'check', role: 'idea', title: 'Name the bond',
      say: `[[c:12]]Which statement correctly describes a hydrogen bond in water?`,
      draw: { c: label(600, 60, 'What is a hydrogen bond in water?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'An attraction between a partly positive hydrogen of one molecule and the partly negative oxygen of another' },
          { text: 'The covalent bond between oxygen and hydrogen inside one water molecule', misconception: 'That is a covalent bond, where electrons are shared. Hydrogen bonds are weaker attractions between separate molecules.' },
          { text: 'A bond in which two hydrogen atoms share electrons with each other', misconception: 'Each hydrogen in water is bonded to an oxygen, not to another hydrogen. A hydrogen bond links a hydrogen to the oxygen of a different molecule.' },
          { text: 'An ionic bond formed when oxygen takes an electron from hydrogen', misconception: 'Oxygen pulls the shared electrons closer but does not take them. The charges are partial, so water is polar, not ionic.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[r1:16]]A hydrogen bond is an attraction between molecules: the partly positive hydrogen of one, and the partly negative oxygen of another.
          [[r2:12]]The covalent bonds are the ones inside each molecule.`,
        draw: {
          r1: label(600, 40, 'Hydrogen bond: between molecules (δ+ H to δ− O)', { color: 'green', anchor: 'middle' }),
          r2: label(600, 120, 'Covalent bond: inside one molecule', { color: 'muted', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'cohesion', kind: 'teach', role: 'example', title: 'Example: water moving up a plant', dx: -93,
      say: `[[tube:14]]Here is a xylem vessel, the narrow tube that carries water from the roots to the leaves.
        [[chain:18]]Water molecules in it are hydrogen bonded to each other in a continuous column. That sticking together is called cohesion.
        [[coh:18]]Water also hydrogen bonds to the polar walls of the vessel. [[adh:14]]Sticking to other substances is called adhesion, and it helps the column climb.
        [[evap:10]][[evl:10]]At the leaf, water evaporates out through the stomata. This is transpiration.
        [[pull:20]]As each molecule leaves, cohesion pulls the next one up behind it, all the way down to the roots. No pump required.`,
      draw: {
        tube: path('M400 120 L400 560 M520 120 L520 560', { color: 'green', width: 5 }),
        chain: path('M460 540 L460 140', { color: 'blue', width: 18 }),
        coh: label(570, 300, 'cohesion: water to water', { color: 'blue', size: 26 }),
        adh: label(570, 380, 'adhesion: water to the tube walls', { color: 'teal', size: 26 }),
        evap: arrow(460, 120, 460, 40, { color: 'amber' }),
        evl: label(510, 50, 'transpiration: evaporation at the leaf', { color: 'amber', size: 26 }),
        pull: label(570, 220, 'each molecule pulls up the next', { color: 'green', size: 26 }),
      },
    },
    {
      id: 'heat', kind: 'teach', role: 'idea', title: 'Holding heat', dx: 120,
      say: `[[h0:14]]Water has a high specific heat. It takes a lot of energy to raise its temperature.
        [[h1:18]]That is because added heat first goes into breaking hydrogen bonds, before the molecules can move faster.
        [[h2:18]]So oceans, lakes, and the water inside cells change temperature slowly. That keeps conditions stable for life.
        [[h3:16]]Water also has a high heat of vaporisation. Each evaporating molecule carries a lot of heat away with it.
        [[h4:12]]That is why sweating cools you down. It is evaporative cooling.`,
      draw: {
        h0: text(80, 60, 'High specific heat', { color: 'amber', weight: 700, size: 34 }),
        h1: text(100, 140, 'Heat first breaks hydrogen bonds, then speeds molecules up', { size: 26, w: 760 }),
        h2: label(100, 230, 'Stable temperatures in oceans and cells', { color: 'green' }),
        h3: text(80, 330, 'High heat of vaporisation', { color: 'amber', weight: 700, size: 34 }),
        h4: label(100, 410, 'Evaporating sweat carries heat away: cooling', { color: 'blue' }),
      },
    },
    {
      id: 'ice', kind: 'teach', role: 'idea', title: 'Why ice floats',
      say: `[[liq:16]][[liqd:16]][[liql:16]]In liquid water, hydrogen bonds keep breaking, so molecules pack closely together.
        [[sol:18]][[sold:18]][[soll:18]]As water freezes, each molecule locks into four stable hydrogen bonds, which hold the molecules further apart in a lattice.
        [[den:14]]So ice is less dense than liquid water, and it floats.
        [[life:20]]A floating layer of ice insulates the water underneath, so lakes freeze from the top down and fish survive the winter.`,
      draw: {
        liq: rect(140, 80, 360, 300, { color: 'blue' }),
        liqd: path('M200 140 L206 140 M260 170 L266 170 M320 130 L326 130 M380 160 L386 160 M440 140 L446 140 M220 220 L226 220 M290 240 L296 240 M350 210 L356 210 M420 230 L426 230 M190 300 L196 300 M250 320 L256 320 M310 290 L316 290 M380 330 L386 330 M450 300 L456 300 M230 270 L236 270 M410 280 L416 280', { color: 'blue', width: 18 }),
        liql: label(320, 395, 'liquid: packed close', { color: 'blue', size: 24, anchor: 'middle' }),
        sol: rect(700, 80, 360, 300, { color: 'teal' }),
        sold: path('M790 150 L830 130 L870 150 L870 190 L830 210 L790 190 Z M910 150 L950 130 L990 150 L990 190 L950 210 L910 190 Z M850 250 L890 230 L930 250 L930 290 L890 310 L850 290 Z', { color: 'teal', width: 4 }),
        soll: label(880, 395, 'ice: open lattice', { color: 'teal', size: 24, anchor: 'middle' }),
        den: text(600, 460, 'Hydrogen bonds hold ice molecules apart: less dense, so it floats', { anchor: 'middle', size: 26, w: 900 }),
        life: label(600, 540, 'Ice on top insulates the water below', { color: 'green', anchor: 'middle' }),
      },
    },
    {
      id: 'solvent', kind: 'teach', role: 'idea', title: 'A solvent for life',
      say: `[[na:12]][[nal:12]]Drop table salt into water. It splits into sodium ions, which are positive,
        [[cl:10]][[cll:10]]and chloride ions, which are negative.
        [[nao:18]]Water molecules turn their partly negative oxygens toward each sodium ion,
        [[clh:18]]and their partly positive hydrogens toward each chloride ion.
        [[shell:20]]These hydration shells pull the ions apart and keep them dissolved. [[sol2:20]]Water dissolves ions and polar molecules like sugars this way, which is why it is called the solvent of life.`,
      draw: {
        na: ellipse(330, 250, 46, 46, { color: 'pink', fill: 'pink' }),
        nal: label(330, 233, 'Na⁺', { color: 'pink', size: 24, anchor: 'middle' }),
        cl: ellipse(870, 250, 56, 56, { color: 'green', fill: 'green' }),
        cll: label(870, 233, 'Cl⁻', { color: 'green', size: 24, anchor: 'middle' }),
        nao: path('M330 140 L330 160 M330 340 L330 360 M220 250 L240 250 M420 250 L440 250', { color: 'red', width: 22 }),
        clh: path('M870 130 L870 148 M870 352 L870 370 M750 250 L768 250 M972 250 L990 250', { color: 'blue', width: 18 }),
        shell: text(600, 430, 'Hydration shells: δ− O faces Na⁺, δ+ H faces Cl⁻', { anchor: 'middle', size: 28, w: 900 }),
        sol2: label(600, 510, 'Dissolves ions and polar molecules', { color: 'green', anchor: 'middle' }),
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: which bonds break?', dx: 150,
      say: `[[m0:16]]A very common mistake is to say that boiling water breaks its covalent bonds.
        [[m1:18]]It does not. Steam is still made of H two O molecules, each with its oxygen and two hydrogens intact.
        [[m2:16]]What boiling breaks are the hydrogen bonds between molecules, so the molecules can escape as gas.
        [[m3:16]]On the exam, say hydrogen bonds between water molecules, not bonds inside them.`,
      draw: {
        m0: text(80, 60, 'Mistake: "boiling breaks covalent bonds"', { color: 'red', weight: 700, size: 34 }),
        m1: text(100, 160, 'Steam is still H₂O: the covalent bonds stay intact', { size: 28, color: 'green' }),
        m2: text(100, 250, 'Boiling breaks hydrogen bonds between molecules', { size: 28, color: 'blue' }),
        m3: label(100, 350, 'Say: between molecules, not inside them', { color: 'amber' }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'Explain water transport',
      say: `[[w:18]]Explain how hydrogen bonding allows water to move from a plant's roots up to its leaves.
        [[w2:12]]Name the properties involved and what drives the movement.`,
      draw: {
        w: label(600, 50, 'How does hydrogen bonding move water up a plant?', { size: 32, anchor: 'middle' }),
        w2: label(600, 130, 'Name the properties and what drives it', { color: 'amber', anchor: 'middle' }),
      },
      answer: {
        mode: 'open',
        via: 'text',
        expected: 'Water evaporates from the leaves (transpiration). Because water molecules are hydrogen bonded to each other (cohesion), the column of water in the xylem is pulled up as molecules leave. Water also hydrogen bonds to the polar walls of the xylem (adhesion), which helps it rise against gravity.',
        criteria: [
          'Describes cohesion: hydrogen bonds between water molecules hold the water column together',
          'Describes adhesion: water hydrogen bonds to the polar walls of the xylem',
          'Identifies evaporation from leaves (transpiration) as what pulls the column up',
        ],
      },
      reveal: {
        say: `[[v1:14]]Evaporation from the leaves, transpiration, pulls on the water column.
          [[v2:16]]Cohesion, hydrogen bonds between water molecules, keeps the column from breaking, so the pull reaches the roots.
          [[v3:12]]Adhesion to the xylem walls helps the water climb against gravity.`,
        draw: {
          v1: label(600, 40, 'Transpiration at the leaves pulls', { color: 'amber', anchor: 'middle' }),
          v2: label(600, 110, 'Cohesion keeps the column unbroken', { color: 'blue', anchor: 'middle' }),
          v3: label(600, 180, 'Adhesion to xylem walls helps it climb', { color: 'teal', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', kind: 'teach', role: 'exam-tip', title: 'AP exam tip', dx: 243,
      say: `[[x0:14]]Free response questions about water nearly always want a three part answer.
        [[x1:12]]First, name the property, such as cohesion or high specific heat.
        [[x2:14]]Second, link it to hydrogen bonding or polarity, which is the cause.
        [[x3:16]]Third, give the biological effect, such as water reaching the leaves, or a stable body temperature.
        [[x4:12]]Answers that skip the hydrogen bonding step often lose the point.`,
      draw: {
        x0: text(80, 60, 'AP exam: property, cause, effect', { color: 'amber', weight: 700, size: 34 }),
        x1: text(100, 150, '1. Name the property', {}),
        x2: text(100, 220, '2. Link it to hydrogen bonding or polarity', {}),
        x3: text(100, 290, '3. Give the biological effect', {}),
        x4: label(100, 380, 'Skip step 2 and you often lose the point', { color: 'red' }),
      },
    },
    {
      id: 'check-heat', kind: 'check', role: 'idea', title: 'Pick the property',
      say: `[[k:18]]Coastal cities have milder temperatures than inland cities. Which property of water best explains this?`,
      draw: { k: label(600, 60, 'Why are coastal temperatures milder?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'High specific heat: the ocean absorbs and releases a lot of heat with little change in temperature' },
          { text: 'Cohesion: water molecules stick together at the surface', misconception: 'Cohesion explains surface tension and water columns in plants, not temperature.' },
          { text: 'Ice is less dense than liquid water', misconception: 'Floating ice insulates lakes in winter, but it does not explain mild coastal temperatures year round.' },
          { text: 'Adhesion: water sticks to the land along the coast', misconception: 'Adhesion is water sticking to other surfaces. It has nothing to do with how much heat water stores.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[t1:18]]Because heat goes into breaking hydrogen bonds first, the ocean soaks up summer heat and gives it back in winter, with little change in its own temperature.`,
        draw: { t1: label(600, 40, 'High specific heat: the ocean buffers temperature', { color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap', dx: 120,
      say: `[[s1:16]]Oxygen pulls electrons harder than hydrogen, and the molecule is bent, so water is polar.
        [[s2:14]]Partly positive hydrogens attract partly negative oxygens of neighbours. Those are hydrogen bonds.
        [[s3:16]]Hydrogen bonds give water cohesion, adhesion, a high specific heat, evaporative cooling, and floating ice.
        [[s4:12]]Polarity makes water an excellent solvent for ions and polar molecules.`,
      draw: {
        s1: text(80, 60, 'Polar: O is δ−, each H is δ+, and the molecule is bent', { size: 28 }),
        s2: text(80, 150, 'Hydrogen bonds: δ+ H to δ− O of another molecule', { size: 28, color: 'amber', weight: 700 }),
        s3: text(80, 240, 'Cohesion, adhesion, high specific heat, cooling, floating ice', { size: 28, color: 'blue', w: 820 }),
        s4: text(80, 340, 'An excellent solvent for ions and polar molecules', { size: 28, color: 'green' }),
      },
    },
  ],
};
