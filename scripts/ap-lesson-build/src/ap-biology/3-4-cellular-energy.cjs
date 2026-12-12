const { text, label, math, arrow, rect, ellipse, line, path, axes, curve } = require('../helpers.cjs');

// Free energy along a reaction: from a to b, over a hump (the activation energy).
const step = x => 1 / (1 + Math.exp(-(x - 5) * 1.5));
const reaction = (a, b) => x => a + (b - a) * step(x) + 3.5 * Math.exp(-((x - 5) ** 2) / 1.2);

module.exports = {
  slug: '3-4-cellular-energy',
  unit: 3,
  topic: '3.4',
  title: 'Cellular energy',
  objectives: [
    { code: 'ENE-1.H', statement: 'Describe the role of energy in living organisms.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'Why you need energy while you sleep',
      say: `[[cell:14]][[celll:14]]Even while you sleep, every one of your cells is spending energy, every second.
        [[in:14]][[inl:14]]Energy comes in, as food for you, or as light for a plant.
        [[out:14]][[outl:14]]And energy leaves, mostly as heat.
        [[q:20]]Why can a cell never stop? Because staying organised is itself a job, and it is one that never finishes.`,
      draw: {
        cell: rect(450, 150, 300, 180, { color: 'teal', fill: 'teal' }),
        celll: label(600, 222, 'cell: highly ordered', { color: 'teal', size: 26, anchor: 'middle' }),
        in: arrow(200, 240, 430, 240, { color: 'green' }),
        inl: label(315, 180, 'energy in', { color: 'green', size: 26, anchor: 'middle' }),
        out: arrow(770, 240, 1000, 240, { color: 'red' }),
        outl: label(885, 180, 'heat out', { color: 'red', size: 26, anchor: 'middle' }),
        q: text(600, 400, 'Staying organised takes a constant supply of energy', { anchor: 'middle', color: 'muted', w: 900 }),
      },
    },
    {
      id: 'order', kind: 'teach', role: 'idea', title: 'Order costs energy', dx: 120,
      say: `[[o0:16]]The second law of thermodynamics says that in any energy transfer, the total disorder, or entropy, of the universe increases.
        [[o1:16]]Living things are highly ordered. Think of a membrane, a folded protein, or a strand of DNA.
        [[o2:20]]Life does not break the second law. Cells stay ordered by taking in a constant supply of energy, and releasing heat and disorder to their surroundings.
        [[o3:14]]To keep that order and power its work, a cell's energy input must be greater than its energy loss.
        [[o4:14]]If the energy flow stops, order is lost, and the cell dies.`,
      draw: {
        o0: text(80, 60, 'Second law: total entropy always increases', { color: 'blue', weight: 700, size: 32 }),
        o1: text(100, 150, 'Cells are highly ordered: membranes, proteins, DNA', { size: 28 }),
        o2: text(100, 230, 'They stay ordered by taking in energy and releasing heat and disorder', { size: 28, color: 'green', w: 820 }),
        o3: math(100, 350, '\\text{energy in}>\\text{energy lost}', { size: 32, color: 'amber' }),
        o4: label(100, 440, 'Energy flow stops → order is lost → the cell dies', { color: 'red' }),
      },
    },
    {
      id: 'reactions', kind: 'teach', role: 'idea', title: 'Releasing and storing energy',
      say: `[[ax1:10]][[c1:10]]Reactions either release energy or need it. Here, the reactants start high and the products end lower.
        [[d1:14]][[l1:14]]Energy is released, so the change in free energy, delta G, is negative. That is an exergonic reaction, like breaking down glucose.
        [[ax2:10]][[c2:10]]Here the products end higher than the reactants.
        [[d2:14]][[l2:14]]Energy must be put in, so delta G is positive. That is an endergonic reaction, like building a protein from amino acids.
        [[hump:20]]Both have a hump to get over first, the activation energy. Enzymes lower that hump, but they do not change delta G.`,
      draw: {
        ax1: axes(120, 80, 380, 300, [0, 10], [0, 10], { ylabel: 'G' }),
        c1: curve('ax1', reaction(7, 3), { from: 0, to: 10, color: 'blue' }),
        d1: arrow(9.2, 7, 9.2, 3.4, { on: 'ax1', color: 'red', width: 3 }),
        l1: label(310, 410, 'exergonic: ΔG < 0, releases energy', { color: 'red', size: 24, anchor: 'middle' }),
        ax2: axes(700, 80, 380, 300, [0, 10], [0, 10], { ylabel: 'G' }),
        c2: curve('ax2', reaction(3, 7), { from: 0, to: 10, color: 'blue' }),
        d2: arrow(9.2, 3, 9.2, 6.6, { on: 'ax2', color: 'green', width: 3 }),
        l2: label(890, 410, 'endergonic: ΔG > 0, needs energy', { color: 'green', size: 24, anchor: 'middle' }),
        hump: text(600, 480, 'Enzymes lower the hump (activation energy), not ΔG', { anchor: 'middle', color: 'muted', w: 1000 }),
      },
    },
    {
      id: 'check-ender', kind: 'check', role: 'idea', title: 'Which needs energy?',
      say: `[[c:12]]Which of these processes is endergonic?`,
      draw: { c: label(600, 60, 'Which process is endergonic (ΔG > 0)?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'Joining amino acids into a protein' },
          { text: 'Breaking glucose down into carbon dioxide and water', misconception: 'Breaking glucose down releases energy, so it is exergonic. That released energy is what cells capture as ATP.' },
          { text: 'Hydrolysis of ATP into ADP and phosphate', misconception: 'ATP hydrolysis releases energy, ΔG is about −7.3 kcal/mol. That is why cells use it to power other reactions.' },
          { text: 'A solute diffusing from high to low concentration', misconception: 'Moving down a concentration gradient happens on its own and releases free energy. Moving against it would need energy.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[r1:18]]Building a large, ordered molecule from small pieces needs an input of energy, so making a protein is endergonic. The other three release energy.`,
        draw: { r1: label(600, 40, 'Building big ordered molecules needs energy: ΔG > 0', { color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'atp', kind: 'teach', role: 'idea', title: 'ATP, the energy currency',
      say: `[[ad:12]][[adl:12]][[rib:12]][[ribl:12]]ATP is adenosine triphosphate: the base adenine, the sugar ribose,
        [[b1:12]][[p1:12]][[p1l:12]][[p2:12]][[p2l:12]][[p3:12]][[p3l:12]]and a chain of three phosphate groups.
        [[hy:18]][[hyl:18]][[prod:18]]Hydrolysis removes the last phosphate, giving ADP and inorganic phosphate, and releases energy.
        [[dg:16]]The change in free energy is about negative seven point three kilocalories per mole.
        [[why:20]]The products are more stable than ATP, because the three negative phosphates crowded together repel each other. That is where the released energy comes from.`,
      draw: {
        ad: rect(130, 200, 130, 70, { color: 'blue', fill: 'blue' }),
        adl: label(195, 220, 'adenine', { color: 'blue', size: 22, anchor: 'middle' }),
        rib: path('M290 210 L340 185 L390 210 L375 265 L305 265 Z', { color: 'amber', fill: 'amber' }),
        ribl: label(340, 280, 'ribose', { color: 'amber', size: 22, anchor: 'middle' }),
        b1: path('M260 235 L292 235 M390 230 L428 230 M484 230 L508 230 M564 230 L588 230', { color: 'muted', width: 4 }),
        p1: ellipse(456, 230, 28, 28, { color: 'pink', fill: 'pink' }),
        p1l: label(456, 215, 'P', { color: 'pink', size: 22, anchor: 'middle' }),
        p2: ellipse(536, 230, 28, 28, { color: 'pink', fill: 'pink' }),
        p2l: label(536, 215, 'P', { color: 'pink', size: 22, anchor: 'middle' }),
        p3: ellipse(616, 230, 28, 28, { color: 'red', fill: 'red' }),
        p3l: label(616, 215, 'P', { color: 'red', size: 22, anchor: 'middle' }),
        hy: arrow(670, 230, 790, 230, { color: 'green' }),
        hyl: label(730, 170, 'hydrolysis', { color: 'green', size: 22, anchor: 'middle' }),
        prod: text(810, 212, 'ADP + Pᵢ + energy', { size: 28, color: 'green', w: 380 }),
        dg: math(600, 340, '\\Delta G\\approx-7.3\\text{ kcal/mol}', { size: 34, anchor: 'middle' }),
        why: text(600, 440, 'Products are more stable: the crowded negative phosphates repel', { anchor: 'middle', size: 26, color: 'muted', w: 1000 }),
      },
    },
    {
      id: 'example-coupling', kind: 'teach', role: 'example', title: 'Worked example: coupling reactions',
      say: `[[e0:24]]Cells make the amino acid glutamine by joining glutamate and ammonia. On its own, that reaction has a delta G of positive three point four. It will not go.
        [[e1:18]]ATP hydrolysis has a delta G of negative seven point three. The cell couples the two, usually by moving a phosphate from ATP onto glutamate.
        [[e2:20]]The overall delta G is the sum. Three point four plus negative seven point three is negative three point nine.
        [[e3:16]]The combined process is exergonic, so it goes. The energy released by one reaction drives the other.`,
      draw: {
        e0: math(600, 40, '\\text{glutamate}+\\text{NH}_3\\to\\text{glutamine}\\qquad\\Delta G=+3.4', { size: 32, anchor: 'middle' }),
        e1: math(600, 140, '\\text{ATP}\\to\\text{ADP}+\\text{P}_i\\qquad\\Delta G=-7.3', { size: 32, anchor: 'middle' }),
        e2: math(600, 250, '\\Delta G_{\\text{total}}=+3.4+(-7.3)=-3.9', { size: 38, color: 'green', anchor: 'middle' }),
        e3: label(600, 360, 'Negative overall, so the coupled process goes', { color: 'blue', anchor: 'middle' }),
      },
    },
    {
      id: 'pathways', kind: 'teach', role: 'idea', title: 'Energy in small steps',
      say: `[[a:10]][[ab:10]][[b:10]][[bc:10]][[c:10]][[cd:10]][[d:10]]Cells do not release a sugar's energy all at once. They use pathways of many small steps.
        [[en1:16]][[en2:16]][[en3:16]]Each step is run by its own enzyme, and the product of one step is the reactant for the next.
        [[small:18]]Releasing energy in small steps lets the cell capture more of it as ATP, instead of losing it all as heat.
        [[ctrl:16]]It also gives the cell many points where it can speed a pathway up or slow it down.`,
      draw: {
        a: label(200, 190, 'A', { size: 40, anchor: 'middle' }),
        ab: arrow(240, 215, 410, 215, { color: 'muted', width: 3 }),
        b: label(450, 190, 'B', { size: 40, anchor: 'middle' }),
        bc: arrow(490, 215, 660, 215, { color: 'muted', width: 3 }),
        c: label(700, 190, 'C', { size: 40, anchor: 'middle' }),
        cd: arrow(740, 215, 910, 215, { color: 'muted', width: 3 }),
        d: label(950, 190, 'D', { size: 40, anchor: 'middle' }),
        en1: label(325, 150, 'enzyme 1', { color: 'teal', size: 22, anchor: 'middle' }),
        en2: label(575, 150, 'enzyme 2', { color: 'teal', size: 22, anchor: 'middle' }),
        en3: label(825, 150, 'enzyme 3', { color: 'teal', size: 22, anchor: 'middle' }),
        small: text(600, 300, 'Product of one step = reactant of the next. Small steps capture more energy as ATP.', { anchor: 'middle', size: 26, w: 1000 }),
        ctrl: label(600, 400, 'More steps, more points of control', { color: 'blue', anchor: 'middle' }),
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: does life break the second law?', dx: 140,
      say: `[[m0:16]]A common mistake is to say that living things break the second law, because they build order out of disorder.
        [[m1:16]]They do not. A cell's order is paid for by the disorder it releases: heat, and small molecules like carbon dioxide and water.
        [[m2:14]]Add up the cell and its surroundings, and total entropy still goes up.
        [[m3:16]]A second slip: cells do not create energy. They convert it, from food or light into ATP, and finally into heat.`,
      draw: {
        m0: text(80, 60, 'Mistake: "life breaks the second law"', { color: 'red', weight: 700, size: 34 }),
        m1: text(100, 160, 'Order inside is paid for by heat, CO₂ and H₂O released outside', { size: 28, w: 820 }),
        m2: label(100, 280, 'Cell + surroundings: total entropy still increases', { color: 'green' }),
        m3: label(100, 360, 'Energy is converted, never created', { color: 'amber' }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'Explain cell death',
      say: `[[w:20]]A poison stops a cell from making ATP. Explain, in terms of energy and order, why the cell soon dies.`,
      draw: { w: label(600, 50, 'No ATP: why does the cell die? (energy and order)', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'open',
        via: 'text',
        expected: 'Cells need a constant input of energy to maintain their highly ordered state against the increase in entropy and to power work. Exergonic ATP hydrolysis is coupled to endergonic processes such as building proteins and active transport. Without ATP those endergonic processes stop, the cell can no longer maintain its order (for example its gradients and molecules), order is lost, and the cell dies.',
        criteria: [
          'States that cells need a constant input of energy to maintain order (against entropy)',
          'Explains that ATP hydrolysis is coupled to endergonic processes, such as synthesis or active transport',
          'Concludes that without ATP these processes stop, order is lost, and the cell dies',
        ],
      },
      reveal: {
        say: `[[v1:14]]Cells need a constant input of energy to stay ordered.
          [[v2:16]]ATP hydrolysis is coupled to the endergonic work, like building proteins and pumping ions.
          [[v3:12]]Without ATP that work stops, order is lost, and the cell dies.`,
        draw: {
          v1: label(600, 40, 'Order needs constant energy input', { color: 'blue', anchor: 'middle' }),
          v2: label(600, 110, 'ATP hydrolysis powers endergonic work', { color: 'green', anchor: 'middle' }),
          v3: label(600, 180, 'No ATP → work stops → order lost → death', { color: 'red', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', kind: 'teach', role: 'exam-tip', title: 'AP exam tip', dx: 150,
      say: `[[x0:14]]Coupling questions often give you delta G values. Add them up, and check the sign of the total.
        [[x1:16]]A negative total means the coupled process can proceed. Say the word coupled in your answer.
        [[x2:18]]For pathway questions, remember that the product of each step is the reactant of the next. Blocking one enzyme starves every step after it.`,
      draw: {
        x0: text(80, 60, 'AP exam: add the ΔG values', { color: 'amber', weight: 700, size: 34 }),
        x1: math(100, 160, '\\Delta G_{\\text{total}}<0\\;\\Rightarrow\\;\\text{the coupled process proceeds}', { size: 30 }),
        x2: text(100, 270, 'Block one enzyme in a pathway and every later step stops', { size: 28, color: 'blue', w: 820 }),
      },
    },
    {
      id: 'check-sum', kind: 'check', role: 'idea', title: 'Add the energies',
      say: `[[k:24]]A reaction that turns A into B has a delta G of positive five kilocalories per mole. It is coupled to ATP hydrolysis, with a delta G of negative seven point three. What is the overall delta G?`,
      draw: { k: math(600, 60, '\\text{A}\\to\\text{B}:\\;+5.0\\qquad \\text{ATP}\\to\\text{ADP}+\\text{P}_i:\\;-7.3', { size: 36, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: '\\(-2.3\\) kcal/mol, so the coupled process proceeds' },
          { text: '\\(+12.3\\) kcal/mol, so it does not proceed', misconception: 'Add the values with their signs: +5.0 + (−7.3), not 5.0 + 7.3.' },
          { text: '\\(+2.3\\) kcal/mol, so it does not proceed', misconception: 'The ATP term is larger and negative, so the total is negative: −2.3, not +2.3.' },
          { text: '\\(-12.3\\) kcal/mol, so the coupled process proceeds', misconception: 'The +5.0 for A → B is positive. Adding it makes the total less negative: −2.3.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[t1:18]]Positive five plus negative seven point three is negative two point three. The total is negative, so the coupled process goes.`,
        draw: { t1: math(600, 40, '+5.0+(-7.3)=-2.3\\;\\Rightarrow\\;\\text{proceeds}', { size: 36, color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap', dx: 120,
      say: `[[s1:16]]Life is highly ordered, and it stays that way only with a constant input of energy.
        [[s2:16]]Exergonic reactions release energy, with delta G negative. Endergonic reactions need it, with delta G positive.
        [[s3:16]]Cells couple the two, most often with ATP hydrolysis, and the total delta G must be negative.
        [[s4:14]]Pathways release energy in small, enzyme controlled steps, each product feeding the next.`,
      draw: {
        s1: text(80, 60, 'Order needs a constant input of energy', { size: 28, color: 'blue', weight: 700 }),
        s2: math(80, 150, '\\text{exergonic: }\\Delta G<0\\qquad\\text{endergonic: }\\Delta G>0', { size: 30 }),
        s3: text(80, 250, 'Couple them with ATP hydrolysis: total ΔG must be negative', { size: 28, color: 'green', w: 820 }),
        s4: text(80, 350, 'Pathways: small enzyme steps, each product feeds the next', { size: 28, w: 820 }),
      },
    },
  ],
};
