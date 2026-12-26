# Unit 1 pilot review

[Local review](http://127.0.0.1:8094/review) includes full scripts, plates and links to the four compiled lessons. Run preview-live.mjs in this directory with KORAH_PREVIEW_PORT set to 8094 if the local process is closed. Sources live under src/ap-precalculus and src/ap-physics-1. These pilots are excluded from the public course chooser and local recording queue. Stop here for Umer’s feedback.

## Curriculum and independent checks

[Precalculus framework](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf) printed pages 29–31. [Physics 1 framework](https://apcentral.collegeboard.org/media/pdf/ap-physics-1-course-and-exam-description.pdf) topics 1.1–1.2. Scope limited to the first two topics in each course.

| Topic | Beats | Spoken words including reveals | Continuity and answer checks |
|---|---:|---:|---|
| Precalculus 1.1 | 12 | 532 | Volume in liters is 3 + 3t. At t = 2 the ordered pair is (2, 9). The trail plateau has zero height change. The same height at two times is consistent with a function. Compare rising curves with opposite concavities. |
| Precalculus 1.2 | 13 | 548 | Reuse 6 L gained in 2 min. Initial water is excluded. For distance t squared, short windows around 1 and 3 give 2 and 6 m/s. Battery loses 6 percentage points per hour. Rider averages 3 then 2 m/s in the open question. Keep the squared model for the next lesson. |
| Physics 1.1 | 11 | 581 | Eastward 6 m followed by westward 4 m yields 10 m distance and 2 m east displacement. Reversing the axis reverses component signs. Lift round trip covers 14 m. Open response gives 7 m west and 11 m traveled. |
| Physics 1.2 | 11 | 676 | In 5 s the original rover averages 2 m/s speed and 0.4 m/s east velocity. Constant acceleration of −2 m/s² takes +4 to −2 m/s in 3 s, reversing at 2 s. Use this distinction when plotting motion later. |

## Review evidence

All four compile and pass check-layout.cjs. Plates show selected stages of two scenes per topic. Corrected gauge markings, arrow coordinates and concavity label clearance. Each lesson has two MCQs and one open question. check-pilots.cjs exercised replay, wrong answer followed by correct answer, and simulated written grading in desktop light and phone dark reduced-motion views. check-gemini-routing.mjs used mocks. No live grades or paid recording calls. Test scripts and pilot-plates.cjs require Playwright and Chrome for browser checks.

Pending user review, signed-in progress and resume checks, live grading, narration and audio alignment. All narration and new hints remain unrecorded. Read liters per minute, percentage points, signed components and meters per second squared explicitly. No deployment.
