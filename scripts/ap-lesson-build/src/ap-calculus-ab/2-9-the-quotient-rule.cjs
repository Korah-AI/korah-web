module.exports = require('../calculus.cjs')({
  "topic": "2.9",
  "title": "The quotient rule",
  "slug": "2-9-the-quotient-rule",
  "hook": "If the same growing quantity appears in a ratio, how does the denominator affect the rate?",
  "concept": "Multiply the derivative of the top by the bottom. Subtract the top times the derivative of the bottom. Divide by the original bottom squared where it is nonzero.",
  "rule": "\\left(\\frac uv\\right)'=\\frac{u'v-uv'}{v^2}",
  "worked": [
    "f(x)=\\frac{x}{x+1}",
    "\\frac{(x+1)-x}{(x+1)^2}",
    "\\frac1{(x+1)^2}"
  ],
  "first": "The two x terms cancel in the numerator. Keep the entire squared denominator and exclude negative one.",
  "practice": [
    "g(x)=\\frac{x^2}{x+1},\\quad g'(1)",
    "\\frac{2(1)(2)-1}{2^2}",
    "\\frac34",
    "\\frac14",
    "\\frac32"
  ],
  "second": "At one the bottom is two, so the final divisor is four. The numerator simplifies to three.",
  "choice": [
    "Which term is subtracted in the numerator?",
    "Top times derivative of bottom",
    "Bottom times derivative of top",
    "Product of both derivatives"
  ],
  "trap": "Reversing the subtraction flips the sign. Keep the top derivative first.",
  "transfer": "Differentiate one over x plus two, with the entire sum in the denominator. Give the domain.",
  "result": "The derivative is negative one over the square of x plus two, excluding negative two.",
  "reason": "The numerator derivative is zero and the denominator derivative is one.",
  "prompt": "What is the slope of this quotient at one?",
  "next": "Can we recover the slope of tangent using only sine and cosine?",
  "start": "Consider x divided by x plus one. The two rates in this quotient are both one, which helps us isolate the subtraction.",
  "tip": "Put parentheses around each product in the numerator. Square the entire original denominator and retain its exclusions.",
  "hints": [
    "Use twice x as the slope of the top. At one that slope is two.",
    "Your numerator may be right. The denominator is the square of two."
  ]
});
