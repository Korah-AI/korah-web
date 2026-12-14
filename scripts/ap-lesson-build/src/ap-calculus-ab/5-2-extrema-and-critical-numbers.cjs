module.exports = require('../calculus.cjs')({
  "topic": "5.2",
  "title": "Extrema and critical numbers",
  "slug": "5-2-extrema-and-critical-numbers",
  "hook": "Does the corner that defeated the mean value theorem also prevent a minimum?",
  "concept": "A continuous function on a closed bounded interval attains both absolute extremes. Interior candidates include points in the domain with zero or nonexistent derivative.",
  "rule": "f'(c)=0\\quad\\text{or}\\quad f'(c)\\text{ undefined}",
  "worked": [
    "f(x)=\\lvert x\\rvert,\\quad[-1,2]",
    "f(0)=0,\\ f(-1)=1,\\ f(2)=2",
    "\\min f=0"
  ],
  "first": "The corner counts as a critical point because the function exists there. The minimum occurs at the corner and the maximum at two.",
  "practice": [
    "f(x)=x^3,\\quad f'(x)=3x^2",
    "f'(0)=0,\\quad f\\text{ increases through }0",
    "\\text{neither extremum}",
    "\\text{minimum}",
    "\\text{maximum}"
  ],
  "second": "The derivative vanishes at zero but the function keeps rising. A critical number is only a candidate.",
  "choice": [
    "Which point is excluded from the critical numbers?",
    "A hole outside the domain",
    "A corner on the graph",
    "A horizontal tangent"
  ],
  "trap": "Check that the function exists before testing its derivative. Include endpoints separately for global comparisons.",
  "transfer": "Does the function x on the open interval from zero to one attain a largest value? Explain.",
  "result": "It has no largest value.",
  "reason": "The upper endpoint is excluded and every allowed input has a larger one still inside.",
  "prompt": "Classify the stationary point at zero.",
  "next": "How can the derivative tell us where a curve climbs without plotting every point?",
  "start": "Look at absolute x from negative one to two. Its lowest point has no ordinary derivative.",
  "tip": "The extreme value theorem guarantees existence under its conditions. Finding the actual locations takes a separate comparison.",
  "hints": [
    "Try a negative input just to the left of zero. Its cube is lower.",
    "A positive input just to the right has a larger cube."
  ]
});
