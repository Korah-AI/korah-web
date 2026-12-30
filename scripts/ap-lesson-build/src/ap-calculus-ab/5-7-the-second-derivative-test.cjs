module.exports = require('../calculus.cjs')({
  "topic": "5.7",
  "title": "The second derivative test",
  "slug": "5-7-the-second-derivative-test",
  "hook": "Can curvature classify a horizontal tangent without a full sign chart?",
  "concept": "At a stationary point, positive second derivative indicates a local minimum and negative indicates a local maximum. A zero result is inconclusive.",
  "rule": "f'(c)=0,\\quad f''(c)>0\\Rightarrow\\min",
  "worked": [
    "f=x^3-3x,\\quad f'(1)=0",
    "f''(1)=6",
    "\\text{minimum}"
  ],
  "first": "At one the tangent is flat and the graph bends upward. This matches our earlier valley.",
  "practice": [
    "g(x)=-x^2,\\quad g'(0)=0",
    "g''(0)=-2",
    "\\text{maximum}",
    "\\text{minimum}",
    "\\text{inconclusive}"
  ],
  "second": "The second derivative is negative, so near the flat tangent the curve bends down.",
  "choice": [
    "If both derivatives vanish, what should you do?",
    "Check first derivative signs",
    "Declare no extremum",
    "Declare a minimum"
  ],
  "trap": "Both x cubed and x to the fourth give zero for this test. Their behavior differs.",
  "transfer": "Classify zero for x to the fourth and explain why a second test is needed.",
  "result": "It is a local minimum.",
  "reason": "The second derivative test gives zero, but four x cubed changes from negative to positive.",
  "prompt": "Classify the stationary point at zero using the second derivative.",
  "next": "How can you draw a new curve from the steepness of the original one?",
  "start": "Check the critical input one for our cubic. Evaluate the second derivative at the same input.",
  "tip": "Verify the first derivative vanishes before applying the curvature test. Switch to a sign chart if the second derivative vanishes too.",
  "hints": [
    "A downward bend with a horizontal tangent puts nearby heights lower.",
    "This second derivative is strictly negative. Inconclusive is reserved for a failed test."
  ]
});
