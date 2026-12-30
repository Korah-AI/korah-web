module.exports = require('../calculus.cjs')({
  "topic": "4.4",
  "title": "Setting up related rates",
  "slug": "4-4-setting-up-related-rates",
  "hook": "Does the water level rise at the same rate as the volume in our cylindrical tank?",
  "concept": "Draw the changing quantities and label the constants. Relate them with geometry. Differentiate with respect to time while the changing quantities are still variables.",
  "rule": "\\frac{dV}{dt}=\\frac{dV}{dh}\\frac{dh}{dt}",
  "worked": [
    "V=\\pi r^2h,\\quad r=2",
    "V=4\\pi h",
    "V'=4\\pi h'"
  ],
  "first": "A cylinder has a fixed radius. Every extra unit of depth adds the same volume, so the rate multiplier is constant.",
  "practice": [
    "A=\\pi r^2,\\quad r=r(t)",
    "\\frac{dA}{dt}=\\pi(2r)r'",
    "2\\pi rr'",
    "2\\pi r",
    "\\pi(r')^2"
  ],
  "second": "A spreading circular puddle changes radius over time. The chain rule brings down the radius rate.",
  "choice": [
    "When should you insert a radius known only at one instant?",
    "After differentiating",
    "Before setting up the relationship",
    "Treat it as constant throughout"
  ],
  "trap": "Substituting a changing measurement too early can erase its derivative.",
  "transfer": "A cone has radius half its water depth. Express volume in terms of depth and give its time derivative.",
  "result": "Volume is pi h cubed over twelve and the volume rate is pi h squared times h prime over four.",
  "reason": "Use similar triangles to replace r by h over two in one third pi r squared h, then apply the chain rule.",
  "prompt": "What is the area rate with respect to time?",
  "next": "A ladder slides away from a wall. Can its top move faster than its foot?",
  "start": "The cylindrical tank has fixed radius two meters. Express its volume using the changing height.",
  "tip": "Mark constants separately from measurements given at just one moment. A radius can be fixed in one problem and changing in the next.",
  "hints": [
    "That rate is with respect to radius. Which factor converts it to time?",
    "The chain rule uses one copy of the radius rate. The original radius still matters."
  ]
});
