module.exports = require('../calculus.cjs')({
  "topic": "2.6",
  "title": "Sums and constant multiples",
  "slug": "2-6-sums-and-constant-multiples",
  "hook": "What changes if the cart starts five meters farther down the track?",
  "concept": "A constant shift changes height without changing slope. Differentiate sums and differences term by term and keep constant multipliers.",
  "rule": "(af+bg+C)'=af'+bg'",
  "worked": [
    "s(t)=3t^2+5",
    "\\frac{ds}{dt}=3(2t)+0",
    "6t"
  ],
  "first": "The five disappears because it adds the same distance at both times. The factor three stays.",
  "practice": [
    "f(x)=2x^3-4x+7,\\quad f'(1)",
    "6(1)^2-4",
    "2",
    "5",
    "6"
  ],
  "second": "Differentiate each term before evaluating. The linear term contributes negative four and the constant contributes zero.",
  "choice": [
    "Which expression always has the same derivative as f?",
    "f plus seven",
    "Seven times f",
    "f squared"
  ],
  "trap": "A vertical shift preserves every difference in outputs. A stretch generally changes those differences.",
  "transfer": "Find the slope of five x squared minus three x plus two at negative one.",
  "result": "The slope is negative thirteen.",
  "reason": "The derivative is ten x minus three. Substituting negative one gives negative ten minus three.",
  "prompt": "Evaluate the derivative at one, keeping the linear term.",
  "next": "What do a wave and an exponential curve tell us about their own slopes?",
  "start": "Use three times time squared plus five meters. Compare the derivative with our unshifted cart model.",
  "tip": "Keep signs attached to coefficients. To check the result, ask which terms can shift the graph without changing slopes.",
  "hints": [
    "That is the original value at one. Differentiate before substituting.",
    "Six is only the contribution from the cubic term. Include the linear part."
  ]
});
