const { text, label, arrow, ellipse, path } = require('../helpers.cjs');

module.exports = {
  slug: '2-1-subcellular-components',
  unit: 2,
  topic: '2.1',
  title: 'Cell structure: subcellular components',
  objectives: [
    { code: 'SYI-1.D', statement: 'Describe the structure and/or function of subcellular components and organelles.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'A protein on its way out', dx: -67,
      say: `[[cell:12]]This is a cell from your pancreas. [[nuc:12]][[nucl:12]]Its nucleus holds the gene for insulin, the hormone that lowers blood sugar.
        [[out:16]][[outl:16]]Insulin is a protein, and this cell has to build it and ship it out into the blood.
        [[q:18]]Building and shipping a protein takes a whole series of parts inside the cell, each with one job. Let us follow the route.`,
      draw: {
        cell: ellipse(600, 260, 300, 190, { color: 'muted' }),
        nuc: ellipse(520, 250, 90, 70, { color: 'blue', fill: 'blue' }),
        nucl: label(520, 234, 'nucleus', { color: 'blue', size: 24, anchor: 'middle' }),
        out: arrow(860, 260, 1010, 260, { color: 'amber' }),
        outl: label(975, 275, 'insulin out', { color: 'amber', size: 24, anchor: 'middle' }),
        q: text(600, 490, 'Which parts build it, and which ship it?', { anchor: 'middle', color: 'muted', w: 900 }),
      },
    },
    {
      id: 'ribosomes', kind: 'teach', role: 'idea', title: 'Ribosomes', dx: 120,
      say: `[[r0:14]]Proteins are built by ribosomes. A ribosome is made of ribosomal RNA and protein.
        [[r1:16]]Ribosomes are not surrounded by a membrane, and every cell has them, bacteria included.
        [[r2:18]]That is evidence that all living things share a common ancestor, because every cell builds proteins the same way.
        [[r3:14]]Free ribosomes, floating in the cytosol, make proteins that stay inside the cell.
        [[r4:18]]Ribosomes bound to the rough endoplasmic reticulum make proteins that will be secreted, or placed in membranes. Insulin is one of these.`,
      draw: {
        r0: text(80, 60, 'Ribosomes: rRNA + protein, build proteins', { color: 'blue', weight: 700, size: 32 }),
        r1: text(100, 150, 'No membrane. Found in every cell, even bacteria', { size: 28 }),
        r2: label(100, 230, 'Shared by all life: evidence of common ancestry', { color: 'green' }),
        r3: text(100, 320, 'Free ribosomes: proteins that stay in the cell', { size: 28 }),
        r4: text(100, 400, 'Bound to rough ER: proteins to secrete or put in membranes', { size: 28, color: 'amber', w: 820 }),
      },
    },
    {
      id: 'endomembrane', kind: 'teach', role: 'idea', title: 'The endomembrane route', dx: 50,
      say: `[[nuc2:10]][[nl:10]]The insulin gene in the nucleus is copied into a message that heads out to a ribosome.
        [[rer:16]][[rl:16]]The ribosome sits on the rough ER, and feeds the new protein straight inside it, where it folds.
        [[a1:8]][[v1:8]][[vl:8]]A piece of ER buds off as a vesicle, a small membrane bubble carrying the protein.
        [[a2:16]][[golgi:16]][[gl:16]]The vesicle fuses with the Golgi complex, which modifies the protein, for example by adding sugars, then sorts and packages it.
        [[a3:12]][[v2:12]][[a4:12]][[mem:12]][[ml:12]]A new vesicle carries it to the plasma membrane, fuses, and releases the insulin outside the cell.
        [[sum:16]]Together these membranes form the endomembrane system.`,
      draw: {
        nuc2: ellipse(130, 220, 70, 60, { color: 'blue', fill: 'blue' }),
        nl: label(130, 300, 'nucleus', { color: 'blue', size: 22, anchor: 'middle' }),
        rer: path('M240 180 Q260 160 280 180 T320 180 T360 180 M240 220 Q260 200 280 220 T320 220 T360 220 M240 260 Q260 240 280 260 T320 260 T360 260', { color: 'teal', width: 4 }),
        rl: label(300, 300, 'rough ER', { color: 'teal', size: 22, anchor: 'middle' }),
        a1: arrow(375, 220, 425, 220, { color: 'muted', width: 3 }),
        v1: ellipse(450, 220, 18, 18, { color: 'amber', fill: 'amber' }),
        vl: label(450, 300, 'vesicle', { color: 'amber', size: 22, anchor: 'middle' }),
        a2: arrow(475, 220, 525, 220, { color: 'muted', width: 3 }),
        golgi: path('M550 170 Q600 190 650 170 M550 205 Q600 225 650 205 M550 240 Q600 260 650 240 M550 275 Q600 295 650 275', { color: 'pink', width: 5 }),
        gl: label(600, 320, 'Golgi', { color: 'pink', size: 22, anchor: 'middle' }),
        a3: arrow(670, 220, 720, 220, { color: 'muted', width: 3 }),
        v2: ellipse(745, 220, 18, 18, { color: 'amber', fill: 'amber' }),
        a4: arrow(770, 220, 820, 220, { color: 'muted', width: 3 }),
        mem: path('M850 130 L850 310 M850 220 L930 220', { color: 'green', width: 4 }),
        ml: label(850, 330, 'plasma membrane', { color: 'green', size: 22, anchor: 'middle' }),
        sum: text(600, 430, 'Nucleus → rough ER → vesicle → Golgi → vesicle → plasma membrane', { anchor: 'middle', size: 26, w: 1000 }),
      },
    },
    {
      id: 'check-route', kind: 'check', role: 'idea', title: 'Order the route',
      say: `[[c:16]]Which sequence shows the path of a secreted protein, from where it is made to where it leaves the cell?`,
      draw: { c: label(600, 60, 'Path of a secreted protein?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'Ribosome on rough ER → rough ER → vesicle → Golgi → vesicle → plasma membrane' },
          { text: 'Free ribosome → Golgi → rough ER → plasma membrane', misconception: 'Secreted proteins are made by ribosomes on the rough ER, and the ER comes before the Golgi, not after.' },
          { text: 'Nucleus → lysosome → Golgi → plasma membrane', misconception: 'Proteins are not made in the nucleus, and lysosomes break molecules down. They are not on the secretion route.' },
          { text: 'Ribosome on rough ER → smooth ER → mitochondrion → plasma membrane', misconception: 'Mitochondria make ATP. They do not process proteins for secretion. After the rough ER, the protein goes to the Golgi.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[r1:18]]Bound ribosomes feed the protein into the rough ER. Vesicles carry it to the Golgi, then on to the plasma membrane, where it leaves.`,
        draw: { r1: text(600, 40, 'Rough ER ribosome → rough ER → vesicle → Golgi → vesicle → membrane', { color: 'green', anchor: 'middle', size: 26, w: 1000 }) },
      },
    },
    {
      id: 'other-parts', kind: 'teach', role: 'idea', title: 'Smooth ER, lysosomes and vacuoles', dx: 120,
      say: `[[s0:16]]The smooth ER has no ribosomes. It makes lipids, breaks down toxins, and stores calcium ions.
        [[s1:18]]Lysosomes are membrane sacs full of hydrolytic enzymes. They digest worn out organelles, food particles and invaders.
        [[s2:14]]They also help with programmed cell death, called apoptosis.
        [[s3:16]]Vacuoles are membrane sacs for storage, of water, nutrients and waste.
        [[s4:16]]A plant cell has one large central vacuole. It fills with water and pushes on the cell wall, keeping the plant firm.`,
      draw: {
        s0: text(80, 60, 'Smooth ER: makes lipids, detoxifies, stores Ca²⁺', { size: 28, color: 'teal', weight: 700 }),
        s1: text(80, 160, 'Lysosomes: hydrolytic enzymes digest old parts and invaders', { size: 28, color: 'pink', weight: 700, w: 900 }),
        s2: label(100, 250, 'also help with apoptosis', { color: 'muted' }),
        s3: text(80, 340, 'Vacuoles: store water, nutrients and waste', { size: 28, color: 'blue', weight: 700 }),
        s4: label(100, 420, 'plant central vacuole: water pressure keeps the plant firm', { color: 'green' }),
      },
    },
    {
      id: 'energy-organelles', kind: 'teach', role: 'idea', title: 'Mitochondria and chloroplasts',
      say: `[[mo:12]][[mc:12]]A mitochondrion has two membranes. The inner one is folded into ridges called cristae.
        [[ml:16]][[mcl:16]]Cellular respiration happens here, and most of the cell's ATP is made on those folded inner membranes.
        [[co:12]][[cg:12]]A chloroplast also has two membranes, and inside are stacks of flattened sacs called thylakoids.
        [[cl:16]][[cgl:16]]The light reactions of photosynthesis happen on the thylakoid membranes. The fluid around them, the stroma, is where sugars are built.
        [[both:20]]Both organelles have their own DNA and their own ribosomes, a clue that they were once free living bacteria.`,
      draw: {
        mo: ellipse(300, 200, 190, 100, { color: 'amber' }),
        mc: path('M140 200 L170 140 L200 260 L230 140 L260 260 L290 140 L320 260 L350 140 L380 260 L410 140 L440 200', { color: 'amber', width: 3 }),
        ml: label(300, 320, 'mitochondrion', { color: 'amber', size: 26, anchor: 'middle' }),
        mcl: label(300, 365, 'folded cristae: ATP made here', { color: 'muted', size: 22, anchor: 'middle' }),
        co: ellipse(880, 200, 190, 100, { color: 'green' }),
        cg: path('M795 180 L835 180 M795 200 L835 200 M795 220 L835 220 M875 170 L915 170 M875 190 L915 190 M875 210 L915 210 M875 230 L915 230 M955 180 L995 180 M955 200 L995 200 M955 220 L995 220', { color: 'green', width: 12 }),
        cl: label(880, 320, 'chloroplast', { color: 'green', size: 26, anchor: 'middle' }),
        cgl: label(880, 365, 'thylakoid stacks: light reactions', { color: 'muted', size: 22, anchor: 'middle' }),
        both: text(600, 440, 'Both: double membrane, own DNA and ribosomes', { anchor: 'middle', color: 'blue', weight: 700, w: 1000 }),
      },
    },
    {
      id: 'example-fit', kind: 'teach', role: 'example', title: 'Example: structure fits function',
      say: `[[p0:14]][[p1:14]]A pancreatic cell that secretes insulin is packed with rough ER and Golgi, the secretion route.
        [[u0:14]][[u1:14]]A muscle cell, which uses huge amounts of ATP, is packed with mitochondria.
        [[l0:14]][[l1:14]]A leaf cell, built to capture light, holds dozens of chloroplasts.
        [[rule:18]]So you can predict a cell's job from the organelles it has the most of, and the reverse.`,
      draw: {
        p0: label(250, 80, 'Pancreas cell', { size: 28, anchor: 'middle' }),
        p1: text(250, 140, 'lots of rough ER and Golgi', { size: 24, color: 'teal', anchor: 'middle', w: 320 }),
        u0: label(600, 80, 'Muscle cell', { size: 28, anchor: 'middle' }),
        u1: text(600, 140, 'lots of mitochondria', { size: 24, color: 'amber', anchor: 'middle', w: 320 }),
        l0: label(950, 80, 'Leaf cell', { size: 28, anchor: 'middle' }),
        l1: text(950, 140, 'many chloroplasts', { size: 24, color: 'green', anchor: 'middle', w: 320 }),
        rule: label(600, 260, 'Most common organelle → the cell’s main job', { color: 'blue', anchor: 'middle' }),
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: plants and mitochondria', dx: 150,
      say: `[[m0:14]]A common mistake is to think that plant cells have chloroplasts instead of mitochondria.
        [[m1:16]]Plant cells have both. Chloroplasts make sugar from light, and mitochondria break that sugar down to make ATP.
        [[m2:16]]At night, and in roots that never see light, mitochondria are the plant's only source of ATP from respiration.
        [[m3:14]]A second slip is calling ribosomes membrane-bound organelles. They have no membrane at all.`,
      draw: {
        m0: text(80, 60, 'Mistake: "plants have chloroplasts, not mitochondria"', { color: 'red', weight: 700, size: 32, w: 900 }),
        m1: text(100, 160, 'Plant cells have both: chloroplasts make sugar, mitochondria make ATP from it', { size: 28, color: 'green', w: 820 }),
        m2: label(100, 280, 'Roots and night time: respiration only', { color: 'amber' }),
        m3: label(100, 360, 'Ribosomes have no membrane', { color: 'blue' }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'Predict the effect',
      say: `[[w:20]]A drug damages the rough endoplasmic reticulum of a pancreatic cell. Predict the effect on the cell's ability to secrete insulin, and explain why.`,
      draw: {
        w: label(600, 50, 'Rough ER damaged: what happens to insulin secretion?', { size: 30, anchor: 'middle' }),
      },
      answer: {
        mode: 'open',
        via: 'text',
        expected: 'Insulin secretion would drop. Insulin is a secreted protein made by ribosomes bound to the rough ER, which feed it into the ER to fold. With the rough ER damaged, insulin cannot be made and moved into the endomembrane system, so it never reaches the Golgi or the vesicles that carry it to the plasma membrane for release.',
        criteria: [
          'Predicts that insulin secretion decreases (or stops)',
          'Explains that secreted proteins such as insulin are made by ribosomes on the rough ER and enter the ER',
          'Connects this to the rest of the route: without the rough ER step the protein does not reach the Golgi and vesicles for release',
        ],
      },
      reveal: {
        say: `[[v1:14]]Secretion would drop. Insulin is made by ribosomes on the rough ER, and enters the ER to fold.
          [[v2:16]]Without that first step, it never reaches the Golgi or the vesicles that carry it out of the cell.`,
        draw: {
          v1: label(600, 40, 'Less insulin is made and enters the ER', { color: 'red', anchor: 'middle' }),
          v2: label(600, 110, 'So none reaches the Golgi or the vesicles', { color: 'muted', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', kind: 'teach', role: 'exam-tip', title: 'AP exam tip', dx: 150,
      say: `[[x0:16]]Read the task verb. Describe means say what the structure does. Explain means say how its structure lets it do that.
        [[x1:18]]For example, the folded cristae give the inner membrane a large surface area, so it can hold more of the proteins that make ATP.
        [[x2:16]]The stacked thylakoids do the same for the light reactions. More membrane means more reactions at once.
        [[x3:12]]Structure, then how it helps the function. That pairing earns the point.`,
      draw: {
        x0: text(80, 60, 'AP exam: describe vs explain', { color: 'amber', weight: 700, size: 34 }),
        x1: text(100, 150, 'Cristae fold the inner membrane: more surface area, more ATP-making proteins', { size: 28, w: 820 }),
        x2: text(100, 270, 'Thylakoid stacks: more membrane for the light reactions', { size: 28, w: 820 }),
        x3: label(100, 360, 'Structure → how it helps the function', { color: 'green' }),
      },
    },
    {
      id: 'check-cristae', kind: 'check', role: 'idea', title: 'Why fold?',
      say: `[[k:16]]What is the main advantage of the inner mitochondrial membrane being folded into cristae?`,
      draw: { k: label(600, 60, 'Why is the inner membrane folded?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'It increases the surface area available for the reactions that make ATP' },
          { text: 'It gives the mitochondrion room to store its DNA', misconception: 'Mitochondrial DNA sits in the inner space, the matrix. The folds are about membrane surface, not storage.' },
          { text: 'It lets the mitochondrion make ribosomes for the cell', misconception: 'Mitochondria have their own ribosomes, but the cristae are not where ribosomes for the cell are made.' },
          { text: 'It helps the mitochondrion digest worn out organelles', misconception: 'Digesting old organelles is the job of lysosomes, not mitochondria.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[t1:16]]More folds mean more membrane, and more membrane holds more of the proteins that make ATP.`,
        draw: { t1: label(600, 40, 'More folds → more membrane → more ATP made', { color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap', dx: 120,
      say: `[[s1:14]]Ribosomes build proteins in every cell. Bound ones make proteins for secretion.
        [[s2:16]]Secreted proteins travel from the rough ER, by vesicle, to the Golgi, and then out through the plasma membrane.
        [[s3:16]]Smooth ER makes lipids, lysosomes digest, and vacuoles store.
        [[s4:16]]Mitochondria and chloroplasts use folded membranes for surface area. Plant cells have both.`,
      draw: {
        s1: text(80, 60, 'Ribosomes: proteins. Bound ones: for secretion', { size: 28 }),
        s2: text(80, 150, 'Rough ER → vesicle → Golgi → vesicle → membrane', { size: 28, color: 'teal', weight: 700 }),
        s3: text(80, 240, 'Smooth ER: lipids. Lysosomes: digest. Vacuoles: store', { size: 28 }),
        s4: text(80, 330, 'Mitochondria and chloroplasts: folded membranes, more surface area', { size: 28, color: 'green', weight: 700, w: 900 }),
      },
    },
  ],
};
