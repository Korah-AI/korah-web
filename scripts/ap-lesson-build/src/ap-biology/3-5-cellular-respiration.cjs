module.exports = require('../biology.cjs')({
  "topic": "3.5",
  "slug": "3-5-cellular-respiration",
  "title": "Cellular respiration",
  "hook": "What happens to the energy in the sugar that leaf just made?",
  "steps": [
    "Electron transfer",
    "Proton gradient",
    "ATP synthesis"
  ],
  "concept": "Glycolysis in the cytosol splits glucose into two pyruvates and nets two ATP. In mitochondria, pyruvate oxidation and the citric acid cycle release carbon dioxide and load NADH and FADH two. Their electrons travel through the inner membrane chain to oxygen, forming water.",
  "values": [
    "Relative ATP yield",
    "fermentation",
    "2",
    "aerobic",
    "30"
  ],
  "example": "Electron transport pumps protons out of the matrix. Return through ATP synthase powers most ATP production. Without oxygen, fermentation regenerates NAD plus so glycolysis can keep supplying its small yield.",
  "question": "What accepts electrons at the end of aerobic respiration?",
  "key": "Oxygen",
  "distractors": [
    "ATP synthase",
    "Carbon dioxide"
  ],
  "hint": "ATP synthase responds to proton flow. Follow the electrons along a separate path to their final acceptor.",
  "transfer": "Predict ATP production if protons freely leak into the matrix.",
  "result": "Oxidative ATP production falls.",
  "reason": "Protons bypass ATP synthase and dissipate the gradient that drives it.",
  "next": "Insulin travels throughout the body. Why do only some cells respond?"
});
