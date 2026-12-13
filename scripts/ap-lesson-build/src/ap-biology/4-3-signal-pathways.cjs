module.exports = require('../biology.cjs')({
  "topic": "4.3",
  "slug": "4-3-signal-pathways",
  "title": "Signal pathways",
  "hook": "How does a small dose of adrenaline mobilize so much stored sugar?",
  "steps": [
    "Receptor active",
    "Second messenger",
    "Kinase cascade"
  ],
  "concept": "An activated G protein can stimulate an enzyme that makes cyclic AMP. This small second messenger activates protein kinase A. Kinases transfer phosphate groups to targets. Phosphatases remove them, helping reset the pathway.",
  "values": [
    "Active molecules",
    "receptors",
    "5",
    "final enzymes",
    "500"
  ],
  "example": "Each active relay can modify many downstream targets. Here the final count is a hundred times the receptor count. A mutation that locks a relay on could sustain the response after adrenaline leaves.",
  "question": "Which step amplifies a signal?",
  "key": "One kinase activates many targets",
  "distractors": [
    "One ligand binds one receptor",
    "One ligand diffuses away"
  ],
  "hint": "Count how many molecules are activated by a single molecule at the previous step.",
  "transfer": "Predict what happens if cyclic AMP breakdown slows.",
  "result": "The response lasts longer.",
  "reason": "Cyclic AMP remains available to activate the kinase after the initial signal fades.",
  "next": "After a meal, what tells the pancreas to ease off insulin release?"
});
