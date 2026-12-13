module.exports = require('../biology.cjs')({
  "topic": "2.5",
  "slug": "2-5-membrane-transport",
  "title": "Membrane transport",
  "hook": "What keeps sodium scarce inside a cell when it keeps leaking in?",
  "steps": [
    "ATP breakdown",
    "Pump changes shape",
    "Ions move uphill"
  ],
  "concept": "Passive movement follows an electrochemical gradient, which combines concentration and voltage. Primary active transport couples movement against that gradient to an energy source. One sodium potassium pump cycle exports three sodium ions and imports two potassium ions.",
  "values": [
    "Internal sodium",
    "ATP present",
    "8",
    "ATP depleted",
    "24"
  ],
  "example": "Leak channels remain open in both cells. When the pump loses its energy supply, inward sodium movement continues without adequate export.",
  "question": "Which step directly uses ATP?",
  "key": "Pump phosphorylation",
  "distractors": [
    "Oxygen diffusion",
    "Ion flow down a gradient"
  ],
  "hint": "A moving ion gives you only half the story. Compare its direction with the electrochemical gradient.",
  "transfer": "Predict how prolonged ATP loss affects the sodium gradient.",
  "result": "The gradient weakens.",
  "reason": "Sodium leaks inward while active export slows.",
  "next": "A muscle takes up glucose through a protein. Does that prove it spent ATP?"
});
