module.exports = require('../calculus.cjs')({
  "topic": "8.10",
  "title": "Disks about shifted lines",
  "slug": "8-10-disks-about-shifted-lines",
  "hook": "If the axis moves up one unit, is the radius still the graph height?",
  "concept": "Measure from the new axis to the far boundary. Use vertical distances for horizontal axes and horizontal distances for vertical axes. A disk still requires contact with the axis.",
  "rule": "R=\\lvert f(x)-k\\rvert",
  "worked": [
    "1\\le y\\le x+1,\\quad 0\\le x\\le2,\\quad y_{\\rm axis}=1",
    "\\pi\\int_0^2[(x+1)-1]^2\\,dx",
    "\\frac{8\\pi}3"
  ],
  "first": "Shift the cone and its axis together. The distance stays x, so its volume is unchanged.",
  "practice": [
    "1\\le y\\le3,\\quad 0\\le x\\le2,\\quad y_{\\rm axis}=1",
    "\\pi\\int_0^2(3-1)^2\\,dx",
    "8\\pi",
    "18\\pi",
    "4\\pi"
  ],
  "second": "The top is at three but the radius is two. Square that distance and multiply by the length and pi.",
  "choice": [
    "What is the horizontal distance from x equals five to x equals two?",
    "Three",
    "Five",
    "Seven"
  ],
  "trap": "A shifted axis changes the reference point. Subtract coordinates before squaring.",
  "transfer": "Rotate the rectangle between y equals negative two and y equals one for x from zero to four about y equals negative two.",
  "result": "The volume is thirty-six pi cubic units.",
  "reason": "Each disk has radius three and area nine pi across four units.",
  "prompt": "What volume results from rotating this rectangle about the line y equals one?",
  "next": "How do we account for the tunnel left when the slice misses the axis?",
  "start": "Shift the line and the axis of our cone upward by one. The distance between them stays the same at each input.",
  "tip": "Write the distance to the actual axis before squaring. Check whether translating both boundaries should preserve the volume.",
  "hints": [
    "A radius of three measures from zero. The new axis is one unit higher.",
    "That gives the area of a single disk. Include the length along the axis."
  ]
});
