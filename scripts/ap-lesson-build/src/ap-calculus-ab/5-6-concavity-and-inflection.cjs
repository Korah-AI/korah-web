module.exports = require('../calculus.cjs')({
  "topic": "5.6",
  "title": "Concavity and inflection",
  "slug": "5-6-concavity-and-inflection",
  "hook": "Can a curve rise while its slope gets smaller?",
  "concept": "Concavity describes the direction of change of the slopes. An inflection requires continuity at the point and a change in concavity across it.",
  "rule": "f''>0:\\ \\cup\\qquad f''<0:\\ \\cap",
  "worked": [
    "f=x^3-3x",
    "\\ f''=6x:\\ -\\to+",
    "(0,0)"
  ],
  "first": "The second derivative switches sign at zero. Even though the graph is falling there, the way it bends changes.",
  "practice": [
    "g=x^4",
    "\\ g''=12x^2\\ge0",
    "\\text{no inflection}",
    "\\text{inflection at }0",
    "\\text{concave down}"
  ],
  "second": "The second derivative touches zero without becoming negative. The slopes keep increasing through zero.",
  "choice": [
    "Where is a function concave down?",
    "Where its derivative decreases",
    "Where its value is negative",
    "Where its derivative is negative"
  ],
  "trap": "Think of a stack of tangent lines. Compare successive slopes, including negative ones.",
  "transfer": "Explain whether natural log x is increasing or decreasing and how it bends for positive x.",
  "result": "It increases and is concave down.",
  "reason": "Its derivative one over x is positive and its second derivative negative one over x squared is negative.",
  "prompt": "What does the second derivative tell us about inflection points?",
  "next": "Can curvature classify a horizontal tangent without a full sign chart?",
  "start": "Take a second derivative of our cubic. Now we are tracking how the slopes change as we pass through zero.",
  "tip": "A change of concavity must occur at a point on the graph. Give both signs of the second derivative and the point coordinates.",
  "hints": [
    "A second derivative of zero makes a candidate. Test both sides before deciding.",
    "A positive constant times a square cannot be negative."
  ]
});
