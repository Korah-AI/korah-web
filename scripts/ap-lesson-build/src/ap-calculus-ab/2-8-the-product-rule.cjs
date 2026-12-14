module.exports = require('../calculus.cjs')({
  "topic": "2.8",
  "title": "The product rule",
  "slug": "2-8-the-product-rule",
  "hook": "If both sides of a rectangle grow, why are there two contributions to its area change?",
  "concept": "Let one factor change while the other keeps its current value. Add the two resulting rates. The tiny corner contributes no first-order term.",
  "rule": "(uv)'=u'v+uv'",
  "worked": [
    "A(x)=x(x+2)",
    "1(x+2)+x(1)",
    "2x+2"
  ],
  "first": "The two edge strips come from the changing width and height. Adding them agrees with differentiating the expanded polynomial.",
  "practice": [
    "f(x)=x^2e^x",
    "2xe^x+x^2e^x",
    "e^x(2x+x^2)",
    "2xe^x",
    "x^2e^x"
  ],
  "second": "Differentiate the square in the first term. Differentiate the exponential in the second, then factor out the shared exponential.",
  "choice": [
    "Why is multiplying the derivatives insufficient?",
    "It misses the original factor values",
    "It always gives zero",
    "Products are never differentiable"
  ],
  "trap": "For x times x, multiplying the two slopes gives one everywhere. The square actually has changing slope.",
  "transfer": "Find the derivative of x sine x at pi and explain both terms.",
  "result": "The derivative at pi is negative pi.",
  "reason": "Sine pi contributes zero and pi times cosine pi contributes negative pi.",
  "prompt": "Which expression differentiates this product completely?",
  "next": "If the same growing quantity appears in a ratio, how does the denominator affect the rate?",
  "start": "Give a rectangle side lengths x and x plus two. Its area is their product. Increase the common input a little.",
  "tip": "Write two terms. Check that each term differentiates exactly one factor while retaining the other factor.",
  "hints": [
    "That accounts for the changing square only. The exponential changes too.",
    "That accounts for the changing exponential only. Differentiate the square as well."
  ]
});
