module.exports = require('../biology.cjs')({
  "topic": "4.6",
  "slug": "4-6-cell-cycle-regulation",
  "title": "Cell cycle regulation",
  "hook": "What prevents a cell from separating chromosomes while one is still unattached?",
  "steps": [
    "Bad attachment",
    "Checkpoint active",
    "Separation delayed"
  ],
  "concept": "Cyclin levels rise and fall, changing the activity of cyclin-dependent kinases. Checkpoints monitor DNA damage, replication and spindle attachment. Severe damage can trigger apoptosis. Losing growth restraints can allow uncontrolled division.",
  "values": [
    "Dividing cells per 100",
    "normal",
    "8",
    "mutant",
    "36"
  ],
  "example": "Both groups receive the same damage. More mutant cells keep dividing. A defective checkpoint is one explanation, but division counts alone cannot identify which regulatory gene changed.",
  "question": "What should happen when DNA is damaged before S phase?",
  "key": "Pause for repair",
  "distractors": [
    "Copy immediately",
    "Separate chromatids"
  ],
  "hint": "A checkpoint buys time. Think about what would happen if the next stage copied the damage.",
  "transfer": "Predict the consequence of losing the spindle checkpoint.",
  "result": "Daughter cells may have unequal chromosome numbers.",
  "reason": "Separation can begin before every chromosome is correctly attached.",
  "next": "If fertilization combines two cells, why does chromosome number stay stable across generations?"
});
