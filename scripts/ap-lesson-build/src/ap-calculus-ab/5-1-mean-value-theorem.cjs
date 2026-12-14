module.exports = require('../calculus.cjs')({
  "topic": "5.1",
  "title": "Mean value theorem",
  "slug": "5-1-mean-value-theorem",
  "hook": "On a trip with an average velocity of four, must the cart reach that velocity at some instant?",
  "concept": "For a function continuous on the closed interval and differentiable on the open interval, some interior tangent is parallel to the endpoint secant.",
  "rule": "f'(c)=\\frac{f(b)-f(a)}{b-a},\\quad a<c<b",
  "worked": [
    "f(x)=x^2,\\quad[1,3]",
    "2c=(9-1)/2",
    "c=2"
  ],
  "first": "The polynomial meets both hypotheses. The average slope is four, so the tangent at two is parallel to the secant.",
  "practice": [
    "f(x)=x^3,\\quad[0,3]",
    "3c^2=9",
    "c=\\sqrt3",
    "c=-\\sqrt3",
    "c=3"
  ],
  "second": "The average slope is nine. Of the two algebraic solutions, only the positive root lies inside the interval.",
  "choice": [
    "What does Rolle’s theorem add when the endpoint values agree?",
    "An interior horizontal tangent",
    "A zero at each endpoint",
    "A constant function"
  ],
  "trap": "Equal heights make the secant horizontal. The tangent matches its slope somewhere inside.",
  "transfer": "Can the theorem be used for absolute x on negative one to one? Explain.",
  "result": "No, the hypotheses fail.",
  "reason": "There is a corner at the interior point zero, where no derivative exists.",
  "prompt": "Which interior input satisfies the mean value theorem?",
  "next": "Does the corner that defeated the mean value theorem also prevent a minimum?",
  "start": "Use x squared from one to three. The endpoint values are one and nine. Is there an interior tangent with that average slope?",
  "tip": "State continuity on the closed interval and differentiability inside. Solve for the matching derivative, then reject any input outside the open interval.",
  "hints": [
    "That root solves the algebra but falls outside the interval.",
    "Three is an endpoint. The theorem calls for a strictly interior input."
  ]
});
