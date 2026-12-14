module.exports = require('../calculus.cjs')({
  "topic": "3.5",
  "title": "Choosing derivative rules",
  "slug": "3-5-choosing-derivative-rules",
  "hook": "Should you start with the chain rule or the product rule for x times sine of x squared?",
  "concept": "Find the last operation used to build the expression. Differentiate that outer structure first. Work inward and simplify only when the domain stays clear.",
  "rule": "\\text{outer operation}\\ \\to\\ \\text{inner rates}",
  "worked": [
    "y=x\\sin(x^2)",
    "\\sin(x^2)+x\\cos(x^2)(2x)",
    "\\sin(x^2)+2x^2\\cos(x^2)"
  ],
  "first": "The last operation is multiplication. Inside the second product term the sine contains another function, so use the chain rule there.",
  "practice": [
    "y=\\ln(x^2+1)",
    "\\frac1{x^2+1}(2x)",
    "\\frac{2x}{x^2+1}",
    "\\frac1{x^2+1}",
    "2x\\ln x"
  ],
  "second": "Here the logarithm surrounds everything. Multiply its reciprocal derivative by the inner derivative.",
  "choice": [
    "Which rule begins the derivative of a squared product kept in parentheses?",
    "Chain rule",
    "Quotient rule",
    "Constant rule"
  ],
  "trap": "Treat the entire product as the inner input to the square. The product rule comes next.",
  "transfer": "Differentiate the square of x times e to x, with the whole product squared.",
  "result": "The derivative is twice x times one plus x times e to twice x.",
  "reason": "Squaring gives x squared times e to twice x. Apply product and chain rules.",
  "prompt": "Which expression gives the derivative of this logarithm?",
  "next": "If position tells us where the cart is, what does the slope of its velocity tell us?",
  "start": "Read x times sine of x squared from the outside inward. We have two factors, and one of them contains a square.",
  "tip": "Name the outer operation first. Differentiate a product with two terms and handle any composition inside each term separately.",
  "hints": [
    "That would treat the inside as changing at rate one. Find its actual rate.",
    "A logarithm of a sum cannot be split into logarithms of its terms."
  ]
});
