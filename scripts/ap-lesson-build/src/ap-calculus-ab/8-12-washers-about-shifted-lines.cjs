module.exports = require('../calculus.cjs')({
  "topic": "8.12",
  "title": "Washers about shifted lines",
  "slug": "8-12-washers-about-shifted-lines",
  "hook": "Move the rotation axis below our rectangle. How does the hole change with it?",
  "concept": "Sketch a perpendicular slice first. Measure both radii from the shifted line. Check which endpoint is farther away and whether the slice crosses the axis. Split the interval if the geometry changes.",
  "rule": "A=\\pi\\left(R^2-r^2\\right)",
  "worked": [
    "1\\le y\\le3,\\quad0\\le x\\le2,\\quad y_{\\rm axis}=-1",
    "\\pi\\int_0^2(4^2-2^2)\\,dx",
    "24\\pi"
  ],
  "first": "The outer radius is four and the inner radius is two. The thickness stayed the same, but moving the ring outward increased its area.",
  "practice": [
    "1\\le y\\le3,\\quad0\\le x\\le2,\\quad y_{\\rm axis}=4",
    "\\pi\\int_0^2(3^2-1^2)\\,dx",
    "16\\pi",
    "24\\pi",
    "8\\pi"
  ],
  "second": "With the axis above the rectangle, the lower edge is farther away. Subtract each height from four to get positive distances.",
  "choice": [
    "What if the rotation axis passes through the slice?",
    "Use a disk with the farther radius",
    "Leave a hole equal to the nearer distance",
    "Add two full disk areas"
  ],
  "trap": "Trace the swept region once. If the segment touches the axis its rotation fills the center.",
  "transfer": "Rotate the same rectangle around y equals two. Explain why the solid has no central hole and find its volume.",
  "result": "The volume is two pi cubic units and there is no hole.",
  "reason": "The axis crosses every slice. Both edges are one unit away so each slice sweeps one disk of area pi over length two.",
  "prompt": "Find the volume when the rotation axis moves above the rectangle.",
  "start": "Take that same rectangle and rotate it about the horizontal line one unit below zero. Compare both new distances.",
  "tip": "When the axis moves above the region, the lower curve can set the outer radius. Test a sample slice before naming the two radii.",
  "hints": [
    "Those were the distances when the axis was below the rectangle. Recompute from height four.",
    "That would use only the thickness as a radius. Measure both distances to the axis."
  ]
});
