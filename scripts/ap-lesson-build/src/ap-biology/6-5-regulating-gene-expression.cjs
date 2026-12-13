module.exports = require('../biology.cjs')({
  "topic": "6.5",
  "slug": "6-5-regulating-gene-expression",
  "title": "Regulating gene expression",
  "hook": "Why make enzymes for a sugar that is absent?",
  "steps": [
    "Inducer binds",
    "Repressor releases",
    "Transcription rises"
  ],
  "concept": "In the lac operon a repressor can block transcription at the operator. A lactose derivative reduces repressor binding. Low glucose favors activation through cyclic AMP and CAP. In eukaryotes transcription factors and chromatin accessibility also regulate initiation.",
  "values": [
    "Relative transcript level",
    "no lactose",
    "2",
    "lactose",
    "80"
  ],
  "example": "Keep glucose low in both groups. Adding lactose lifts repression while activation is strong. Raising glucose can lower transcription even while the repressor stays off the DNA.",
  "question": "Which condition favors strongest lac expression?",
  "key": "Lactose present and low glucose",
  "distractors": [
    "No lactose and low glucose",
    "No lactose and high glucose"
  ],
  "hint": "Check both switches. Removing repression helps, and strong activation also requires a low glucose signal.",
  "transfer": "What if the repressor cannot bind inducer but still binds the operator?",
  "result": "Transcription stays low even with lactose.",
  "reason": "The inducer cannot release the DNA-bound repressor.",
  "next": "A neuron and a pancreatic cell share DNA. Why does only one normally release insulin?"
});
