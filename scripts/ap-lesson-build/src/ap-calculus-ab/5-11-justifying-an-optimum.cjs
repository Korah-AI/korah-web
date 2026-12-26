module.exports = require('../calculus.cjs')({
  "topic": "5.11",
  "title": "Justifying an optimum",
  "slug": "5-11-justifying-an-optimum",
  "hook": "Does the best river pen have the same shape as the four-sided one?",
  "concept": "A stationary point gives a candidate. Prove the global result with a sign change across the whole feasible domain or by comparing all candidates and boundary behavior.",
  "rule": "A(x)=x(20-2x)",
  "worked": [
    "A'(x)=20-4x=0",
    "x=5,\\quad y=10",
    "\\max A=50"
  ],
  "first": "The area rises before width five and falls afterward. At the limiting widths the pen collapses. The maximum is fifty square meters.",
  "practice": [
    "A=x(30-2x),\\quad A'=30-4x",
    "x=7.5,\\ y=15",
    "\\max A=112.5",
    "\\max A=225",
    "\\max A=7.5"
  ],
  "second": "Use the thirty meter version. The parabola opens down and the vertex lies in the allowed interval. Multiply the two side lengths.",
  "choice": [
    "What converts a candidate into a justified maximum?",
    "Increasing then decreasing over the domain",
    "A zero derivative alone",
    "A positive area"
  ],
  "trap": "A stationary point could also be a minimum. Account for the entire feasible interval.",
  "transfer": "A closed rectangle has perimeter twenty. Find its maximum area and justify.",
  "result": "Twenty-five square meters for a five by five square when lengths are in meters.",
  "reason": "The area ten x minus x squared rises until five and falls afterward on the feasible interval.",
  "prompt": "Find the largest possible area in square meters with thirty meters of fencing.",
  "next": "Where are the highest and widest points of a curve that is not a single function?",
  "start": "Return to the twenty meter river pen. The two widths together use twice x meters. The remaining fence forms the long side.",
  "tip": "A maximum claim requires comparing all feasible candidates or proving a change from increasing to decreasing across the domain.",
  "hints": [
    "That would use the wrong length. Subtract both widths from the fence budget.",
    "That number is the best width. Multiply by the remaining length to get area."
  ]
});
