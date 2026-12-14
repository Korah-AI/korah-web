module.exports = require('../calculus.cjs')({
  "topic": "1.15",
  "title": "Limits at infinity",
  "slug": "1-15-limits-at-infinity",
  "hook": "What happens if we follow a reciprocal branch far away from its vertical spike?",
  "concept": "A finite limit as the input grows without bound gives a horizontal asymptote. For rational functions divide by the highest denominator power and check each end.",
  "rule": "\\lim_{x\\to\\infty}f(x)=L\\Rightarrow y =L",
  "worked": [
    "\\lim_{x\\to\\infty}\\frac{3x+1}{x-2}",
    "\\lim_{x\\to\\infty}\\frac{3+1/x}{1-2/x}",
    "3"
  ],
  "first": "Divide top and bottom by x. The fractional pieces fade toward zero, leaving three over one.",
  "practice": [
    "\\lim_{x\\to-\\infty}\\frac{x}{\\sqrt{x^2+1}}",
    "\\frac{x}{\\lvert x\\rvert}\\frac1{\\sqrt{1+1/x^2}}",
    "-1",
    "1",
    "0"
  ],
  "second": "The square root of x squared is absolute x. At the negative end, x divided by absolute x is negative one.",
  "choice": [
    "Can a curve cross its horizontal asymptote?",
    "Yes at finite inputs",
    "Never",
    "Only at infinity"
  ],
  "trap": "An end-behavior statement describes what happens far away. It places no blanket ban on crossings.",
  "transfer": "Find the horizontal asymptote of two x squared over x squared plus five. Justify both ends.",
  "result": "The horizontal line is y equals two.",
  "reason": "Dividing by x squared leaves two over one plus a term approaching zero at either end.",
  "prompt": "Evaluate the limit at negative infinity. Pay attention to the sign.",
  "next": "If a continuous graph starts below a level and ends above it, can it miss that level?",
  "start": "Let x become large in three x plus one divided by x minus two. Compare the highest powers first.",
  "tip": "State which end of the graph you are analyzing. A horizontal asymptote is written as y equals the limiting height.",
  "hints": [
    "The input is negative here. The square root below it must remain positive.",
    "Both numerator and denominator grow in magnitude at comparable rates."
  ]
});
