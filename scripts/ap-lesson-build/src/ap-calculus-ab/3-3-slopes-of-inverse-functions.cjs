module.exports = require('../calculus.cjs')({
  "topic": "3.3",
  "title": "Slopes of inverse functions",
  "slug": "3-3-slopes-of-inverse-functions",
  "hook": "What happens to a tangent when you reflect its graph across the diagonal?",
  "concept": "An inverse exchanges inputs and outputs. Find the original point first. A nonzero original slope becomes its reciprocal when the inverse is differentiable.",
  "rule": "(f^{-1})'(b)=\\frac1{f'(f^{-1}(b))}",
  "worked": [
    "f(x)=x^3,\\ b=8",
    "f(2)=8,\\quad f'(2)=12",
    "\\frac1{12}"
  ],
  "first": "The inverse sends eight back to two. Reflecting the tangent exchanges its rise and run, giving one twelfth.",
  "practice": [
    "f(x)=e^x,\\quad (f^{-1})'(1)",
    "f(0)=1,\\quad f'(0)=1",
    "1",
    "0",
    "\\frac1e"
  ],
  "second": "First locate the original input zero. The original slope there is one and its reciprocal is still one.",
  "choice": [
    "Where should you evaluate the original derivative?",
    "At the preimage",
    "Always at the given output",
    "Always at zero"
  ],
  "trap": "Trace the output backward through the original function before taking the reciprocal.",
  "transfer": "A one-to-one function has f of four equal to seven and slope negative two there. Find its inverse slope at seven.",
  "result": "The inverse slope is negative one half.",
  "reason": "The inverse point is seven comma four and the reciprocal of negative two is negative one half.",
  "prompt": "What is the derivative of the inverse exponential at one?",
  "next": "How fast does an angle change as its sine gets close to one?",
  "start": "Let the original rule cube its input. The inverse receives eight, so find which number originally produced eight.",
  "tip": "Write both ordered pairs before taking a reciprocal. A zero original slope requires separate analysis.",
  "hints": [
    "Zero is the preimage. What is the exponential slope there?",
    "Using e assumes the original input is one. First trace the inverse back to zero."
  ]
});
