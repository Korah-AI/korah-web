module.exports = require('../calculus.cjs')({
  "topic": "1.13",
  "title": "Repairing a break",
  "slug": "1-13-repairing-a-break",
  "hook": "How do we choose the one value that makes a missing point fit?",
  "concept": "Find the common limiting height before assigning a value. For a piecewise join, equate the approaching expressions and check the included branch.",
  "rule": "f(a):=\\lim_{x\\to a}f(x)",
  "worked": [
    "f(x)=\\frac{x^2-9}{x-3},\\ x\\ne3",
    "x+3\\to6",
    "f(3)=6"
  ],
  "first": "The reduced line approaches six from both sides. That is the only height that repairs this hole.",
  "practice": [
    "f(x)=\\begin{cases}kx&x<2\\\\x+4&x\\ge2\\end{cases}",
    "2k=6",
    "k=3",
    "k=6",
    "k=2"
  ],
  "second": "The right branch already includes six at the join. Divide the matching equation by two to find the coefficient.",
  "choice": [
    "What if the two finite sides disagree?",
    "No single height works",
    "Use their average",
    "Choose the larger height"
  ],
  "trap": "A replacement value has no effect on the approaching branches.",
  "transfer": "A line of slope two through the origin meets x plus b at x equals three. Choose b for continuity and justify.",
  "result": "The constant must be three.",
  "reason": "The left branch reaches six so three plus b must equal six.",
  "prompt": "Which coefficient makes both branches meet at two?",
  "next": "Why can we repair a missing point in a line but not the spike of a reciprocal?",
  "start": "Our original quotient was undefined at three. We can now design a continuous extension of that function.",
  "tip": "Check the proposed constant in both pieces. At the join the included branch still determines the actual function value.",
  "hints": [
    "Six is the required height. The parameter is multiplied by the input.",
    "Two is the joining input. Set the left height equal to the right height."
  ]
});
