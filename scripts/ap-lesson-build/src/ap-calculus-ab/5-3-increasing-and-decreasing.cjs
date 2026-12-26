module.exports = require('../calculus.cjs')({
  "topic": "5.3",
  "title": "Increasing and decreasing",
  "slug": "5-3-increasing-and-decreasing",
  "hook": "How can the derivative tell us where a curve climbs without plotting every point?",
  "concept": "Split the domain at critical numbers and breaks. Test the sign of the derivative on each resulting interval. A positive slope means increasing and a negative slope means decreasing.",
  "rule": "f'>0\\Rightarrow f\\nearrow,\\qquad f'<0\\Rightarrow f\\searrow",
  "worked": [
    "f=x^3-3x,\\quad f'=3(x-1)(x+1)",
    "f'>0\\text{ for }x<-1\\text{ or }x>1",
    "(-\\infty,-1)\\cup(1,\\infty)"
  ],
  "first": "Outside the roots both factors have the same sign. Between them the signs differ, so the graph falls.",
  "practice": [
    "g'(x)=(x-2)(x+1),\\quad g'<0",
    "g'(0)=-2",
    "(-1,2)",
    "(2,\\infty)",
    "(-\\infty,-1)"
  ],
  "second": "Zero lies between the two roots. Its negative test value identifies the decreasing interval.",
  "choice": [
    "What does a negative function value tell you about its slope?",
    "Nothing by itself",
    "The slope is negative",
    "The slope is zero"
  ],
  "trap": "A curve below the axis can rise. Read the sign of its derivative for direction.",
  "transfer": "Where is a function with derivative x squared minus nine decreasing? Justify.",
  "result": "Between negative three and three.",
  "reason": "The derivative factors into x minus three and x plus three, with opposite signs in that interval.",
  "prompt": "Where is the original function decreasing?",
  "next": "At which turns of our cubic do we get a hilltop and a valley?",
  "start": "Differentiate x cubed minus three x. Factoring the result gives us two sign chart boundaries.",
  "tip": "State the open intervals where the derivative has each sign. Avoid joining across a domain break even if signs match.",
  "hints": [
    "To the right of two both factors are positive.",
    "To the left of negative one both factors are negative. What sign is their product?"
  ]
});
