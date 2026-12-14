module.exports = require('../calculus.cjs')({
  "topic": "8.11",
  "title": "Washers about coordinate axes",
  "slug": "8-11-washers-about-coordinate-axes",
  "hook": "How do we account for the tunnel left when the slice misses the axis?",
  "concept": "A washer is a large disk with a smaller disk removed. Find both distances from the same axis. Subtract squared radii, then multiply by pi and integrate.",
  "rule": "V=\\pi\\int_a^b(R^2-r^2)\\,dx",
  "worked": [
    "1\\le y\\le3,\\quad0\\le x\\le2,\\quad y_{\\rm axis}=0",
    "\\pi\\int_0^2(9-1)\\,dx",
    "16\\pi"
  ],
  "first": "Around the x axis the outer radius is three and the inner radius is one. Each ring has area eight pi.",
  "practice": [
    "x^2\\le y\\le x,\\quad0\\le x\\le1,\\quad y_{\\rm axis}=0",
    "\\pi\\int_0^1(x^2-x^4)\\,dx",
    "\\frac{2\\pi}{15}",
    "\\frac\\pi6",
    "\\frac\\pi{30}"
  ],
  "second": "The line is higher on this interval. Square both functions. One third minus one fifth gives two fifteenths.",
  "choice": [
    "What expression gives a washer area?",
    "Pi times the difference of squared radii",
    "Pi times the squared difference",
    "Outer circumference minus inner circumference"
  ],
  "trap": "Subtract the areas of two disks. Squaring the gap would build a different disk.",
  "transfer": "Rotate the rectangle between x equals two and x equals four for y from zero to three about the y axis.",
  "result": "The volume is thirty-six pi cubic units.",
  "reason": "The difference of squared radii is sixteen minus four. Multiply by pi and length three.",
  "prompt": "Find the volume when the region rotates about the horizontal axis.",
  "next": "Move the rotation axis below our rectangle. How does the hole change with it?",
  "start": "Rotate the rectangle between heights one and three around the horizontal axis over a length of two.",
  "tip": "Label outer and inner radii separately. Show the difference of their squared distances before evaluating the integral.",
  "hints": [
    "One sixth is the flat area between the curves. Rotation requires disk areas.",
    "Squaring the gap produces an extra cross term. Subtract the squares separately."
  ]
});
