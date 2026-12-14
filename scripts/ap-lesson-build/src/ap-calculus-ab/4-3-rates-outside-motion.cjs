module.exports = require('../calculus.cjs')({
  "topic": "4.3",
  "title": "Rates outside motion",
  "slug": "4-3-rates-outside-motion",
  "hook": "What is the net rate in our tank if water enters while a drain is open?",
  "concept": "Use positive magnitudes for incoming and outgoing flows. Subtract outflow from inflow. The sign of the result tells you how the stored amount changes.",
  "rule": "V'(t)=I(t)-O(t)",
  "worked": [
    "I=5+t,\\ O=2t,\\quad t=3",
    "8-6",
    "2\\ \\mathrm{L/min}"
  ],
  "first": "At minute three, eight liters enter per minute while six leave. The volume is growing at two liters per minute.",
  "practice": [
    "I=5+t,\\ O=2t,\\quad t=7",
    "12-14",
    "-2",
    "2",
    "26"
  ],
  "second": "At seven minutes outflow exceeds inflow. A negative rate is compatible with a positive amount of water.",
  "choice": [
    "What does equal inflow and outflow imply at that instant?",
    "Zero net rate",
    "Empty tank",
    "Both pumps are off"
  ],
  "trap": "The balance describes the rate. You still need an initial amount to determine the volume.",
  "transfer": "For the same flows, find when the volume changes from increasing to decreasing.",
  "result": "The transition occurs at minute five.",
  "reason": "The net rate five minus t changes from positive to negative there.",
  "prompt": "Find the net flow at minute seven in liters per minute.",
  "next": "Does the water level rise at the same rate as the volume in our cylindrical tank?",
  "start": "The inlet supplies five plus t liters per minute while the drain removes twice t. Compare them at three minutes.",
  "tip": "State a sign convention. Keep the unit of each input rate consistent before subtracting and label the resulting rate.",
  "hints": [
    "Compare which rate is larger at minute seven. Outflow removes volume.",
    "Adding gives total traffic through both pipes. We want the change in storage."
  ]
});
