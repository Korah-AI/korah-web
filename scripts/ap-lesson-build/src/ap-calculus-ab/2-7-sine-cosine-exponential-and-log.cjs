module.exports = require('../calculus.cjs')({
  "topic": "2.7",
  "title": "Sine, cosine, exponential and log",
  "slug": "2-7-sine-cosine-exponential-and-log",
  "hook": "What do a wave and an exponential curve tell us about their own slopes?",
  "concept": "Use radians for trigonometric derivatives. Sine differentiates to cosine and cosine to negative sine. The natural exponential is its own derivative. The natural log needs positive input.",
  "rule": "(\\sin x)'=\\cos x,\\ (\\cos x)'=-\\sin x,\\ (e^x)'=e^x,\\ (\\ln x)'=1/x",
  "worked": [
    "f(x)=\\sin x+\\cos x,\\quad f'(0)",
    "\\cos0-\\sin0",
    "1"
  ],
  "first": "At zero the sine graph rises with slope one. Cosine is level there, so the combined slope is one.",
  "practice": [
    "g(x)=e^x-\\ln x,\\quad g'(1)",
    "e^1-1/1",
    "e-1",
    "e+1",
    "e"
  ],
  "second": "Keep the subtraction sign and use the reciprocal derivative for the logarithm. At one that reciprocal is one.",
  "choice": [
    "What is the slope of cosine at zero?",
    "Zero",
    "One",
    "Negative one"
  ],
  "trap": "At a smooth peak the tangent is horizontal, even though the height is one.",
  "transfer": "Find the derivative of twice sine x minus cosine x at pi over two.",
  "result": "The derivative there is one.",
  "reason": "Twice cosine plus sine becomes zero plus one in radians.",
  "prompt": "Find the slope of the exponential minus the natural log at one.",
  "next": "If both sides of a rectangle grow, why are there two contributions to its area change?",
  "start": "Add sine and cosine and ask for the slope at zero radians. Work out their individual contributions first.",
  "tip": "Check your trig signs against the unit circle in radians. A smooth peak of cosine has zero slope even at height one.",
  "hints": [
    "The logarithm was subtracted. Its derivative keeps that minus sign.",
    "The logarithm equals zero at one, but its slope there is not zero."
  ]
});
