module.exports = require('../calculus.cjs')({
  "topic": "8.5",
  "title": "Area with horizontal slices",
  "slug": "8-5-area-with-horizontal-slices",
  "hook": "What if a vertical strip changes boundaries halfway up the picture?",
  "concept": "Turn the slice sideways. Write both horizontal positions in terms of y. Subtract left from right and integrate between y bounds.",
  "rule": "A=\\int_c^d(x_{\\rm right}-x_{\\rm left})\\,dy",
  "worked": [
    "x=y,\\ x=y^2,\\quad0\\le y\\le1",
    "\\int_0^1(y-y^2)\\,dy",
    "\\frac16"
  ],
  "first": "At height one half, the line is farther right. The reflected region has the same area as our earlier vertical example.",
  "practice": [
    "x=4,\\ x=y^2,\\quad-2\\le y\\le2",
    "\\int_{-2}^2(4-y^2)\\,dy",
    "\\frac{32}3",
    "\\frac{16}3",
    "-\\frac{32}3"
  ],
  "second": "The horizontal width is four minus y squared. Both halves contribute positive area.",
  "choice": [
    "Which variable sets the bounds for horizontal strips?",
    "y",
    "x",
    "The slope"
  ],
  "trap": "Read the lowest and highest slice positions on the vertical axis. Use the same variable in the integrand.",
  "transfer": "Find the area between x equals twice y and x equals y squared for y from zero to two.",
  "result": "Four thirds of a square unit.",
  "reason": "The right boundary twice y exceeds y squared, so integrate their difference with respect to y.",
  "prompt": "Use horizontal slices to calculate the area over both halves.",
  "next": "What goes wrong if we keep the same upper curve after two graphs cross?",
  "start": "Turn the previous picture sideways. Compare x equals y with x equals y squared. Take a horizontal strip halfway up.",
  "tip": "Write both boundaries in terms of y. Draw the horizontal segment from the left boundary to the right before subtracting.",
  "hints": [
    "That gives only the upper half. The y bounds extend below zero too.",
    "Reverse the order of subtraction. A geometric width cannot be negative."
  ]
});
