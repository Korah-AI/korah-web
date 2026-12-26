module.exports = require('../calculus.cjs')({
  "topic": "8.8",
  "title": "Triangle and semicircle sections",
  "slug": "8-8-triangle-and-semicircle-sections",
  "hook": "What if the same base strip becomes the diameter of a semicircle?",
  "concept": "Translate the given width into the dimension named by the area formula. For triangles identify the base and perpendicular height. For semicircles halve the diameter before squaring.",
  "rule": "A_{\\triangle}=\\frac12bh,\\quad A_{\\rm semi}=\\frac{\\pi d^2}8",
  "worked": [
    "b=x,\\ h=x,\\quad0\\le x\\le2",
    "\\int_0^2\\frac{x^2}2\\,dx",
    "\\frac43"
  ],
  "first": "Each right triangle occupies half the previous square. Its volume is half of eight thirds.",
  "practice": [
    "d=x,\\quad 0\\le x\\le2",
    "\\int_0^2\\frac{\\pi x^2}8\\,dx",
    "\\frac\\pi3",
    "\\frac{4\\pi}3",
    "\\frac{2\\pi}3"
  ],
  "second": "The radius is x over two. Squaring gives a quarter, and taking half the circle gives another factor of one half.",
  "choice": [
    "What is the height of an equilateral triangle of side s?",
    "Root three times s over two",
    "s",
    "Half of s"
  ],
  "trap": "Drop an altitude. One half of the base and the altitude form the legs of a right triangle.",
  "transfer": "For equilateral triangles of side x on zero to two, find the volume.",
  "result": "Two root three over three cubic units.",
  "reason": "The area is root three over four times x squared. Multiply by the integral eight thirds.",
  "prompt": "Calculate the volume using semicircles with diameter x.",
  "next": "How does spinning the triangular base about its edge make a cone?",
  "start": "First stand right triangles on the same base, with both perpendicular legs of length x. Then compare a semicircle on that base.",
  "tip": "Label a diameter explicitly before dividing by two. Squaring the radius and halving the circle are different operations.",
  "hints": [
    "That uses the full diameter as the radius of each semicircle.",
    "That is the area factor for a full circle with the correct radius. Only half is used."
  ]
});
