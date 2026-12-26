module.exports = require('../calculus.cjs')({
  "topic": "6.4",
  "title": "Differentiating accumulation",
  "slug": "6-4-differentiating-accumulation",
  "hook": "How fast does accumulated area grow when we slide its right edge?",
  "concept": "For a continuous integrand, the thin new strip has approximately the current height times the change in the endpoint. Divide by that change and take the limit. Apply the chain rule for a moving bound.",
  "rule": "\\frac d{dx}\\int_a^{g(x)} f(t)\\,dt=f(g(x))g'(x)",
  "worked": [
    "A(x)=\\int_0^x t^2\\,dt",
    "A'(x)=x^2",
    "A'(2)=4"
  ],
  "first": "At two the new strip has height four. That is the growth rate of area, even though the area itself is eight thirds.",
  "practice": [
    "B(x)=\\int_1^{x^2}\\cos t\\,dt",
    "\\cos(x^2)\\cdot 2x",
    "2x\\cos(x^2)",
    "\\cos(x^2)",
    "2x\\sin(x^2)"
  ],
  "second": "Replace the dummy variable by the upper bound. The endpoint moves at twice x, so multiply by that factor.",
  "choice": [
    "What happens when only the lower bound increases?",
    "Its contribution has a minus sign",
    "The sign is always positive",
    "The derivative is always zero"
  ],
  "trap": "Raising the lower bound removes a strip from the integral. Reverse the bounds to see the sign.",
  "transfer": "Differentiate the integral from x to three of t squared with respect to x.",
  "result": "The derivative is negative x squared.",
  "reason": "Reverse the bounds and differentiate the variable upper endpoint.",
  "prompt": "How fast does this accumulation change with x?",
  "next": "Can accumulated area be positive while it is decreasing?",
  "start": "Let the upper bound move along the input axis under the graph of t squared, with the area measured from zero. At endpoint two, how rapidly is area growing?",
  "tip": "Identify which quantity is the integration variable. Substitute the moving endpoint into the integrand before multiplying by its derivative.",
  "hints": [
    "That is the endpoint height. How fast is the endpoint itself moving?",
    "The fundamental theorem returns the integrand evaluated at the bound. Look at the original function."
  ]
});
