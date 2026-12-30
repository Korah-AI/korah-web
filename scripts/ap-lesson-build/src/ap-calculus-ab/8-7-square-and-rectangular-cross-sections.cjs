module.exports = require('../calculus.cjs')({
  "topic": "8.7",
  "title": "Square and rectangular cross sections",
  "slug": "8-7-square-and-rectangular-cross-sections",
  "hook": "What happens when every thin strip of a base becomes a square standing upright?",
  "concept": "Slice perpendicular to the specified axis. Find the full base width at each location and convert it to cross-sectional area. Integrate the area with respect to thickness.",
  "rule": "V=\\int_a^b A(x)\\,dx",
  "worked": [
    "s(x)=x,\\quad 0\\le x\\le2",
    "\\int_0^2 x^2\\,dx",
    "\\frac83"
  ],
  "first": "The triangular base has vertical width x. Each square built on that width has area x squared. Integrate across the full length.",
  "practice": [
    "w=x,\\ h=2x,\\quad 0\\le x\\le2",
    "\\int_0^2 2x^2\\,dx",
    "\\frac{16}3",
    "\\frac83",
    "4"
  ],
  "second": "Doubling each cross-sectional height doubles every area. The resulting volume doubles as well.",
  "choice": [
    "What dimensions should the integrand have?",
    "Square units",
    "Cubic units",
    "Length only"
  ],
  "trap": "The slice thickness supplies the final length dimension. Start with cross-sectional area.",
  "transfer": "Square sections have side two minus x on zero to two. Find the volume.",
  "result": "Eight thirds of a cubic unit.",
  "reason": "Integrating the square of two minus x gives the same volume as reversing the original base.",
  "prompt": "What volume results if each height is twice the base width?",
  "next": "What if the same base strip becomes the diameter of a semicircle?",
  "start": "Build a square at every x from zero to two, using x as the side length. The squares grow as you move right.",
  "tip": "Write the area of one face before the volume integral. Include the direction of the slice and use cubic units for volume.",
  "hints": [
    "That would be the volume for squares. Each rectangle is twice as tall.",
    "Multiplying the final width by the length ignores the varying cross sections."
  ]
});
