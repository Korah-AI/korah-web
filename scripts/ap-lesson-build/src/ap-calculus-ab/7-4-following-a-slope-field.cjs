module.exports = require('../calculus.cjs')({
  "topic": "7.4",
  "title": "Following a slope field",
  "slug": "7-4-following-a-slope-field",
  "hook": "Which curve through a starting dot can follow all those little segments?",
  "concept": "Anchor the solution at its initial value and follow local directions. A constant solution requires zero slope along the entire horizontal line. Check nearby slopes to predict stability.",
  "rule": "y'=2-y",
  "worked": [
    "y(0)=0,\\quad y'=2-y",
    "y'(0)=2,\\quad y'\\to0\\text{ as }y\\to2",
    "\\text{rises toward }2"
  ],
  "first": "Below two the slopes are positive and flatten as the curve climbs. The equilibrium is the horizontal line at two.",
  "practice": [
    "y(0)=5,\\quad y'=2-y",
    "y'(0)=-3",
    "\\text{falls toward }2",
    "\\text{rises away from }2",
    "\\text{stays at }5"
  ],
  "second": "Above two every segment slopes down. The unique solution approaches equilibrium from above.",
  "choice": [
    "Which pattern indicates a stable equilibrium here?",
    "Slopes point toward the level on both sides",
    "All slopes point upward",
    "Only one horizontal stroke exists"
  ],
  "trap": "Inspect a whole row and the rows immediately above and below it.",
  "transfer": "For y prime equals y minus two, classify the equilibrium at two.",
  "result": "It is unstable.",
  "reason": "Below two the slopes are negative and above two they are positive, so nearby solutions move away.",
  "prompt": "How does the solution starting at height five behave?",
  "next": "Can we turn a field of slopes into a whole family of curves?",
  "start": "Take the rate two minus y. Trace the solution through zero comma zero, then compare it with the level at two.",
  "tip": "Explain the long-term trend using signs on each side. A level with zero slope at just one point need not be an equilibrium.",
  "hints": [
    "Above two the quantity two minus height is negative. Which way should the curve move?",
    "A constant solution needs zero slope. Evaluate the rate at five."
  ]
});
