module.exports = require('../calculus.cjs')({
  "topic": "2.1",
  "title": "From secant to tangent",
  "slug": "2-1-from-secant-to-tangent",
  "hook": "Return to our cart at two seconds. Which line shows its velocity at that instant?",
  "concept": "A secant joins two distinct points. As the second time approaches the first, the limiting secant slope gives the tangent slope when the limit exists.",
  "rule": "m_{\\rm sec}=\\frac{f(b)-f(a)}{b-a}",
  "worked": [
    "s=t^2,\\quad t=2,\\ 2+h",
    "\\frac{(2+h)^2-4}{h}=4+h",
    "4"
  ],
  "first": "The violet secant rotates as the time gap shrinks. Its slope approaches four meters per second.",
  "practice": [
    "s=t^2,\\quad t=3,\\ 3+h",
    "\\frac{9+6h+h^2-9}{h}=6+h",
    "6",
    "9",
    "3"
  ],
  "second": "At three seconds the position is nine meters. The limiting slope is six meters per second.",
  "choice": [
    "What changes when we shrink the time gap?",
    "The second point moves closer",
    "The fixed point disappears",
    "The axes change units"
  ],
  "trap": "A position is a height. Velocity compares a change in height with a change in time.",
  "transfer": "For position t squared, find the average velocity from one to three seconds and explain how it differs from instantaneous velocity.",
  "result": "Average velocity is four meters per second.",
  "reason": "Eight meters over two seconds uses a whole interval. An instantaneous rate uses a limiting interval.",
  "prompt": "Find the instantaneous velocity at three seconds for the same cart.",
  "next": "Can we write that tangent calculation once for every starting point?",
  "start": "Use the same cart whose position is time squared. Place the fixed point at time two and move the second point a small step ahead.",
  "tip": "Keep the difference quotient intact until you show the limiting step. The tangent line and its numerical slope answer different prompts.",
  "hints": [
    "Nine is the position at time three. Find the local rate instead.",
    "Three is a time coordinate. Expand the square before taking the limit."
  ]
});
