module.exports = require('../calculus.cjs')({
  "topic": "1.3",
  "title": "Limits from graphs",
  "slug": "1-3-limits-from-graphs",
  "hook": "Imagine moving the filled dot from ten to twelve. Would the nearby line move too?",
  "concept": "Trace each branch toward the target. An open circle can mark the approached height. Unequal one-sided limits rule out a common limit.",
  "rule": "\\lim_{x\\to a^-}f(x)=\\lim_{x\\to a^+}f(x) =L",
  "worked": [
    "f(x)=2x\\ (x\\ne3),\\ f(3)=10",
    "L_-=6,\\ L_+=6",
    "6"
  ],
  "first": "Follow the line toward the hole at three. The filled dot at ten tells us only the function value.",
  "practice": [
    "\\lim_{x\\to1^-}g(x)=2,\\ \\lim_{x\\to1^+}g(x)=5",
    "2\\ne5",
    "\\mathrm{DNE}",
    "2",
    "5"
  ],
  "second": "The left branch approaches two while the right approaches five. No single height works for both.",
  "choice": [
    "Which mark gives the actual function value?",
    "A filled point",
    "An open point",
    "The average of both heights"
  ],
  "trap": "Read the height of the included point at the exact input. Do not average a jump.",
  "transfer": "At zero both branches approach negative one and the graph has a hole. Explain the limit and value.",
  "result": "The limit is negative one and the function is undefined at zero.",
  "reason": "The two approaches agree but no point is included there.",
  "prompt": "What two-sided limit fits these different one-sided heights?",
  "next": "What if you can see only a handful of points from that graph?",
  "start": "Use twice x everywhere except at input three. Give the function a separate value of ten at that point.",
  "tip": "Write each one-sided limit before writing the two-sided conclusion. The filled dot belongs on a different line of your work.",
  "hints": [
    "Two describes only the branch to the left. Check the right as well.",
    "Five describes only the branch to the right. Check the other side too."
  ]
});
