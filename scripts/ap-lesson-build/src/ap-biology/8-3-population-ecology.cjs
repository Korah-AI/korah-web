module.exports = require('../biology.cjs')({
  "topic": "8.3",
  "slug": "8-3-population-ecology",
  "title": "Population ecology",
  "hook": "A pond has two hundred frogs. What do you need to predict next year's count?",
  "steps": [
    "Births and arrivals",
    "Net change",
    "New population"
  ],
  "concept": "Add births and immigration, then subtract deaths and emigration. Under unlimited resources a constant per capita growth rate gives exponential growth. Even at a fixed rate, a larger population adds more individuals over the same interval.",
  "values": [
    "Frogs per year",
    "added",
    "60",
    "lost",
    "20"
  ],
  "example": "Fifty births plus ten immigrants add sixty. Fifteen deaths and five emigrants remove twenty. The gain is forty on a base of two hundred, or twenty percent.",
  "question": "How many frogs are present after this interval?",
  "key": "240",
  "distractors": [
    "260",
    "220"
  ],
  "hint": "Count exits as well as entries. A population total includes the frogs already there at the start.",
  "transfer": "At the same twenty percent growth over another interval, how many frogs are added?",
  "result": "Forty-eight frogs are added.",
  "reason": "Apply the rate to the new starting population of two hundred forty.",
  "next": "Why does the frog population stop growing rapidly even when adults still reproduce?"
});
