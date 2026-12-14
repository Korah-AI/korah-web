module.exports = require('../calculus.cjs')({
  "topic": "2.5",
  "title": "The power rule",
  "slug": "2-5-the-power-rule",
  "hook": "Can we skip expanding a fifth power every time we want its slope?",
  "concept": "Bring down the exponent as a factor. Reduce the exponent by one. Check the domain before evaluating fractional or negative powers.",
  "rule": "\\frac{d}{dx}x^n=nx^{n-1}",
  "worked": [
    "f(x)=x^5,\\quad f'(2)",
    "5(2)^4",
    "80"
  ],
  "first": "Five comes down and the exponent becomes four. Evaluate only after taking the derivative.",
  "practice": [
    "\\frac{d}{dx}\\sqrt{x},\\ x>0",
    "\\frac12x^{-1/2}",
    "\\frac1{2\\sqrt x}",
    "2\\sqrt x",
    "\\frac12\\sqrt x"
  ],
  "second": "Write the root as a half power. Subtracting one leaves negative one half, putting the root in the denominator.",
  "choice": [
    "What happens to the exponent?",
    "Subtract one",
    "Divide by two",
    "Keep it unchanged"
  ],
  "trap": "The original exponent does two jobs. It becomes the coefficient and then drops by one in the power.",
  "transfer": "Differentiate one over x cubed and state the restriction.",
  "result": "The derivative is negative three over x to the fourth, for nonzero x.",
  "reason": "Use exponent negative three and lower it to negative four.",
  "prompt": "Which expression gives the derivative for positive inputs?",
  "next": "What changes if the cart starts five meters farther down the track?",
  "start": "Take x to the fifth and find the tangent slope at input two. Keep the exponent visible until you finish differentiating.",
  "tip": "Write a radical as a power first. Check where the derivative formula has a zero denominator, especially at a domain boundary.",
  "hints": [
    "A square root is a half power. Bring down that fraction first.",
    "The exponent changes too. Calculate one half minus one."
  ]
});
