module.exports = require('../calculus.cjs')({
  "topic": "7.7",
  "title": "Using an initial condition",
  "slug": "7-7-using-an-initial-condition",
  "hook": "Which member of the family passes through the marked point?",
  "concept": "Keep an integration constant until the initial point is applied. If solving introduces a square root, choose the branch containing that point and check the interval of validity.",
  "rule": "y(x_0)=y_0",
  "worked": [
    "y'=2xy,\\quad y(0)=3",
    "y=Ae^{x^2},\\quad A=3",
    "y=3e^{x^2}"
  ],
  "first": "At zero the exponential is one. The initial height becomes the multiplier in the family we just found.",
  "practice": [
    "y'=x/y,\\quad y(0)=-2",
    "y^2=x^2+4",
    "y=-\\sqrt{x^2+4}",
    "y=\\sqrt{x^2+4}",
    "y=-\\sqrt{x^2+2}"
  ],
  "second": "Squaring the initial value gives four. The negative starting height selects the negative branch, which never touches zero.",
  "choice": [
    "What selects a sign after taking a square root?",
    "The initial point",
    "The integration variable",
    "Always choose positive"
  ],
  "trap": "Substitute back into the original condition. Squaring can hide the sign you need.",
  "transfer": "Solve y prime equals twice y with y at one equal to five.",
  "result": "The solution is five times e raised to twice the quantity x minus one.",
  "reason": "The general solution A times e to two x requires A times e squared to equal five.",
  "prompt": "Which branch passes through the required initial point?",
  "next": "How long does a quantity take to double if its relative growth rate stays constant?",
  "start": "Choose the member of our exponential family with height three at zero. The initial condition supplies one equation for the multiplier.",
  "tip": "Verify the original differential equation and the initial value separately. Restrict a solution to an interval where the rate is defined.",
  "hints": [
    "At zero the positive branch is above the axis. The required point is below it.",
    "The initial value enters a squared equation. Square it before finding the constant."
  ]
});
