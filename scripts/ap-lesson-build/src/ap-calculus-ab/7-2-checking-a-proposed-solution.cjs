module.exports = require('../calculus.cjs')({
  "topic": "7.2",
  "title": "Checking a proposed solution",
  "slug": "7-2-checking-a-proposed-solution",
  "hook": "Does an exponential actually obey the cooling rule at every time?",
  "concept": "Differentiate the proposed function and substitute into the rate equation. Verify equality throughout the intended interval and test the initial condition separately.",
  "rule": "y'=F(x,y),\\quad y(x_0)=y_0",
  "worked": [
    "T=20+60e^{-0.1t}",
    "T'=-6e^{-0.1t}=-0.1(T-20)",
    "T(0)=80"
  ],
  "first": "Subtracting room temperature removes twenty. The derivative and the model agree for all nonnegative times. The initial value is also correct.",
  "practice": [
    "y=3e^{2x},\\ y'=2y,\\ y(0)=4",
    "y'=6e^{2x},\\quad y(0)=3",
    "\\text{equation only}",
    "\\text{both conditions}",
    "\\text{initial value only}"
  ],
  "second": "The derivative is exactly twice the function. The initial value fails because three differs from four.",
  "choice": [
    "What does matching the rate at just one input establish?",
    "Agreement at that input only",
    "A solution on every interval",
    "The initial value automatically"
  ],
  "trap": "A solution must satisfy the differential equation throughout its domain. Check an identity rather than one sample.",
  "transfer": "Check whether y equals x squared plus two solves y prime equals two x with y at one equal to three.",
  "result": "It satisfies both requirements.",
  "reason": "Differentiation gives twice x for all x and substituting one gives three.",
  "prompt": "Which requirements does this proposed solution meet?",
  "next": "Can we picture a differential equation before solving it?",
  "start": "Try twenty plus sixty times e to negative one tenth t. Check the cooling equation first and the starting temperature second.",
  "tip": "Show both sides of the differential equation as functions before checking the initial condition. A single point cannot verify the whole equation.",
  "hints": [
    "Substitute zero. The exponential becomes one, so check the multiplier against four.",
    "Differentiate the exponential and remember its inner factor of two."
  ]
});
