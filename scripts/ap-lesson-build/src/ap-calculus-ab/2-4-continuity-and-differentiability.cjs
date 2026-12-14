module.exports = require('../calculus.cjs')({
  "topic": "2.4",
  "title": "Continuity and differentiability",
  "slug": "2-4-continuity-and-differentiability",
  "hook": "Could two secants disagree about the slope even where the graph has no gap?",
  "concept": "Differentiability implies continuity. A continuous graph can still have a corner, cusp or vertical tangent where no finite derivative exists.",
  "rule": "f\\text{ differentiable at }a\\Rightarrow f\\text{ continuous at }a",
  "worked": [
    "f(x)=\\lvert x\\rvert,\\quad x=0",
    "m_-=-1,\\quad m_+=1",
    "\\text{no derivative}"
  ],
  "first": "Both sides meet at the origin. Their slopes disagree, so the corner has no single tangent slope.",
  "practice": [
    "g(x)=x^{1/3},\\quad x=0",
    "\\frac{g(h)-g(0)}h=h^{-2/3}\\to+\\infty",
    "\\text{vertical tangent}",
    "\\text{horizontal tangent}",
    "\\text{jump}"
  ],
  "second": "The curve stays continuous, but the slope grows beyond every finite number. A vertical tangent has no finite derivative.",
  "choice": [
    "If a graph jumps at a point, what follows?",
    "It cannot be differentiable there",
    "Its derivative is zero",
    "Its derivative must be positive"
  ],
  "trap": "A jump already fails continuity, which is necessary for differentiability.",
  "transfer": "At zero a graph follows x squared on the left and x on the right, including zero. Check continuity and differentiability.",
  "result": "It is continuous but not differentiable at zero.",
  "reason": "Both values approach zero while the left slope is zero and the right slope is one.",
  "prompt": "What feature appears at the origin of the cube root graph?",
  "next": "Can we skip expanding a fifth power every time we want its slope?",
  "start": "Look at absolute x near zero. A ruler against each straight side gives us the two one-sided slopes.",
  "tip": "To disprove differentiability at a corner, give the two unequal slopes. To prove continuity compare the approaching heights instead.",
  "hints": [
    "A flat tangent would require slopes approaching zero. The cube root steepens.",
    "The two branches meet at zero. Trace heights separately from slopes."
  ]
});
