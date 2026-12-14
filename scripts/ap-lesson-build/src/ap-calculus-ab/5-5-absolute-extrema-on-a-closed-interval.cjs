module.exports = require('../calculus.cjs')({
  "topic": "5.5",
  "title": "Absolute extrema on a closed interval",
  "slug": "5-5-absolute-extrema-on-a-closed-interval",
  "hook": "Can an endpoint beat the hilltop we just found?",
  "concept": "For a continuous function on a closed interval, evaluate the function at both endpoints and all interior critical numbers. Compare output values, including ties.",
  "rule": "\\{f(a),f(c_1),\\ldots,f(b)\\}",
  "worked": [
    "f=x^3-3x,\\quad[-2,3]",
    "f(-2)=-2,\\ f(-1)=2,\\ f(1)=-2,\\ f(3)=18",
    "\\max f=18"
  ],
  "first": "The local peak is only two. The right endpoint wins at eighteen. The lowest value occurs twice.",
  "practice": [
    "g=x^2-4x,\\quad[0,5]",
    "g(0)=0,\\ g(2)=-4,\\ g(5)=5",
    "\\min g=-4",
    "\\min g=0",
    "\\min g=2"
  ],
  "second": "Set twice x minus four to zero. Compare the height at two with both endpoints. Report the value, not just its location.",
  "choice": [
    "What belongs in a candidates table?",
    "Function values at candidates",
    "Only derivative values",
    "Only interior inputs"
  ],
  "trap": "All stationary candidates have slope zero. You need the original heights to rank them.",
  "transfer": "Find the absolute maximum of x squared on negative three through two and justify.",
  "result": "Nine at negative three.",
  "reason": "The critical value zero and endpoint value four are both smaller than nine.",
  "prompt": "What is the minimum value on this closed interval?",
  "next": "Can a curve rise while its slope gets smaller?",
  "start": "Extend the cubic example onto the closed interval from negative two to three. Include both endpoints before ranking heights.",
  "tip": "Keep candidate inputs in one column and original function values in another. If several inputs tie, report every requested location.",
  "hints": [
    "That is one endpoint value. Include the stationary point as well.",
    "Two locates the vertex. Substitute it into the original function to report a value."
  ]
});
