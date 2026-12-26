module.exports = require('../calculus.cjs')({
  "topic": "8.9",
  "title": "Disks about coordinate axes",
  "slug": "8-9-disks-about-coordinate-axes",
  "hook": "How does spinning the triangular base about its edge make a cone?",
  "concept": "A slice perpendicular to the axis sweeps out a full disk if the region reaches the axis. Measure radius as the perpendicular distance to that axis.",
  "rule": "V=\\pi\\int_a^b R(x)^2\\,dx",
  "worked": [
    "0\\le y\\le x,\\quad0\\le x\\le2",
    "\\pi\\int_0^2x^2\\,dx",
    "\\frac{8\\pi}3"
  ],
  "first": "Rotate about the x axis. The vertical segment from zero to x sweeps a disk with radius x. The cone has height two and end radius two.",
  "practice": [
    "0\\le x\\le\\sqrt y,\\quad0\\le y\\le4",
    "\\pi\\int_0^4 y\\,dy",
    "8\\pi",
    "4\\pi",
    "16\\pi"
  ],
  "second": "Rotate about the y axis. The horizontal radius is root y. Squaring it leaves y, and integration gives eight pi.",
  "choice": [
    "What tells you the disk has no hole?",
    "The slice reaches the axis",
    "The boundary is a line",
    "The radius is always constant"
  ],
  "trap": "Look at the nearest edge of the slice. If it touches the axis the inner radius is zero.",
  "transfer": "Rotate the region under y equals three from zero to two above the x axis about that axis. Find volume.",
  "result": "Eighteen pi cubic units.",
  "reason": "Each cross section has constant area nine pi over length two.",
  "prompt": "Find the volume when this region rotates about the vertical axis.",
  "next": "If the axis moves up one unit, is the radius still the graph height?",
  "start": "Turn the triangular region below y equals x around the horizontal axis between zero and two. Watch how the disks grow.",
  "tip": "Draw the axis and one radius. Confirm each disk is perpendicular to the axis and integrate along that axis.",
  "hints": [
    "Squaring the square root leaves y. Integrate that height through four.",
    "The final disk is the largest. Using it for every position produces a cylinder."
  ]
});
