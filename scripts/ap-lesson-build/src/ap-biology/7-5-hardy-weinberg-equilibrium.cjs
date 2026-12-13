module.exports = require('../biology.cjs')({
  "topic": "7.5",
  "slug": "7-5-hardy-weinberg-equilibrium",
  "title": "Hardy-Weinberg equilibrium",
  "hook": "Sixteen percent of a population shows a recessive trait. How many are carriers?",
  "steps": [
    "Recessive fraction",
    "Allele frequency",
    "Carrier frequency"
  ],
  "concept": "For two alleles, p plus q equals one. Under random mating, expected genotype frequencies are p squared, two p q and q squared. The equilibrium model also assumes a very large population with no selection, migration or mutation.",
  "values": [
    "Expected percent",
    "recessive",
    "16",
    "carriers",
    "48"
  ],
  "example": "Under complete dominance, sixteen percent gives q squared of point one six. Its square root is point four, so p is point six. Twice point six times point four gives point four eight.",
  "question": "What fraction is homozygous dominant here?",
  "key": "Thirty-six percent",
  "distractors": [
    "Sixty percent",
    "Eighty-four percent"
  ],
  "hint": "The frequency of an allele counts copies. A homozygote has two copies, so multiply the frequency by itself.",
  "transfer": "If nine percent express the recessive phenotype under equilibrium, calculate the carrier fraction.",
  "result": "Forty-two percent are carriers.",
  "reason": "The square root gives q of point three and p of point seven. Twice their product is point four two.",
  "next": "Why do a whale flipper and a bat wing share the same basic bones?"
});
