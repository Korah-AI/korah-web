module.exports = require('../calculus.cjs')({
  "topic": "1.14",
  "title": "Vertical asymptotes",
  "slug": "1-14-vertical-asymptotes",
  "hook": "Why can we repair a missing point in a line but not the spike of a reciprocal?",
  "concept": "A vertical asymptote occurs when at least one side grows without bound near a finite input. Track the sign of each factor on each side.",
  "rule": "\\lim_{x\\to a^\\pm}f(x)=+\\infty\\ \\text{or}\\ -\\infty",
  "worked": [
    "f(x)=\\frac1{x-2}",
    "x\\to2^-:\\ -\\infty,\\quad x\\to2^+:\\ +\\infty",
    "x=2"
  ],
  "first": "Just left of two the denominator is tiny and negative. On the right it is tiny and positive. Both branches identify the same vertical line.",
  "practice": [
    "\\lim_{x\\to2}\\frac1{(x-2)^2}",
    "(x-2)^2\\to0^+",
    "+\\infty",
    "-\\infty",
    "0"
  ],
  "second": "Squaring keeps the denominator positive on either side. Both branches rise.",
  "choice": [
    "What test distinguishes a hole from a vertical asymptote?",
    "Check unbounded behavior",
    "Find any zero denominator",
    "Look for a horizontal tangent"
  ],
  "trap": "A common factor may cancel first. A zero denominator by itself does not classify the break.",
  "transfer": "Describe both sides of negative one over x squared at zero and identify the asymptote.",
  "result": "Both sides tend to negative infinity and the vertical asymptote is x equals zero.",
  "reason": "The denominator approaches zero through positive values while the numerator stays negative.",
  "prompt": "Which way do the two branches go near two?",
  "next": "What happens if we follow a reciprocal branch far away from its vertical spike?",
  "start": "Take one divided by x minus two, with the entire difference below the fraction bar. Follow both sides of two.",
  "tip": "Report the vertical line as x equals a number. State the direction of divergence on each side with separate limits.",
  "hints": [
    "The denominator is squared. Can the sign remain negative?",
    "A tiny positive divisor makes a reciprocal larger. Try one hundredth."
  ]
});
