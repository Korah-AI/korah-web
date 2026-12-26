module.exports = require('../calculus.cjs')({
  "topic": "1.2",
  "title": "What a limit means",
  "slug": "1-2-what-a-limit-means",
  "hook": "Those cart estimates landed on opposite sides of four. How can we name what they approach?",
  "concept": "A two-sided limit describes the output approached from both directions. The value at the target itself can be different or missing.",
  "rule": "\\lim_{x\\to a}f(x) =L",
  "worked": [
    "\\lim_{h\\to0}\\frac{(2+h)^2-4}{h}",
    "\\lim_{h\\to0}(4+h)",
    "4"
  ],
  "first": "Expand the square from our cart calculation. For every nonzero time step we can cancel that step. Four plus the step approaches four from either side.",
  "practice": [
    "\\lim_{x\\to2}(x+5)",
    "2+5",
    "7",
    "2",
    "5"
  ],
  "second": "For this line the output approaches seven as the input approaches two. Keep those two roles separate.",
  "choice": [
    "Which feature decides a two-sided limit?",
    "Both nearby trends",
    "Only the filled dot",
    "Only values on the right"
  ],
  "trap": "Cover the target point with a finger. Follow both nearby branches before you decide.",
  "transfer": "A function equals twice x except at three, where it equals ten. Find the limit at three and justify.",
  "result": "The limit is six.",
  "reason": "Both sides follow the same line toward six despite the isolated value ten.",
  "prompt": "What output does the line x plus five approach as x approaches two?",
  "next": "Imagine moving the filled dot from ten to twelve. Would the nearby line move too?",
  "start": "Call the small change in time h. Subtract the old position four from the new position at two plus h.",
  "tip": "The two approaches agree at four. Write the limit with the step approaching zero and leave the step nonzero during cancellation.",
  "hints": [
    "Two names the input. Which height does it approach?",
    "Five is the intercept. How far have you moved along the line?"
  ]
});
