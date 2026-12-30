module.exports = require('../calculus.cjs')({
  "topic": "6.14",
  "title": "Selecting an integration method",
  "slug": "6-14-selecting-an-integration-method",
  "hook": "Can two fractions with the same denominator need completely different methods?",
  "concept": "Inspect the full integrand. Look for a direct rule, an inner derivative, a polynomial quotient or a shifted square. Verify an indefinite result by differentiating.",
  "rule": "\\frac{g'}g\\ \\longrightarrow\\ \\ln\\lvert g\\rvert+C",
  "worked": [
    "\\int\\frac{2x}{1+x^2}\\,dx",
    "u=1+x^2,\\quad\\int\\frac{du}u",
    "\\ln(1+x^2)+C"
  ],
  "first": "Here the numerator is the derivative of the denominator. Substitution produces a logarithm, and the original denominator is always positive.",
  "practice": [
    "\\int_0^1\\frac{dx}{1+x^2}",
    "[\\arctan x]_0^1",
    "\\frac\\pi4",
    "\\ln 2",
    "\\frac12"
  ],
  "second": "Remove the twice x and the method changes. This is an inverse tangent derivative. Evaluate at one and zero in radians.",
  "choice": [
    "What distinguishes the logarithm pattern?",
    "A matching derivative factor",
    "A quadratic anywhere",
    "The presence of limits"
  ],
  "trap": "Check the numerator before naming the rule. Similar denominators can hide different structures.",
  "transfer": "Choose a method for integrating x squared over one plus x squared and give the result.",
  "result": "The primitive is x minus arctangent x plus a constant.",
  "reason": "Divide to obtain one minus one over one plus x squared, then use the inverse tangent rule.",
  "prompt": "Evaluate this definite integral from zero to one.",
  "next": "What if the rate at which a drink cools depends on how hot it still is?",
  "start": "Begin with twice x divided by one plus x squared. Compare the numerator with the derivative of the denominator.",
  "tip": "If the pattern is unclear, differentiate the candidate antiderivative and compare every factor with the original expression.",
  "hints": [
    "A logarithm would require a matching derivative in the numerator. This time it is missing.",
    "That is the integrand height at one, not the integral over the interval."
  ]
});
