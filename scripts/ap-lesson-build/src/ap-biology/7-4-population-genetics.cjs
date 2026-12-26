module.exports = require('../biology.cjs')({
  "topic": "7.4",
  "slug": "7-4-population-genetics",
  "title": "Population genetics",
  "hook": "A storm leaves ten lizards on an island. Did every survivor have a useful adaptation?",
  "steps": [
    "Random loss",
    "Smaller gene pool",
    "Allele shift"
  ],
  "concept": "Genetic drift is random sampling of alleles, especially powerful in small populations. A bottleneck shrinks a population. A founder effect occurs when a few colonists start one. Gene flow moves alleles between populations, while mutation creates new variants.",
  "values": [
    "Allele frequency percent",
    "before storm",
    "40",
    "survivors",
    "70"
  ],
  "example": "Suppose shelter locations were random with respect to color. A color allele could rise just by chance. Repeated storms might shift it in different directions across islands.",
  "question": "Which process fits random survival in a crash?",
  "key": "Bottleneck drift",
  "distractors": [
    "Mate preference",
    "Directional selection for color"
  ],
  "hint": "The storm changes which alleles remain by chance. To claim selection, show a consistent survival advantage tied to the trait.",
  "transfer": "How might movement between two islands affect their genetic differences?",
  "result": "Allele frequencies tend to become more similar.",
  "reason": "Reproducing migrants introduce copies of alleles into the other population.",
  "next": "Sixteen percent of a population shows a recessive trait. How many are carriers?"
});
