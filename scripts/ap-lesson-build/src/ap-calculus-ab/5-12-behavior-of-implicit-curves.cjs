module.exports = require('../calculus.cjs')({
  "topic": "5.12",
  "title": "Behavior of implicit curves",
  "slug": "5-12-behavior-of-implicit-curves",
  "hook": "Where are the highest and widest points of a curve that is not a single function?",
  "concept": "Differentiate the relation first. A zero numerator with nonzero denominator indicates a horizontal tangent. For vertical tangents check the opposite and verify the curve is regular.",
  "rule": "x^2+y^2=25,\\quad y'=-x/y",
  "worked": [
    "y'=0,\\ x^2+y^2=25",
    "x=0,\\ y=\\pm5",
    "(0,5),\\ (0,-5)"
  ],
  "first": "The numerator vanishes on the vertical axis. Substitution finds both the top and bottom. Differentiating again gives negative twenty-five over y cubed.",
  "practice": [
    "x^2+4y^2=16,\\quad y'=-x/(4y)",
    "y=0,\\ x=\\pm4",
    "(\\pm4,0)",
    "(0,\\pm2)",
    "(0,0)"
  ],
  "second": "For vertical tangents the denominator vanishes. Both candidate points lie on the ellipse and have nonzero numerator.",
  "choice": [
    "What if numerator and denominator both vanish?",
    "Investigate the original curve further",
    "Always vertical",
    "Always horizontal"
  ],
  "trap": "Zero over zero is inconclusive. The local curve may have multiple branches.",
  "transfer": "Find and classify the horizontal tangents of the ellipse x squared plus four y squared equals sixteen.",
  "result": "The upper tangent y equals two is a maximum and the lower tangent y equals negative two is a minimum of height.",
  "reason": "Setting x to zero gives both points. The equation bounds y between negative two and two.",
  "prompt": "Where does the ellipse have vertical tangents?",
  "next": "If the tank rate keeps changing, how can we recover the amount added?",
  "start": "Return to the circle with radius five. This time we want every horizontal tangent, including the one on the lower branch.",
  "tip": "Use the original relation after setting the numerator or denominator to zero. Check the other part of the quotient at every candidate.",
  "hints": [
    "Those points have zero numerator and nonzero denominator. Which orientation does that give?",
    "Test the proposed point in the original ellipse before using its derivative."
  ]
});
