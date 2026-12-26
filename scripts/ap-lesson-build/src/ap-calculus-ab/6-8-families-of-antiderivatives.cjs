module.exports = require('../calculus.cjs')({
  "topic": "6.8",
  "title": "Families of antiderivatives",
  "slug": "6-8-families-of-antiderivatives",
  "hook": "Why can two different position curves have exactly the same velocity?",
  "concept": "Antiderivatives differ by a constant on an interval. Raise a power by one and divide by the new power except at negative one. The reciprocal integrates to log absolute value.",
  "rule": "\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}+C,\\quad n\\ne-1",
  "worked": [
    "\\int(3x^2-4)\\,dx",
    "3\\cdot\\frac{x^3}{3}-4x+C",
    "x^3-4x+C"
  ],
  "first": "Reverse each derivative separately. Differentiate the cubic and the linear term to check. Any vertical shift works.",
  "practice": [
    "\\int \\frac{2}{x}\\,dx",
    "\\ 2\\int x^{-1}\\,dx",
    "2\\ln\\lvert x\\rvert+C",
    "\\ln\\lvert x\\rvert+C",
    "2x+C"
  ],
  "second": "Adding one to negative one would give a zero divisor. Use the logarithm rule and keep the factor two.",
  "choice": [
    "Why include an arbitrary constant?",
    "Differentiation removes constants",
    "It sets every input to zero",
    "It changes the derivative"
  ],
  "trap": "The initial position is unknown until you have an extra condition.",
  "transfer": "Find all antiderivatives of cosine x plus e to x and verify.",
  "result": "Sine x plus e to x plus an arbitrary constant.",
  "reason": "Differentiating returns cosine x plus e to x and the constant disappears.",
  "prompt": "Find the full family of antiderivatives on an interval avoiding zero.",
  "next": "Can we undo a chain rule whose inner derivative is hiding in plain sight?",
  "start": "Look for a function whose derivative is three x squared minus four. Test your result by differentiating backward.",
  "tip": "Keep the arbitrary constant for indefinite integrals. On intervals separated by a domain break those constants may differ.",
  "hints": [
    "A constant multiplier stays outside the antiderivative. Look again at the numerator.",
    "Differentiate this proposal. Does it give a constant or a reciprocal?"
  ]
});
