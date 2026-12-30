module.exports = require('../calculus.cjs')({
  "topic": "5.8",
  "title": "Sketching a derivative",
  "slug": "5-8-sketching-a-derivative",
  "hook": "How can you draw a new curve from the steepness of the original one?",
  "concept": "At each input, transfer the tangent slope to a new height. Mark horizontal tangents as zeros. Use steepness for magnitude and distinguish corners from genuine zeros.",
  "rule": "(x,f(x))\\longmapsto(x,f'(x))",
  "worked": [
    "f(x)=x^2",
    "\\text{slopes at }-1,0,1:\\ -2,0,2",
    "f'(x)=2x"
  ],
  "first": "The left tangent falls, the vertex is flat and the right tangent rises. Plot these slopes to see a line.",
  "practice": [
    "g(x)=3-x^2",
    "g'(-1)=2,\\ g'(1)=-2",
    "g'(x)=-2x",
    "g'(x)=2x",
    "g'(x)=3-2x"
  ],
  "second": "Reflecting the parabola reverses every slope. Shifting it vertically by three changes none of them.",
  "choice": [
    "What should appear on a derivative graph at a sharp corner?",
    "A missing derivative value",
    "A mandatory zero",
    "The original height"
  ],
  "trap": "Compare the one-sided slopes before placing a point on the derivative graph.",
  "transfer": "Sketch the derivative of absolute x in words. Include what happens at zero.",
  "result": "The derivative is negative one on the left and positive one on the right, with no value at zero.",
  "reason": "Each side is a line with constant slope and the slopes disagree at the corner.",
  "prompt": "Which derivative matches this reflected parabola?",
  "next": "Can you identify a cubic, its slope graph and its curvature graph when the labels disappear?",
  "start": "Sketch x squared and sample slopes one step left of zero, at zero and one step right.",
  "tip": "Mark derivative zeros and missing inputs before connecting anything. Check signs and slope magnitudes against the original graph.",
  "hints": [
    "The reflected parabola descends to the right of zero. Check your line there.",
    "A vertical shift of three does not contribute to slope."
  ]
});
