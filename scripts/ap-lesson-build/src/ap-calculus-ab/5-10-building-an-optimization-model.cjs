module.exports = require('../calculus.cjs')({
  "topic": "5.10",
  "title": "Building an optimization model",
  "slug": "5-10-building-an-optimization-model",
  "hook": "Which rectangle encloses the largest area with twenty meters of fencing?",
  "concept": "Name the quantity to optimize and the constraint separately. Eliminate one variable and determine the allowed interval before differentiating.",
  "rule": "A=xy,\\quad 2x+2y=P",
  "worked": [
    "P=20,\\quad y=10-x",
    "A=x(10-x),\\quad 0<x<10",
    "A'=10-2x"
  ],
  "first": "Each pair of equal sides uses part of the perimeter. Substitute for the other side to get one variable. The slope vanishes at five.",
  "practice": [
    "2x+y=20,\\quad A=xy",
    "y=20-2x",
    "A=20x-2x^2",
    "A=10x-x^2",
    "A=20x-x^2"
  ],
  "second": "Against a river one edge needs no fence. Two widths and one length use the available twenty meters.",
  "choice": [
    "What sets the domain for a real rectangle?",
    "Both side lengths must be positive",
    "All real inputs work",
    "The area derivative must be positive"
  ],
  "trap": "An algebraic formula still gives outputs for negative lengths. Check the physical constraint first.",
  "transfer": "Write the area and feasible width interval for a three-sided pen with thirty meters of fence and two equal widths.",
  "result": "Area equals x times thirty minus twice x, with width between zero and fifteen excluded.",
  "reason": "The third side is thirty minus twice the width and both lengths must be positive.",
  "prompt": "Which area model uses just three fenced sides?",
  "next": "Does the best river pen have the same shape as the four-sided one?",
  "start": "A rectangle has twenty meters of fencing. Let x name one side and y the adjacent side.",
  "tip": "List the constraint and objective separately. Write the permitted domain beside the single-variable formula before solving.",
  "hints": [
    "That model charges for both lengths. One length borders the river.",
    "There are two sides of width x to subtract from the available fence."
  ]
});
