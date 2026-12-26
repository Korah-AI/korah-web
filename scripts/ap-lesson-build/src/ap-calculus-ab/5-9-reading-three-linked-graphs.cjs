module.exports = require('../calculus.cjs')({
  "topic": "5.9",
  "title": "Reading three linked graphs",
  "slug": "5-9-reading-three-linked-graphs",
  "hook": "Can you identify a cubic, its slope graph and its curvature graph when the labels disappear?",
  "concept": "Match a peak or valley to a zero of the next graph. Match intervals of increasing slope to positive heights of the second derivative. Check more than one landmark.",
  "rule": "f\\longrightarrow f'\\longrightarrow f''",
  "worked": [
    "f=x^3-3x",
    "f'=3x^2-3",
    "f''=6x"
  ],
  "first": "The cubic turns at negative one and one. Its derivative is a parabola crossing there. That parabola bottoms out where the line crosses zero.",
  "practice": [
    "f'=x^2-4,\\quad x=-1",
    "f'(-1)=-3,\\quad f''(-1)=-2",
    "\\text{falling, concave down}",
    "\\text{rising, concave down}",
    "\\text{falling, concave up}"
  ],
  "second": "Read the derivative height first. It is negative. Its slope is also negative, so the function is falling and bending down.",
  "choice": [
    "What corresponds to a local maximum of the derivative with a rise then fall?",
    "A change from concave up to down",
    "A guaranteed zero of the function",
    "A guaranteed maximum of the function"
  ],
  "trap": "A peak on the slope graph means slopes stop increasing and begin decreasing. They may still be positive.",
  "transfer": "Given derivative x squared minus four, classify the function at x equals two and justify.",
  "result": "There is a local minimum at two.",
  "reason": "The derivative changes from negative to positive and the second derivative there is four.",
  "prompt": "At negative one, describe the direction and concavity of the original function.",
  "next": "Which rectangle encloses the largest area with twenty meters of fencing?",
  "start": "Put our familiar cubic beside its quadratic derivative and its linear second derivative. Compare their landmarks at the same input.",
  "tip": "When handed an unlabeled set of graphs, check two independent correspondences. Match a zero and a sign interval before deciding.",
  "hints": [
    "At negative one, the derivative graph is below the axis. What does its height mean?",
    "Inspect the slope of the derivative at negative one. It is moving downward."
  ]
});
