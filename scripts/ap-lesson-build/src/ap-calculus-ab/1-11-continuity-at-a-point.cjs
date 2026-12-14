module.exports = require('../calculus.cjs')({
  "topic": "1.11",
  "title": "Continuity at a point",
  "slug": "1-11-continuity-at-a-point",
  "hook": "Suppose you fill the hole at the wrong height. What still fails?",
  "concept": "Check three things at the target. There must be a function value, a finite two-sided limit and agreement between the two.",
  "rule": "\\lim_{x\\to a}f(x)=f(a)",
  "worked": [
    "f(x)=x+2\\ (x\\ne2),\\ f(2)=7",
    "\\lim_{x\\to2}f(x)=4\\ne7",
    "\\text{discontinuous}"
  ],
  "first": "The dot exists and the limit exists. Compare their heights. The mismatch alone breaks continuity.",
  "practice": [
    "g(x)=x^2\\ (x\\ne2),\\ g(2)=4",
    "L_-=L_+=4=g(2)",
    "\\text{continuous}",
    "\\text{jump}",
    "\\text{infinite}"
  ],
  "second": "The left and right branches meet at four. The assigned point lands exactly there.",
  "choice": [
    "If the value exists, what else must you verify?",
    "The limit exists and equals the value",
    "The slope is positive",
    "The function is one-to-one"
  ],
  "trap": "A filled dot answers only the first question. Look at both approaches too.",
  "transfer": "Is the absolute value of x continuous at zero despite its corner? Justify.",
  "result": "Yes, it is continuous.",
  "reason": "Both one-sided limits are zero and the assigned value is zero.",
  "prompt": "Is the assigned value compatible with continuity at two?",
  "next": "How do you check continuity at the left edge of a graph that starts at zero?",
  "start": "Take the line x plus two but change the output at two to seven. Which part of the definition breaks?",
  "tip": "State the value, the limit and the comparison in one connected argument. A finite limit alone cannot certify continuity.",
  "hints": [
    "Check the heights on either side of two. Is there a gap between them?",
    "The square stays finite near two. Look for a matching value instead."
  ]
});
