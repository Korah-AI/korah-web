module.exports = require('../calculus.cjs')({
  "topic": "1.8",
  "title": "The squeeze theorem",
  "slug": "1-8-the-squeeze-theorem",
  "hook": "Can a wildly oscillating graph still settle on one height?",
  "concept": "Trap a function between two others in a neighborhood. If both bounds approach the same number, every value trapped between them is forced toward that number.",
  "rule": "g\\le f\\le h,\\quad g,h\\to L\\Rightarrow f\\to L",
  "worked": [
    "\\lim_{x\\to0}x^2\\sin(1/x)",
    "-x^2\\le x^2\\sin(1/x)\\le x^2",
    "0"
  ],
  "first": "The sine keeps oscillating. Watch the shrinking gap between the parabolas. Both edges close in at zero.",
  "practice": [
    "\\lim_{x\\to0}(3+x^2\\cos(1/x))",
    "3-x^2\\le f(x)\\le3+x^2",
    "3",
    "0",
    "1"
  ],
  "second": "The oscillation shrinks around a baseline of three. The vertical shift moves both bounds together.",
  "choice": [
    "What makes the squeeze decisive?",
    "Both bounds have the same limit",
    "The middle curve is monotone",
    "The middle function is defined at the target"
  ],
  "trap": "The bounds must close the gap. Being bounded between two different constants alone proves very little.",
  "transfer": "If the absolute value of f minus five is at most twice the absolute value of x, find the limit at zero and explain.",
  "result": "The limit is five.",
  "reason": "The distance from five is squeezed between zero and a quantity tending to zero.",
  "prompt": "Where does the oscillation settle as x approaches zero?",
  "next": "If a table looks smooth but the formula excludes a point, do they actually disagree?",
  "start": "The sine of one over x swings between negative one and one. Multiply all three parts of that bound by x squared.",
  "tip": "State both inequalities and both limiting values. A picture of the oscillations alone cannot establish the squeeze.",
  "hints": [
    "The shrinking term tends to zero. What constant was added?",
    "One bounds the cosine alone. Include the factor and the vertical shift."
  ]
});
