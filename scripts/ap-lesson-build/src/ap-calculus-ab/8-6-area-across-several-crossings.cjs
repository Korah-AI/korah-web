module.exports = require('../calculus.cjs')({
  "topic": "8.6",
  "title": "Area across several crossings",
  "slug": "8-6-area-across-several-crossings",
  "hook": "What goes wrong if we keep the same upper curve after two graphs cross?",
  "concept": "Find all intersections in the region. Test the vertical order between consecutive intersections. Split where the order changes so each area contribution is nonnegative.",
  "rule": "A=\\int_a^b\\lvert f(x)-g(x)\\rvert\\,dx",
  "worked": [
    "y=x^3,\\ y=x,\\quad x=-1,0,1",
    "\\int_{-1}^0(x^3-x)\\,dx",
    "\\frac14"
  ],
  "first": "At negative one half the cubic is higher. Integrate that left lobe to get one quarter.",
  "practice": [
    "A_{\\rm total}=\\frac14+\\int_0^1(x-x^3)\\,dx",
    "\\frac14+\\frac14",
    "\\frac12",
    "0",
    "\\frac14"
  ],
  "second": "On the right the line is higher. Reverse the difference before adding this lobe to the first.",
  "choice": [
    "Why can one signed integral give zero here?",
    "Opposite signed areas cancel",
    "There is no enclosed region",
    "The functions are equal everywhere"
  ],
  "trap": "Geometric area counts both regions positively. Look for a change of order at zero.",
  "transfer": "Find the area between sine and the horizontal axis from zero to two pi.",
  "result": "Four square units.",
  "reason": "Sine changes sign at pi. Each half wave has area two in magnitude.",
  "prompt": "Find the combined area of the two lobes.",
  "next": "What happens when every thin strip of a base becomes a square standing upright?",
  "start": "Compare the cubic and the line from negative one to one. First work through the lobe on the left of zero.",
  "tip": "Include all interior crossings as possible split points. Check a sample on each side to see whether the top function changes.",
  "hints": [
    "That answer records signed cancellation. The question asks for both geometric areas.",
    "You have the size of one lobe. Include the reflected lobe too."
  ]
});
