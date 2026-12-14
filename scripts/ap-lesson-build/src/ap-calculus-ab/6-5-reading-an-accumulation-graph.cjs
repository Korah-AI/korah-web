module.exports = require('../calculus.cjs')({
  "topic": "6.5",
  "title": "Reading an accumulation graph",
  "slug": "6-5-reading-an-accumulation-graph",
  "hook": "Can accumulated area be positive while it is decreasing?",
  "concept": "The integrand gives the accumulation slope. Its sign determines rising or falling, and its own increase or decrease determines concavity. Use signed areas for actual heights.",
  "rule": "A'=f,\\qquad A''=f'",
  "worked": [
    "A(x)=\\int_0^x(2-t)\\,dt",
    "A'(x)=2-x",
    "\\max_{[0,4]}A=A(2)=2"
  ],
  "first": "The rate crosses from positive to negative at two. The triangle before that point contributes two units of area.",
  "practice": [
    "A(3)=\\int_0^3(2-t)\\,dt",
    "2-\\frac12(1)(1)",
    "\\frac32",
    "\\frac52",
    "-1"
  ],
  "second": "By three we have lost half a unit from our peak. The accumulation is still positive although its slope is negative.",
  "choice": [
    "When does an accumulation function have a local maximum?",
    "Its integrand switches from positive to negative",
    "Its integrand reaches a peak",
    "Its total first becomes positive"
  ],
  "trap": "Track the sign of the integrand rather than the height of its graph alone.",
  "transfer": "For the same accumulation, determine concavity on zero to four and explain.",
  "result": "It is concave down throughout.",
  "reason": "The integrand decreases with constant slope negative one, so the accumulation has negative second derivative.",
  "prompt": "What is the accumulated signed area through three?",
  "next": "Can we combine signed areas without reconstructing the entire curve?",
  "start": "Take a rate of two minus time. Start the accumulation at zero and follow it until time four.",
  "tip": "A maximum of the total requires a sign change in its rate. For an absolute maximum also compare all relevant boundary values.",
  "hints": [
    "A strip below the axis removes area from the total. Check your sign.",
    "Negative one is the current rate. We are looking for the entire accumulation."
  ]
});
