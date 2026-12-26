module.exports = require('../calculus.cjs')({
  "topic": "6.1",
  "title": "Accumulating change",
  "slug": "6-1-accumulating-change",
  "hook": "If the tank rate keeps changing, how can we recover the amount added?",
  "concept": "During a short interval multiply the rate by its duration. Add signed contributions. The initial amount plus net change gives the final amount.",
  "rule": "\\Delta V=\\int_a^b r(t)\\,dt",
  "worked": [
    "r=3\\text{ for }2\\text{ min},\\quad r=-1\\text{ for }4\\text{ min}",
    "3(2)-1(4)",
    "2\\ \\mathrm L"
  ],
  "first": "The pump adds six liters, then the drain removes four. The area below the axis subtracts from the gain.",
  "practice": [
    "V(0)=10,\\quad r(t)=2t,\\quad0\\le t\\le3",
    "10+\\frac12(3)(6)",
    "19",
    "9",
    "28"
  ],
  "second": "The triangular region has base three and height six. Its nine liters are added to ten already present.",
  "choice": [
    "What units come from liters per minute times minutes?",
    "Liters",
    "Liters per minute squared",
    "Minutes"
  ],
  "trap": "The time factor cancels the time in the denominator. Keep the initial amount separate.",
  "transfer": "A tank starts at twenty liters and loses two liters per minute for three minutes. Find net change and final volume.",
  "result": "Net change is negative six liters and final volume is fourteen liters.",
  "reason": "The signed area is negative two times three and must be added to the starting amount.",
  "prompt": "How many liters are in the tank at time three?",
  "next": "What if the tank sensor records rates only once a minute?",
  "start": "Start with an inflow of three liters per minute for two minutes. Then drain one liter per minute for four minutes.",
  "tip": "Explain the sign of each region in words. Distinguish the definite integral from the final amount when a starting quantity is present.",
  "hints": [
    "Nine liters is the change from the triangular area. Include the initial volume.",
    "The rate grows linearly from zero. A rectangle at the final rate counts too much."
  ]
});
