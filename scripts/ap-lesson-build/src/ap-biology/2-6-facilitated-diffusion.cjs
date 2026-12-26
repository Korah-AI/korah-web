module.exports = require('../biology.cjs')({
  "topic": "2.6",
  "slug": "2-6-facilitated-diffusion",
  "title": "Facilitated diffusion",
  "hook": "A muscle takes up glucose through a protein. Does that prove it spent ATP?",
  "steps": [
    "Glucose binds",
    "Carrier flips",
    "Sugar released"
  ],
  "concept": "A carrier exposes its binding site to alternating sides. A channel instead forms a selective passage. Both can facilitate net diffusion down a gradient without directly consuming ATP.",
  "values": [
    "Glucose uptake rate",
    "high glucose",
    "48",
    "double that",
    "50"
  ],
  "example": "Doubling outside glucose barely changes uptake. If inside glucose stays low, a likely explanation is saturation. Nearly all carriers are cycling already.",
  "question": "What raises the maximum rate of carrier transport?",
  "key": "Add carriers",
  "distractors": [
    "Add ATP to passive carriers",
    "Equalize concentrations"
  ],
  "hint": "Using a protein tells you the route. To decide whether energy is needed, check which way the gradient points.",
  "transfer": "What happens if free glucose becomes higher inside than outside?",
  "result": "Net movement reverses through reversible carriers.",
  "reason": "Glucose now moves down its concentration gradient toward the outside.",
  "next": "Why does a cucumber slice go limp in salty water?"
});
