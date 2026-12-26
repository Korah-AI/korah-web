module.exports = require('../calculus.cjs')({
  "topic": "4.7",
  "title": "L’Hôpital’s rule",
  "slug": "4-7-lhopitals-rule",
  "hook": "Why does the ratio of two tiny changes sometimes equal a ratio of slopes?",
  "concept": "Check for zero over zero or an infinite magnitude over an infinite magnitude. Require differentiability nearby and a nonzero denominator derivative there. If the derivative ratio has a limit, use it.",
  "rule": "\\lim\\frac{f}{g}=\\lim\\frac{f'}{g'}\\quad\\text{under the hypotheses}",
  "worked": [
    "\\lim_{x\\to0}\\frac{e^x-1}{x}",
    "\\lim_{x\\to0}\\frac{e^x}1",
    "1"
  ],
  "first": "Both expressions vanish at zero. Their local slopes approach one. Differentiate top and bottom separately.",
  "practice": [
    "\\lim_{x\\to\\infty}\\frac{\\ln x}{x}",
    "\\lim_{x\\to\\infty}\\frac{1/x}{1}",
    "0",
    "1",
    "+\\infty"
  ],
  "second": "Both quantities grow without bound, but the logarithm grows much more slowly. Its derivative approaches zero.",
  "choice": [
    "Which form qualifies directly?",
    "Zero over zero",
    "One over zero",
    "Zero times infinity"
  ],
  "trap": "Check the original form before differentiating. Products may need rewriting as quotients.",
  "transfer": "Evaluate the limit of one minus cosine x over x squared at zero and justify each use of the rule.",
  "result": "The limit is one half.",
  "reason": "The original quotient and then sine x over twice x both give zero over zero. A second application gives cosine x over two.",
  "prompt": "Which limit describes the logarithm divided by x at positive infinity?",
  "next": "On a trip with an average velocity of four, must the cart reach that velocity at some instant?",
  "start": "Consider e to x minus one, all divided by x. Check the original limit at zero before applying the rule.",
  "tip": "Show the indeterminate form each time you use the rule. Differentiate the numerator and denominator separately.",
  "hints": [
    "A derivative of one would fit the linear denominator. The logarithm has a different derivative.",
    "An unbounded numerator can still grow much more slowly than its denominator."
  ]
});
