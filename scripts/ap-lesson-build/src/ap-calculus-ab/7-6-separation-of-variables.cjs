module.exports = require('../calculus.cjs')({
  "topic": "7.6",
  "title": "Separation of variables",
  "slug": "7-6-separation-of-variables",
  "hook": "Can we turn a field of slopes into a whole family of curves?",
  "concept": "When a rate factors into an x part and a y part, group variables with their differentials. Check for constant solutions before dividing by a function of y. Integrate both sides.",
  "rule": "\\frac{dy}{dx}=g(x)h(y)\\Rightarrow\\frac{dy}{h(y)}=g(x)\\,dx",
  "worked": [
    "y'=2xy",
    "\\ln\\lvert y\\rvert=x^2+C",
    "y=Ae^{x^2}"
  ],
  "first": "Divide by y for nonzero solutions. Integrate and exponentiate. Allowing the multiplier to be zero restores the equilibrium solution.",
  "practice": [
    "y'=x/y,\\quad y\\ne0",
    "y\\,dy=x\\,dx",
    "y^2=x^2+C",
    "y=x^2+C",
    "y^2=2x+C"
  ],
  "second": "Each integral brings in a factor of one half. Multiply through and rename the arbitrary constant. Use an interval where y stays nonzero.",
  "choice": [
    "Which solutions can division lose?",
    "Zeros of the factor divided out",
    "All positive solutions",
    "All curved solutions"
  ],
  "trap": "Test a zero of the y factor directly in the original equation before canceling it.",
  "transfer": "Solve y prime equals three y and include the equilibrium.",
  "result": "The family is y equals A times e to three x, including zero.",
  "reason": "Separate and integrate to get log absolute y equals three x plus a constant. Check y equals zero separately.",
  "prompt": "Which implicit family results from separating and integrating?",
  "next": "Which member of the family passes through the marked point?",
  "start": "Start with the rate twice x times y. Before dividing, notice that zero everywhere would satisfy this equation.",
  "tip": "List any constant solutions that division might remove. If an implicit family has several branches, state which satisfy the original domain.",
  "hints": [
    "Integrate y with respect to y. Its power increases just as the power of x does.",
    "The right side involves the integral of x. Check its exponent."
  ]
});
