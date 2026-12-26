module.exports = require('../calculus.cjs')({
  "topic": "6.7",
  "title": "Evaluating definite integrals",
  "slug": "6-7-evaluating-definite-integrals",
  "hook": "Can we find the exact area under x squared without adding infinitely many rectangles by hand?",
  "concept": "For continuous f, find an antiderivative F and subtract its starting value from its ending value. The constant cancels between the two evaluations.",
  "rule": "\\int_a^b f(x)\\,dx=F(b)-F(a)",
  "worked": [
    "\\int_0^2 x^2\\,dx",
    "\\left[\\frac{x^3}3\\right]_0^2",
    "\\frac83"
  ],
  "first": "The cube divided by three differentiates back to the square. Eight thirds lies between the earlier left and right estimates.",
  "practice": [
    "\\int_1^3 2x\\,dx",
    "[x^2]_1^3=9-1",
    "8",
    "9",
    "4"
  ],
  "second": "The lower endpoint contributes one. Leaving it out would give the area from zero instead.",
  "choice": [
    "What should you differentiate to check an antiderivative?",
    "The proposed primitive",
    "The upper endpoint",
    "The area value"
  ],
  "trap": "A correct primitive differentiates to the integrand before any endpoints are substituted.",
  "transfer": "Find the integral of cosine from zero to pi and explain why the result makes sense.",
  "result": "The net integral is zero.",
  "reason": "Sine has equal values at both ends and the positive and negative areas cancel.",
  "prompt": "Evaluate the definite integral from one to three.",
  "next": "Why can two different position curves have exactly the same velocity?",
  "start": "Use the square function from zero to two. We can compare the exact answer with the estimates from our first rectangles.",
  "tip": "Write the antiderivative with both bounds attached. Substitute the lower bound into every term and subtract the whole expression.",
  "hints": [
    "Nine is the primitive at the upper endpoint. Subtract the lower contribution too.",
    "The integrand changes. Multiplying the starting height by the whole width misses that change."
  ]
});
