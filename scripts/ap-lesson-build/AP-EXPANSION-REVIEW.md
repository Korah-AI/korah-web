# Reviewing the Korah AP expansion

Start in the [local library](http://127.0.0.1:8095/). Select a topic to play it, or open **Illustrations** or **Script** to inspect the lesson before playing. The library reads the local compiled lesson indexes. Refresh after new recordings arrive. This review server does not save a student's progress.

| Local review | Scope | Lessons |
| --- | --- | ---: |
| [Precalculus](http://127.0.0.1:8095/?ap-precalculus) | Units 1–3 | 44 |
| [Physics 1](http://127.0.0.1:8095/?ap-physics-1) | Units 1–8 | 43 |
| [Environmental Science](http://127.0.0.1:8095/?ap-environmental-science) | Units 1–9 | 99 |
| [Physics C Mechanics](http://127.0.0.1:8095/?ap-physics-c-mechanics) | Units 1–7 | 41 |
| [Physics 2](http://127.0.0.1:8095/?ap-physics-2) | Units 9–15 | 46 |
| [Psychology](http://127.0.0.1:8095/?ap-psychology) | Units 1–5 | 35 |
| [U.S. Government and Politics](http://127.0.0.1:8095/?ap-us-government) | Units 1–5 | 60 |
| [U.S. History](http://127.0.0.1:8095/?ap-us-history) | Periods 1–9 | 105 |

The target is 473 new lessons. The Precalculus scope excludes optional Unit 4. History panels are interpretive illustrations. Check the evidence in the narration before treating any image as a historical source.

## Reproducible checks

Run from the repository root with the project's Node runtime. Browser tests need local Chrome and Playwright available to Node.

```powershell
node scripts/ap-lesson-build/wave-review.cjs
node scripts/ap-lesson-build/coverage.cjs
node scripts/ap-lesson-build/check-gemini-routing.mjs
node scripts/ap-lesson-build/check-guided-playback.mjs
node scripts/ap-lesson-build/check-library.cjs
node scripts/ap-lesson-build/check-layout.cjs ap-precalculus
node scripts/ap-lesson-build/pilot-plates.cjs ap-precalculus:1
```

The first command checks topic sequences, lesson structure, narration length and two illustrated beats per topic. With a course and unit argument it also updates the local recording queue. Run queue updates serially. The coverage command checks the on-disk audio and timing arrays. Its answer index counts refer to authoring order. The player varies button positions and preserves original option IDs for feedback.

The routing test mocks Gemini. The library test samples the first and last lessons on desktop and mobile with simulated grading. Repeat the layout command for each course, then inspect the exported PNGs in illustrated-plates. Each plate shows two scenes per lesson. Check full animation timing in the player, especially after narration replaces estimated timings. Automated checks cannot establish subject accuracy, expressive delivery or whether each drawing teaches the intended distinction.

## Recording workflow

Guided Soft processes scripted narration and feedback locally. The current worker adds new queue entries at the end of its active batch. The queue total can therefore exceed the worker's current total. A cached WAV still needs publishing and caption timing before the player can use it. Do not start a second worker against the same output directory. Dynamic spoken responses and grading use the separate Gemini route.
