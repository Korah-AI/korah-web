module.exports = require('../calculus.cjs')({
  "topic": "7.3",
  "title": "Sketching slope fields",
  "slug": "7-3-sketching-slope-fields",
  "hook": "Can we picture a differential equation before solving it?",
  "concept": "At each grid point substitute its coordinates into the rate function. Draw a short segment with that slope. A solution passing through the point must follow the segment locally.",
  "rule": "m=F(x,y)",
  "worked": [
    "y'=x-y,\\quad(2,1)",
    "2-1",
    "1"
  ],
  "first": "The small stroke rises one unit for each unit right. Along the diagonal x equals y every stroke is horizontal.",
  "practice": [
    "y'=x-y,\\quad(1,3)",
    "1-3",
    "-2",
    "2",
    "-3"
  ],
  "second": "Above the diagonal y exceeds x. The negative result means the segment should fall from left to right.",
  "choice": [
    "What do the little marks encode?",
    "Local slopes",
    "Function heights only",
    "Area under the solution"
  ],
  "trap": "The segment sits at the given point. Its tilt gives the rate there.",
  "transfer": "For y prime equals y minus two, describe the field on and below y equals two.",
  "result": "Segments on that line are horizontal and those below it slope downward.",
  "reason": "Substituting two gives zero, and every smaller y gives a negative rate.",
  "prompt": "What slope belongs at one comma three?",
  "next": "Which curve through a starting dot can follow all those little segments?",
  "start": "The field gives the rate as x minus y. Start by drawing the mark at two comma one.",
  "tip": "Keep segments short and similar in length. The important information is their tilt at each grid point.",
  "hints": [
    "Subtract in the original order. Which coordinate is larger here?",
    "The rule also includes the horizontal coordinate. Add its contribution before drawing."
  ]
});
