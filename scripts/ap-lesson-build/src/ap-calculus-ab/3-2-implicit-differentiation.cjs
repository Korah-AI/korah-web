module.exports = require('../calculus.cjs')({
  "topic": "3.2",
  "title": "Implicit differentiation",
  "slug": "3-2-implicit-differentiation",
  "hook": "A circle gives two heights for many inputs. Can we still find a slope at one point?",
  "concept": "Treat y as a local function of x. Differentiate both sides, attach the chain factor to each function of y, then collect all terms containing the derivative.",
  "rule": "\\frac{d}{dx}(y^2)=2y\\,y'",
  "worked": [
    "x^2+y^2=25,\\ (3,4)",
    "2x+2yy'=0",
    "y'=-3/4"
  ],
  "first": "The derivative of the constant radius squared is zero. Solving for the slope at three comma four gives negative three fourths.",
  "practice": [
    "xy=6,\\quad (2,3)",
    "y+xy'=0",
    "-\\frac32",
    "-\\frac23",
    "3"
  ],
  "second": "The product gives y plus x times y prime. Move y across and divide by x before evaluating.",
  "choice": [
    "Why does y prime appear?",
    "The height depends on x",
    "Every constant needs a derivative factor",
    "The radius changes"
  ],
  "trap": "Think of y squared as an outer square receiving an inner function of x.",
  "transfer": "On the same radius five circle, find and justify the tangent at zero comma five.",
  "result": "The tangent line is y equals five.",
  "reason": "The slope is negative x over y, which is zero at the top point.",
  "prompt": "Find the tangent slope at the point two comma three.",
  "next": "What happens to a tangent when you reflect its graph across the diagonal?",
  "start": "Use a circle centered at the origin with radius five. The point three comma four lies on its upper half.",
  "tip": "Check that the point lies on the relation. Then isolate the derivative before inserting its coordinates.",
  "hints": [
    "From x times y prime equals negative y, divide by the coefficient of y prime.",
    "The product remains constant. An increase in x must be offset by a decrease in y."
  ]
});
