module.exports = require('../biology.cjs')({
  "topic": "8.6",
  "slug": "8-6-biodiversity",
  "title": "Biodiversity",
  "hook": "Two meadows each contain four species. Are they equally diverse?",
  "steps": [
    "Count species",
    "Compare abundances",
    "Assess evenness"
  ],
  "concept": "Richness counts species. Evenness describes how individuals are distributed among them. Biodiversity also includes variation within species and across ecosystems. Different responses to disturbance can help maintain community functions when one species declines.",
  "values": [
    "Dominant species percent",
    "meadow A",
    "25",
    "meadow B",
    "85"
  ],
  "example": "With four species and a largest share of twenty-five percent, every species in A must be equally common. In B, three species share just fifteen percent. Simpson diversity subtracts the sum of squared species proportions from one.",
  "question": "Which meadow has greater evenness?",
  "key": "Meadow A",
  "distractors": [
    "Meadow B",
    "Both are equally even"
  ],
  "hint": "Equal species counts settle richness. Check how many individuals belong to each species before deciding evenness.",
  "transfer": "Calculate Simpson diversity for meadow A using the stated formula.",
  "result": "The diversity index is zero point seven five.",
  "reason": "Four squared proportions of one quarter sum to one quarter, which is subtracted from one.",
  "next": "Why can adding nutrients to a lake leave fish short of oxygen?"
});
