module.exports = require('../calculus.cjs')({
  "topic": "3.1",
  "title": "The chain rule",
  "slug": "3-1-the-chain-rule",
  "hook": "What changes when the input to sine runs three times as fast?",
  "concept": "Name the inner quantity. Differentiate the outside with that input intact, then multiply by the inner rate. The two rates convert through the intermediate variable.",
  "rule": "\\frac{dy}{dx}=\\frac{dy}{du}\\frac{du}{dx}",
  "worked": [
    "y=\\sin(3x),\\ u=3x",
    "\\cos(u)\\cdot3",
    "3\\cos(3x)"
  ],
  "first": "The outer cosine still receives three x. The extra three accounts for how fast that input moves.",
  "practice": [
    "y=(x^2+1)^4",
    "4(x^2+1)^3(2x)",
    "8x(x^2+1)^3",
    "4(x^2+1)^3",
    "8x^3"
  ],
  "second": "Keep the entire inner sum while lowering the fourth power. Its own derivative supplies twice x.",
  "choice": [
    "Which feature signals composition?",
    "One function feeds another",
    "Two terms are added",
    "The input must be constant"
  ],
  "trap": "Draw a box around the inner expression. Check whether your derivative includes its rate.",
  "transfer": "Find the slope of e raised to x squared at x equals one.",
  "result": "The slope is twice e.",
  "reason": "The exponential stays intact and the derivative of x squared supplies the factor two at one.",
  "prompt": "Find the derivative of the fourth power of this sum.",
  "next": "A circle gives two heights for many inputs. Can we still find a slope at one point?",
  "start": "Let the angle be three times x. Think of x controlling the angle and the angle controlling the wave.",
  "tip": "Write the inner derivative as its own factor. Test at a point where it vanishes to catch a missing chain factor.",
  "hints": [
    "That is the outer derivative. Which expression feeds the fourth power?",
    "The outer cube still contains the entire sum. Keep the parentheses."
  ]
});
