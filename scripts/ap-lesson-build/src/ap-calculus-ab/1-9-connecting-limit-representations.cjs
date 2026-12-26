module.exports = require('../calculus.cjs')({
  "topic": "1.9",
  "title": "Connecting limit representations",
  "slug": "1-9-connecting-limit-representations",
  "hook": "If a table looks smooth but the formula excludes a point, do they actually disagree?",
  "concept": "Use the graph to predict, the table to test and algebra to justify. Compare the same input and side in every representation.",
  "rule": "\\text{formula}\\ \\longleftrightarrow\\ \\text{table}\\ \\longleftrightarrow\\ \\text{graph}",
  "worked": [
    "\\frac{x^2-1}{x-1},\\ x\\to1",
    "x+1:\\ 1.99,\\ 2.01",
    "2"
  ],
  "first": "At point nine nine and one point zero one, the outputs surround two. Factoring proves why the graph has a hole there.",
  "practice": [
    "\\frac{x^2-16}{x-4},\\ x\\to4",
    "x+4:\\ 7.99,\\ 8.01",
    "8",
    "4",
    "16"
  ],
  "second": "At inputs just below and above four, the outputs bracket eight. The reduced line explains the pattern.",
  "choice": [
    "What should the original graph show at four?",
    "A hole at height eight",
    "A filled point at eight",
    "A vertical asymptote"
  ],
  "trap": "The reduced expression describes nearby values. Check whether the original denominator permits the target.",
  "transfer": "A table near two suggests four for the quotient of x squared minus four by x minus two. Confirm and describe the graph.",
  "result": "The limit is four with a hole at two comma four.",
  "reason": "Factoring yields x plus two for every input except two.",
  "prompt": "Which limiting height is missing from this graph at four?",
  "next": "Could one pencil dot repair every break in a graph?",
  "start": "Use x squared minus one over x minus one. Mark the input one on the graph and compare two nearby values.",
  "tip": "Put the same target input on your graph, in the table and under the limit sign. Then reconcile any excluded point.",
  "hints": [
    "Four is the missing input. Find the height of the simplified line.",
    "Sixteen is the square in the numerator. Factor before evaluating."
  ]
});
