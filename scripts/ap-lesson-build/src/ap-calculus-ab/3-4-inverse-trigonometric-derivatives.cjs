module.exports = require('../calculus.cjs')({
  "topic": "3.4",
  "title": "Inverse trigonometric derivatives",
  "slug": "3-4-inverse-trigonometric-derivatives",
  "hook": "How fast does an angle change as its sine gets close to one?",
  "concept": "Use an inverse branch where the angle is unique. Implicit differentiation of sine gives a cosine factor. On the principal arcsine branch that cosine is nonnegative.",
  "rule": "(\\arcsin x)'=\\frac1{\\sqrt{1-x^2}},\\quad(\\arccos x)'=-\\frac1{\\sqrt{1-x^2}},\\quad(\\arctan x)'=\\frac1{1+x^2}",
  "worked": [
    "y=\\arcsin x,\\ x=1/2",
    "\\frac1{\\sqrt{1-1/4}}",
    "\\frac2{\\sqrt3}"
  ],
  "first": "The Pythagorean identity converts cosine to a square root. For sine one half the cosine is root three over two.",
  "practice": [
    "y=\\arctan(2x),\\ x=1",
    "\\frac{2}{1+(2x)^2}\\bigg\\vert_{x=1}",
    "\\frac25",
    "\\frac15",
    "\\frac23"
  ],
  "second": "The inside rate contributes two. At one the denominator is one plus four.",
  "choice": [
    "Which inverse trig derivative is negative inside its domain?",
    "Arccosine",
    "Arcsine",
    "Arctangent"
  ],
  "trap": "The principal arccosine branch falls as its input rises. Inspect the sign before substituting.",
  "transfer": "Explain why arcsine has no finite derivative at one.",
  "result": "The slope grows without bound from the left.",
  "reason": "The positive square root of one minus x squared approaches zero in the denominator.",
  "prompt": "Find the slope of arctangent of twice x at one.",
  "next": "Should you start with the chain rule or the product rule for x times sine of x squared?",
  "start": "Suppose sine of our angle is one half. We want the slope of the inverse sine at that input.",
  "tip": "Check the inverse branch before choosing a square root sign. For arcsine and arccosine the derivative formulas require inputs strictly between negative one and one.",
  "hints": [
    "You have the outer derivative. The angle input also changes twice as fast.",
    "Square the whole input twice x before adding one in the denominator."
  ]
});
