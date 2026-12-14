module.exports = require('../calculus.cjs')({
  "topic": "1.7",
  "title": "Choosing a limit strategy",
  "slug": "1-7-choosing-a-limit-strategy",
  "hook": "Should every limit with a fraction start with factoring?",
  "concept": "Try substitution first. If a denominator approaches zero, inspect the numerator. A shared zero invites algebra. A nonzero numerator calls for a sign check on each side.",
  "rule": "\\frac00\\ \\text{or}\\ \\frac{k}{0},\\ k\\ne0",
  "worked": [
    "\\lim_{x\\to2}\\frac{x^2+1}{x+1}",
    "\\frac{4+1}{2+1}",
    "\\frac53"
  ],
  "first": "The denominator approaches three. The quotient law finishes this one without any factoring.",
  "practice": [
    "\\lim_{x\\to2}\\frac{x^2-4}{x-2}",
    "\\lim_{x\\to2}(x+2)",
    "4",
    "0",
    "2"
  ],
  "second": "Here both parts vanish. Factor first, then substitute into the reduced expression.",
  "choice": [
    "Which first move fits a difference of square roots giving zero over zero?",
    "Multiply by the conjugate",
    "Declare an infinite limit",
    "Cancel the radicals"
  ],
  "trap": "The conjugate turns a difference of roots into a difference of squares. Check for a common factor afterward.",
  "transfer": "Explain why the limit of one over x at zero cannot be evaluated by cancellation.",
  "result": "There is no two-sided limit.",
  "reason": "The numerator stays positive while the denominator changes sign, giving opposite unbounded trends.",
  "prompt": "What is the limiting value of this quotient at two?",
  "next": "Can a wildly oscillating graph still settle on one height?",
  "start": "Try two in the fraction with x squared plus one on top and x plus one below.",
  "tip": "Say which form you see before choosing a technique. A valid direct substitution should end the calculation.",
  "hints": [
    "Zero over zero leaves the limit undetermined. Factor the numerator.",
    "You found the target input. Now evaluate the remaining factor there."
  ]
});
