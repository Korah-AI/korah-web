const { text, math, label } = require('../helpers.cjs');

module.exports = {
  slug: '1-5-limit-properties',
  unit: 1,
  topic: '1.5',
  title: 'Determining limits using algebraic properties of limits',
  objectives: [
    { code: 'LIM-1.D', statement: 'Determine the limits of functions using limit theorems.' },
  ],
  beats: [
    {
      id: 'hook', dx: 212, kind: 'teach', role: 'hook', title: 'Limits you can build',
      say: `[[q1:16]]Suppose you already know two facts: {the limit of f of x as x approaches three is four|$\\lim_{x\\to3}f(x)=4$},
        [[q2:16]]and {the limit of g of x as x approaches three is negative two|$\\lim_{x\\to3}g(x)=-2$}.
        [[ask:16]]Without a graph or a formula for either function, can you find the limit of f times g, or f over g?
        [[ans:12]]You can. Limits obey simple algebra rules, and this lesson is about using them.`,
      draw: {
        q1: math(100, 100, '\\lim_{x\\to3}f(x)=4', { size: 40 }),
        q2: math(100, 200, '\\lim_{x\\to3}g(x)=-2', { size: 40 }),
        ask: math(100, 340, '\\lim_{x\\to3}\\big[f(x)\\,g(x)\\big]=\\;?\\qquad \\lim_{x\\to3}\\frac{f(x)}{g(x)}=\\;?', { size: 36, color: 'amber' }),
        ans: label(100, 480, 'Limits follow algebra rules', { color: 'blue', size: 30 }),
      },
    },
    {
      id: 'rules', dx: 328, kind: 'teach', role: 'idea', title: 'The limit laws',
      say: `[[t:8]]Here are the rules. Each one assumes both limits on the right exist.
        [[sum:14]]The limit of a sum is the sum of the limits, and the same goes for differences.
        [[const:12]]A constant multiple can be pulled outside the limit.
        [[prod:10]]The limit of a product is the product of the limits.
        [[quot:16]]The limit of a quotient is the quotient of the limits, as long as the bottom limit is not zero.
        [[pow:14]]And the limit of a power, or a root, is that power or root of the limit.`,
      draw: {
        t: text(80, 50, 'If both limits on the right exist:', { color: 'muted', size: 26 }),
        sum: math(80, 120, '\\lim\\,[f\\pm g]=\\lim f\\pm\\lim g', { size: 32 }),
        const: math(80, 220, '\\lim\\,[k\\,f]=k\\lim f', { size: 32 }),
        prod: math(80, 320, '\\lim\\,[f\\,g]=\\lim f\\cdot\\lim g', { size: 32 }),
        quot: math(80, 420, '\\lim\\frac{f}{g}=\\frac{\\lim f}{\\lim g}\\quad\\text{if }\\lim g\\ne0', { size: 32 }),
        pow: math(80, 560, '\\lim\\,[f]^n=\\big[\\lim f\\big]^n', { size: 32 }),
      },
    },
    {
      id: 'example-hook', dx: 214, kind: 'teach', role: 'example', title: 'Worked example: combining limits',
      say: `[[e0:12]]Back to our question. We know the limit of f is four and the limit of g is negative two.
        [[e1:16]]For the product, multiply the limits: four times negative two is negative eight.
        [[e2:16]]For the quotient, divide: four over negative two is negative two, and the bottom limit is not zero, so that is allowed.
        [[e3:18]]One more: three f minus g squared. That is three times four, minus negative two squared, which is twelve minus four, so eight.`,
      draw: {
        e0: math(80, 60, '\\lim_{x\\to3}f(x)=4,\\qquad \\lim_{x\\to3}g(x)=-2', { size: 30, color: 'muted' }),
        e1: math(80, 170, '\\lim_{x\\to3}f(x)g(x)=4\\cdot(-2)=-8', { size: 36 }),
        e2: math(80, 290, '\\lim_{x\\to3}\\frac{f(x)}{g(x)}=\\frac{4}{-2}=-2', { size: 36 }),
        e3: math(80, 430, '\\lim_{x\\to3}\\big[3f(x)-g(x)^2\\big]=3(4)-(-2)^2=8', { size: 36, color: 'green' }),
      },
    },
    {
      id: 'check-laws', kind: 'check', role: 'idea', title: 'Use the laws',
      say: `[[c:20]]Using the same facts, the limit of f is four and the limit of g is negative two, find {the limit of f squared plus five g|$\\lim_{x\\to3}\\big[f(x)^2+5g(x)\\big]$}.`,
      draw: { c: math(600, 140, '\\lim_{x\\to3}\\big[f(x)^2+5g(x)\\big]', { size: 48, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: '\\(6\\)' },
          { text: '\\(26\\)', misconception: '5 times negative 2 is negative 10, not positive 10. Keep the sign of the limit of g.' },
          { text: '\\(-2\\)', misconception: 'Square the limit of f first: 4 squared is 16, not 8.' },
          { text: 'It cannot be found without a formula for \\(f\\) and \\(g\\).', misconception: 'The limit laws let you combine known limits; no formula is needed when both limits exist.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[r1:18]]Square the limit of f to get sixteen, multiply the limit of g by five to get negative ten, and add. Sixteen minus ten is six.`,
        draw: { r1: math(600, 320, '4^2+5(-2)=16-10=6', { size: 40, color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'substitution', dx: 157, kind: 'teach', role: 'idea', title: 'Direct substitution',
      say: `[[d0:16]]Put the laws together and you get a shortcut. Polynomials and rational functions are built from sums, products and quotients.
        [[d1:18]]So for a polynomial p, {the limit of p of x as x approaches c is just p of c|$\\lim_{x\\to c}p(x)=p(c)$}.
        [[d2:14]]For a rational function, the same is true as long as the denominator is not zero at c.
        [[d3:16]]For example, the limit as x approaches two of x squared plus three x minus one is four plus six minus one, nine.`,
      draw: {
        d0: text(80, 70, 'Polynomials and rational functions are built from + − × ÷', { size: 28, color: 'muted' }),
        d1: math(80, 160, '\\lim_{x\\to c}p(x)=p(c)', { size: 42, color: 'blue' }),
        d2: math(80, 280, '\\lim_{x\\to c}\\frac{p(x)}{q(x)}=\\frac{p(c)}{q(c)}\\quad\\text{if }q(c)\\ne0', { size: 34 }),
        d3: math(80, 430, '\\lim_{x\\to2}(x^2+3x-1)=4+6-1=9', { size: 36, color: 'green' }),
      },
    },
    {
      id: 'example-zero', dx: 239, kind: 'teach', role: 'example', title: 'Worked example: when the bottom limit is zero',
      say: `[[z0:14]]Now try {the limit as x approaches negative one of x plus one, over x squared plus three x plus two|$\\lim_{x\\to-1}\\frac{x+1}{x^2+3x+2}$}.
        [[z1:16]]Substitute negative one and you get zero over zero. The quotient law does not apply, because the bottom limit is zero.
        [[z2:16]]Zero over zero is not an answer. It is a signal that the expression needs to be rewritten first, which is the next lesson's main skill.
        [[z3:16]]Here, the bottom factors as x plus one times x plus two, so for every x except negative one, the fraction equals one over x plus two.
        [[z4:16]]Now substitute: one over negative one plus two is one over one, so the limit is one.`,
      draw: {
        z0: math(80, 60, '\\lim_{x\\to-1}\\frac{x+1}{x^2+3x+2}', { size: 40 }),
        z1: math(80, 190, '\\frac{-1+1}{1-3+2}=\\frac{0}{0}', { size: 34, color: 'red' }),
        z2: label(80, 300, '0/0 means rewrite first, not "the answer is 0"', { color: 'amber' }),
        z3: math(80, 380, '\\frac{x+1}{(x+1)(x+2)}=\\frac{1}{x+2}\\quad(x\\ne-1)', { size: 34 }),
        z4: math(80, 520, '\\lim_{x\\to-1}\\frac{1}{x+2}=\\frac{1}{1}=1', { size: 38, color: 'green' }),
      },
    },
    {
      id: 'mistake', dx: 170, kind: 'teach', role: 'mistake', title: 'Common mistake: using a law that does not apply',
      say: `[[m0:14]]The most common mistake is splitting a limit when one of the pieces does not exist.
        [[m1:16]]Say the limit of f is three, but the limit of g does not exist because g jumps at c.
        [[m2:16]]You cannot write the limit of f plus g as three plus the limit of g, because that second limit is not a number.
        [[m3:16]]The laws only work when the limits on the right side exist. Check that first, every time.
        [[m4:14]]And if the limit of g is zero, do not use the quotient law for f over g at all.`,
      draw: {
        m0: text(80, 60, 'Mistake: splitting a limit that does not exist', { color: 'red', weight: 700, size: 34 }),
        m1: math(100, 170, '\\lim f=3,\\qquad \\lim g\\;\\text{does not exist}', { size: 32 }),
        m2: math(100, 280, '\\lim\\,[f+g]\\ne 3+\\lim g\\quad\\text{(not a number)}', { size: 32, color: 'red' }),
        m3: label(100, 400, 'Check that each limit exists before you split', { color: 'blue' }),
        m4: math(100, 490, '\\lim g=0\\;\\Rightarrow\\;\\text{no quotient law for } f/g', { size: 30, color: 'amber' }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'Explain the zero over zero',
      say: `[[w:18]]A classmate substitutes into {the limit as x approaches four of x squared minus sixteen, over x minus four|$\\lim_{x\\to4}\\frac{x^2-16}{x-4}$}, gets zero over zero, and writes that the limit does not exist.
        [[w2:14]]Explain what is wrong with that reasoning, and find the actual limit.`,
      draw: {
        w: math(600, 120, '\\lim_{x\\to4}\\frac{x^2-16}{x-4}\\;\\overset{?}{=}\\;\\text{DNE}', { size: 42, anchor: 'middle' }),
        w2: label(600, 260, 'What is wrong? What is the limit?', { color: 'amber', anchor: 'middle' }),
      },
      answer: {
        mode: 'open',
        via: 'either',
        expected: 'Getting 0/0 from substitution does not mean the limit fails to exist; it is indeterminate, so the quotient law cannot be used and the expression must be rewritten. Factoring gives (x−4)(x+4)/(x−4) = x+4 for x ≠ 4, so the limit is 4+4 = 8.',
        criteria: [
          'Says 0/0 is indeterminate (does not by itself mean the limit does not exist) or that the quotient law does not apply because the denominator limit is 0',
          'Rewrites the expression, for example by factoring x^2 − 16 as (x − 4)(x + 4) and cancelling',
          'Gets the limit 8',
        ],
      },
      reveal: {
        say: `[[v1:14]]Zero over zero only tells us to rewrite, it does not mean the limit is missing.
          [[v2:16]]Factor the top as x minus four times x plus four and cancel, leaving x plus four. [[v3:10]]Then substitute four to get eight.`,
        draw: {
          v1: label(600, 330, '0/0 → rewrite, not DNE', { color: 'blue', anchor: 'middle' }),
          v2: math(600, 410, '\\frac{(x-4)(x+4)}{x-4}=x+4\\quad(x\\ne4)', { size: 34, anchor: 'middle' }),
          v3: math(600, 530, '\\lim_{x\\to4}(x+4)=8', { size: 38, color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', dx: 152, kind: 'teach', role: 'exam-tip', title: 'AP exam tip',
      say: `[[x0:12]]On the AP exam, these rules often show up with a table or a graph instead of formulas.
        [[x1:18]]You read each one-sided or two-sided limit from the graph, then combine them with the laws, exactly like we did with numbers.
        [[x2:16]]Write each limit you read off on its own line before combining. It earns credit and catches sign errors.
        [[x3:16]]And when substitution gives a nonzero number over zero, the limit is not zero over zero. Expect unbounded behaviour instead.`,
      draw: {
        x0: text(80, 60, 'AP exam: limits from graphs and tables', { color: 'amber', weight: 700, size: 34 }),
        x1: text(100, 160, '1. Read each limit from the graph, then apply the laws', {}),
        x2: math(100, 260, '\\lim f=2,\\;\\lim g=-1\\;\\Rightarrow\\;\\lim\\,[f-3g]=2-3(-1)=5', { size: 30 }),
        x3: math(100, 380, '\\frac{\\text{nonzero}}{0}\\;\\Rightarrow\\;\\text{unbounded, not }\\tfrac{0}{0}', { size: 30, color: 'red' }),
      },
    },
    {
      id: 'check-sub', kind: 'check', role: 'idea', title: 'Pick the method',
      say: `[[k:16]]What is {the limit as x approaches one of x squared plus four, over x plus three|$\\lim_{x\\to1}\\frac{x^2+4}{x+3}$}?`,
      draw: { k: math(600, 140, '\\lim_{x\\to1}\\frac{x^2+4}{x+3}', { size: 52, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: '\\(\\tfrac{5}{4}\\)' },
          { text: '\\(\\tfrac{4}{3}\\)', misconception: 'That uses x = 0. Substitute the value x approaches, which is 1.' },
          { text: 'It does not exist, because the function is a fraction.', misconception: 'Rational functions have limits wherever the denominator is not zero. Here the bottom is 4 at x = 1.' },
          { text: '\\(\\tfrac{0}{0}\\), so it must be rewritten first.', misconception: 'Substituting 1 gives 5 over 4, not 0 over 0. No rewriting is needed.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[kk:16]]The denominator is four at x equals one, not zero, so direct substitution works: one plus four over one plus three, five fourths.`,
        draw: { kk: math(600, 320, '\\frac{1+4}{1+3}=\\frac{5}{4}', { size: 42, color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'recap', dx: 116, kind: 'teach', role: 'recap', title: 'Recap',
      say: `[[s1:16]]When the limits exist, limits of sums, differences, constant multiples, products, powers and roots behave the way you expect.
        [[s2:12]]Quotients work too, as long as the bottom limit is not zero.
        [[s3:14]]For polynomials, and for rational functions with a nonzero denominator, just substitute.
        [[s4:16]]Zero over zero means rewrite first. And never split a limit when one of the pieces does not exist.`,
      draw: {
        s1: math(80, 70, '\\lim(f\\pm g),\\ \\lim kf,\\ \\lim fg,\\ \\lim f^n\\;\\text{: combine the limits}', { size: 30 }),
        s2: math(80, 180, '\\lim\\frac{f}{g}=\\frac{\\lim f}{\\lim g}\\;\\text{ only if }\\lim g\\ne0', { size: 30 }),
        s3: text(80, 300, 'Polynomials and nonzero-denominator rationals: substitute', { color: 'blue', weight: 700 }),
        s4: text(80, 400, '0/0 → rewrite first.  Never split a limit that does not exist.', { color: 'amber', weight: 700 }),
      },
    },
  ],
};
