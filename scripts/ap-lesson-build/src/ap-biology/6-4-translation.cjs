module.exports = require('../biology.cjs')({
  "topic": "6.4",
  "slug": "6-4-translation",
  "title": "Translation",
  "hook": "The processed message has left the nucleus. How does a ribosome read it?",
  "steps": [
    "Codon exposed",
    "Transfer RNA pairs",
    "Chain grows"
  ],
  "concept": "A ribosome reads messenger RNA five prime to three prime. A start codon sets the reading frame. A charged transfer RNA pairs its anticodon with a codon. Ribosomal RNA catalyzes peptide bond formation. A release factor recognizes a stop codon.",
  "values": [
    "Triplets read",
    "coding codons",
    "4",
    "stop codon",
    "1"
  ],
  "example": "Read AUG, GCU, GCU, UUU, then UAA. You get methionine, two alanines and phenylalanine. The fifth triplet signals release and contributes no amino acid.",
  "question": "What determines the reading frame at initiation?",
  "key": "Start codon position",
  "distractors": [
    "Length of the tail",
    "Number of ribosomes"
  ],
  "hint": "The ribosome needs a starting position before it can group bases into threes. Shift that position and the groups change.",
  "transfer": "Predict the effect of inserting one base just after the start codon.",
  "result": "Most downstream amino acids may change.",
  "reason": "The insertion shifts how bases are grouped into triplets and may introduce an early stop.",
  "next": "Why make enzymes for a sugar that is absent?"
});
