module.exports = require('../biology.cjs')({
  "topic": "6.6",
  "slug": "6-6-cell-specialization",
  "title": "Cell specialization",
  "hook": "A neuron and a pancreatic cell share DNA. Why does only one normally release insulin?",
  "steps": [
    "Local signal",
    "Regulators active",
    "Distinct proteins"
  ],
  "concept": "Signals and inherited cytoplasmic factors activate different sets of transcription factors. Enhancers help specific genes turn on. Chromatin modifications can maintain expression patterns through division, stabilizing a specialized cell identity.",
  "values": [
    "Insulin transcripts",
    "neuron",
    "1",
    "beta cell",
    "95"
  ],
  "example": "Compare messenger RNA rather than simply checking for the gene. Abundant insulin transcripts indicate expression in the beta cell. Measuring protein and secretion would test the later steps.",
  "question": "Which best explains the contrast?",
  "key": "Different active regulators",
  "distractors": [
    "Every neuron lacks DNA",
    "Beta cells use a different genetic code"
  ],
  "hint": "Having a gene and using it are different. Compare which transcripts actually appear in each cell.",
  "transfer": "Predict the effect of closing chromatin around an insulin enhancer.",
  "result": "Insulin transcript abundance may fall.",
  "reason": "Reduced access makes it harder for activating proteins to bind.",
  "next": "How can changing one DNA letter have no effect in one case and a large effect in another?"
});
