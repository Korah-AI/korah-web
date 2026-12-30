module.exports = require('../calculus.cjs')({
  "topic": "1.6",
  "title": "Rewriting a limit",
  "slug": "1-6-rewriting-a-limit",
  "hook": "What can you do when substitution gives zero over zero?",
  "concept": "Zero over zero leaves the outcome undecided. Replace the expression with one that agrees for nearby inputs. Try factoring a polynomial or multiplying by a conjugate.",
  "rule": "x\\ne a:\\ \\frac{(x-a)q(x)}{x-a}=q(x)",
  "worked": [
    "\\lim_{x\\to3}\\frac{x^2-9}{x-3}",
    "\\lim_{x\\to3}(x+3)",
    "6"
  ],
  "first": "Factor the difference of squares. The shared factor cancels away from three, leaving a line with a hole.",
  "practice": [
    "\\lim_{x\\to0}\\frac{\\sqrt{4+x}-2}{x}",
    "\\lim_{x\\to0}\\frac1{\\sqrt{4+x}+2}",
    "\\frac14",
    "0",
    "4"
  ],
  "second": "Multiply top and bottom by the conjugate. The numerator becomes x, and cancellation leaves a denominator approaching four.",
  "choice": [
    "What must agree after a rewrite?",
    "Values near the target",
    "Values at every real input",
    "Only the value at the target"
  ],
  "trap": "Cancel common factors only. Terms joined by addition cannot simply disappear.",
  "transfer": "Find the limit of x squared minus one divided by x minus one as x approaches one. Explain the cancellation.",
  "result": "The limit is two.",
  "reason": "For x different from one the quotient equals x plus one, which approaches two.",
  "prompt": "Evaluate the limit as the step approaches zero. Try the conjugate.",
  "next": "Should every limit with a fraction start with factoring?",
  "start": "Let x approach three in the quotient of x squared minus nine by x minus three.",
  "tip": "Write the restriction beside the canceled expression. Agreement away from three is precisely what a limit requires.",
  "hints": [
    "The substitution gave zero divided by zero. That is a request for another step.",
    "After cancellation the conjugate remains in the denominator. Keep the reciprocal."
  ]
});
