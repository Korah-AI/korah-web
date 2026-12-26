module.exports = require('../calculus.cjs')({
  "topic": "7.1",
  "title": "Modeling with differential equations",
  "slug": "7-1-modeling-with-differential-equations",
  "hook": "What if the rate at which a drink cools depends on how hot it still is?",
  "concept": "A differential equation links an unknown function to a rate. Translate the words into a signed rate and check the units and equilibrium before solving.",
  "rule": "T'=-k(T-T_a),\\quad k>0",
  "worked": [
    "T_a=20,\\ T=80,\\ k=0.1",
    "T'=-0.1(80-20)",
    "-6"
  ],
  "first": "The drink is sixty degrees above room temperature, so it cools at six degrees per minute. At room temperature the model predicts zero rate.",
  "practice": [
    "T_a=20,\\ T=10,\\ k=0.1",
    "T'=-0.1(10-20)",
    "1",
    "-1",
    "3"
  ],
  "second": "Below room temperature the difference is negative. The outer negative sign makes the rate positive, so the drink warms.",
  "choice": [
    "What does a steady temperature require?",
    "A zero derivative",
    "A zero temperature",
    "A negative temperature"
  ],
  "trap": "Set the rate equal to zero before solving for the equilibrium temperature.",
  "transfer": "A population grows at a rate proportional to its current size. Write the equation and explain the sign.",
  "result": "P prime equals k times P with positive k.",
  "reason": "A positive population must have a positive rate in a growth model.",
  "prompt": "How fast is the cold drink changing in degrees per minute?",
  "next": "Does an exponential actually obey the cooling rule at every time?",
  "start": "The room stays at twenty degrees. The drink is at eighty and the proportionality constant is one tenth per minute.",
  "tip": "Check a model by testing values below, at and above equilibrium. Give the rate constant units of inverse time.",
  "hints": [
    "The cold drink is getting warmer. Keep the leading negative sign in the model.",
    "Use the temperature difference from the room. Adding temperatures gives the wrong reference."
  ]
});
