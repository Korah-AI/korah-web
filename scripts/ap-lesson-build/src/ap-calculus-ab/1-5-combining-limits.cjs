module.exports = require('../calculus.cjs')({
  "topic": "1.5",
  "title": "Combining limits",
  "slug": "1-5-combining-limits",
  "hook": "If one table suggests four and another suggests one, can we predict their combined output?",
  "concept": "Finite limits add, subtract and multiply. You may divide when the limiting denominator is nonzero. Continuous functions preserve limits at points in their domains.",
  "rule": "f\\to L,\\ g\\to M\\ne0\\ \\Rightarrow\\ \\frac fg\\to\\frac LM",
  "worked": [
    "f\\to4,\\ g\\to1:\\ 2f+3g",
    "2(4)+3(1)",
    "11"
  ],
  "first": "Use each trend in its own term. Multiply before adding and keep the coefficients attached.",
  "practice": [
    "f\\to4,\\ g\\to1:\\ \\frac{f-g}{f+g}",
    "\\frac{4-1}{4+1}",
    "\\frac35",
    "\\frac53",
    "3"
  ],
  "second": "First check the denominator. It heads to five, so dividing the limiting values is legitimate.",
  "choice": [
    "When does the quotient law apply directly?",
    "The denominator limit is nonzero",
    "The numerator must vanish",
    "Both limits must be positive"
  ],
  "trap": "Check the bottom first. A zero denominator needs a different argument even if the top also vanishes.",
  "transfer": "If f approaches three and g approaches negative two, find the limit of f squared plus f times g. Justify.",
  "result": "The limit is three.",
  "reason": "The power and product laws give nine plus negative six.",
  "prompt": "Find the limiting ratio of the difference to the sum.",
  "next": "What can you do when substitution gives zero over zero?",
  "start": "Suppose f approaches four while g approaches one. We want twice the first function plus three times the second.",
  "tip": "Show the limiting denominator separately before applying the quotient law. This is where an otherwise plausible calculation can fail.",
  "hints": [
    "Check the order of the difference and the sum in the fraction.",
    "The difference gives only the numerator. What is the limiting denominator?"
  ]
});
