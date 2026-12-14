module.exports = require('../calculus.cjs')({
  "topic": "2.10",
  "title": "Four more trigonometric derivatives",
  "slug": "2-10-four-more-trigonometric-derivatives",
  "hook": "Can we recover the slope of tangent using only sine and cosine?",
  "concept": "Rewrite tangent and cotangent as ratios. Rewrite secant and cosecant as reciprocals. Apply the quotient rule on their domains and simplify with the Pythagorean identity.",
  "rule": "\\tan'=\\sec^2,\\ \\cot'=-\\csc^2,\\ \\sec'=\\sec\\tan,\\ \\csc'=-\\csc\\cot",
  "worked": [
    "\\frac{d}{dx}\\frac{\\sin x}{\\cos x}",
    "\\frac{\\cos^2x+\\sin^2x}{\\cos^2x}",
    "\\sec^2x"
  ],
  "first": "Subtracting the negative sine term produces a sum of squares. The numerator is one.",
  "practice": [
    "\\frac{d}{dx}\\frac1{\\sin x}",
    "-\\frac{\\cos x}{\\sin^2x}",
    "-\\csc x\\cot x",
    "\\csc x\\cot x",
    "\\sec^2x"
  ],
  "second": "The numerator is constant. Split the negative fraction into one over sine times cosine over sine.",
  "choice": [
    "Where is the derivative of tangent undefined?",
    "Where cosine vanishes",
    "Where sine vanishes",
    "At every multiple of pi"
  ],
  "trap": "Check the original denominator. A derivative cannot restore a missing function value.",
  "transfer": "Use a reciprocal to derive the derivative of secant.",
  "result": "The derivative is secant times tangent wherever cosine is nonzero.",
  "reason": "Differentiating one over cosine gives sine over cosine squared.",
  "prompt": "Differentiate the reciprocal of sine with respect to x.",
  "next": "What changes when the input to sine runs three times as fast?",
  "start": "Start with tangent as sine divided by cosine. Apply the quotient rule we just tested on an algebraic fraction.",
  "tip": "Check identities where the original functions exist. The derivatives of cotangent and cosecant both carry a negative sign.",
  "hints": [
    "A constant numerator leaves a subtraction in the quotient rule.",
    "Secant squared is the derivative of tangent. Which function equals reciprocal sine?"
  ]
});
