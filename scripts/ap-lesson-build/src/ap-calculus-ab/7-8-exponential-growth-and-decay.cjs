module.exports = require('../calculus.cjs')({
  "topic": "7.8",
  "title": "Exponential growth and decay",
  "slug": "7-8-exponential-growth-and-decay",
  "hook": "How long does a quantity take to double if its relative growth rate stays constant?",
  "concept": "A constant fractional rate means the derivative is proportional to the amount. Positive k produces growth and negative k produces decay. Solve for elapsed time with logarithms.",
  "rule": "P'=kP,\\quad P(t)=P_0e^{kt}",
  "worked": [
    "P(0)=100,\\ P(3)=200",
    "e^{3k}=2,\\quad k=\\ln(2)/3",
    "P(6)=400"
  ],
  "first": "Three hours doubles the population. Another three hours doubles it again because the relative rate is unchanged.",
  "practice": [
    "M(0)=80,\\quad M(t)=80(1/2)^{t/4}",
    "M(8)=80(1/2)^2",
    "20",
    "40",
    "0"
  ],
  "second": "Eight hours contains two half-lives. The same fraction remains each time, so the amount falls from eighty to forty to twenty.",
  "choice": [
    "Which graph becomes linear for positive exponential growth?",
    "Log amount against time",
    "Amount against time",
    "Amount against time squared"
  ],
  "trap": "Taking a natural log turns the exponential expression into an intercept plus k times time.",
  "transfer": "A drink starts at eighty degrees in a twenty degree room. Its excess temperature halves every ten minutes. Find the temperature after twenty minutes.",
  "result": "The drink reaches thirty-five degrees.",
  "reason": "The initial excess of sixty falls to fifteen after two halvings. Add the room temperature back.",
  "prompt": "How much of the original eighty remains after eight hours?",
  "next": "A tank warms unevenly. What constant temperature would give the same total temperature over time?",
  "start": "One hundred organisms grow to two hundred in three hours. The rate is proportional to the amount present.",
  "tip": "Use a ratio of final to initial amounts and take logs before rounding. For cooling, apply a half-life to the excess above room temperature.",
  "hints": [
    "Forty remains after a single four-hour period. Count how many periods have elapsed.",
    "A fixed fraction is lost each period. Halving a positive amount cannot reach zero in two steps."
  ]
});
