const { text, math, label, line, axes, curve, area, dot } = require('../helpers.cjs');

// The worked example's rate graph: up to 2, flat at 2, then down through 0 at t = 5.
const f = t => (t <= 2 ? t : t <= 4 ? 2 : 2 - 2 * (t - 4));
const smooth = t => 1.2 + 0.25 * t + 0.4 * Math.sin(1.5 * t);
const pieces = (ax, color) => ({
  [`${ax}-a`]: curve(ax, f, { from: 0, to: 2, color }),
  [`${ax}-b`]: curve(ax, f, { from: 2, to: 4, color }),
  [`${ax}-c`]: curve(ax, f, { from: 4, to: 6, color }),
});

module.exports = {
  slug: '6-4-accumulation-functions',
  unit: 6,
  topic: '6.4',
  title: 'The Fundamental Theorem of Calculus and accumulation functions',
  objectives: [
    { code: 'FUN-5.A', statement: 'Represent accumulation functions using definite integrals.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'Adding up a rate',
      say: `[[ax:10]][[r:10]]Water flows into a tank at a steady three gallons per minute.
        [[fill:16]]After four minutes, three times four is twelve gallons, and that is exactly the area under the rate graph.
        [[a1:14]]After x minutes, the amount is three x. As x moves, the area grows.
        [[q:18]]Now let the rate change over time. The amount in the tank is still the area under the rate graph, up to x.
        [[q2:12]]A function defined by an area like that is an accumulation function.`,
      draw: {
        ax: axes(100, 90, 520, 400, [0, 6], [0, 4], { xticks: [1, 2, 3, 4, 5], yticks: [1, 2, 3], xlabel: 't', ylabel: 'rate' }),
        r: curve('ax', () => 3, { from: 0, to: 6 }),
        fill: area('ax', () => 3, 0, 4, { fill: 'blue' }),
        a1: math(680, 140, '\\text{amount}=3\\cdot4=12\\text{ gal}', { size: 32 }),
        q: text(680, 250, 'Rate changes? Still the area up to x.', { color: 'muted', w: 420 }),
        q2: label(680, 380, 'accumulation function', { color: 'green' }),
      },
    },
    {
      id: 'define', kind: 'teach', role: 'idea', title: 'Writing an accumulation function',
      say: `[[ax2:10]][[f2:10]]Here is any rate function, f of t.
        [[def:22]]We write the accumulated area as {g of x equals the integral from a to x of f of t, d t|$g(x)=\\int_a^x f(t)\\,dt$}.
        [[sh:16]]The left edge a stays fixed. [[xl:10]]The right edge is x, and x is the input of g.
        [[t:16]]The letter t is only the variable inside the integral. It is a placeholder, and it never appears in the answer.
        [[ga:16]]And when x equals a, there is no width yet, so g of a is zero.`,
      draw: {
        ax2: axes(100, 90, 520, 400, [0, 6], [0, 4], { xticks: [{ v: 1, label: 'a' }, { v: 4, label: 'x' }], xlabel: 't', ylabel: 'y' }),
        f2: curve('ax2', smooth, { from: 0, to: 6 }),
        def: math(680, 120, 'g(x)=\\int_a^x f(t)\\,dt', { size: 40 }),
        sh: area('ax2', smooth, 1, 4, { fill: 'blue' }),
        xl: line(4, 0, 4, smooth(4), { on: 'ax2', color: 'amber', width: 3 }),
        t: text(680, 260, 't is a placeholder: x is the input', { color: 'muted', w: 420 }),
        ga: math(680, 380, 'g(a)=\\int_a^a f(t)\\,dt=0', { size: 32, color: 'green' }),
      },
    },
    {
      id: 'check-start', kind: 'check', role: 'idea', title: 'The starting value',
      say: `[[c:22]]Let {g of x be the integral from two to x of f of t, d t|$g(x)=\\int_2^x f(t)\\,dt$}, where f is any continuous function. What is g of two?`,
      draw: { c: math(600, 80, 'g(x)=\\int_2^x f(t)\\,dt,\\qquad g(2)=\\;?', { size: 46, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: '\\(0\\)' },
          { text: '\\(f(2)\\)', misconception: 'f(2) is the height of the graph at t = 2. g(2) is an area, and from 2 to 2 there is no width.' },
          { text: '\\(2\\)', misconception: '2 is the lower limit, not the value of the integral. An integral from 2 to 2 has no width, so it is 0.' },
          { text: 'It depends on what \\(f\\) is.', misconception: 'Whatever f is, an integral from a number to itself is 0.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[r1:18]]At x equals two the integral runs from two to two. There is no width, so there is no area, and g of two is zero.`,
        draw: { r1: math(600, 40, 'g(2)=\\int_2^2 f(t)\\,dt=0', { size: 40, color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'example-areas', kind: 'teach', role: 'example', title: 'Worked example: reading g from a graph',
      say: `[[ax6:10]][[ax6-a:12]][[ax6-b:12]][[ax6-c:26]]Here is the graph of f, made of straight pieces. Let {g of x be the integral from zero to x of f of t, d t|$g(x)=\\int_0^x f(t)\\,dt$}.
        [[gdef:10]]To find a value of g, add up signed area from zero.
        [[a1:12]][[g2:12]]From zero to two there is a triangle, half of two times two, so g of two is two.
        [[a2:14]][[g4:14]]From two to four there is a rectangle, two by two, which adds four. So g of four is six.
        [[a3:14]][[g5:14]]From four to five, a small triangle adds one more, so g of five is seven.
        [[a4:18]][[g6:18]]From five to six the graph is below the axis. That area counts as negative, so it takes one away, and g of six is six.`,
      draw: {
        ax6: axes(100, 90, 560, 440, [0, 7], [-3, 3], { xticks: [1, 2, 3, 4, 5, 6], yticks: [-2, -1, 1, 2], xlabel: 't', ylabel: 'f' }),
        ...pieces('ax6'),
        gdef: math(720, 100, 'g(x)=\\int_0^x f(t)\\,dt', { size: 34 }),
        a1: area('ax6', f, 0, 2, { fill: 'green' }),
        g2: math(720, 210, 'g(2)=2', { size: 32 }),
        a2: area('ax6', f, 2, 4, { fill: 'green' }),
        g4: math(720, 290, 'g(4)=2+4=6', { size: 32 }),
        a3: area('ax6', f, 4, 5, { fill: 'green' }),
        g5: math(720, 370, 'g(5)=6+1=7', { size: 32 }),
        a4: area('ax6', f, 5, 6, { fill: 'red' }),
        g6: math(720, 450, 'g(6)=7-1=6', { size: 32, color: 'red' }),
      },
    },
    {
      id: 'ftc', kind: 'teach', role: 'idea', title: 'The Fundamental Theorem of Calculus',
      say: `[[ax7:10]][[f7:10]][[sh7:10]]How fast does the area grow as x moves to the right?
        [[strip:16]][[hl:16]]Nudge x a little, and you add a thin strip whose height is f of x.
        [[thm:50]]So the rate of change of the area is the height at the right edge. That is the Fundamental Theorem of Calculus: {the derivative of the integral from a to x of f of t, d t, is f of x|$\\frac{d}{dx}\\int_a^x f(t)\\,dt=f(x)$}.
        [[gp:16]]In short, g prime of x equals f of x, as long as f is continuous.
        [[use:20]]So g increases where f is positive and decreases where f is negative. In our example, g rose until x equals five, then fell.`,
      draw: {
        ax7: axes(100, 90, 500, 400, [0, 6], [0, 4], { xticks: [{ v: 1, label: 'a' }, { v: 4, label: 'x' }], xlabel: 't', ylabel: 'y' }),
        f7: curve('ax7', smooth, { from: 0, to: 6 }),
        sh7: area('ax7', smooth, 1, 4, { fill: 'blue' }),
        strip: area('ax7', smooth, 4, 4.3, { fill: 'amber' }),
        hl: label(300, 530, 'new strip: height f(x)', { color: 'amber', size: 24 }),
        thm: math(660, 110, '\\frac{d}{dx}\\int_a^x f(t)\\,dt=f(x)', { size: 38, color: 'blue' }),
        gp: math(660, 250, "g'(x)=f(x)", { size: 40, color: 'green' }),
        use: text(660, 350, 'f > 0: g increases.  f < 0: g decreases.', { size: 26, w: 480 }),
      },
    },
    {
      id: 'example-chain', kind: 'teach', role: 'example', title: 'Worked example: an upper limit that is not x',
      say: `[[e1:22]]Find {the derivative of the integral from two to x of cosine of t squared, d t|$\\frac{d}{dx}\\int_2^x \\cos(t^2)\\,dt$}.
        [[e1a:14]]The upper limit is just x, so replace t with x. The answer is cosine of x squared.
        [[e2:22]]Now try {the derivative of the integral from zero to x cubed of sine t, d t|$\\frac{d}{dx}\\int_0^{x^3} \\sin t\\,dt$}.
        [[e2a:18]]The upper limit is x cubed, so this is a composition. Plug in x cubed, then multiply by its derivative, three x squared.
        [[e2b:12]]That gives sine of x cubed, times three x squared. It is the chain rule.`,
      draw: {
        e1: math(600, 40, '\\frac{d}{dx}\\int_2^x \\cos(t^2)\\,dt', { size: 38, anchor: 'middle' }),
        e1a: math(600, 160, '=\\cos(x^2)', { size: 38, color: 'green', anchor: 'middle' }),
        e2: math(600, 280, '\\frac{d}{dx}\\int_0^{x^3} \\sin t\\,dt', { size: 38, anchor: 'middle' }),
        e2a: math(600, 410, '=\\sin(x^3)\\cdot\\frac{d}{dx}\\big(x^3\\big)', { size: 36, anchor: 'middle' }),
        e2b: math(600, 520, '=3x^2\\sin(x^3)', { size: 40, color: 'green', anchor: 'middle' }),
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: dropping the chain rule', dx: 248,
      say: `[[m0:14]]The most common mistake is forgetting the chain rule when the upper limit is not plain x.
        [[m1:18]]The derivative of the integral from one to x squared of f of t is not just f of x squared.
        [[m2:12]]You must multiply by the derivative of x squared, which is two x.
        [[m3:16]]The second mistake is leaving t in the answer. The answer is a function of x. Swap every t for the upper limit.`,
      draw: {
        m0: text(80, 60, 'Mistake: forgetting the chain rule', { color: 'red', weight: 700, size: 34 }),
        m1: math(100, 160, '\\frac{d}{dx}\\int_1^{x^2} f(t)\\,dt\\ne f(x^2)', { size: 34, color: 'red' }),
        m2: math(100, 290, '\\frac{d}{dx}\\int_1^{x^2} f(t)\\,dt=f(x^2)\\cdot 2x', { size: 34, color: 'green' }),
        m3: label(100, 420, 'The answer is in x. No t left over.', { color: 'amber' }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'Where does g grow?',
      say: `[[ax8:10]][[ax8-a:10]][[ax8-b:10]][[ax8-c:10]]Here is the same graph of f again, with {g of x equal to the integral from zero to x of f of t, d t|$g(x)=\\int_0^x f(t)\\,dt$}.
        [[w:12]][[w2:12]]On what interval is g increasing? Explain why, using the Fundamental Theorem of Calculus.`,
      draw: {
        ax8: axes(100, 90, 480, 380, [0, 7], [-3, 3], { xticks: [1, 2, 3, 4, 5, 6], yticks: [-2, -1, 1, 2], xlabel: 't', ylabel: 'f' }),
        ...pieces('ax8'),
        w: math(650, 130, 'g(x)=\\int_0^x f(t)\\,dt', { size: 34 }),
        w2: text(650, 260, 'Where is g increasing? Why?', { color: 'amber', weight: 700, w: 460 }),
      },
      answer: {
        mode: 'open',
        via: 'either',
        expected: 'By the Fundamental Theorem of Calculus, g\'(x) = f(x). g is increasing where g\' > 0, which is where f > 0: for 0 < x < 5 (g is increasing on [0, 5]). For 5 < x < 6, f < 0 so g decreases.',
        criteria: [
          'States that g\'(x) = f(x), using the Fundamental Theorem of Calculus',
          'Says g increases where f is positive (above the t-axis)',
          'Gives the interval 0 < x < 5 (or [0, 5])',
        ],
      },
      reveal: {
        say: `[[v1:14]]By the Fundamental Theorem, g prime of x equals f of x.
          [[v2:14]]So g increases wherever f is positive, which is from zero to five.
          [[v3:14]]After five, f is negative, so g decreases. That makes x equals five a maximum of g.`,
        draw: {
          v1: math(600, 40, "g'(x)=f(x)", { size: 40, anchor: 'middle' }),
          v2: math(600, 140, 'f>0\\text{ on }(0,5)\\;\\Rightarrow\\;g\\text{ increasing on }[0,5]', { size: 34, color: 'green', anchor: 'middle' }),
          v3: math(600, 240, 'f<0\\text{ on }(5,6)\\;\\Rightarrow\\;g\\text{ decreasing}', { size: 30, color: 'muted', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', kind: 'teach', role: 'exam-tip', title: 'AP exam tip', dx: 198,
      say: `[[x0:14]]On free response questions, the graph of f is often given and you are asked about g.
        [[x1:18]]To justify, always name the link: g prime of x equals f of x, and f is positive, so g is increasing.
        [[x2:22]]If g starts somewhere other than zero, write it as a starting value plus the integral. For example, g of x equals three plus the integral from zero to x.
        [[x3:16]]Then with our graph, g of four is three plus six, which is nine. Start value plus accumulated change.`,
      draw: {
        x0: text(80, 60, 'AP exam: justify with the derivative of g', { color: 'amber', weight: 700, size: 34 }),
        x1: math(100, 160, "g'(x)=f(x)>0\\;\\Rightarrow\\;g\\text{ increasing}", { size: 32 }),
        x2: math(100, 270, 'g(x)=3+\\int_0^x f(t)\\,dt', { size: 34, color: 'blue' }),
        x3: math(100, 390, 'g(4)=3+6=9', { size: 34, color: 'green' }),
      },
    },
    {
      id: 'check-chain', kind: 'check', role: 'idea', title: 'Differentiate the integral',
      say: `[[k:24]]Find {the derivative of the integral from one to three x of the square root of one plus t cubed, d t|$\\frac{d}{dx}\\int_1^{3x}\\sqrt{1+t^3}\\,dt$}.`,
      draw: { k: math(600, 60, '\\frac{d}{dx}\\int_1^{3x}\\sqrt{1+t^3}\\,dt', { size: 48, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: '\\(3\\sqrt{1+27x^3}\\)' },
          { text: '\\(\\sqrt{1+27x^3}\\)', misconception: 'The upper limit is 3x, so multiply by its derivative, 3. That is the chain rule.' },
          { text: '\\(\\sqrt{1+x^3}\\)', misconception: 'Replace t with the upper limit 3x, not with x, and then multiply by 3.' },
          { text: '\\(\\sqrt{1+27x^3}-\\sqrt{2}\\)', misconception: 'You do not evaluate at both limits here. The derivative of the integral only uses the upper limit, and the constant lower limit drops out.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[t1:16]]Replace t with the upper limit, three x, to get the square root of one plus twenty seven x cubed.
          [[t2:14]]Then multiply by the derivative of three x, which is three.`,
        draw: {
          t1: math(600, 40, '\\sqrt{1+(3x)^3}=\\sqrt{1+27x^3}', { size: 36, anchor: 'middle' }),
          t2: math(600, 150, '\\sqrt{1+27x^3}\\cdot3=3\\sqrt{1+27x^3}', { size: 38, color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap', dx: 259,
      say: `[[s1:18]]An accumulation function adds up area from a fixed start a to a moving end x. And g of a is zero.
        [[s2:14]]Area below the axis counts as negative and makes g smaller.
        [[s3:16]]The Fundamental Theorem says the derivative of that integral is f of x, the height at the moving edge.
        [[s4:14]]If the upper limit is a function of x, multiply by its derivative.`,
      draw: {
        s1: math(80, 60, 'g(x)=\\int_a^x f(t)\\,dt,\\qquad g(a)=0', { size: 34 }),
        s2: text(80, 180, 'Area below the axis counts as negative', { color: 'red', weight: 700 }),
        s3: math(80, 270, '\\frac{d}{dx}\\int_a^x f(t)\\,dt=f(x)', { size: 34, color: 'blue' }),
        s4: math(80, 400, "\\frac{d}{dx}\\int_a^{u(x)} f(t)\\,dt=f\\big(u(x)\\big)\\,u'(x)", { size: 34, color: 'green' }),
      },
    },
  ],
};
