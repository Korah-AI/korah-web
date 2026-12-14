module.exports = require('../calculus.cjs')({
  "topic": "3.6",
  "title": "Higher derivatives",
  "slug": "3-6-higher-derivatives",
  "hook": "If position tells us where the cart is, what does the slope of its velocity tell us?",
  "concept": "Each derivative measures change in the previous quantity. Track the independent variable and divide the output units by its units again.",
  "rule": "s'=v,\\quad s''=v'=a,\\quad s'''=a'",
  "worked": [
    "s(t)=t^3-3t",
    "\\ v(t)=3t^2-3",
    "a(t)=6t"
  ],
  "first": "Velocity subtracts three from three t squared. Differentiating once more gives six t in meters per second squared for position in meters.",
  "practice": [
    "y=\\sin x,\\quad y''",
    "y'=\\cos x",
    "-\\sin x",
    "\\sin x",
    "-\\cos x"
  ],
  "second": "Follow the sine wave through two derivatives. Cosine differentiates to negative sine.",
  "choice": [
    "What does a negative second derivative tell you about the first derivative on an interval?",
    "It is decreasing",
    "It is negative",
    "It is zero"
  ],
  "trap": "A decreasing rate may still be positive. Separate its direction of change from its sign.",
  "transfer": "Position in meters is t to the fourth with time in seconds. Find acceleration at two seconds with units.",
  "result": "Acceleration is forty-eight meters per second squared.",
  "reason": "Two derivatives give twelve t squared and substituting two gives forty-eight.",
  "prompt": "Find the second derivative of sine.",
  "next": "A tank holds eighty liters and its derivative is negative three. Which number describes the leak?",
  "start": "Let position in meters equal time cubed minus three times time. Follow the units from position to velocity to acceleration.",
  "tip": "Label which derivative you found. Two differentiations introduce two factors of inverse time into the units.",
  "hints": [
    "The second derivative of sine changes its sign. Check cosine’s derivative.",
    "Negative cosine belongs to another step in the repeating cycle."
  ]
});
