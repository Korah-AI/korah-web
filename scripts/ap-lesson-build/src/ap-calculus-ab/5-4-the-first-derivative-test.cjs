module.exports = require('../calculus.cjs')({
  "topic": "5.4",
  "title": "The first derivative test",
  "slug": "5-4-the-first-derivative-test",
  "hook": "At which turns of our cubic do we get a hilltop and a valley?",
  "concept": "For a continuous function, a change from rising to falling gives a local maximum. Falling to rising gives a local minimum. Check signs on both sides.",
  "rule": "+\\to-:\\max,\\qquad -\\to+:\\min",
  "worked": [
    "f=x^3-3x,\\quad x=-1",
    "f':+\\to-,\\ f(-1)=2",
    "\\text{local maximum}"
  ],
  "first": "Left of negative one the slopes are positive. Just to its right they are negative. The curve turns at height two.",
  "practice": [
    "f=x^3-3x,\\quad x=1",
    "f':-\\to+,\\ f(1)=-2",
    "\\text{local minimum}",
    "\\text{local maximum}",
    "\\text{neither}"
  ],
  "second": "The same derivative now changes from negative to positive. The valley floor is at negative two.",
  "choice": [
    "What if a derivative stays positive on both sides of an isolated critical number?",
    "No local turn",
    "A local maximum",
    "A local minimum"
  ],
  "trap": "A zero without a sign switch can be a flat spot on a rising curve.",
  "transfer": "Classify zero for negative x to the fourth using derivative signs.",
  "result": "Zero is a local maximum.",
  "reason": "Negative four x cubed is positive on the left and negative on the right.",
  "prompt": "Classify the turn at positive one.",
  "next": "Can an endpoint beat the hilltop we just found?",
  "start": "Revisit the first boundary of our cubic, negative one. We already know how the slopes behave on each side.",
  "tip": "Give the sign before and after the critical input in the same sentence as your classification. Name the function whose derivative changes sign.",
  "hints": [
    "A maximum requires positive slopes on the left. Test zero in the derivative.",
    "Check slightly to the left and right of one. The signs differ."
  ]
});
