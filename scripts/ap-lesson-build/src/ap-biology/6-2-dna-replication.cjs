module.exports = require('../biology.cjs')({
  "topic": "6.2",
  "slug": "6-2-dna-replication",
  "title": "DNA replication",
  "hook": "How can both DNA strands be copied when the copying enzyme works in just one direction?",
  "steps": [
    "Helicase opens",
    "Polymerase extends",
    "Ligase seals"
  ],
  "concept": "Helicase separates the strands. Primase lays short RNA primers. DNA polymerase adds to a free three prime end, building five prime to three prime. One strand grows continuously toward the fork. The other grows in Okazaki fragments away from it.",
  "values": [
    "Percent hybrid DNA",
    "first round",
    "100",
    "second round",
    "50"
  ],
  "example": "Start with heavy DNA and switch to light building blocks. Each new duplex keeps one old strand. After another round, half the duplexes are entirely light. That pattern supports semiconservative replication.",
  "question": "What joins fragments after primer replacement?",
  "key": "DNA ligase",
  "distractors": [
    "Helicase",
    "Primase"
  ],
  "hint": "Opening the helix, starting a strand and sealing a nick are three separate jobs.",
  "transfer": "Predict the effect of losing ligase on the lagging strand.",
  "result": "The backbone retains breaks between fragments.",
  "reason": "Polymerase can extend fragments but the remaining nicks need ligase.",
  "next": "How does a cell copy just one gene into RNA?"
});
