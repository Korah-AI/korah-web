module.exports = require('../calculus.cjs')({
  "topic": "6.6",
  "title": "Properties of definite integrals",
  "slug": "6-6-properties-of-definite-integrals",
  "hook": "Can we combine signed areas without reconstructing the entire curve?",
  "concept": "Integrals add over adjacent intervals. Reversing the bounds reverses the sign. Distribute sums and pull constant multipliers outside. Equal bounds give zero.",
  "rule": "\\int_a^c f=\\int_a^b f+\\int_b^c f",
  "worked": [
    "\\int_0^2 f=5,\\quad\\int_2^4 f=-3",
    "\\int_0^4 f=5+(-3)",
    "2"
  ],
  "first": "The second interval contributes negative three. Combining the two intervals gives two units of net change.",
  "practice": [
    "\\int_0^4 f=2,\\qquad\\int_4^0 3f(x)\\,dx=\\,?",
    "-3\\int_0^4 f(x)\\,dx",
    "-6",
    "6",
    "-2"
  ],
  "second": "Use the total of two we just found. Reversing direction gives negative two and the multiplier triples it.",
  "choice": [
    "What is the integral from a to a?",
    "Zero",
    "The height at a",
    "One"
  ],
  "trap": "Even a tall curve contributes no area over zero width.",
  "transfer": "The integral of f over zero to four is two and the integral of g there is five. Integrate twice f minus g on that interval.",
  "result": "The result is negative one.",
  "reason": "Linearity gives twice two minus five.",
  "prompt": "Find the integral with the reversed bounds and the factor of three.",
  "next": "Can we find the exact area under x squared without adding infinitely many rectangles by hand?",
  "start": "We know two signed totals. The first interval contributes five and the next contributes negative three. Combine them in chronological order.",
  "tip": "Rewrite intervals in a common direction before adding them. A result can be negative because the bounds are reversed.",
  "hints": [
    "The bounds run from four down to zero. Reverse that order before using the known integral.",
    "You accounted for reversed bounds. Check the constant multiplier as well."
  ]
});
