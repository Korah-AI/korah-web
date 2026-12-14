module.exports = require('../calculus.cjs')({
  "topic": "4.1",
  "title": "Interpreting rates in context",
  "slug": "4-1-interpreting-rates-in-context",
  "hook": "A tank holds eighty liters and its derivative is negative three. Which number describes the leak?",
  "concept": "Name the output, the input and the instant. The sign gives direction and the magnitude gives change in output units per input unit.",
  "rule": "V'(t)=\\frac{dV}{dt}",
  "worked": [
    "V(5)=80,\\quad V'(5)=-3",
    "\\Delta V\\approx(-3)(0.2)",
    "-0.6\\ \\mathrm L"
  ],
  "first": "At minute five the volume falls at three liters per minute. Over the next fifth of a minute the estimated loss is six tenths of a liter.",
  "practice": [
    "T(2)=20,\\ T'(2)=4,\\ \\Delta t=0.5",
    "20+4(0.5)",
    "22",
    "2",
    "24"
  ],
  "second": "The local temperature gain is about two degrees. Add it to the initial twenty to estimate the new reading.",
  "choice": [
    "What units belong to a volume derivative with time in minutes?",
    "Liters per minute",
    "Liters",
    "Minutes per liter"
  ],
  "trap": "Write the output unit above the input unit. The original quantity and its derivative have different dimensions.",
  "transfer": "A population derivative at year ten equals negative forty people per year. Interpret it without predicting an exact future count.",
  "result": "At year ten the population is declining at forty people per year.",
  "reason": "This is an instantaneous rate and it may change over the following year.",
  "prompt": "Estimate the temperature half a minute after minute two.",
  "next": "If the cart is moving left and accelerating left, is it slowing down?",
  "start": "At minute five the tank holds eighty liters and loses three liters per minute. Estimate the change over the next fifth of a minute.",
  "tip": "Use a complete sentence with the variable, instant, direction and units. Flag a projection beyond that instant as an estimate.",
  "hints": [
    "Two degrees is the predicted change. The question asks for the new reading.",
    "The four degree rate applies to a full minute. Only half a minute elapsed."
  ]
});
