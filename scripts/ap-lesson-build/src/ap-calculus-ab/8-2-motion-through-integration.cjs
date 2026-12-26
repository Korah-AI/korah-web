module.exports = require('../calculus.cjs')({
  "topic": "8.2",
  "title": "Motion through integration",
  "slug": "8-2-motion-through-integration",
  "hook": "If our cart returns to its starting point, did it travel zero meters?",
  "concept": "Integrate velocity for displacement. For distance, split at changes of direction and add the magnitudes of the signed pieces. Integrate acceleration and add starting velocity to recover velocity.",
  "rule": "\\Delta s=\\int_a^b v(t)\\,dt,\\quad D=\\int_a^b\\lvert v(t)\\rvert\\,dt",
  "worked": [
    "v=t-2,\\quad[0,4]",
    "\\int_0^2v=-2,\\quad\\int_2^4v=2",
    "\\Delta s=0"
  ],
  "first": "The negative triangle represents a trip left. The positive triangle brings the cart back. The signed changes cancel.",
  "practice": [
    "D=\\int_0^4\\lvert t-2\\rvert\\,dt",
    "\\lvert-2\\rvert+\\lvert2\\rvert",
    "4",
    "0",
    "2"
  ],
  "second": "Each leg covers two meters. Direction no longer subtracts when we want total distance.",
  "choice": [
    "Where must a distance calculation split?",
    "At changes of velocity sign",
    "At every acceleration zero",
    "Only at the midpoint"
  ],
  "trap": "Taking an absolute value after adding signed pieces can erase a whole return journey.",
  "transfer": "Starting velocity is three meters per second and acceleration is twice t. Find velocity at second two.",
  "result": "Seven meters per second.",
  "reason": "The acceleration integral from zero to two is four. Add the initial three.",
  "prompt": "What total distance does the cart travel in meters?",
  "next": "Can a tank finish with more water even if it is draining at the end?",
  "start": "Over four seconds, velocity equals time minus two. Begin by finding the signed change in position.",
  "tip": "Mark every change in direction and distinguish the integral of absolute velocity from the absolute value of the integral.",
  "hints": [
    "The signed changes cancel. How far was traveled on each leg?",
    "That counts one leg of the trip. Include the return."
  ]
});
