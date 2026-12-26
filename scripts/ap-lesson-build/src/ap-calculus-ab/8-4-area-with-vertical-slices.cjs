module.exports = require('../calculus.cjs')({
  "topic": "8.4",
  "title": "Area with vertical slices",
  "slug": "8-4-area-with-vertical-slices",
  "hook": "How can the gap between two curves become an area?",
  "concept": "Use intersections or given boundaries to set the interval. A vertical strip has height upper minus lower and width d x. Check which curve is higher inside the region.",
  "rule": "A=\\int_a^b(\\text{top}-\\text{bottom})\\,dx",
  "worked": [
    "y=x,\\ y=x^2,\\quad0\\le x\\le1",
    "\\int_0^1(x-x^2)\\,dx",
    "\\frac16"
  ],
  "first": "Halfway across, the line is above the parabola. Half minus one third gives the area in square units.",
  "practice": [
    "y=4,\\ y=x^2,\\quad -2\\le x\\le2",
    "\\int_{-2}^2(4-x^2)\\,dx",
    "\\frac{32}3",
    "\\frac{16}3",
    "16"
  ],
  "second": "The cap is symmetric. Integrate four minus x squared from zero to two. Eight minus eight thirds gives sixteen thirds. Double it for both halves.",
  "choice": [
    "How do you choose the upper graph?",
    "Test an interior input in each interval",
    "Choose the larger exponent",
    "Compare colors"
  ],
  "trap": "The curves agree at intersections. Test between them to order their heights.",
  "transfer": "Find the area between twice x and x squared from zero to two.",
  "result": "Four thirds of a square unit.",
  "reason": "Twice x lies above x squared there. Integrating the difference gives four minus eight thirds.",
  "prompt": "Find the entire area between the horizontal line and the parabola.",
  "next": "What if a vertical strip changes boundaries halfway up the picture?",
  "start": "Compare y equals x with y equals x squared on the interval from zero to one. Choose a vertical strip halfway across.",
  "tip": "State how you found the intersections and which graph is higher. Report area in square units.",
  "hints": [
    "That gives the half to one side of the vertical axis. Include the other half.",
    "That counts the full rectangle. Remove the area beneath the parabola."
  ]
});
