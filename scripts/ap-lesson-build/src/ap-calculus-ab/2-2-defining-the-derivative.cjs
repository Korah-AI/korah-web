const { text, math, label, axes, curve, dot } = require('../helpers.cjs');

const sq = x => x * x;

module.exports = {
  slug: '2-2-defining-the-derivative',
  unit: 2,
  topic: '2.2',
  title: 'Defining the derivative of a function and using derivative notation',
  objectives: [
    { code: 'CHA-2.B', statement: 'Represent the derivative of a function as the limit of a difference quotient.' },
    { code: 'CHA-2.C', statement: 'Determine the equation of a line tangent to a curve at a given point.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'A rate at one instant',
      say: `[[ax:10]][[c1:10]]Here is the curve {f of x equals x squared|$f(x)=x^2$}, and we want to know how fast it is rising.
        [[p1:12]][[p3:12]]Between x equals one and x equals three, the output climbs from one to nine.
        [[avg:20]]The average rate of change is nine minus one, over three minus one, which is four.
        [[sec:14]]That is the slope of this secant line, drawn through the two points.
        [[q:16]]But what is the rate of change at exactly x equals one? One point alone cannot make a slope.`,
      draw: {
        ax: axes(110, 90, 480, 480, [-1, 4], [-1, 10], { xticks: [1, 2, 3], yticks: [2, 4, 6, 8], xlabel: 'x', ylabel: 'y' }),
        c1: curve('ax', sq, { from: -1, to: 3.15 }),
        p1: dot(1, 1, { on: 'ax', color: 'pink' }),
        p3: dot(3, 9, { on: 'ax', color: 'pink' }),
        avg: math(660, 130, '\\frac{f(3)-f(1)}{3-1}=\\frac{9-1}{2}=4', { size: 32, color: 'amber' }),
        sec: curve('ax', x => 4 * x - 3, { from: 0.5, to: 3.2, color: 'amber' }),
        q: text(660, 280, 'Slope at exactly x = 1?', { color: 'muted' }),
      },
    },
    {
      id: 'shrink', kind: 'teach', role: 'idea', title: 'Shrinking the gap', keep: true,
      say: `[[s2:16]]Move the second point closer. From one to two, the secant slope is four minus one, over one, which is three.
        [[s15:14]]From one to one and a half, the slope is two and a half.
        [[tab:24]]Call the gap h. As h shrinks to one tenth, then one hundredth, the slopes go two point one, then two point zero one.
        [[tan:16]]The secants are settling onto one line, the tangent line at x equals one, [[two:12]]and their slopes are heading to two.`,
      draw: {
        s2: curve('ax', x => 3 * x - 2, { from: 0.4, to: 2.6, color: 'teal' }),
        s15: curve('ax', x => 2.5 * x - 1.5, { from: 0.3, to: 2.6, color: 'teal' }),
        tab: math(660, 380, '\\begin{array}{c|cccc}h&1&0.5&0.1&0.01\\\\ \\hline \\text{slope}&3&2.5&2.1&2.01\\end{array}', { size: 28 }),
        tan: curve('ax', x => 2 * x - 1, { from: 0, to: 2.8, color: 'green' }),
        two: label(660, 510, 'Slopes head to 2', { color: 'green' }),
      },
    },
    {
      id: 'definition', kind: 'teach', role: 'idea', title: 'The derivative as a limit',
      say: `[[def:22]]That limit is the derivative. {f prime of a is the limit as h approaches zero of f of a plus h, minus f of a, all over h|$f'(a)=\\lim_{h\\to0}\\frac{f(a+h)-f(a)}{h}$}.
        [[sec:16]]The fraction is a difference quotient, the slope of a secant from a to a plus h.
        [[lim:14]]Letting h go to zero turns the secant into the tangent.
        [[not:20]]You will see the derivative written as f prime of x, as d y d x, or as y prime. They all mean the same thing.
        [[alt:16]]Some books let x approach a instead of using h. It is the same limit, written another way.`,
      draw: {
        def: math(600, 60, "f'(a)=\\lim_{h\\to0}\\frac{f(a+h)-f(a)}{h}", { size: 52, anchor: 'middle' }),
        sec: label(600, 240, 'difference quotient = slope of a secant', { color: 'amber', anchor: 'middle' }),
        lim: label(600, 310, 'h → 0 turns the secant into the tangent', { color: 'green', anchor: 'middle' }),
        not: math(600, 400, "f'(x),\\qquad \\frac{dy}{dx},\\qquad y'", { size: 40, anchor: 'middle' }),
        alt: math(600, 530, "f'(a)=\\lim_{x\\to a}\\frac{f(x)-f(a)}{x-a}", { size: 34, color: 'muted', anchor: 'middle' }),
      },
    },
    {
      id: 'check-build', kind: 'check', role: 'idea', title: 'Build the limit',
      say: `[[c:16]]For {f of x equals x cubed|$f(x)=x^3$}, which expression is equal to {f prime of three|$f'(3)$}?`,
      draw: { c: math(600, 100, "f(x)=x^3,\\qquad f'(3)=\\;?", { size: 48, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: '\\(\\displaystyle\\lim_{h\\to0}\\frac{(3+h)^3-27}{h}\\)' },
          { text: '\\(\\displaystyle\\frac{(3+h)^3-27}{h}\\)', misconception: 'Without the limit this is the slope of one secant line, an average rate. The derivative is the limit as h goes to 0.' },
          { text: '\\(\\displaystyle\\lim_{h\\to0}\\frac{(3+h)^3-27}{3}\\)', misconception: 'Divide by the change in x, which is h, not by 3.' },
          { text: '\\(\\displaystyle\\lim_{h\\to0}\\frac{3^3+h-27}{h}\\)', misconception: 'f(3 + h) means cube all of 3 + h, so it is (3 + h)³, not 3³ + h.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[r1:16]]The change in output is f of three plus h, minus f of three, which is three plus h cubed minus twenty seven.
          [[r2:12]]Divide by the change in input, h, and take the limit as h goes to zero.`,
        draw: {
          r1: math(600, 40, 'f(3+h)-f(3)=(3+h)^3-27', { size: 36, color: 'green', anchor: 'middle' }),
          r2: math(600, 140, "f'(3)=\\lim_{h\\to0}\\frac{(3+h)^3-27}{h}", { size: 36, color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'example-limit', kind: 'teach', role: 'example', title: 'Worked example: a derivative from the definition',
      say: `[[e0:22]]Let us find f prime of three for f of x equals x squared, straight from the definition. The quotient is three plus h squared, minus nine, over h.
        [[e1:18]]Expand the top. Three plus h squared is nine plus six h plus h squared, and the nines cancel.
        [[e2:18]]Now every term on top has an h, so factor it out and cancel it with the h on the bottom. That leaves six plus h.
        [[e3:14]]As h goes to zero, six plus h goes to six. So f prime of three is six.`,
      draw: {
        e0: math(600, 40, "f'(3)=\\lim_{h\\to0}\\frac{(3+h)^2-9}{h}", { size: 36, anchor: 'middle' }),
        e1: math(600, 160, '=\\lim_{h\\to0}\\frac{9+6h+h^2-9}{h}', { size: 36, anchor: 'middle' }),
        e2: math(600, 280, '=\\lim_{h\\to0}\\frac{h(6+h)}{h}=\\lim_{h\\to0}(6+h)', { size: 36, anchor: 'middle' }),
        e3: math(600, 400, "f'(3)=6", { size: 44, color: 'green', anchor: 'middle' }),
      },
    },
    {
      id: 'example-tangent', kind: 'teach', role: 'example', title: 'Worked example: the tangent line',
      say: `[[ax5:8]][[c5:8]]Now use that slope. On the same curve, x squared, take the point where x is three.
        [[pt:14]][[r0:14]]The point is three, f of three, which is three, nine.
        [[r1:14]]The slope there is f prime of three, which we just found is six.
        [[tl:18]][[r2:18]]Point slope form gives the tangent line: y minus nine equals six times x minus three.
        [[r3:14]]If you want slope intercept form, that is y equals six x minus nine.`,
      draw: {
        ax5: axes(110, 90, 480, 480, [-1, 4], [-1, 10], { xticks: [1, 2, 3], yticks: [2, 4, 6, 8], xlabel: 'x', ylabel: 'y' }),
        c5: curve('ax5', sq, { from: -1, to: 3.15 }),
        pt: dot(3, 9, { on: 'ax5', color: 'pink' }),
        r0: math(660, 120, '\\text{point: }(3,\\,f(3))=(3,\\,9)', { size: 30 }),
        r1: math(660, 210, "\\text{slope: }f'(3)=6", { size: 30 }),
        tl: curve('ax5', x => 6 * x - 9, { from: 1.4, to: 3.15, color: 'green' }),
        r2: math(660, 310, 'y-9=6(x-3)', { size: 40, color: 'green' }),
        r3: math(660, 420, 'y=6x-9', { size: 32, color: 'muted' }),
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: letting h be zero too soon', dx: 250,
      say: `[[m0:14]]The most common mistake is putting h equal to zero before simplifying.
        [[m1:16]]Do that and every difference quotient becomes zero over zero, which tells you nothing.
        [[m2:16]]Zero over zero means simplify first. Cancel the h, then let h go to zero.
        [[m3:16]]A second trap is in the tangent line. The slope is f prime of a, not f of a.
        [[m4:14]]The point uses f of a for its height, and the slope uses f prime of a.`,
      draw: {
        m0: text(80, 60, 'Mistake: putting h = 0 too soon', { color: 'red', weight: 700, size: 34 }),
        m1: math(100, 160, '\\frac{(3+h)^2-9}{h}\\;\\xrightarrow{\\;h=0\\;}\\;\\frac{0}{0}', { size: 34, color: 'red' }),
        m2: label(100, 290, 'Simplify first: cancel the h, then let h → 0', { color: 'blue' }),
        m3: text(100, 380, 'Second trap: the slope is f′(a), not f(a)', { color: 'amber', weight: 700 }),
        m4: math(100, 470, "y-f(a)=f'(a)\\,(x-a)", { size: 36, color: 'green' }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'Use the definition',
      say: `[[w:20]]For {f of x equals x squared plus x|$f(x)=x^2+x$}, use the limit definition to find {f prime of two|$f'(2)$}.
        [[w2:10]]Write the difference quotient, simplify it, and take the limit.`,
      draw: {
        w: math(600, 80, "f(x)=x^2+x,\\qquad f'(2)=\\lim_{h\\to0}\\frac{f(2+h)-f(2)}{h}", { size: 38, anchor: 'middle' }),
        w2: label(600, 230, 'Write it, simplify it, take the limit', { color: 'amber', anchor: 'middle' }),
      },
      answer: {
        mode: 'open',
        via: 'either',
        expected: 'f(2+h) = (2+h)^2 + (2+h) = 6 + 5h + h^2 and f(2) = 6, so the quotient is (5h + h^2)/h = 5 + h for h ≠ 0. The limit as h → 0 is 5, so f\'(2) = 5.',
        criteria: [
          'Writes the difference quotient with f(2 + h) = (2 + h)^2 + (2 + h) and f(2) = 6, over h',
          'Simplifies, for example to (5h + h^2)/h = 5 + h, cancelling h before taking the limit',
          'Gets f\'(2) = 5',
        ],
      },
      reveal: {
        say: `[[v1:18]]f of two plus h is two plus h squared, plus two plus h, which is six plus five h plus h squared. And f of two is six.
          [[v2:14]]So the quotient is five h plus h squared, over h, which is five plus h.
          [[v3:10]]As h goes to zero, that goes to five.`,
        draw: {
          v1: math(600, 40, 'f(2+h)-f(2)=(6+5h+h^2)-6=5h+h^2', { size: 34, anchor: 'middle' }),
          v2: math(600, 140, '\\frac{5h+h^2}{h}=5+h', { size: 36, anchor: 'middle' }),
          v3: math(600, 260, "f'(2)=\\lim_{h\\to0}(5+h)=5", { size: 38, color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', kind: 'teach', role: 'exam-tip', title: 'AP exam tip', dx: 160,
      say: `[[x0:14]]On the AP exam, the definition often shows up in disguise, as a limit you are asked to recognise.
        [[x1:20]]Take {the limit as h approaches zero of the square root of nine plus h, minus three, over h|$\\lim_{h\\to0}\\frac{\\sqrt{9+h}-3}{h}$}.
        [[x2:16]]Match it to the definition. The function is the square root of x, and a is nine.
        [[x3:16]]So this limit is f prime of nine for f of x equals root x. No algebra needed.
        [[x4:16]]Watch for the other form too, with x approaching a and x minus a on the bottom.`,
      draw: {
        x0: text(80, 60, 'AP exam: spot the derivative in disguise', { color: 'amber', weight: 700, size: 34 }),
        x1: math(100, 160, '\\lim_{h\\to0}\\frac{\\sqrt{9+h}-3}{h}', { size: 36 }),
        x2: math(100, 290, 'f(x)=\\sqrt{x},\\quad a=9,\\quad f(9)=3', { size: 32, color: 'blue' }),
        x3: math(100, 380, "\\text{the limit is }f'(9)", { size: 34, color: 'green' }),
        x4: math(100, 470, "\\lim_{x\\to a}\\frac{f(x)-f(a)}{x-a}\\text{ is the same derivative}", { size: 30, color: 'muted' }),
      },
    },
    {
      id: 'check-tangent', kind: 'check', role: 'idea', title: 'Write the tangent line',
      say: `[[k:20]]Suppose {f of four is seven|$f(4)=7$} and {f prime of four is negative two|$f'(4)=-2$}. Which is the line tangent to the graph of f at x equals four?`,
      draw: {
        k: math(600, 80, "f(4)=7,\\qquad f'(4)=-2", { size: 48, anchor: 'middle' }),
      },
      answer: {
        mode: 'choice',
        options: [
          { text: '\\(y-7=-2(x-4)\\)' },
          { text: '\\(y-4=-2(x-7)\\)', misconception: 'The point is (4, 7): x is 4 and y is 7. The coordinates are swapped.' },
          { text: '\\(y-7=4(x+2)\\)', misconception: 'The slope is f′(4) = −2. The 4 is the x-coordinate, not the slope.' },
          { text: '\\(y=-2x+7\\)', misconception: '7 is the height at x = 4, not at x = 0, so it is not the y-intercept.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[t1:14]]The point is four, seven, and the slope is f prime of four, negative two.
          [[t2:16]]So y minus seven equals negative two times x minus four, which is y equals negative two x plus fifteen.`,
        draw: {
          t1: math(600, 40, "\\text{point }(4,\\,7),\\qquad\\text{slope }f'(4)=-2", { size: 32, anchor: 'middle' }),
          t2: math(600, 140, 'y-7=-2(x-4)\\quad\\Longleftrightarrow\\quad y=-2x+15', { size: 36, color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap', dx: 120,
      say: `[[s1:16]]An average rate of change is a difference quotient, the slope of a secant line.
        [[s2:16]]The derivative is the limit of that quotient as h goes to zero, the slope of the tangent line.
        [[s3:12]]Simplify before you let h be zero, because zero over zero tells you nothing.
        [[s4:18]]For a tangent line, use the point a, f of a, and the slope f prime of a, in point slope form.`,
      draw: {
        s1: math(80, 60, '\\frac{f(a+h)-f(a)}{h}\\;\\text{: slope of a secant}', { size: 32 }),
        s2: math(80, 180, "f'(a)=\\lim_{h\\to0}\\frac{f(a+h)-f(a)}{h}\\;\\text{: slope of the tangent}", { size: 32 }),
        s3: text(80, 310, 'Simplify, then let h → 0', { color: 'blue', weight: 700 }),
        s4: math(80, 400, "y-f(a)=f'(a)\\,(x-a)", { size: 36, color: 'green' }),
      },
    },
  ],
};
