module.exports = require('../biology.cjs')({
  "topic": "5.1",
  "slug": "5-1-meiosis",
  "title": "Meiosis",
  "hook": "If fertilization combines two cells, why does chromosome number stay stable across generations?",
  "steps": [
    "Diploid parent",
    "Homologs split",
    "Haploid products"
  ],
  "concept": "DNA replicates once. Homologous chromosomes pair in prophase one and separate in meiosis one. Sister chromatids stay together until meiosis two. There is no second round of DNA replication between divisions.",
  "values": [
    "Chromosomes per cell",
    "parent",
    "8",
    "gamete",
    "4"
  ],
  "example": "Start with four homologous pairs. After division one each cell has four duplicated chromosomes. After division two each product has four single chromosomes. Fertilization restores eight.",
  "question": "What separates in meiosis one?",
  "key": "Homologs",
  "distractors": [
    "Sister chromatids",
    "Individual DNA strands"
  ],
  "hint": "Homologs carry corresponding genes, while sisters begin as copies. Follow one maternal chromosome and its paternal partner.",
  "transfer": "Why would a second replication disrupt normal gamete formation?",
  "result": "Products would contain excess DNA.",
  "reason": "The second division normally separates existing sisters without another copying step.",
  "next": "Why can two siblings inherit different combinations from the same parents?"
});
