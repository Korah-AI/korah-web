const {hydration,iceNetwork,thermal,ring}=require('../biology-illustrations.cjs');
const sodiumShell=hydration(330,false),chlorideShell=hydration(870,true);
const lattice=iceNetwork();
const {strider} = require('../pond-art.cjs');
const { text, label, arrow, rect, ellipse, path } = require('../helpers.cjs');

// Unit 1 follows one pond (see ../../BIOLOGY-UNIT-1.md). This lesson sets it up:
// a water strider on the surface, water that warms slowly, ice on top in winter,
// and pond water that carries dissolved ions, which 1.2 picks up.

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
  return path(parts.join(' '), { color: 'teal', width: 5 });
}
// The gap between a hydrogen and an oxygen, edge to edge.
function gap(h, o) {
  const d = Math.hypot(o[0] - h[0], o[1] - h[1]), ux = (o[0] - h[0]) / d, uy = (o[1] - h[1]) / d;
  return [[h[0] + ux * (RH + 4), h[1] + uy * (RH + 4)], [o[0] - ux * (RO + 4), o[1] - uy * (RO + 4)]];
}
// Molecules drawn as round blobs: a short thick stroke per molecule.
const blobs = pts => pts.map(([x,y]) => ring(x,y,12)).join(' ');

// One molecule, then a neighbour off each hydrogen, oxygen first.
const m1 = water('w1', 360, 150);
const m2 = water('w2', 554, 301, -52);
const m3 = water('w3', 166, 301, 52);

// The surface close-up: a top row and three rows underneath.
const COLS = [360, 440, 520, 600, 680, 760, 840];
const inner = [290, 360, 430].flatMap(y => COLS.map(x => [x, y]));
const top = COLS.map(x => [x, 220]);

module.exports = {
  slug: '1-1-water-and-hydrogen-bonding',
  unit: 1,
  topic: '1.1',
  title: 'Structure of water and hydrogen bonding',
  objectives: [
    { code: '1.1.A', statement: 'Explain how the properties of water that result from its polarity and hydrogen bonding affect its biological function.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'Three strange things about a pond',
      say: `[[water:5]][[indent:6]]Picture a pond on a summer afternoon. [[backlegs:8]][[midlegs:9]][[forelegs:9]][[abdomen:10]][[thorax:10]][[wing:10]][[stripe:10]][[head:10]][[eyes:10]][[glint:10]][[feelers:11]]There's a water strider [[stridername:6]][[namearrow:7]]standing right on top of the water.
        [[q1:12]]It isn't floating the way a leaf floats. [[ripple:7]][[foot:9]][[footarrow:10]]Its legs press little dents into the surface, and the surface holds.
        [[q2:14]]The air above the pond is hot, but the water stays cool for hours.
        [[q3:14]]And in January, the pond freezes from the top down, while the fish keep swimming underneath.
        [[q4:14]]Three strange behaviours. All of them come from the shape of one small molecule.`,
      draw: {
        ...strider,
        q1: text(600, 535, 'A water strider stands on the surface', { anchor: 'middle', color: 'teal' }),
        q2: text(600, 595, 'The air heats up fast, but the pond stays cool', { anchor: 'middle', color: 'amber' }),
        q3: text(600, 655, 'In winter, ice forms on top and fish survive below', { anchor: 'middle', color: 'blue' }),
        q4: label(600, 730, 'Why? The shape of one molecule.', { focus:true, anchor: 'middle', color: 'green', size: 30 }),
      },
    },
    {
      id: 'polarity', kind: 'teach', role: 'idea', title: 'A polar molecule',
      say: `${m1.mk(16)}Here's one water molecule. Oxygen sits in the middle, joined to two hydrogens by covalent bonds, which means the atoms share electrons.
        [[e1:18]]But they don't share them equally. Oxygen is more electronegative, so it pulls those shared electrons in closer to itself.
        [[dm:12]]That leaves the oxygen end slightly negative, [[dp1:6]][[dp2:6]]and each hydrogen slightly positive.
        [[e2:29]]We call bonds like these polar covalent bonds. And because the molecule is bent, the two bond dipoles don't cancel. Water is electrically neutral overall, but it has a positive end and a negative end. That's polarity.
        [[>w1-o]]If that feels odd, try this. Put a finger on [[>dm]]the oxygen. That's the slightly negative end. [[>e2]]Now look at the whole molecule. Still neutral. Those two ideas fit together.`,
      draw: {
        ...m1.els,
        e1: text(720, 90, 'Oxygen pulls shared electrons closer', { focus:true, size: 26, w: 440 }),
        dm: label(360, 56, 'δ−', { focus:true, color: 'red', size: 30, anchor: 'middle' }),
        dp1: label(m1.h1[0] - 58, m1.h1[1] - 20, 'δ+', { color: 'blue', size: 30, anchor: 'middle' }),
        dp2: label(m1.h2[0] + 58, m1.h2[1] - 20, 'δ+', { color: 'blue', size: 30, anchor: 'middle' }),
        e2: text(720, 200, 'Polar covalent bonds, bent shape: a polar molecule', { size: 26, color: 'green', w: 440 }),
      },
    },
    {
      id: 'hydrogen-bonds', kind: 'teach', role: 'idea', title: 'Hydrogen bonds', keep: true,
      say: `${m2.mk(14)}Now bring in a neighbour. Its slightly negative oxygen is drawn toward one of our slightly positive hydrogens.
        [[hb1:14]]That attraction, between two separate molecules, is a hydrogen bond. It's much weaker than a covalent bond.
        ${m3.mk(10)}[[hb2:10]]Each water molecule can hydrogen bond with up to four neighbours.
        [[hl:20]]In liquid water, these bonds are constantly breaking and re-forming. Keep that shifting network in mind, because every property in this lesson comes from it.
        [[hw:14]]Hydrogen bonds also form within big biological molecules, like DNA and proteins. You'll meet them there later in this unit.`,
      draw: {
        ...m2.els,
        hb1: dotted(...gap(m1.h2, m2.o)),
        ...m3.els,
        hb2: dotted(...gap(m1.h1, m3.o)),
        hl: text(720, 300, 'Hydrogen bond: the δ+ H of one molecule attracts the δ− O of another. These weak bonds break and re-form.', { size: 26, color: 'teal', w: 440 }),
        hw: text(720, 470, 'They also form within DNA and proteins', { size: 26, color: 'muted', w: 440 }),
      },
    },
    {
      id: 'check-hbond', kind: 'check', role: 'idea', title: 'Name the bond',
      say: `[[c:12]]Which of these correctly describes a hydrogen bond in water?`,
      draw: { c: label(600, 60, 'What is a hydrogen bond in water?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'An attraction between a slightly positive hydrogen of one molecule and the slightly negative oxygen of another' },
          { text: 'The covalent bond between oxygen and hydrogen inside one water molecule', misconception: 'That bond shares electrons and holds one molecule together. A hydrogen bond is the weaker pull between separate molecules. Which atoms on two different molecules attract?' },
          { text: 'A bond in which two hydrogen atoms share electrons with each other', misconception: 'In water, each hydrogen is bonded to an oxygen, never to another hydrogen. Look at which end of a neighbour a hydrogen is drawn toward.' },
          { text: 'An ionic bond formed when oxygen takes an electron from hydrogen', misconception: 'Oxygen pulls the shared electrons closer, but it does not take them. The charges are only partial, which is why we write δ+ and δ−.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[r1:16]]A hydrogen bond is an attraction between molecules: the slightly positive hydrogen of one, and the slightly negative oxygen of another.
          [[r2:12]]The covalent bonds are the ones inside each molecule. Those stay put.`,
        draw: {
          r1: label(600, 40, 'Hydrogen bond: between molecules (δ+ H to δ− O)', { color: 'green', anchor: 'middle' }),
          r2: label(600, 120, 'Covalent bond: inside one molecule', { color: 'muted', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'surface', kind: 'teach', role: 'idea', title: 'How the surface holds a strider',
      say: `[[pond:8]][[mol:8]]Let's zoom in on the top of the pond. Down in the water, every molecule is surrounded by neighbours.
        [[surfm:12]][[boundary:10]][[air:10]]But the molecules right at the surface have no water above them.
        [[pa1:6]][[pa2:6]][[pa3:6]]So their hydrogen bonds pull them down and sideways, toward the neighbours they do have.
        [[note1:14]]That pulls the top layer tight, a bit like the skin on a drum.
        [[term:18]]That's surface tension. Water molecules sticking to each other is called cohesion, and surface tension is cohesion at the surface.
        [[stri:16]]A water strider's legs are covered in water-repellent hairs, so they press on that skin instead of breaking through it.`,
      draw: {
        pond: rect(300, 190, 600, 280, { color: 'blue', fill:'blue', r: 8 }),
        mol: path(blobs(inner), { color:'blue',fill:'blue',width:3 }),
        boundary:path('M300 187 Q340 180 380 187 T460 187 T540 187 T620 187 T700 187 T780 187 T860 187 L900 188',{color:'blue',width:3}),
        air:label(600,126,'Air above the pond',{anchor:'middle',color:'muted'}),
        surfm: path(blobs(top), { color:'amber',fill:'amber',width:3 }),
        pa1: arrow(600, 234, 600, 272, { color: 'amber', width: 3 }),
        pa2: arrow(586, 220, 546, 220, { color: 'amber', width: 3 }),
        pa3: arrow(614, 220, 654, 220, { color: 'amber', width: 3 }),
        note1: text(600, 500, 'Surface molecules experience a net inward attraction', { anchor: 'middle', size: 26 }),
        term: label(600, 570, 'Surface tension = cohesion at the surface', { anchor: 'middle', color: 'green' }),
        stri: text(600, 640, 'Water-repellent legs press on the surface without breaking it', { anchor: 'middle', size: 26, color: 'teal' }),
      },
    },
    {
      id: 'cohesion', kind: 'teach', role: 'example', title:  'Example: water climbing a cattail',
      say: `[[plant:9]][[head:9]][[lens:12]]Now look at a cattail growing at the edge of the pond. [[tube:12]][[sap:12]]Inside its stem are xylem vessels, narrow tubes running from the roots to the leaves.
        [[chain:16]]The water in each tube is hydrogen bonded into one continuous column. That's cohesion again.
        [[coh:12]]Water also hydrogen bonds to the polar walls of the tube.
        [[wall:10]][[adh:14]]Sticking to a different substance is called adhesion, and it helps the column hold on as it climbs.
        [[evap:10]][[evl:10]]Up at the leaf, water evaporates out through tiny pores. That's transpiration.
        [[pull:20]]As each molecule leaves, cohesion tugs the next one up behind it, all the way down to the roots. No pump required.`,
      draw: {
        plant: path('M225 520 C218 373 217 248 205 157 M214 520 Q129 359 149 225 Q175 363 221 484 Q242 328 325 244 Q266 365 230 520 Z M156 523 q76 -8 132 0 M200 554 q44 -5 99 0 M203 112 L201 78',{color:'green',fill:'green',width:5}),
        head: path('M189 122 q10 -18 25 -4 l6 84 q-11 24 -25 4 Z',{color:'ink',paint:'bronze',fill:'amber',width:3}),
        lens: path('M254 355 a36 36 0 1 0 -72 0 a36 36 0 1 0 72 0 M241 327 L391 126 M241 382 L391 553',{color:'muted',width:2}),
        sap: rect(404,126,112,432,{color:'blue',fill:'blue',width:1}),
        tube: path('M400 120 L400 560 M520 120 L520 560', { color: 'green', width: 5 }),
        chain: path(Array.from({length:7},(_,i)=>`M440 ${530-62*i} a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0`+(i<6?' m20 -24 v-4 m0 -6 v-4':'')).join(' '), { color: 'blue', width: 3,fill:'blue' }),
        coh: label(570, 300, 'cohesion: water to water', { color: 'blue', size: 26 }),
        wall: path('M481 406 h6 m6 0 h6 m6 0 h6 M481 344 h6 m6 0 h6 m6 0 h6 M481 282 h6 m6 0 h6 m6 0 h6',{color:'teal',width:4}),
        adh: label(570, 380, 'adhesion: water to the tube walls', { color: 'teal', size: 26 }),
        evap: arrow(460, 120, 460, 40, { color: 'amber' }),
        evl: label(510, 50, 'transpiration: evaporation at the leaf', { color: 'amber', size: 26 }),
        pull: label(570, 220, 'each molecule pulls up the next', { color: 'green', size: 26 }),
      },
    },
    {
      id: 'heat', kind: 'teach', role: 'idea', title: 'Why the pond stays cool', dx: 55,
      say: `[[sun:10]][[pondheat:10]][[h0:12]]Back to that hot afternoon. Why does the pond warm up so slowly?
        [[h1:18]]As water warms, its molecules move faster, and some of the energy also goes into disrupting hydrogen bonds.
        [[h2:16]]So water has a high specific heat. It soaks up a lot of energy for a small rise in temperature.
        [[h3:18]]That keeps the pond steady for the things living in it, and it keeps your body temperature steady too, since you're mostly water.
        [[skin:14]][[sweat:14]][[h4:14]]Water also has a high heat of vaporization. To evaporate, a molecule has to break free of all its hydrogen bonds.
        [[steam:13]][[h5:18]]Think about the last time you went for a run. Where does the energy to evaporate your sweat come from? Your skin. That's evaporative cooling.`,
      draw: {
        ...thermal,
        h0: text(80, 50, 'High specific heat', { color: 'amber', weight: 700, size: 34 }),
        h1: text(100, 125, 'Energy disrupts hydrogen bonds as molecules speed up', { size: 26, w: 655 }),
        h2: label(100, 215, 'Lots of energy, small temperature change', { color: 'blue' }),
        h3: label(100, 285, 'Steady pond, steady body temperature', { color: 'green' }),
        h4: text(80, 385, 'High heat of vaporization', { color: 'amber', weight: 700, size: 34 }),
        h5: text(100, 460, 'Evaporating sweat takes heat from your skin: evaporative cooling', { size: 26, color: 'blue', w: 655 }),
      },
    },
    {
      id: 'check-humid', kind: 'check', role: 'idea', title: 'Now you explain: a humid run',
      say: `[[hq:14]]Now, you explain. On a humid day, sweating doesn't cool you down nearly as well. [[hq2:6]]Why not?`,
      draw: {
        hq: label(600, 50, 'Why does sweat cool you less on a humid day?', { size: 32, anchor: 'middle' }),
        hq2: label(600, 125, 'Use evaporation and energy in your answer', { color: 'amber', anchor: 'middle', size: 26 }),
      },
      answer: {
        mode: 'open',
        via: 'text',
        expected: 'Sweat cools you only when it evaporates: each evaporating water molecule must break its hydrogen bonds, which takes a lot of energy (high heat of vaporization), and that energy comes from your skin. Humid air already holds a lot of water vapour, so sweat evaporates more slowly. Less evaporation means less heat is carried away, so you cool down less and the sweat just drips off. Equivalent wording such as "the air is already saturated" or "less net evaporation" is fine.',
        criteria: [
          'States that cooling happens when sweat evaporates, because evaporation absorbs heat from the skin (high heat of vaporization or breaking hydrogen bonds)',
          'States that humid air already contains a lot of water vapour, so sweat evaporates more slowly or less',
          'Concludes that less evaporation removes less heat, so the body cools less',
        ],
      },
      reveal: {
        say: `[[u1:16]]Sweat only cools you as it evaporates, and every evaporating molecule carries heat away from your skin.
          [[u2:14]]Humid air is already full of water vapour, so your sweat evaporates much more slowly.
          [[u3:12]]Less evaporation, less heat removed. The sweat just sits there or drips off.`,
        draw: {
          u1: label(600, 40, 'Cooling comes from evaporation', { color: 'blue', anchor: 'middle' }),
          u2: label(600, 110, 'Humid air: sweat evaporates slowly', { color: 'amber', anchor: 'middle' }),
          u3: label(600, 180, 'Less evaporation, less heat removed', { color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'ice', kind: 'teach', role: 'idea', title: 'Why the pond freezes from the top',
      say: `[[liq:14]][[liqd:14]][[liql:14]]Now it's January. In liquid water, hydrogen bonds keep breaking, so the molecules can crowd close together.
        [[sol:16]][[sold:16]][[latticepoints:17]][[soll:16]]As water freezes, each molecule locks into four steady hydrogen bonds, and those hold the molecules further apart.
        [[den:12]]So ice is less dense than liquid water. It floats.
        [[life:18]]A floating sheet of ice insulates the water underneath. The pond freezes from the top down, and the fish make it through the winter.`,
      draw: {
        liq: rect(140, 80, 360, 300, { color: 'blue' }),
        liqd: path('M200 140 L206 140 M260 170 L266 170 M320 130 L326 130 M380 160 L386 160 M440 140 L446 140 M220 220 L226 220 M290 240 L296 240 M350 210 L356 210 M420 230 L426 230 M190 300 L196 300 M250 320 L256 320 M310 290 L316 290 M380 330 L386 330 M450 300 L456 300 M230 270 L236 270 M410 280 L416 280', { color: 'blue', width: 18 }),
        liql: label(320, 395, 'liquid: packed close', { color: 'blue', size: 24, anchor: 'middle' }),
        sol: rect(700, 80, 360, 300, { color: 'teal' }),
        sold:lattice[0], latticepoints:lattice[1],
        soll: label(880, 395, 'ice: open lattice', { color: 'teal', size: 24, anchor: 'middle' }),
        den: text(600, 460, 'Hydrogen bonds hold ice molecules apart: less dense, so it floats', { anchor: 'middle', size: 26, w: 900 }),
        life: label(600, 540, 'Ice on top insulates the water below', { color: 'green', anchor: 'middle' }),
      },
    },
    {
      id: 'solvent', kind: 'teach', role: 'idea', title: 'What else is in the pond?',
      say: `[[na:12]][[nal:12]]Pond water is never just water. Drop in some salt and it splits into positive sodium ions
        [[cl:8]][[cll:8]]and negative chloride ions.
        [[nao:14]][[naoxygen:14]][[nahydrogen:14]][[nadots:14]]Water molecules turn their slightly negative oxygens toward each sodium ion,
        [[clh:12]][[cloxygen:12]][[clhydrogen:12]][[cldots:12]]and their slightly positive hydrogens toward each chloride.
        [[shell:18]]These shells of water pull the ions apart and keep them dissolved. Water dissolves ions and polar molecules this way.
        [[pond2:20]]So the pond is also carrying dissolved ions that rain and soil washed in, like nitrate and phosphate. Hold on to those two. They matter next lesson.`,
      draw: {
        na: ellipse(330, 250, 46, 46, { color: 'pink', fill: 'pink' }),
        nal: label(330, 233, 'Na⁺', { color: 'pink', size: 24, anchor: 'middle' }),
        cl: ellipse(870, 250, 56, 56, { color: 'green', fill: 'green' }),
        cll: label(870, 233, 'Cl⁻', { color: 'green', size: 24, anchor: 'middle' }),
        nao:sodiumShell[0], naoxygen:sodiumShell[1], nahydrogen:sodiumShell[2], nadots:sodiumShell[3],
        clh:chlorideShell[0], cloxygen:chlorideShell[1], clhydrogen:chlorideShell[2], cldots:chlorideShell[3],
        shell: text(600, 430, 'Water shells: δ− O faces Na⁺, δ+ H faces Cl⁻', { anchor: 'middle', size: 28, w: 900 }),
        pond2: label(600, 515, 'Pond water carries nitrate and phosphate ions', { color: 'amber', anchor: 'middle' }),
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: which bonds break?', dx: 150,
      say: `[[m0:14]]Here's a mistake I see all the time: saying that boiling water breaks its covalent bonds.
        [[m1:16]]It's an easy slip, because something clearly breaks apart. But steam is still made of whole water molecules.
        [[m2:16]]What boiling and evaporating break are the hydrogen bonds between molecules, so each molecule can escape as a gas.
        [[m3:14]]So on the exam, say hydrogen bonds between water molecules, not bonds inside them.`,
      draw: {
        m0: text(140, 60, 'Mistake: "boiling breaks covalent bonds"', { color: 'red', weight: 700, size: 34 }),
        m1: text(160, 160, 'Steam is still H₂O: the covalent bonds stay intact', { size: 28, color: 'green' }),
        m2: text(160, 250, 'Boiling breaks hydrogen bonds between molecules', { size: 28, color: 'blue' }),
        m3: label(160, 350, 'Say: between molecules, not inside them', { color: 'amber' }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'Explain water transport',
      say: `[[w:16]]Back to the cattail. Explain how hydrogen bonding lets water travel from its roots up to its leaves.
        [[w2:10]]Name the properties involved, and what drives the movement.`,
      draw: {
        w: label(600, 50, 'How does hydrogen bonding move water up a plant?', { size: 32, anchor: 'middle' }),
        w2: label(600, 130, 'Name the properties and what drives it', { color: 'amber', anchor: 'middle' }),
      },
      answer: {
        mode: 'open',
        via: 'text',
        expected: 'Water evaporates from the leaves (transpiration). Because water molecules are hydrogen bonded to each other (cohesion), the column of water in the xylem is pulled up as molecules leave. Water also hydrogen bonds to the polar walls of the xylem (adhesion), which helps it rise against gravity. Describing the column as "pulled" or "tugged" by evaporation, or naming tension in the column, is equivalent.',
        criteria: [
          'Describes cohesion: hydrogen bonds between water molecules hold the water column together',
          'Describes adhesion: water hydrogen bonds to the polar walls of the xylem',
          'Identifies evaporation from leaves (transpiration) as what pulls the column up',
        ],
      },
      reveal: {
        say: `[[v1:12]]Evaporation from the leaves, transpiration, pulls on the water column.
          [[v2:16]]Cohesion, the hydrogen bonds between water molecules, keeps the column from snapping, so the pull reaches the roots.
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
      say: `[[x0:12]]When you're asked how a property of water helps an organism, try this three-part explanation.
        [[x1:12]]First, name the property, like cohesion or high specific heat.
        [[x2:12]]Second, link it to its cause, hydrogen bonding or polarity.
        [[x3:16]]Third, give the biological effect, like water reaching the leaves, or a body temperature that stays steady.
        [[x4:12]]That middle step is what connects the chemistry to the biology.`,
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
      say: `[[k:18]]Over one sunny afternoon, the air above the pond warms by ten degrees, but the pond itself warms by only two. Which property explains that?`,
      draw: { k: label(600, 60, 'Air +10 °C, pond +2 °C. Which property?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'High specific heat: water absorbs a lot of energy with only a small rise in temperature' },
          { text: 'Cohesion: water molecules stick together at the surface', misconception: 'Cohesion explains surface tension and the water column in a plant. This question is about how much energy it takes to change water’s temperature.' },
          { text: 'Ice is less dense than liquid water', misconception: 'Floating ice matters in winter. On a summer afternoon there is no ice. What happens to the energy the pond absorbs?' },
          { text: 'Adhesion: water sticks to the mud at the bottom of the pond', misconception: 'Adhesion is water sticking to other surfaces. It says nothing about how much heat water can soak up.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[t1:20]]Much of the sun's energy goes into breaking hydrogen bonds rather than speeding the molecules up, so the pond's temperature barely moves. That's high specific heat.`,
        draw: { t1: label(600, 40, 'High specific heat: the pond buffers temperature', { color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap, and a question about the pond', dx: 120,
      say: `[[s1:14]]Oxygen pulls electrons harder than hydrogen, and the molecule is bent, so water is polar.
        [[s2:14]]A slightly positive hydrogen attracts a neighbour's slightly negative oxygen. That's a hydrogen bond.
        [[s3:18]]Hydrogen bonds give water cohesion, adhesion, surface tension, a high specific heat, and a high heat of vaporization.
        [[s4:20]]Now, the pond is full of life: duckweed floating on top, algae, the strider. Every one of them is building new molecules all the time.
        [[s5:14]]So what are those molecules made of, and where does a pond plant get the atoms?`,
      draw: {
        s1: text(80, 60, 'Polar: O is δ−, each H is δ+, and the molecule is bent', { size: 28 }),
        s2: text(80, 150, 'Hydrogen bonds: δ+ H to δ− O of another molecule', { size: 28, color: 'amber', weight: 700 }),
        s3: text(80, 240, 'Cohesion, adhesion, surface tension, high specific heat, high heat of vaporization', { size: 28, color: 'blue', w: 820 }),
        s4: text(80, 360, 'The pond is full of life, building new molecules', { size: 28, color: 'green' }),
        s5: label(80, 450, 'Next: which atoms does a pond plant need?', { color: 'teal' }),
      },
    },
  ],
};
