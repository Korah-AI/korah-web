module.exports = require('../calculus.cjs')({
  "topic": "4.2",
  "title": "Position, velocity and acceleration",
  "slug": "4-2-position-velocity-and-acceleration",
  "hook": "If the cart is moving left and accelerating left, is it slowing down?",
  "concept": "Velocity gives direction. Speed is its absolute value. When velocity and acceleration have the same nonzero sign speed rises. Opposite signs make speed fall.",
  "rule": "v=s',\\quad a=v',\\quad \\text{speed}=\\lvert v\\rvert",
  "worked": [
    "s(t)=t^2-4t,\\ t=1",
    "v(1)=-2,\\quad a(1)=2",
    "\\text{slowing down}"
  ],
  "first": "The cart moves left but accelerates right. Its negative velocity moves closer to zero, reducing speed.",
  "practice": [
    "s(t)=t^2-4t,\\ t=3",
    "v(3)=2,\\quad a(3)=2",
    "\\text{speeding up}",
    "\\text{slowing down}",
    "\\text{at rest}"
  ],
  "second": "Now the cart moves right. Acceleration points right too, so speed increases.",
  "choice": [
    "What proves a direction reversal?",
    "Velocity changes sign",
    "Acceleration vanishes",
    "Position is zero"
  ],
  "trap": "A stop does not guarantee reversal. Check velocity on each side of the stop.",
  "transfer": "For velocity t squared minus four at nonnegative times, identify when direction changes and justify.",
  "result": "The particle reverses at two seconds.",
  "reason": "Velocity is negative before two and positive after two.",
  "prompt": "At three seconds, what is happening to the speed?",
  "next": "What is the net rate in our tank if water enters while a drain is open?",
  "start": "Let position be time squared minus four times time. Start one second into the motion and find both rates.",
  "tip": "For a speed question write the signs of both velocity and acceleration. Acceleration alone tells you how velocity changes.",
  "hints": [
    "Recalculate velocity at three. It has already crossed zero.",
    "A stop requires zero velocity. Find the time that actually happens."
  ]
});
