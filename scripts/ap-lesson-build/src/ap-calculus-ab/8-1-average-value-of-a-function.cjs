module.exports = require('../calculus.cjs')({
  "topic": "8.1",
  "title": "Average value of a function",
  "slug": "8-1-average-value-of-a-function",
  "hook": "A tank warms unevenly. What constant temperature would give the same total temperature over time?",
  "concept": "Replace the area under a continuous function by an equal-area rectangle. Divide the signed integral by the full interval width. The resulting average has the original output units.",
  "rule": "f_{\\rm avg}=\\frac1{b-a}\\int_a^b f(x)\\,dx",
  "worked": [
    "T=20+2t,\\quad[0,4]",
    "\\frac14[20t+t^2]_0^4",
    "24"
  ],
  "first": "The integral gives ninety-six degree hours. Dividing by four hours gives twenty-four degrees.",
  "practice": [
    "\\ f=x^2,\\quad[0,3]",
    "\\frac13[x^3/3]_0^3",
    "3",
    "9",
    "4.5"
  ],
  "second": "The total area is nine. The average height is three, even though averaging the endpoint heights would give four and a half.",
  "choice": [
    "What makes this different from average rate of change?",
    "We average heights over the interval",
    "We use only two outputs",
    "We divide by the final height"
  ],
  "trap": "A secant gives a rate. An equal-area rectangle gives an average height.",
  "transfer": "Find the average of sine on zero to pi and explain the units.",
  "result": "Two over pi in the same units as the function.",
  "reason": "The sine integral is two and the interval length is pi.",
  "prompt": "Find the average height over zero to three.",
  "next": "If our cart returns to its starting point, did it travel zero meters?",
  "start": "Temperature begins at twenty degrees and rises two degrees per hour. Find the average during the first four hours.",
  "tip": "State the average value with the original output units. Use the full interval length even if the function crosses zero.",
  "hints": [
    "Nine is the total area. Divide by the interval length for a height.",
    "An endpoint average works for a line. The square function bends, so use its integral."
  ]
});
