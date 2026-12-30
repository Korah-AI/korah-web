module.exports = require('../calculus.cjs')({
  "topic": "1.1",
  "title": "Speed at an instant",
  "slug": "1-1-speed-at-an-instant",
  "hook": "A cart travels four meters in two seconds. What would its speedometer show at exactly two seconds?",
  "concept": "An average rate divides a change in output by elapsed time. A shorter interval gives a more local estimate when the motion is smooth.",
  "rule": "\\frac{\\Delta s}{\\Delta t}=\\frac{s(b)-s(a)}{b-a}",
  "worked": [
    "s(t)=t^2,\\ [2,3]",
    "\\frac{9-4}{3-2}",
    "5"
  ],
  "first": "The cart starts this interval at four meters and finishes at nine. That gives five meters per second over the whole second.",
  "practice": [
    "s(t)=t^2,\\ [2,2.1]",
    "\\frac{4.41-4}{0.1}",
    "4.1",
    "0.41",
    "41"
  ],
  "second": "The cart gains point four one meters in a tenth of a second. Divide by the elapsed time to get meters per second.",
  "choice": [
    "What does the slope between two position readings measure?",
    "Average velocity",
    "Final position",
    "Elapsed time"
  ],
  "trap": "The vertical change is distance along the coordinate line. Divide it by the horizontal time change to get a rate.",
  "transfer": "For the same cart, use the interval from 1.9 to 2 to estimate velocity. Explain the units.",
  "result": "The estimate is 3.9 meters per second.",
  "reason": "The change from 3.61 to 4 meters takes one tenth of a second.",
  "prompt": "Find the average velocity in meters per second from two to two point one seconds.",
  "next": "Those cart estimates landed on opposite sides of four. How can we name what they approach?",
  "start": "The position in meters is the square of time in seconds. Start with the interval from second two to second three.",
  "tip": "Keep shrinking the interval from both sides. For this smooth cart model the readings converge to four meters per second at exactly two seconds.",
  "hints": [
    "That is only the change in position. How long did it take?",
    "Check the decimal place in the elapsed time. A tenth is larger than a hundredth."
  ]
});
