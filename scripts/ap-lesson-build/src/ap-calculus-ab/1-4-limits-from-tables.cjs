module.exports = require('../calculus.cjs')({
  "topic": "1.4",
  "title": "Limits from tables",
  "slug": "1-4-limits-from-tables",
  "hook": "What if you can see only a handful of points from that graph?",
  "concept": "Sort inputs by side and closeness. Look for a common trend among the closest outputs. A finite sample supports an estimate but cannot establish the limit by itself.",
  "rule": "x<a\\quad\\longrightarrow a\\longleftarrow\\quad x>a",
  "worked": [
    "\\begin{array}{c|rrrr}x&1.9&1.99&2.01&2.1\\\\f&3.8&3.98&4.02&4.2\\end{array}",
    "3.98\\to L\\gets4.02",
    "4"
  ],
  "first": "Read the middle two entries. Moving ten times closer to two reduces the apparent error from point two to point zero two.",
  "practice": [
    "\\begin{array}{c|rrrr}x&-.1&-.01&.01&.1\\\\g&1.1&1.01&.99&.9\\end{array}",
    "1.01\\to L\\gets0.99",
    "1",
    "0",
    "0.99"
  ],
  "second": "Near zero the two nearest outputs straddle one. One is our best estimate, even though it never appears in this row.",
  "choice": [
    "What would strengthen this estimate?",
    "Closer inputs on both sides",
    "Only the value at zero",
    "A wider gap between inputs"
  ],
  "trap": "A table can miss changes between its sample points. Check the closest entries on each side.",
  "transfer": "Near five, left outputs approach two and right outputs approach four. What does the table suggest and why?",
  "result": "It suggests no two-sided limit.",
  "reason": "The two trends disagree and a finite table alone cannot prove the conclusion.",
  "prompt": "Estimate the limit at zero using the closest entries on each side.",
  "next": "If one table suggests four and another suggests one, can we predict their combined output?",
  "start": "Look at the row of inputs around two. We want an output estimate, so track the numbers underneath those inputs.",
  "tip": "Write approximately when reading samples. The table can suggest a limit without settling what happens at every closer input.",
  "hints": [
    "Zero is the target input. Look at the output row.",
    "That is one nearby measurement. Compare its partner on the other side."
  ]
});
