module.exports = require('../calculus.cjs')({
  "topic": "6.3",
  "title": "From sums to integrals",
  "slug": "6-3-from-sums-to-integrals",
  "hook": "How would you describe those rectangles if their number grew without bound?",
  "concept": "For equal strips take the interval length divided by the count. A right endpoint starts at the left bound plus the index times the width. For continuous functions the sums converge to the definite integral.",
  "rule": "\\lim_{n\\to\\infty}\\sum_{i=1}^n f(a+i\\Delta x)\\Delta x=\\int_a^b f(x)\\,dx",
  "worked": [
    "f=x^2,\\ [0,2],\\ \\Delta x=2/n",
    "\\lim_{n\\to\\infty}\\sum_{i=1}^n(2i/n)^2(2/n)",
    "\\int_0^2x^2\\,dx"
  ],
  "first": "Read the factor two over n as strip width. The last sample is at two, so the sum covers the same interval as before.",
  "practice": [
    "\\lim_{n\\to\\infty}\\sum_{i=1}^n(1+3i/n)^2(3/n)",
    "a=1,\\quad b=1+3",
    "\\int_1^4 x^2\\,dx",
    "\\int_0^3 x^2\\,dx",
    "\\int_1^3 x^2\\,dx"
  ],
  "second": "Three is the total width. The starting offset one shifts the right endpoint to four.",
  "choice": [
    "Which factor supplies the rectangle width?",
    "The interval length divided by n",
    "The sample index alone",
    "The function height"
  ],
  "trap": "Separate the input inside the function from the width multiplying it.",
  "transfer": "Describe the right sum for x cubed from two to six using n equal strips.",
  "result": "Sum the cube of two plus four i over n times four over n for i from one to n.",
  "reason": "The width is four over n and each right endpoint adds i widths to two.",
  "prompt": "Which definite integral matches this right sum?",
  "next": "How fast does accumulated area grow when we slide its right edge?",
  "start": "Keep x squared over the same interval, but replace two rectangles by n. Label the right edge of strip i.",
  "tip": "Identify the lower bound, total width and sample rule separately. Verify that the sample at index n lands on the upper bound.",
  "hints": [
    "The extra one inside the square shifts every sample to the right.",
    "Three is the width. Add it to the starting position to get the right endpoint."
  ]
});
