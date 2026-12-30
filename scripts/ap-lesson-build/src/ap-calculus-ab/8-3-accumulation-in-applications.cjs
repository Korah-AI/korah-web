module.exports = require('../calculus.cjs')({
  "topic": "8.3",
  "title": "Accumulation in applications",
  "slug": "8-3-accumulation-in-applications",
  "hook": "Can a tank finish with more water even if it is draining at the end?",
  "concept": "Integrate incoming rate minus outgoing rate. Add the initial stock. For an extreme amount check endpoints and times when the net rate vanishes or fails to exist.",
  "rule": "V(t)=V(0)+\\int_0^t(I-O)\\,du",
  "worked": [
    "V(0)=10,\\quad I-O=4-t",
    "V(6)=10+[4t-t^2/2]_0^6",
    "16"
  ],
  "first": "The tank gains eight liters before minute four and loses two afterward. It finishes six liters above its start.",
  "practice": [
    "V(t)=10+4t-t^2/2,\\quad 0\\le t\\le6",
    "V(4)=10+16-8",
    "18",
    "16",
    "8"
  ],
  "second": "The net rate changes from positive to negative at four. The value there exceeds both endpoint volumes.",
  "choice": [
    "Which determines whether the volume rises now?",
    "The sign of net rate",
    "The initial amount",
    "The sign of volume"
  ],
  "trap": "A positive stored amount may be shrinking. Compare inflow and outflow at this instant.",
  "transfer": "With the same rates find the average net flow over the first six minutes.",
  "result": "One liter per minute.",
  "reason": "Net gain is six liters and elapsed time is six minutes.",
  "prompt": "What is the greatest volume reached during these six minutes?",
  "next": "How can the gap between two curves become an area?",
  "start": "The tank holds ten liters initially. For six minutes the net rate equals four minus the number of minutes elapsed.",
  "tip": "A maximum amount is a stock, not a time or a rate. Find the candidate time first, then substitute into the accumulation model.",
  "hints": [
    "Sixteen is the ending volume. Look for an earlier peak where the flow reverses.",
    "Eight is the largest net gain. Include the water already present."
  ]
});
