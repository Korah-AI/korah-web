module.exports = require('../biology.cjs')({
  "topic": "6.7",
  "slug": "6-7-mutations",
  "title": "Mutations",
  "hook": "How can changing one DNA letter have no effect in one case and a large effect in another?",
  "steps": [
    "Sequence change",
    "Codon change",
    "Possible trait change"
  ],
  "concept": "A substitution can be silent, replace one amino acid or create a stop. Insertions and deletions shift the reading frame unless their length is a multiple of three. Effects depend on protein function and environment. Only changes entering a reproductive lineage can pass to offspring.",
  "values": [
    "Relative activity",
    "original",
    "100",
    "variant",
    "15"
  ],
  "example": "Both samples contain equal amounts of protein. Lower activity suggests altered function. A replacement near an active site could change binding, but activity alone cannot locate the mutation.",
  "question": "Which deletion preserves the downstream frame?",
  "key": "Three bases",
  "distractors": [
    "One base",
    "Two bases"
  ],
  "hint": "Try regrouping a string of letters in threes after crossing out a whole triplet. The next group still begins in the same place.",
  "transfer": "Why might a synonymous substitution leave protein activity unchanged?",
  "result": "The amino acid sequence can remain identical.",
  "reason": "More than one codon can specify the same amino acid.",
  "next": "Two samples have bands at different positions. What does a DNA gel actually tell us?"
});
