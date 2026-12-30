module.exports = require('../biology.cjs')({
  "topic": "3.4",
  "slug": "3-4-photosynthesis",
  "title": "Photosynthesis",
  "hook": "How does a leaf turn light into the carbon skeleton of a sugar?",
  "steps": [
    "Light reactions",
    "ATP and NADPH",
    "Calvin cycle"
  ],
  "concept": "In thylakoid membranes, photosystem two replaces excited electrons by splitting water, releasing oxygen. Electron transport builds a proton gradient for ATP synthase. Photosystem one reenergizes electrons to reduce NADP plus. In the stroma, rubisco fixes carbon dioxide onto RuBP.",
  "values": [
    "Sugar output",
    "dim light",
    "5",
    "bright light",
    "20"
  ],
  "example": "With enough carbon dioxide, brighter light can increase ATP and NADPH supply. The Calvin cycle uses both to make G3P. Most G3P regenerates RuBP. Three carbon dioxide molecules yield one net three-carbon G3P.",
  "question": "Where does the released oxygen gas come from?",
  "key": "Water",
  "distractors": [
    "Carbon dioxide",
    "Glucose"
  ],
  "hint": "Trace oxygen atoms separately from carbon. Label the water with heavy oxygen and the label appears in released oxygen gas.",
  "transfer": "Predict the effect of closing stomata for hours in bright light.",
  "result": "Carbon fixation slows.",
  "reason": "Less carbon dioxide enters, limiting the substrate available to rubisco.",
  "next": "What happens to the energy in the sugar that leaf just made?"
});
