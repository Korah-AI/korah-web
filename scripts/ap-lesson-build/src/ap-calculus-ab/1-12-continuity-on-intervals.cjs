module.exports = require('../calculus.cjs')({
  "topic": "1.12",
  "title": "Continuity on intervals",
  "slug": "1-12-continuity-on-intervals",
  "hook": "How do you check continuity at the left edge of a graph that starts at zero?",
  "concept": "Check every interior point. At an included left endpoint use the right-hand limit, and at an included right endpoint use the left-hand limit. Respect the domain.",
  "rule": "\\lim_{x\\to a^+}f(x)=f(a),\\quad\\lim_{x\\to b^-}f(x)=f(b)",
  "worked": [
    "f(x)=\\sqrt x,\\quad [0,4]",
    "\\lim_{x\\to0^+}\\sqrt x=0=f(0)",
    "\\text{continuous on }[0,4]"
  ],
  "first": "The square root is continuous inside its domain. The right approach at zero and the left approach at four match the endpoint values.",
  "practice": [
    "g(x)=\\frac1{x-2},\\quad[1,3]",
    "2\\in[1,3],\\quad g(2)\\text{ undefined}",
    "\\text{discontinuous}",
    "\\text{continuous}",
    "\\text{endpoint issue only}"
  ],
  "second": "Both endpoints work here. The missing interior input is what breaks continuity on the whole interval.",
  "choice": [
    "Which approach matters at an included right endpoint?",
    "From the left",
    "From the right only",
    "Neither side"
  ],
  "trap": "Stand inside the interval and walk toward its boundary. That determines the relevant direction.",
  "transfer": "Give the largest interval containing three on which one over x minus two is continuous. The denominator is x minus two.",
  "result": "The interval runs from two excluded to positive infinity.",
  "reason": "The denominator vanishes only at two and the rational expression is continuous elsewhere.",
  "prompt": "Is the function continuous throughout the closed interval from one to three?",
  "next": "How do we choose the one value that makes a missing point fit?",
  "start": "Inspect the square root between zero and four, including both boundaries.",
  "tip": "Name the interval and explicitly check the inward approach at each included end. Check the whole interior as well.",
  "hints": [
    "Which input makes the denominator vanish between one and three?",
    "Evaluate the denominator at the endpoints. Then try the midpoint."
  ]
});
