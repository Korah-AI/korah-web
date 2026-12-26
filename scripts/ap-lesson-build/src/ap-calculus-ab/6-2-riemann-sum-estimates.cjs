module.exports = require('../calculus.cjs')({
  "topic": "6.2",
  "title": "Riemann sum estimates",
  "slug": "6-2-riemann-sum-estimates",
  "hook": "What if the tank sensor records rates only once a minute?",
  "concept": "Split the interval into strips. Use each actual width and sample at the requested left endpoint, right endpoint or midpoint. Trapezoids average the two endpoint heights.",
  "rule": "\\sum f(x_i^*)\\Delta x_i",
  "worked": [
    "f=x^2,\\ [0,2],\\quad L_2",
    "1(0^2)+1(1^2)",
    "1"
  ],
  "first": "Left heights zero and one leave gaps under this rising curve. Right heights one and four give five instead.",
  "practice": [
    "f=x^2,\\ [0,2],\\quad M_2",
    "1(0.5)^2+1(1.5)^2",
    "2.5",
    "3",
    "5"
  ],
  "second": "Sample halfway across each strip. For comparison, the trapezoid estimate is the average of the left and right sums, or three.",
  "choice": [
    "For a strictly increasing rate, which sum underestimates?",
    "Left endpoints",
    "Right endpoints",
    "Both always overestimate"
  ],
  "trap": "Sketch the top edge across each strip. On a rising curve its left endpoint has the smallest height.",
  "transfer": "Times zero, one and three have rates two, four and five. Compute the left sum with units of liters.",
  "result": "The estimate is ten liters.",
  "reason": "Use widths one and two. Twice one plus four times two gives ten.",
  "prompt": "What do two equal midpoint rectangles give?",
  "next": "How would you describe those rectangles if their number grew without bound?",
  "start": "Split the interval from zero to two into two equal pieces under x squared. Start with the left endpoint of each.",
  "tip": "Show the width times height for each subinterval. On an uneven table write each width explicitly before combining values.",
  "hints": [
    "That is the trapezoidal estimate. Find the midpoint of each input interval instead.",
    "That uses the right endpoints. Move half a width to the left."
  ]
});
