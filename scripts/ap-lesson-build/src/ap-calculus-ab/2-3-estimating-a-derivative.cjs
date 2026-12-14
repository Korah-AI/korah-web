module.exports = require('../calculus.cjs')({
  "topic": "2.3",
  "title": "Estimating a derivative",
  "slug": "2-3-estimating-a-derivative",
  "hook": "How could we estimate the cart velocity if a sensor gave only three readings?",
  "concept": "Choose nearby readings around the target. A centered secant often gives a good estimate for a smooth function. Divide by the actual interval width.",
  "rule": "f'(a)\\approx\\frac{f(a+h)-f(a-h)}{2h}",
  "worked": [
    "t=1.9,2,2.1,\\quad s=3.61,4,4.41",
    "\\frac{4.41-3.61}{2.1-1.9}",
    "4"
  ],
  "first": "The outer readings span two tenths of a second. Eight tenths of a meter divided by that width gives four meters per second.",
  "practice": [
    "T(4)=18,\\ T(6)=24,\\quad T'(5)\\approx\\,?",
    "\\frac{24-18}{6-4}",
    "3",
    "6",
    "21"
  ],
  "second": "At five minutes, estimate the temperature change from the surrounding two minutes. The result is three degrees per minute.",
  "choice": [
    "Why label a table-based slope an estimate?",
    "The interval has positive width",
    "All slopes are approximations",
    "The units disappear"
  ],
  "trap": "Even a symmetric pair samples two different inputs. The exact tangent uses a limit.",
  "transfer": "Height is ten meters at second two and sixteen at second five. Estimate the rate at second three and a half with units.",
  "result": "The estimate is two meters per second.",
  "reason": "Divide the six meter rise by the full three second span.",
  "prompt": "Estimate the temperature rate at minute five in degrees per minute.",
  "next": "Could two secants disagree about the slope even where the graph has no gap?",
  "start": "Read position at one point nine and two point one seconds. Both readings are equally distant from our target.",
  "tip": "Write the two readings you chose and divide by the time separating those specific readings. Attach rate units to the estimate.",
  "hints": [
    "Six degrees is a temperature change across two minutes. Account for both.",
    "Twenty-one estimates a temperature. What units should a rate have?"
  ]
});
