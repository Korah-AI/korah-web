module.exports = require('../calculus.cjs')({
  "topic": "6.9",
  "title": "Integration by substitution",
  "slug": "6-9-integration-by-substitution",
  "hook": "Can we undo a chain rule whose inner derivative is hiding in plain sight?",
  "concept": "Choose a repeated inner expression as u. Convert its differential and every remaining factor. For a definite integral convert both bounds or return to x before evaluating.",
  "rule": "u=g(x),\\quad du=g'(x)\\,dx",
  "worked": [
    "\\int2x\\cos(x^2)\\,dx",
    "u=x^2,\\quad\\int\\cos u\\,du",
    "\\sin(x^2)+C"
  ],
  "first": "The twice x factor is exactly the derivative of the inside. The new integral is just cosine.",
  "practice": [
    "\\int_0^1 2x e^{x^2+1}\\,dx",
    "u=x^2+1,\\quad\\int_1^2e^u\\,du",
    "e^2-e",
    "e-1",
    "e^2"
  ],
  "second": "The new endpoints are one and two. Subtract the exponential at the lower bound.",
  "choice": [
    "What must change if you evaluate in u?",
    "Both endpoint values through the substitution",
    "Only the upper bound",
    "The answer must keep x"
  ],
  "trap": "After changing variables, old x bounds no longer name the same inputs in the new integral.",
  "transfer": "Integrate x times cosine of x squared and explain the coefficient.",
  "result": "One half sine of x squared plus a constant.",
  "reason": "The differential of x squared is twice x dx, so compensate with one half.",
  "prompt": "Evaluate the integral by converting both endpoints.",
  "next": "What if the numerator looks too large for a direct substitution?",
  "start": "In twice x times cosine of x squared, look for an inner expression whose derivative is already standing beside it.",
  "tip": "Show the substitution and differential. Before evaluating, check that the bounds and integrand refer to the same variable.",
  "hints": [
    "Those would be the original bounds. Evaluate the new variable at each end.",
    "The lower endpoint contributes an exponential value too. Include it in the subtraction."
  ]
});
