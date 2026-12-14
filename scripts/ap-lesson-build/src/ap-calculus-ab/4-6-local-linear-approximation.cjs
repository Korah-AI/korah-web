module.exports = require('../calculus.cjs')({
  "topic": "4.6",
  "title": "Local linear approximation",
  "slug": "4-6-local-linear-approximation",
  "hook": "Can a tangent line estimate a square root before you reach for a calculator?",
  "concept": "Choose a nearby point whose value and slope are easy to compute. Add slope times the input change. Concavity determines which side of the curve the tangent occupies.",
  "rule": "L(x)=f(a)+f'(a)(x-a)",
  "worked": [
    "f(x)=\\sqrt x,\\quad a=4,\\ x=4.1",
    "2+\\frac14(0.1)",
    "2.025"
  ],
  "first": "The tangent rises one quarter per unit. Move a tenth to the right. Concave down means this estimate sits slightly above the root.",
  "practice": [
    "f(x)=e^x,\\ a=0,\\ x=-0.1",
    "1+1(-0.1)",
    "0.9",
    "1.1",
    "-0.1"
  ],
  "second": "The input step is negative. Because the exponential is concave up, its tangent gives an underestimate.",
  "choice": [
    "What makes a local approximation most useful?",
    "A nearby anchor with known slope",
    "A distant zero",
    "A horizontal asymptote"
  ],
  "trap": "The linear change is slope times the signed input step. Keep the starting value too.",
  "transfer": "Approximate the square root of nine point three using the tangent at nine. Justify the direction of error.",
  "result": "The estimate is three point zero five and is high.",
  "reason": "The slope is one sixth, the step is point three, and the square root is concave down.",
  "prompt": "Approximate the exponential at negative one tenth using the tangent at zero.",
  "next": "Why does the ratio of two tiny changes sometimes equal a ratio of slopes?",
  "start": "Choose four as a nearby perfect square for the square root of four point one. Work with a step of one tenth.",
  "tip": "Name the anchor, write the tangent equation and use the sign of the second derivative near it to justify the error direction.",
  "hints": [
    "The new input is to the left of zero. Use a negative step.",
    "That is only the linear change. Include the starting height of the exponential."
  ]
});
