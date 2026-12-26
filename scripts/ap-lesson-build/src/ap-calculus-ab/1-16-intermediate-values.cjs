module.exports = require('../calculus.cjs')({
  "topic": "1.16",
  "title": "Intermediate values",
  "slug": "1-16-intermediate-values",
  "hook": "If a continuous graph starts below a level and ends above it, can it miss that level?",
  "concept": "On a closed interval, continuity guarantees every output between the endpoint values. Name the interval, show the bracket, and state what must exist.",
  "rule": "f(a)<N<f(b)\\Rightarrow\\exists c\\in(a,b):f(c)=N",
  "worked": [
    "f(x)=x^2-2,\\quad[1,2]",
    "f(1)=-1<0<2=f(2)",
    "\\exists c:\\ f(c)=0"
  ],
  "first": "A polynomial is continuous. Since the endpoint signs differ, the graph must cross zero somewhere inside.",
  "practice": [
    "g(x)=x^3,\\ [1,2],\\quad N=5",
    "1<5<8",
    "\\text{at least one solution}",
    "\\text{no solution}",
    "\\text{at least three solutions}"
  ],
  "second": "Five lies between one and eight. Continuity guarantees at least one crossing. The theorem alone does not count all crossings.",
  "choice": [
    "Which condition makes this argument valid?",
    "Continuity on the interval",
    "Matching endpoint slopes",
    "A derivative of zero everywhere"
  ],
  "trap": "A jump can skip a target even when the endpoints bracket it.",
  "transfer": "Does a sign change for one over x on negative one to one guarantee a zero? Explain.",
  "result": "No zero is guaranteed and the function never vanishes.",
  "reason": "The function is undefined at zero so the continuity hypothesis fails.",
  "prompt": "What does the intermediate value theorem alone guarantee for the target five?",
  "next": "Return to our cart at two seconds. Which line shows its velocity at that instant?",
  "start": "Try the polynomial x squared minus two on the closed interval from one to two. We want to know whether it has a root.",
  "tip": "A complete existence argument names continuity, compares the target with both endpoint values and places the solution inside the interval.",
  "hints": [
    "Compare the target with one cubed and two cubed. It lies between them.",
    "The theorem promises existence. What extra evidence would count distinct crossings?"
  ]
});
