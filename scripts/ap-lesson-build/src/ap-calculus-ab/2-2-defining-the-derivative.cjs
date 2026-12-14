module.exports = require('../calculus.cjs')({
  "topic": "2.2",
  "title": "Defining the derivative",
  "slug": "2-2-defining-the-derivative",
  "hook": "Can we write that tangent calculation once for every starting point?",
  "concept": "The derivative at a point is a finite limit of difference quotients. The notations f prime and d y over d x describe the same local rate when y equals f of x.",
  "rule": "f'(a)=\\lim_{h\\to0}\\frac{f(a+h)-f(a)}h",
  "worked": [
    "f(x)=x^2,\\quad f'(a)",
    "\\lim_{h\\to0}\\frac{2ah+h^2}h",
    "2a"
  ],
  "first": "Expand the shifted square and subtract the original square. Divide by the nonzero step, then take the limit.",
  "practice": [
    "\\lim_{x\\to3}\\frac{x^2-9}{x-3}",
    "\\lim_{x\\to3}(x+3)",
    "6",
    "3",
    "9"
  ],
  "second": "This is the same definition with the moving input called x. It gives the slope at three.",
  "choice": [
    "When can we cancel h?",
    "After factoring it from the entire numerator",
    "After setting h to zero",
    "Only from the first term"
  ],
  "trap": "Parentheses matter. Subtract the entire original output before simplifying.",
  "transfer": "Use the definition to find the derivative of three x plus five at any input.",
  "result": "The derivative is three.",
  "reason": "The constant cancels and the output change is three times the input change.",
  "prompt": "What slope at three does this limit represent?",
  "next": "How could we estimate the cart velocity if a sensor gave only three readings?",
  "start": "The cart formula can work at any time. Replace two by a and repeat the same subtraction with a small step.",
  "tip": "You can approach a fixed input directly or let a step approach zero. Show how the denominator matches the particular change in input.",
  "hints": [
    "The target input is three. What slope did the general formula assign to it?",
    "Nine is the output of the original square function. We want a slope."
  ]
});
