module.exports = require('../biology.cjs')({
  "topic": "7.9",
  "slug": "7-9-phylogeny",
  "title": "Phylogeny",
  "hook": "Does sitting next to another species on a tree make it your closest relative?",
  "steps": [
    "Find the tips",
    "Trace to a node",
    "Compare ancestors"
  ],
  "concept": "A branch point represents a shared ancestor. Sister groups share the most recent common ancestor with each other. Rotating branches around a node changes the drawing but preserves relationships. An outgroup helps identify ancestral character states.",
  "values": [
    "Sequence differences",
    "A versus B",
    "3",
    "A versus C",
    "15"
  ],
  "example": "Imagine A and B join at a node before their branch joins C. The smaller sequence difference agrees with that grouping. Branch length represents time only when the tree supplies an appropriate scale.",
  "question": "Which pair shares the more recent node here?",
  "key": "A and B",
  "distractors": [
    "A and C",
    "B and C"
  ],
  "hint": "Cover the tip labels with your finger and follow the branches backward. The first shared junction is the useful clue.",
  "transfer": "Would moving C to the left by rotating the root change the closest pair?",
  "result": "A and B remain sister groups.",
  "reason": "Rotation preserves the connections and their most recent shared node.",
  "next": "A river splits a breeding population. Has a new species formed yet?"
});
