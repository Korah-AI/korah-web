const { text, math, label, arrow, axes, curve, dot } = require('../helpers.cjs');

module.exports = {
  slug: '1-2-defining-limits',
  unit: 1,
  topic: '1.2',
  title: 'Defining limits and using limit notation',
  objectives: [
    { code: 'LIM-1.A', statement: 'Represent limits analytically using correct notation.' },
    { code: 'LIM-1.B', statement: 'Interpret limits expressed in analytic notation.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'The missing point from the cart video',
      say: `[[ax:12]]In lesson one point one, a cart traveled along a track. Its position in meters was time squared. [[line1:16]]Here we graph its average velocity between two seconds and a nearby time, x. [[hole:9]]See that hole at {x equals two|$x=2$}?
        [[def:19]]Here’s the same change in position divided by elapsed time. {F of x equals the quantity x squared minus four, divided by the quantity x minus two|$f(x)=\\frac{x^2-4}{x-2}$}.
        [[undef:12]]Plug in two and the elapsed time is zero, so the average velocity is undefined.
        [[q:14]]As x gets closer to two, [[>hole]]what velocity do those averages approach?`,
      draw: {
        ax: axes(70, 110, 520, 460, [-1, 5], [-1, 7], { xticks: [1, 2, 3, 4], yticks: [2, 4, 6], xlabel: 'x', ylabel: 'f(x)' }),
        line1: curve('ax', x => x + 2, { from: -1, to: 5 }),
        hole: dot(2, 4, { on: 'ax', open: true, color: 'blue' }),
        def: math(650, 120, 'f(x)=\\dfrac{x^2-4}{x-2}', { size: 40 }),
        undef: math(650, 230, 'f(2)=\\dfrac{0}{0}\\;\\text{ undefined}', { size: 30, color: 'red' }),
        q: text(650, 330, 'As x → 2, where is f(x) heading?', { color: 'muted' }),
      },
    },
    {
      id: 'closer', kind: 'teach', role: 'idea', title: 'Sneaking up from both sides', keep: true,
      say: `[[left:20]]Come in from the left first: x equals one point nine, then one point nine nine, then one point nine nine nine.
        [[rowl:12]]The outputs are three point nine, three point nine nine, three point nine nine nine.
        [[right:16]]Now from the right: two point one, two point zero one, two point zero zero one.
        [[rowr:12]]The outputs are four point one, four point zero one, four point zero zero one.
        [[both:17]]Four meters per second. That’s the cart’s instantaneous velocity. Now we can give this approach from both sides a name.`,
      draw: {
        left: arrow(0.4, 2.4, 1.8, 3.8, { on: 'ax', color: 'amber' }),
        rowl: math(650, 410, '\\begin{array}{c|ccc}x&1.9&1.99&1.999\\\\ \\hline f(x)&3.9&3.99&3.999\\end{array}', { size: 26 }),
        right: arrow(3.6, 5.6, 2.2, 4.2, { on: 'ax', color: 'teal' }),
        rowr: math(650, 530, '\\begin{array}{c|ccc}x&2.1&2.01&2.001\\\\ \\hline f(x)&4.1&4.01&4.001\\end{array}', { size: 26 }),
        both: label(650, 660, 'Both sides approach 4 m/s', { color: 'green' }),
      },
    },
    {
      id: 'notation', kind: 'teach', role: 'idea', title: 'Writing it as a limit',
      say: `[[big:14]]We write that idea as {the limit as x approaches two of f of x equals four|$\\lim_{x\\to 2} f(x)=4$}.
        [[sub:10]][[sub-a:6]]The little x arrow two underneath says which input we are approaching.
        [[out:10]][[out-a:6]]The f of x says whose outputs we are watching, and [[val:9]][[val-a:6]]the four after the equals sign is the height they approach.
        [[left1:14]]When we only care about one side, we add a tiny sign: {x approaches two from the left|$x\\to 2^-$} with a minus,
        [[right1:12]]and {x approaches two from the right|$x\\to 2^+$} with a plus.
        [[rule:16]]The two-sided limit exists only when both one-sided limits exist and agree on the same number.`,
      draw: {
        big: math(600, 90, '\\lim_{x\\to 2} f(x)=4', { size: 64, anchor: 'middle' }),
        sub: label(330, 270, 'input we approach', { color: 'amber', size: 24, anchor: 'middle' }),
        out: label(600, 270, 'outputs we watch', { color: 'teal', size: 24, anchor: 'middle' }),
        val: label(870, 270, 'height approached', { color: 'green', size: 24, anchor: 'middle' }),
        'sub-a': arrow(380, 266, 468, 214, { color: 'amber', width: 3 }),
        'out-a': arrow(600, 264, 596, 184, { color: 'teal', width: 3 }),
        'val-a': arrow(820, 266, 762, 184, { color: 'green', width: 3 }),
        left1: math(120, 380, '\\lim_{x\\to 2^-} f(x)\\;\\text{ from the left}', { size: 34 }),
        right1: math(120, 470, '\\lim_{x\\to 2^+} f(x)\\;\\text{ from the right}', { size: 34 }),
        rule: text(120, 580, 'Two-sided limit exists ⇔ both one-sided limits exist and are equal.', { color: 'blue', weight: 700 }),
      },
    },
    {
      id: 'check-read', kind: 'check', role: 'idea', title: 'Read the notation',
      say: `[[g:12]]Your turn. Which statement means exactly the same thing as {the limit as x approaches three of g of x equals seven|$\\lim_{x\\to 3} g(x)=7$}?`,
      draw: { g: math(600, 120, '\\lim_{x\\to 3} g(x)=7', { size: 56, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: '\\(g(3)=7\\)', misconception: 'This treats the limit as the function value. A limit describes outputs near x = 3; g(3) could be 7, something else, or undefined.' },
          { text: 'As \\(x\\) gets close to 3 from both sides, \\(g(x)\\) gets as close as we like to 7.' },
          { text: 'As \\(g(x)\\) gets close to 3, \\(x\\) gets close to 7.', misconception: 'This swaps input and output. The subscript x → 3 is the input; 7 is the output height.' },
          { text: 'As \\(x\\) gets close to 3 from the left only, \\(g(x)\\) gets close to 7.', misconception: 'Without a minus or plus sign the limit is two-sided, so both sides must approach 7.' },
        ],
        answerIndex: 1,
      },
      reveal: {
        say: `[[r1:14]]The statement is about outputs near the input three, coming in from both sides.
          [[r2:14]]It says nothing at all about g of three itself, which might be seven, something else, or undefined.`,
        draw: {
          r1: label(600, 300, 'outputs near x = 3, from both sides → 7', { color: 'green', anchor: 'middle' }),
          r2: label(600, 390, 'g(3) itself: not part of the statement', { color: 'muted', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'jump', kind: 'teach', role: 'example', title: 'Worked example: a jump',
      say: `[[ax2:6]]Here is a new function, h, with a jump.
        [[lpiece:8]]On the left, the graph climbs toward [[lhole:6]]an open circle at height one.
        [[rpiece:8]]On the right, it starts from [[rhole:6]]an open circle at height three,
        [[filled:12]]and the actual point, the filled dot, sits at height two.
        [[l1:14]]Reading left: {the limit as x approaches two from the left of h of x is one|$\\lim_{x\\to2^-}h(x)=1$}.
        [[r1:14]]Reading right: {the limit as x approaches two from the right is three|$\\lim_{x\\to2^+}h(x)=3$}.
        [[dne:14]]One and three disagree, so the two-sided limit does not exist,
        [[val:12]]even though h of two is a perfectly good number, two.`,
      draw: {
        ax2: axes(70, 110, 520, 460, [-1, 5], [-1, 6], { xticks: [1, 2, 3, 4], yticks: [1, 2, 3, 4, 5], xlabel: 'x', ylabel: 'y' }),
        lpiece: curve('ax2', x => x - 1, { from: -1, to: 2 }),
        lhole: dot(2, 1, { on: 'ax2', open: true, color: 'blue' }),
        rpiece: curve('ax2', x => 0.5 * x + 2, { from: 2, to: 5 }),
        rhole: dot(2, 3, { on: 'ax2', open: true, color: 'blue' }),
        filled: dot(2, 2, { on: 'ax2', color: 'pink' }),
        l1: math(650, 130, '\\lim_{x\\to2^-}h(x)=1', { size: 34 }),
        r1: math(650, 230, '\\lim_{x\\to2^+}h(x)=3', { size: 34 }),
        dne: math(650, 340, '1\\ne 3\\;\\Rightarrow\\;\\lim_{x\\to2}h(x)\\;\\text{DNE}', { size: 32, color: 'red' }),
        val: math(650, 450, 'h(2)=2', { size: 34, color: 'pink' }),
      },
    },
    {
      id: 'moved-point', kind: 'teach', role: 'example', title: 'Worked example: a moved point',
      say: `[[ax3:6]]Second example. Here is p, a smooth [[para:6]]curve that would pass through the point [[hole3:6]]negative one, five,
        [[pt:12]]except someone moved that single point down to height two.
        [[lim3:16]]From both sides, the curve heads to five, so {the limit as x approaches negative one of p of x is five|$\\lim_{x\\to-1}p(x)=5$}.
        [[val3:10]]But {p of negative one is two|$p(-1)=2$}.
        [[moral:14]]The limit and the value are different numbers, and that is completely allowed.`,
      draw: {
        ax3: axes(70, 110, 520, 460, [-3, 2], [0, 10], { xticks: [-2, -1, 1], yticks: [2, 4, 6, 8], xlabel: 'x', ylabel: 'y' }),
        para: curve('ax3', x => x * x + 4, { from: -3, to: 2 }),
        hole3: dot(-1, 5, { on: 'ax3', open: true, color: 'blue' }),
        pt: dot(-1, 2, { on: 'ax3', color: 'pink' }),
        lim3: math(650, 140, '\\lim_{x\\to-1}p(x)=5', { size: 36 }),
        val3: math(650, 250, 'p(-1)=2', { size: 36, color: 'pink' }),
        moral: label(650, 370, 'limit ≠ value is allowed', { color: 'amber' }),
      },
    },
    {
      id: 'mistake', dx: 200, kind: 'teach', role: 'mistake', title: 'Common mistake: limit means plug in',
      say: `[[m0:12]]The most common mistake is thinking a limit just means plug in the number.
        [[m1:14]]Sometimes the limit and the value match, like on a smooth unbroken curve.
        [[m2:12]]Sometimes they differ, like the moved point we just saw.
        [[m3:14]]And sometimes the value does not exist at all, like the hole in our first graph.
        [[m4:16]]So never decide a limit from f of c. Decide it from the outputs near c, on both sides.`,
      draw: {
        m0: text(80, 90, 'Mistake: "the limit is just f(c)"', { color: 'red', weight: 700, size: 36 }),
        m1: text(100, 200, '• limit = value  (smooth curve)', { color: 'green' }),
        m2: text(100, 290, '• limit ≠ value  (moved point: limit 5, p(−1) = 2)', { color: 'amber' }),
        m3: text(100, 380, '• value undefined  (hole: limit 4, f(2) undefined)', { color: 'pink' }),
        m4: label(100, 500, 'Decide a limit from outputs NEAR c, on both sides', { color: 'blue' }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'What does the hole mean for the cart?',
      say: `[[e:14]]Think back to the cart. Explain why {the limit as x approaches two of f of x|$\\lim_{x\\to2}f(x)$} can equal four even though f of two does not exist. [[speed:12]]What does that four tell you about the cart?`,
      draw: { speed: label(600, 340, 'What does the 4 measure?', { color: 'teal', anchor: 'middle' }), e: math(600, 140, '\\lim_{x\\to2}\\frac{x^2-4}{x-2}=4\\quad\\text{but}\\quad f(2)\\text{ undefined}', { size: 36, anchor: 'middle' }) },
      answer: {
        mode: 'open',
        via: 'either',
        expected: 'A limit depends only on the values of f(x) for x near 2 (on both sides), not on the value at x = 2. As x approaches 2 from either side, f(x) gets arbitrarily close to 4, so the limit is 4 even though f(2) is undefined. The instantaneous velocity at 2 seconds is 4 m/s.',
        criteria: [
          'Says the limit is determined by f(x) for x near 2 (approaching 2), not by the value at x = 2',
          'Interprets 4 as the instantaneous velocity in meters per second at 2 seconds.',
          'Says f(x) gets close to 4 as x approaches 2 from both sides',
        ],
      },
      reveal: {
        say: `[[ev1:14]]A limit only looks at inputs near two, never at two itself.
          [[ev2:16]]Near two, from both sides, the outputs close in on four, so the limit is four, hole or no hole. [[ev3:18]]That four is the velocity at two seconds, in meters per second. The hole only rules out averaging over zero time.`,
        draw: {
          ev3: label(600, 310, 'Velocity at 2 s = 4 m/s', { color: 'teal', anchor: 'middle' }),
          ev1: label(600, 90, 'limits look NEAR x = 2, never AT x = 2', { color: 'blue', anchor: 'middle' }),
          ev2: label(600, 200, 'both sides → 4, so the limit is 4', { color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', dx: 200, kind: 'teach', role: 'exam-tip', title: 'AP exam tip',
      say: `[[t0:10]]On the AP exam, notation is part of the point.
        [[t1:16]]If a question asks whether a limit exists, write both one-sided limits with full notation, and compare them.
        [[t2:16]]A complete answer looks like this: the left limit is one, the right limit is three, they are not equal, so the limit does not exist.
        [[t3:16]]Never drop the word lim, and never write h of two when you mean the limit. Those are different objects.
        [[t4:14]]And always keep the x arrow c underneath, or the statement does not say anything.`,
      draw: {
        t0: text(80, 80, 'AP exam: notation earns points', { color: 'amber', weight: 700, size: 36 }),
        t1: text(100, 180, '1. Write both one-sided limits, in full notation', {}),
        t2: math(100, 270, '\\lim_{x\\to2^-}h(x)=1\\ne3=\\lim_{x\\to2^+}h(x)\\;\\Rightarrow\\;\\lim_{x\\to2}h(x)\\text{ does not exist}', { size: 28 }),
        t3: text(100, 400, '2. Never write h(2) when you mean lim h(x)', { color: 'red' }),
        t4: text(100, 490, '3. Keep "x → c" under every lim', {}),
      },
    },
    {
      id: 'check-graph', kind: 'check', role: 'idea', title: 'Read a graph',
      say: `[[ax4:6]]Look at this graph of m. [[curve4:8]]Both pieces head toward [[hole4:4]]the open circle at height three,
        [[pt4:8]]and the filled dot at x equals one sits at height one. Which statement is true?`,
      draw: {
        ax4: axes(300, 110, 600, 440, [-1, 3], [0, 5], { xticks: [1, 2], yticks: [1, 2, 3, 4], xlabel: 'x', ylabel: 'y' }),
        curve4: curve('ax4', x => 3 + (x - 1) * (x - 1) * (x < 1 ? 1 : -0.6), { from: -1, to: 3 }),
        hole4: dot(1, 3, { on: 'ax4', open: true, color: 'blue' }),
        pt4: dot(1, 1, { on: 'ax4', color: 'pink' }),
      },
      answer: {
        mode: 'choice',
        options: [
          { text: '\\(\\lim_{x\\to1} m(x)=3\\)' },
          { text: '\\(\\lim_{x\\to1} m(x)=1\\)', misconception: 'That is the value m(1), not the height the graph approaches.' },
          { text: '\\(\\lim_{x\\to1} m(x)\\) does not exist, because \\(m(1)\\ne 3\\)', misconception: 'A limit can exist even when the value is different. Both sides approach 3, so the limit is 3.' },
          { text: '\\(\\lim_{x\\to1^-} m(x)=1\\)', misconception: 'From the left the graph heads to the open circle at 3, not to the filled dot at 1.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[ans4:14]]Both sides head to three, so the limit is three. [[val4:14]]The filled dot only tells us m of one equals one, which is a different question.`,
        draw: {
          ans4: math(600, 60, '\\lim_{x\\to1}m(x)=3', { size: 36, color: 'green', anchor: 'middle' }),
          val4: math(600, 180, 'm(1)=1\\;\\text{ is a different question}', { size: 32, color: 'pink', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'recap', dx: 216, kind: 'teach', role: 'recap', title: 'Recap',
      say: `[[s1:16]]A limit describes the height a function approaches as the input approaches c, not the height at c.
        [[s2:14]]One-sided limits use a minus for the left and a plus for the right.
        [[s3:14]]The two-sided limit exists only when both one-sided limits exist and are equal.
        [[s4:16]]The value at c can match the limit, differ from it, or be missing. [[cart:19]]For our cart, the average over zero seconds was undefined. The limit still gave us four meters per second.`,
      draw: {
        s1: math(80, 90, '\\lim_{x\\to c}f(x)=L\\;:\\;\\text{outputs NEAR }c\\text{ approach }L', { size: 32 }),
        s2: math(80, 210, 'x\\to c^-\\;\\text{left},\\qquad x\\to c^+\\;\\text{right}', { size: 32 }),
        s3: text(80, 320, 'Two-sided limit exists ⇔ left = right', { color: 'blue', weight: 700 }),
        cart: math(80, 540, '\\lim_{x\\to2}\\dfrac{x^2-4}{x-2}=4\\ \\text{m/s}', { size: 34, color: 'green' }),
        s4: text(80, 420, 'f(c) may equal L, differ from L, or be undefined', { color: 'muted' }),
      },
    },
  ],
};
