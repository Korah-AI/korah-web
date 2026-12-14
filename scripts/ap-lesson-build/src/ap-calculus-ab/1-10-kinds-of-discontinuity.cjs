module.exports = require('../calculus.cjs')({
  "topic": "1.10",
  "title": "Kinds of discontinuity",
  "slug": "1-10-kinds-of-discontinuity",
  "hook": "Could one pencil dot repair every break in a graph?",
  "concept": "A removable break has a finite common limit. A jump has unequal finite side limits. An infinite discontinuity has unbounded behavior on at least one side.",
  "rule": "\\text{hole}\\qquad\\text{jump}\\qquad\\text{unbounded branch}",
  "worked": [
    "f(x)=\\frac{x^2-4}{x-2}",
    "x+2,\\ x\\ne2",
    "\\text{removable}"
  ],
  "first": "The missing point from the last lesson has one agreed height. Filling it restores continuity.",
  "practice": [
    "g(x)=\\frac{\\lvert x\\rvert}{x},\\ x\\to0",
    "L_-=-1,\\ L_+=1",
    "\\text{jump}",
    "\\text{removable}",
    "\\text{infinite}"
  ],
  "second": "Negative inputs give negative one. Positive inputs give one. Both sides stay finite but they disagree.",
  "choice": [
    "Which break can be fixed by changing one function value?",
    "A removable break",
    "A jump",
    "A vertical asymptote"
  ],
  "trap": "Changing one dot leaves all the surrounding heights untouched.",
  "transfer": "Classify the break of one over x squared at zero and explain whether a new dot fixes it.",
  "result": "The discontinuity is infinite and cannot be removed.",
  "reason": "Both sides grow without bound so there is no finite height to assign.",
  "prompt": "How would you classify the break at zero?",
  "next": "Suppose you fill the hole at the wrong height. What still fails?",
  "start": "Examine the quotient of x squared minus four by x minus two. Can one new value complete this graph?",
  "tip": "Describe each side explicitly. The words undefined at the point do not tell a reader which type of break you found.",
  "hints": [
    "A removable break needs identical finite approaches. Test a negative input.",
    "Both branches stay at finite heights. Is either one actually unbounded?"
  ]
});
