module.exports = require('../calculus.cjs')({
  "topic": "6.10",
  "title": "Division and completing the square",
  "slug": "6-10-division-and-completing-the-square",
  "hook": "What if the numerator looks too large for a direct substitution?",
  "concept": "For a rational expression with numerator degree at least the denominator degree, divide first. For a quadratic denominator, completing a square can expose an inverse tangent pattern.",
  "rule": "\\int\\frac{du}{1+u^2}=\\arctan u+C",
  "worked": [
    "\\int\\frac{x^2+1}{x+1}\\,dx",
    "\\int\\left(x-1+\\frac2{x+1}\\right)dx",
    "\\frac{x^2}2-x+2\\ln\\lvert x+1\\rvert+C"
  ],
  "first": "Multiply x minus one by x plus one. The remainder is two. Integrate the polynomial and then the reciprocal on an interval avoiding negative one.",
  "practice": [
    "\\int\\frac{dx}{x^2+4x+5}",
    "\\int\\frac{dx}{(x+2)^2+1}",
    "\\arctan(x+2)+C",
    "\\ln(x^2+4x+5)+C",
    "\\arctan(x)+C"
  ],
  "second": "Complete the square by grouping x squared plus four x plus four. That leaves one outside the square.",
  "choice": [
    "When is polynomial division a useful first move?",
    "Numerator degree at least denominator degree",
    "Only when the numerator is zero",
    "Only for trigonometric functions"
  ],
  "trap": "Compare degrees before choosing a technique. A logarithm requires the matching numerator factor.",
  "transfer": "Evaluate the integral of one over x squared minus six x plus ten. Explain the rewrite.",
  "result": "Arctangent of x minus three plus a constant.",
  "reason": "The denominator equals the square of x minus three plus one.",
  "prompt": "Which antiderivative fits the shifted quadratic?",
  "next": "Can two fractions with the same denominator need completely different methods?",
  "start": "The numerator x squared plus one has a higher degree than the denominator x plus one. Start with polynomial division.",
  "tip": "Multiply your quotient back by the divisor and add the remainder to check the algebra. For a shifted square, expand it as a check.",
  "hints": [
    "A logarithm would introduce a linear factor in the numerator after differentiation.",
    "Check the center of the square. The linear term shifts it away from zero."
  ]
});
