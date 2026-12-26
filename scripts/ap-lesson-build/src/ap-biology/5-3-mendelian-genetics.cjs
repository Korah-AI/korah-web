module.exports = require('../biology.cjs')({
  "topic": "5.3",
  "slug": "5-3-mendelian-genetics",
  "title": "Mendelian genetics",
  "hook": "How can purple flowers produce white offspring?",
  "steps": [
    "Alleles separate",
    "Gametes combine",
    "Genotype expressed"
  ],
  "concept": "Each diploid parent contributes one allele per locus. With complete dominance a heterozygote shows the dominant trait. For independently assorting genes, multiply probabilities of independent events. Add probabilities of mutually exclusive outcomes.",
  "values": [
    "Expected offspring",
    "purple",
    "75",
    "white",
    "25"
  ],
  "example": "Cross two heterozygotes. Each sends the recessive allele half the time. One half times one half gives one quarter white. The purple group contains both homozygotes and heterozygotes.",
  "question": "What fraction of this cross is heterozygous?",
  "key": "One half",
  "distractors": [
    "One quarter",
    "Three quarters"
  ],
  "hint": "There are two ways to get a heterozygote. Either parent can be the one that supplies the dominant allele.",
  "transfer": "A purple plant crossed with a white plant yields white offspring. Infer the purple genotype.",
  "result": "The purple parent is heterozygous.",
  "reason": "It contributed a recessive allele to white offspring while expressing the dominant trait.",
  "next": "Two red and white flower lines give pink offspring. Did an allele disappear?"
});
