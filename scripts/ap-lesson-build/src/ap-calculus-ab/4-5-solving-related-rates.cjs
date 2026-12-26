module.exports = require('../calculus.cjs')({
  "topic": "4.5",
  "title": "Solving related rates",
  "slug": "4-5-solving-related-rates",
  "hook": "A ladder slides away from a wall. Can its top move faster than its foot?",
  "concept": "Connect the two distances with the fixed length. Differentiate before substituting the snapshot, solve for the unknown rate and interpret its sign.",
  "rule": "x^2+y^2=L^2\\Rightarrow xx'+yy'=0",
  "worked": [
    "L=10,\\ x=6,\\ y=8,\\ x'=2",
    "y'=-6(2)/8",
    "-1.5"
  ],
  "first": "The foot moves away at two feet per second. At this instant the height falls by one and a half feet per second.",
  "practice": [
    "L=10,\\ x=8,\\ y=6,\\ x'=2",
    "y'=-8(2)/6",
    "-\\frac83",
    "\\frac83",
    "-\\frac32"
  ],
  "second": "Closer to the ground the same outward speed gives a larger downward speed. The negative sign tracks decreasing height.",
  "choice": [
    "Which quantity has zero derivative?",
    "Ladder length",
    "Height",
    "Distance from the wall"
  ],
  "trap": "A fixed length can connect two changing legs. Differentiate each leg with its own time rate.",
  "transfer": "In the conical tank from the setup, depth is two meters and inflow is three cubic meters per minute. Find the depth rate.",
  "result": "Depth rises at three over pi meters per minute.",
  "reason": "Volume rate is pi times depth squared over four times depth rate, giving three equals pi times depth rate.",
  "prompt": "Find the vertical rate in feet per second as the foot moves outward.",
  "next": "Can a tangent line estimate a square root before you reach for a calculator?",
  "start": "A ten foot ladder has its base six feet out and its top eight feet up. The base moves outward at two feet per second.",
  "tip": "Use a signed rate in the equation. If asked how fast it falls, report the positive magnitude with the downward direction stated.",
  "hints": [
    "That is a positive speed. The vertical coordinate decreases as the foot moves outward.",
    "You may have used the old snapshot. The horizontal and vertical distances have exchanged values."
  ]
});
