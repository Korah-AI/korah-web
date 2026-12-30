# AP Lesson Creation

## Required quality gates for every new course

Use these as acceptance criteria in addition to the compiler checks below. Record evidence by topic in a course review log. Mark untested work pending. Fix failed checks and rerun them before marking a unit ready.

1. **Coverage.** Map every current College Board topic to a stable slug, objective, specific example, misconception and assessment. Compare ordered IDs against an independently transcribed course map. Reject missing, extra or duplicate entries. Record the edition, URL and exclusions. Verify that the catalog opens every lesson in the regular player.
2. **Depth.** Require at least 11 beats, two fully worked examples, two MCQs and one open response per lesson. Aim for at least 300 spoken words across narration and reveals. Below that, review for missing reasoning and document any exception. Show the setup, intermediate reasoning, result with units and a plausibility check. Change the evidence or conditions in example two so the student must transfer the idea. Include an explanation of each distractor, a useful retry hint, specific reassurance and a model open answer with grading criteria. Carry a concrete observation or number between adjacent lessons.
3. **Artwork.** Draw at least two distinct topic-specific scenes per lesson. Each needs a meaningful sequence of at least three timed steps, such as structure, change and annotated outcome. Include an accurately targeted curved arrow and an underline after writing. Freeze midway and verify that the visible marks agree with the spoken phrase. Compare the opening, midpoint and finished scene side by side with Biology 1.1 and a second relevant Biology scene. Match their legibility, detail, whitespace and purposeful motion. Reject generic boxes, relabeled copies, decorative motion and unexplained symbols. Reuse primitives freely. Compare geometry without text or colors across topics and review collisions manually. Log deliberate reuse of a model and what has changed.
4. **Discipline checks.** In Chemistry count particles, valence electrons, bonds, lone pairs and net charge. Balance atoms and charge, distinguish coefficients from subscripts, label phases and preserve stoichiometric ratios. Show molecular shape and polarity accurately. Identify axes, units, scale and experimental conditions. Check significant figures, equilibrium assumptions and signs independently. In physics draw forces on the correct body with directions and units. In mathematics use calculated coordinates, domains and scales. In biology show orientation, relative scale and mechanism. For history and geography label dates, places and provenance. For language courses distinguish quoted evidence from interpretation.
5. **Independent review.** Recompute every numerical answer from the prompt without looking at its key. Trace conceptual answers to the objective. Check alternative valid explanations, ambiguity and whether the diagram leaks an answer. Review complex mechanisms, perspective drawings and exceptions separately. Correct the source and regenerate.
6. **Automated and visual checks.** Run the compiler and layout checker in section 10 for each unit and again for the complete course. Measure rendered text and formula bounds against the board, neighboring labels and diagrams. Flag clipping, overlap, invalid math, missing cues and duplicate scene geometry. Inspect flagged frames and document intentional intersections. Test desktop and phone widths, both themes, reduced motion, replay, resume, a wrong answer followed by a correct one and open-answer submission. Capture representative screenshots per unit. A passing build alone cannot establish teaching quality.
7. **Release record.** List topic counts, scripts below the depth target, unique drawings, checks, failures, exceptions with reasons, screenshots and reviewer findings. Keep content, player validation and recorded audio statuses separate. Leave recording to Umer unless explicitly requested. Never mark a course complete while required reviews remain open.

Use this guide to build a Korah lesson from an AP learning objective through a tested, captioned whiteboard lesson. **Umer adds the Gemini recordings later.** Finish the teaching, writing, art, timing, questions and grading rubrics before handing off the script.

A student should be able to pause on any important drawing, explain what changed, and use that idea to solve a new problem. Use [Biology 1.1](../scripts/ap-lesson-build/src/ap-biology/1-1-water-and-hydrogen-bonding.cjs) as the reference for teaching depth and [the illustrated atlas](../ap-media/biology-preview/Biology-Atlas.html) to compare opening sketches and walkthroughs. In the atlas, choose a topic, select **Opening sketch** or **Walkthrough**, then press **Draw**. The atlas is a snapshot. Always review the rebuilt lesson in the player too.

## 1. Start with the course map

1. Read the current College Board Course and Exam Description for the subject. Verify its edition, topic number, objective wording, required knowledge, exclusions and applicable science or disciplinary practice. Record the source and any scope decisions in the unit notes. See [the Biology Unit 1 notes](../scripts/ap-lesson-build/BIOLOGY-UNIT-1.md).
2. Read the preceding and following source lessons, the course index and [the continuity log](../scripts/ap-lesson-build/LESSON-CONTINUITY.md). Check the actual topic field. Historical filenames sometimes retain an older number to preserve saved progress.
3. Write one observable goal. “Given a diagram of two water molecules, distinguish a covalent bond from a hydrogen bond and explain how polarity produces the attraction” is testable. “Understand water” gives the grader little to work with.
4. Choose the evidence students will interpret. Decide what must be drawn, what they should predict, and what a plausible wrong answer reveals. Work out the answer, units and exceptions before writing the reveal.
5. Plan the handoff to the next topic. Record the shared object, numbers, units, conclusion and new question in the continuity log. Write both sides of the transition together.
6. Check for an existing lesson before creating a file. Edit in place when the objective is the same. Keep the slug and IDs for unchanged beats and questions. Review saved progress explicitly if you change what a check means. Never relabel an old correct answer as mastery of a different skill.

**Current project scope.** AP Biology and AP Calculus AB are registered in [lesson-format.js](../korah-bot/ap/js/lesson-format.js) and use the sketch board. Biology has 7, 10, 5, 6, 5, 8, 12 and 7 lessons per unit. Calculus AB has 16, 10, 6, 7, 12, 11, 7 and 12. See [continuity notes](../scripts/ap-lesson-build/LESSON-CONTINUITY.md) for topic numbering. Before enabling another course, confirm its catalog entry, loader, lesson route, registration, board style, grading prompts and audio behavior.

### Make the neighboring lessons depend on the same evidence

In Biology 1.1, the pond supports a water strider, warms slowly and dissolves ions. End by asking what a pond plant can build from those dissolved ingredients. In 1.2, redraw the pond and the duckweed, label the ions, then follow phosphorus into a growing cell. A controlled comparison can show what happens when phosphate is missing. In 1.3, follow the plant material into a snail and ask how large molecules are broken apart.

The student entering at 1.2 must get enough context to participate. Include a check where the previous example matters, then test transfer with a different case. Keep earlier colors, variable definitions and units consistent. Explain any deliberate change in conditions. Avoid “as you learned earlier” when a five-second sketch can reconstruct the evidence.

For calculus, a possible bridge is a table of secant slopes approaching one point, followed by the same curve and a limiting tangent. Preserve the function, point, increments and units. For history, revisit a dated primary source and ask how a second source changes the interpretation. For literature, return to the same short passage with a new analytical question. Choose the visual that carries the reasoning for that subject.

## 2. Storyboard before coding

Make a row for every teaching beat and every reveal. Write the exact spoken line, the new marks on the board, where Korah points, and the student action. A **beat** is one teaching or assessment step. A reveal has its own script, drawing timeline and eventual recording.

| Beat | Student task | What appears on the board |
| --- | --- | --- |
| Hook | Predict a surprising result | One recognizable subject and a short question |
| Mechanism | Identify what causes the result | A close-up with only the necessary labels |
| Walkthrough | Trace the intermediate steps | A sequence, overlay or comparison drawn as each step is named |
| Concept check | Distinguish two plausible explanations | A short prompt with local multiple-choice feedback |
| Worked example | Apply the mechanism to evidence | A labeled model, graph, table, source or calculation |
| Common mistake | Find why a tempting inference fails | The conflicting mark, counterexample or missing condition |
| Interpretation | State what the evidence supports | The relevant values and a bounded conclusion |
| Evidence check | Use data to choose an explanation | A question about the evidence, assumptions or limits |
| Exam technique | Practice a specific scoring move | A model claim linked to a relevant observation |
| Free response | Transfer the idea to a changed case | A fresh prompt, model answer and independently gradable criteria |
| Recap | Explain the opening puzzle and predict what follows | A compact reconstruction, takeaway and next question |

This is a starting sequence. Add beats when a mechanism needs more drawings, examples or guided practice. Keep a question open long enough to think. Let the check wait for the student. Save the solution for the reveal.

**Compiler minimums** in [lesson-format.js](../korah-bot/ap/js/lesson-format.js) are 10 beats, three checks, one open check and at least one beat in each of `hook`, `example`, `mistake`, `exam-tip` and `recap`. The other allowed role is `idea`. Calculus AB requires at least two example beats. Give the student two genuinely worked examples. A second question with an example role alone is insufficient teaching.

## 3. Write Korah’s script

Write as a patient, technically accurate tutor working beside one student. Speak the draft aloud before adding animation markers.

- **Begin with something visible.** “See the tiny dents beneath its feet? How can a water strider stand there without sinking?” Let the student notice the puzzle before naming surface tension.
- **Give each sentence a job.** Make an observation, introduce a term, explain the mechanism, or ask for a prediction. Vary sentence length. Use ordinary contractions. Cut filler, stock introductions and repeated announcements about what comes next.
- **Keep the AP vocabulary.** Define each term in context, then use it precisely. Identify the structure, interaction or assumption that makes the conclusion follow. Distinguish observation from inference. State when a model is simplified.
- **Use the picture as part of the explanation.** Say “Follow the dotted line from this hydrogen to the oxygen on the other molecule.” Draw those atoms first. Use “left,” “above,” or “green” only after checking the final rendering. Pair color with a label, shape, line pattern or position.
- **Make room for uncertainty.** “Those two bonds are easy to mix up. First, trace the outline of one molecule.” Follow reassurance with a concrete next step. Give a smaller example or change representation if the first explanation fails.
- **Praise the reasoning.** On a correct answer, “Yes, you followed the attraction across two different molecules.” After a retry, acknowledge the correction. When a student requests the answer, explain it neutrally. Never congratulate a student for an answer they did not give.
- **Read every symbol aloud.** Write a natural spoken equivalent for notation and abbreviations. Preserve units, signs, indices, directions and important precision. Write out ambiguous strings such as “three prime” in speech.
- **Close the loop.** Return to the opening image, answer its question, then pose a specific unresolved question for the next lesson. The final lesson of a course can end with a synthesis problem.

### Delivery notes for Umer

The approved voice is **Korah**, formerly called Theo. Use that name in the product. The saved Gemini profile and the delivery instructions in [korah-gemini.js](../korah-bot/api/_lib/korah-gemini.js) are the reference for scripts, replies and grading.

Aim for a warm, clear American male tutor in a comfortable low register. The current direction uses about 102 Hz as a reference. Allow natural pitch variation, a gentle onset, intelligible consonants, slight curiosity on questions and soft sentence endings. Give observations roughly half a second of space and questions a little longer. Leave room for a quiet breath when the thought changes. Keep connected words together. A correct response can carry a small smile. When the student struggles, slow the first step down.

Use normal punctuation and short thought groups. Keep `[breath]`, `(pause)`, SSML, stage directions, sound effects and invented phonetic spellings out of student-facing text. Avoid exaggerated enthusiasm, sarcasm, theatrical sighs and the same rising cadence on every sentence. Listen later for hiss, grain, clipping, excessive processing, chopped breaths and sudden changes of speaker. A shared profile helps consistency, but Umer should still audition the results.

## 4. Choose the source structure

Run commands from the repository root. Use a Node version compatible with the project’s CommonJS and ES module imports. The paths below are relative to the root.

| File or folder | Responsibility |
| --- | --- |
| [src/ap-biology](../scripts/ap-lesson-build/src/ap-biology) | One authored `.cjs` file per topic |
| [helpers.cjs](../scripts/ap-lesson-build/src/helpers.cjs) | Board primitives, formulas, axes, curves and areas |
| [biology.cjs](../scripts/ap-lesson-build/src/biology.cjs) | Shared Biology beat builder for the 50 newer lessons |
| [biology-data-checks.json](../scripts/ap-lesson-build/src/biology-data-checks.json) | Topic-specific second MCQ for that builder |
| [atlas](../scripts/ap-lesson-build/src/atlas) | Original specimen drawings, frame narration, layout and ink timing |
| [compile.cjs](../scripts/ap-lesson-build/compile.cjs) | Resolves cues and paths, estimates timing, validates and writes the course index |
| [published Biology data](../korah-bot/ap/data/ap-biology/lessons) | Generated player files and recordings. Edit the sources and rebuild. |

### Path A — Custom lesson like Unit 1

Choose this for detailed models, several worked examples, experiments, a graph with axes, a multi-step derivation, or any lesson that needs a different order. Start with the closest existing source, then replace the content, drawings, identifiers and checks. Export `{ slug, unit, topic, title, objectives, beats }`. Use a lowercase hyphenated slug, numeric unit and **string** topic so `"2.10"` stays distinct from `"2.1"`. Each objective has a `code` and `statement`. The compiler supplies the course from the source directory.

The following is a single teaching beat you can place in a custom lesson. It isolates one idea, draws the evidence before the conclusion, and points at the relevant feature. The code examples in this section are fragments, not complete course files.

```js
const { label, line, path, math } = require('../helpers.cjs');

const surface = {
  id: 'folded-surface', kind: 'teach', role: 'idea',
  title: 'More room for exchange',
  say: '[[flat:7]]Trace this smooth edge with your finger. ' +
       '[[folds:10]]Now follow the folded edge between the same two endpoints. ' +
       '[[>folds]][[name:6]]Which route did your finger travel farther? ' +
       '[[underline:6]]Those folds give transport proteins more room.',
  draw: {
    flat: line(350, 85, 850, 85, { color: 'muted', width: 4 }),
    folds: path('M350 240 Q400 100 450 240 Q500 100 550 240 ' +
                'Q600 100 650 240 Q700 100 750 240 Q800 100 850 240',
                { color: 'blue', width: 5 }),
    name: label(600, 305, 'More exchange surface',
                { anchor: 'middle', color: 'teal', size: 30 }),
    underline: path('M430 356 Q600 349 770 356',
                    { color: 'teal', width: 3 })
  }
};
```

For a real lesson, connect the drawing to a cellular projection, explain the volume assumption and add a transfer question. One schematic alone cannot establish the full biological claim.

### Path B — Illustrated Biology builder

Use [2.2 Cell size](../scripts/ap-lesson-build/src/ap-biology/2-2-cell-size.cjs) as a complete working example. Follow these steps in order.

1. Create `scripts/ap-lesson-build/src/ap-biology/<slug>.cjs`. Export `require('../biology.cjs')({ ... })` with the fields below. Use a topic that actually belongs in the course. The current Biology index already covers all 60 topics.
2. Add the matching topic key to `src/biology-data-checks.json`. Each entry is `[question, correct, distractorOne, distractorTwo]`. The builder places the correct answer in the options. Do not put an answer letter into the feedback.
3. Add a matching story in the appropriate atlas module. The current modules are `cells.cjs`, `energy.cjs`, `genetics.cjs`, `evolution.cjs` and `ecology.cjs`. If adding a module, import and spread its exports into `atlas/index.cjs`. Use exactly the same topic string in all three places.
4. Read the assembled beats in order after compilation. The builder supplies some transitions and derives hints from the example. Rewrite any repetitive prompts, answer leaks or unhelpful hints. Customize the builder or use Path A if the lesson needs more than the shared structure.

| Source fields | Content to write |
| --- | --- |
| `topic`, `slug`, `title` | Stable identifiers and a concise student-facing title |
| `hook`, `concept` | A prediction about the opening art and a spoken causal explanation |
| `steps` | Three linked ideas. The middle entry is reused by the exam-tip beat. The actual pictures and walkthrough speech come from the atlas. |
| `values` | Five strings in order, measure with units, first condition, first value, second condition, second value |
| `example` | A worked interpretation with assumptions, units, reasoning and limits |
| `question`, `key`, `distractors`, `hint` | First MCQ, correct text, two plausible alternatives and a useful scaffold |
| `transfer`, `result`, `reason` | A new open question, the expected claim and its causal justification. These also supply the objective statement and grading criteria. |
| `next` | The next lesson’s opening question, omitted at the endpoint |

The default chart compares two nonnegative values from a zero baseline and divides by the larger value. It needs a positive maximum. Keep units in the measure and numeric values parseable. Mark invented numbers as practice data. For negative values, uncertainty intervals, time series, nonlinear models or qualitative evidence, design a suitable graphic and explanation instead. Keep scales, sample sizes, controls and rounding defensible.

## 5. Draw the lesson like a tutor’s sketchbook

Use the clean, hand-drawn sketchbook direction selected for Korah. The first sketchbook variation supplies the uncluttered page and clear silhouettes. The third supplies the curved, progressively drawn arrows. Aim for the feeling of a tutor drawing and explaining in real time. Keep the artwork original.

![A completed walkthrough showing finch beaks, seeds and offspring](../ap-media/biology-preview/Finches.png)

In the finch example, the first frame establishes variation **before** drought. The second shows the relevant food source. The third connects the inherited trait to offspring. If the last frame showed only a larger adult, it would omit reproductive success, the key selection mechanism.

### Art direction

- **Start with an identifiable subject.** Draw the outline, structural landmarks, internal details, then the interaction. A water strider needs a recognizable body, six jointed legs, water contact points and surface dimples. A few crossed lines will not communicate the subject. Check the silhouette at phone size.
- **Give every topic its own instructional artwork.** Build an opening close-up and a walkthrough with distinct states or comparisons. Add another diagram when a new mechanism, scale or misconception requires one. A changed title, reused icon or generic bar chart cannot carry the whole lesson.
- **Reuse visual vocabulary.** If glucose was a gold hexagon, keep it recognizable in the cotransporter. Keep parental DNA blue and new strands green through replication. Keep the same allele, color and scale when comparing generations. Make direction and meaning readable without color.
- **Preserve scientific accuracy.** Count chromosomes, sister chromatids, particles, legs and offspring. Check base complementarity, reading direction, membrane orientation and whether a given reaction consumes or releases a molecule. Distinguish a model from a measured drawing. Label a scale change or a deliberately simplified view.
- **Use ink economically.** Dark contour, soft fill, thinner internal structure, and one focal contrast. Use solid lines for covalent connections and a distinct dotted pattern for intermolecular attractions. Include a compact legend the first time a student must decode the convention.
- **Keep the board readable.** Use warm paper `#fffdf7` with the faint `#e8e4da` dot grid at 20 px spacing in light mode. Keep untouched space around captions, text and the moving guide. Avoid ornamental backgrounds, heavy panels, gratuitous shadows, clip art and unrelated motion. Test the board within the dark application shell as well.
- **Use the Korah palette.** The sketch theme uses dark ink `#2e224f`, muted ink `#584b71` and purple emphasis `#6933b4` / `#743bd1`. The palette keys are `ink`, `muted`, `blue`, `green`, `red`, `amber`, `pink` and `teal`. In the sketch theme `teal` maps to Korah purple. Use `green` for biologically meaningful green. Check the actual rendering before writing “green” into a script.
- **Use native board primitives.** Excalidraw can help plan a scene. Rebuild important marks as editable paths, labels and arrows so each one can draw on cue. Avoid one flattened image for an entire sequence. MathLive is an optional input tool for a course that integrates it. This lesson player uses KaTeX for displayed math.

### Draw a three-part atlas story

The standard board is **1200 × 800** logical units, with positive y downward. The board fits each section to the content. The [atlas pen](../scripts/ap-lesson-build/src/atlas/pen.cjs) uses a local **280 × 220** drawing area. The [atlas layout](../scripts/ap-lesson-build/src/atlas/index.cjs) enlarges the cover by 1.5 and centers three walkthrough frames at x = 220, 600 and 980. It draws connecting arrows, frame titles and underlines. Keep local art within its panel. Leave the title and underline rows free.

Here is a small working example of a three-frame model of a membrane carrier. It demonstrates the drawing API. The production [cell scenes](../scripts/ap-lesson-build/src/atlas/cells.cjs) include additional details. Place a fragment like this inside an atlas module, then assign the story to its topic key in that module’s exports. Never overwrite an existing topic merely to try it.

```js
const { story, panel, membrane, p, o, ar, at, P, Y } = require('./pen.cjs');
const pocket = p('M94 53 L140 115 L186 53 Q225 167 140 164 Q55 167 94 53Z', P, P);
const sugar = (x,y) => at(
  p('M-15 0 L-7 -13 L7 -13 L15 0 L7 13 L-7 13Z', Y, 'honey'), x, y
);
const carrierStory = story(
  [membrane(46), pocket, sugar(140,25)],
  panel('Binding',
    'Follow the gold hexagon into the opening on the outside of this carrier.',
    membrane(46), pocket, sugar(140,78)),
  panel('Enclosed',
    'Both gates close for a moment. Glucose is still inside the carrier.',
    membrane(46), o(140,110,52,61,P), sugar(140,110)),
  panel('Release',
    'Now the pocket faces the cytosol. Glucose can leave on this side.',
    membrane(46), at(pocket,280,220,-1), ar(140,129,140,171), sugar(140,192))
);
// In the module's export object, use the actual topic as the key.
// For example, the existing 2.6 story lives in cells.cjs.
```

`p` builds a stroked path. `o` draws an oval. `dots` groups circular marks. `t` writes a centered label. `ar` supplies the board arrow. `at` translates and scales the specimen. Pass separate horizontal and vertical scale factors to mirror it. Use absolute `M`, `L`, `Q`, `C`, `S` and `Z` commands with paired coordinates in atlas paths. Its transformer cannot safely translate relative commands, SVG arcs, or single-coordinate horizontal and vertical commands. A standalone `helpers.cjs` path outside this transformer can have different constraints.

Order the layers as you would draw them. Establish the boundary before placing its contents, then add the detail that explains the change. Keep independently timed objects separate. For many repeated organisms, group matching paths by anatomical layer. See `colony` in [ecology.cjs](../scripts/ap-lesson-build/src/atlas/ecology.cjs). Keep pupils and markings above the body fill. A single path containing every feature makes it hard to cue a specific structure.

## 6. Time the pen, arrows and animated Korah

Use [lesson-board.js](../korah-bot/ap/js/lesson-board.js), [sketch-pen.js](../korah-bot/ap/js/sketch-pen.js), [sketch-guide.js](../korah-bot/ap/js/sketch-guide.js) and [korah-motion.js](../korah-bot/ap/js/korah-motion.js). The board already supports progressive outlines, clipped color washes, handwriting and a moving pixel guide.

| Source notation in `say` | Effect |
| --- | --- |
| `[[cell:10]]` | Begin drawing `draw.cell` on the next spoken word and spread the stroke over up to ten spoken words |
| `[[cell]]` | Use the compiler default of four words |
| `[[>cell]]` | Direct Korah to an element already available on this board |
| `keep: true` on a later beat | Continue the previous section when the next step needs the existing evidence |

1. Put markers immediately before the word or phrase that introduces the feature. IDs use lowercase letters, digits and hyphens. Use each draw ID once per drawing and avoid collisions on retained boards. A pointer may revisit a visible feature.
2. Give each named drawing exactly one start marker. Every start needs a matching entry in `draw`. A marker after the last word has no time to animate. A first beat cannot keep an earlier board.
3. Use the narration clock. No stretch longer than **12 spoken words** should pass without active drawing or pointing. A long stroke can span a sentence. Short labels need only a few words. Avoid dummy cues added just to pass validation.
4. Draw the subject, then its moving part, then the consequence. Let lines grow along their paths and fills sweep inside the outline. Avoid fading a finished illustration into place. A three-frame animation means the student watches the states drawn in sequence. If movement itself is the concept, show the path and destination explicitly.
5. Use `arrow(x1,y1,x2,y2,{color:'teal'})` in a sketch board for a curved Korah arrow. The renderer bends the shaft and draws the head at the destination. Start just outside the source and end near the exact target. Leave a gap at labels. Reverse or reroute the curve if it crosses a word or another arrow. For a custom curve, draw its arrowhead tangent to the final segment.
6. **Write the key phrase first, then underline it.** Schedule a gently curved path below the baseline on the next phrase. Check for descenders. One emphasis per teaching point is usually enough. The atlas already adds a title underline. Avoid drawing another over it.
7. Use the existing **pixel-art Korah** with short arms and a recognizable pointing hand. Maintain the same character and proportions. Move him to the teaching target without covering the answer, graph, active caption or student input. Use his hand and pointer to identify the relevant detail. Avoid continuous wandering.
8. Match the expression to the moment. Welcome at the hook, explain while drawing, look curious at a prediction, listen during a question, think while grading, encourage after a miss and celebrate a genuine success. The player handles these states. Give it correct beat roles and outcomes.
9. Test pause, seek forward and backward, replay, speed changes, resume and reduced motion. A replay should clear stale pointers and redraw the correct sequence. Reduced motion should preserve the completed information. Keep progress deterministic across refreshes.

## 7. Respect the typography boundary

| Surface | Required treatment |
| --- | --- |
| Whiteboard headings, teaching notes, hand-drawn labels, annotations, animated lettering and diagram callouts | **Round Marker** |
| Formulas and mathematical notation | **KaTeX** |
| Application pages, course titles, controls, navigation, captions and question UI | Original application or system font |
| MCQ and FRQ prompts, options, text input, grading feedback and replay controls | Normal readable UI text on a light board-matched surface, including when the outer shell is dark |

Use the existing [Round Marker renderer](../korah-bot/ap/js/round-marker.js) and [glyph set](../korah-bot/ap/js/round-marker-glyphs.js). Preserve the five variants per supported letter. Repeated letters should vary, and the same passage should look stable on replay. Do not randomize on every animation frame. Keep selectable text and font fallback for unsupported glyphs. Do not set Round Marker globally or force it into KaTeX.

Start near 28–32 board units for teaching lines, 24–26 for panel titles, and 20–24 for local labels. These are starting sizes. Shorten a label or split a scene before reducing type enough to harm legibility. Check the narrowest supported screen. The original lesson heading outside the board and a handwritten section title inside it are different surfaces.

For previously completed lessons, render the current source and board styling against the existing progress identifiers. Test with a saved session. Do not erase completion data or change the UI font to make old work match.

### Formulas and DNA

Use `math` for a standalone formula. The helper expects LaTeX without dollar delimiters. In `say` use `{spoken words|$LaTeX$}`. The parser maps all spoken words to one caption token and preserves its full timing. In an ordinary JavaScript string escape the backslash.

```js
const formula = math(600, 175, '\\frac{6s^2}{s^3}=\\frac{6}{s}',
                     { anchor: 'middle', size: 34 });
const spoken = 'The ratio simplifies to {six divided by s|$\\frac{6}{s}$}.';
const bases = label(600, 290, '5′  A T G C C A  3′',
                    { anchor: 'middle', size: 28 });
```

Use plain spaced bases for a sequence when that is clearer. Align the complementary row below it, in the opposite direction. Check that A pairs with T in DNA, A with U in RNA pairing, and G with C. For a true formula, use the formula renderer. If a student sees raw `\mathrm`, `\,`, dollar delimiters or a literal backslash, fix the rendering path and retest. Never hide a broken equation by shrinking it.

### Live captions

Follow [lesson-captions.js](../korah-bot/ap/js/lesson-captions.js) and [lessons.css](../korah-bot/ap/css/lessons.css). The caption is plain centered text on the page, sticky above the sheet and as wide as it (`--lp-sheet`, 54rem). It keeps a fixed two-line height (`--lp-caption`) so the sheet never jumps. Type is Plus Jakarta Sans sized using `clamp(1.125rem,2vw,1.5rem)`. Spoken words use `--tx` and upcoming words stay quiet but legible in `--tx3`.

Show **4–9 displayed words per phrase**, preferably breaking at punctuation. A whole segment shorter than four tokens stays together. Avoid creating awkward one-word endings. Timing follows the spoken word starts and respects math tokens. Before recording, check the estimated timing with captions enabled. After recording, Umer should check actual pauses, breaths, word highlights, playback speed and seek behavior. A fixed interval per slide will drift.

## 8. Build assessments that teach

**Multiple choice.** Give each question one defensible answer and three plausible alternatives, four options in all; `compile.cjs` fails on any other count. Course builders that write three options take the fourth from `scripts/ap-lesson-build/fourth-options/<course>.json`, keyed `"<slug>/<beat id>"` with `[text, misconception]`, and the compiler then spreads the correct answer across A to D. `answerIndex` is zero-based in source order. The UI may rearrange choices. Refer to the reasoning in an option rather than its letter. Every incorrect option must have its own `misconception`. Explain the mistaken assumption and point to a useful clue without giving away the whole answer on the first attempt.

```js
const conceptCheck = {
  id: 'check-surface', kind: 'check', role: 'idea',
  title: 'Compare two cells',
  say: '[[ask:12]]Two cells have equal volume. Which change gives one cell more exchange surface?',
  draw: { ask: label(600, 50, 'Same volume. More surface?',
                     { anchor: 'middle', size: 30 }) },
  answer: {
    mode: 'choice', answerIndex: 1,
    options: [
      { text: 'Smooth away the folds',
        misconception: 'Trace the edge before and after smoothing. Which path is longer?' },
      { text: 'Add thin projections to the membrane' },
      { text: 'Make the cell a sphere',
        misconception: 'A sphere encloses a given volume with very little surface. Think about what the cell needs here.' }
    ]
  },
  reveal: {
    say: '[[result:10]]Thin projections add membrane where more transport proteins can sit.',
    draw: { result: label(600, 50, 'More membrane for transport proteins',
                          { anchor: 'middle', color: 'green', size: 26 }) }
  }
};
```

**Free response.** Give a new scenario. Ask for a claim and a causal explanation. If the prompt asks for a calculation, specify the requested quantity and units. If it asks for evidence, supply the evidence in the lesson. Write short, independent criteria so partial understanding can be recognized. Accept equivalent language and valid alternative reasoning. Never require an exact sentence match.

```js
const transferCheck = {
  id: 'check-transfer', kind: 'check', role: 'example',
  title: 'Apply it to the intestine',
  say: '[[prompt:10]]An intestinal cell loses most of its microvilli. ' +
       '[[>prompt]]Predict how nutrient absorption changes and explain why.',
  draw: { prompt: label(600, 55, 'Fewer microvilli. What changes?',
                         { anchor: 'middle', size: 30 }) },
  answer: {
    mode: 'open', via: 'text',
    expected: 'Absorption capacity falls. Losing microvilli removes membrane ' +
              'area, leaving fewer transport sites at the same carrier density.',
    criteria: [
      'Predicts decreased nutrient absorption capacity.',
      'Connects the loss of microvilli to less membrane surface area.',
      'Explains why less surface can support fewer transport proteins at equal density.'
    ]
  },
  reveal: {
    say: '[[area:9]]Removing microvilli takes away part of the exchange surface. ' +
         '[[sites:12]]At the same carrier density, fewer transporters fit, so absorption capacity falls.',
    draw: {
      area: label(600, 40, 'Less membrane area', { anchor: 'middle' }),
      sites: label(600, 145, 'Fewer transport sites', { anchor: 'middle', color: 'teal' })
    }
  }
};
```

Use `via: 'text'`, `'board'` or `'either'` as appropriate. Test the actual input path. A drawing assessment needs explicit visible features the grader can evaluate. Include an answerable prompt in speech and visible text. Do not make a student depend on hearing a prompt, decoding a tiny graph or remembering a vanished caption.

### Response behavior

| Situation | Tutor action |
| --- | --- |
| First correct answer | Acknowledge the exact reasoning, then give the short explanation |
| Partially correct response | Name what is sound, identify the missing link, and invite one revision |
| First incorrect choice | Give the option-specific clue and direct attention to a relevant mark |
| Student says “I don’t understand” | Return to the earliest unclear step, draw or describe a simpler case, and ask one manageable question |
| Repeated miss or Show answer | Walk through the solution without false praise or shaming. Offer a clean retry or replay. |
| Student asks beyond the script | Ground the answer in the current lesson, explain the extension clearly, and distinguish any new assumption |
| Network or grading failure | Preserve the student’s work. Offer retry or the authored explanation. Do not record a service error as a wrong answer. |

Keep the reveal safe to play after either a correct response or **Show answer**. Put success-specific praise in the success branch. [lesson-encouragement.js](../korah-bot/ap/js/lesson-encouragement.js) has the existing recognition rules. If adding a specialized acknowledgment, coordinate the text, key, fallback and eventual recording with Umer. Never reference an MP3 that does not exist.

## 9. Keep authoring separate from paid Gemini audio

**Author handoff ends with captioned lessons and tested scripts. Umer owns voice generation, packaging and listening approval.**

- Keep all spoken material in `say`, reveal scripts, feedback fields and the approved acknowledgment layer. Do not hardcode keys, profile IDs, private voice assets or audio URLs in a lesson.
- [The player](../korah-bot/ap/js/lesson-player.js) reads the compiled timing and plays saved clips. A fully unrecorded Biology lesson uses estimated timing and captions. Verify mixed old/new audio separately. The fully captioned fallback condition is different from a partially recorded lesson.
- Local MCQ selection, stored hints, authored reveals and replay should not trigger paid Gemini narration. The backend in [api/ap/lesson.js](../korah-bot/api/ap/lesson.js) handles `ask` for a student question and `grade_check` for a submitted open answer. Keep the current topic, beat and rubric attached. Use the approved Korah reply path for audible responses. Muting suppresses speech generation, while text answering or grading can still consume tokens.
- Do not call Gemini a second time to speak an answer that already includes audio. Do not send the whole lesson to a speech service on page load. A saved voice profile is reusable, but synthesizing new speech can still incur usage.
- Keep the existing [recording batch](../scripts/ap-lesson-build/recording-batch.json) and [pending narration edits](../scripts/ap-lesson-build/pending-biology.json) intact. The scheduled job is scoped to the original ten Biology lessons. New lessons stay outside that paid batch until Umer approves them. If you change an original script, flag the possible cache or scope change for Umer.
- During authoring, leave off `--render`, `--package`, `--include-new` and `--force`. Do not run live voice checks, start a recording job, change the schedule or publish audio as a side effect of editing the lesson.

For Umer’s later pass, provide the exact slugs, changed beat IDs, pronunciation notes, expected pauses and problem spots. Umer should review the intended queue, retain the approved Korah profile, reuse matching cached clips, generate missing approved clips, and package only after the batch is complete. Recheck caption timing against the finished recordings. Run `check-voice.mjs --batch` for the original batch, or `--all-recorded` only when the entire course is meant to be voiced. A mock test cannot verify timbre, breathing, clarity or the quality of a live grade.

## 10. Compile and verify

Save unrelated work first and inspect the working tree. Run the following from the project root in PowerShell. Specify the course explicitly because `src/atlas` is a helper directory. The compiler writes a lesson JSON file for each valid source and rebuilds `index.json`. If a source fails, the rebuilt index can omit it. Fix all failures, rerun and confirm the topic list before considering the build complete.

```powershell
git status --short
node --version
node scripts/ap-lesson-build/compile.cjs ap-biology
if ($LASTEXITCODE -ne 0) { throw 'Fix compilation errors before continuing.' }
node scripts/ap-lesson-build/check-layout.cjs 2-2-cell-size
node scripts/ap-lesson-build/check-layout.cjs
node scripts/ap-lesson-build/check-gemini-routing.mjs
node scripts/ap-lesson-build/check-voice.mjs --migration
git diff --stat
git status --short
```

Replace `2-2-cell-size` with the edited slug. Check every command’s result. The layout checker needs a local supported browser and may need font access. The Gemini routing check uses mocks. The voice migration check is specific to the current mixed-profile transition and existing recording assets. Once that migration is finished, choose the verification mode that matches the intended recorded scope.

For a quick structural check, run the following from the root. This reads compiled files and never requests speech.

```powershell
@'
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { validateLesson } = require('./korah-bot/ap/js/lesson-format.js');
const dir = 'korah-bot/ap/data/ap-biology/lessons/';
const read = file => JSON.parse(fs.readFileSync(dir + file, 'utf8'));
const lessons = read('index.json').lessons;
const expected = [7,10,5,6,5,8,12,7].flatMap((count, unit) =>
  Array.from({length: count}, (_, i) => (unit + 1) + '.' + (i + 1)));
assert.deepEqual(lessons.map(l => l.topic), expected);
assert.equal(new Set(lessons.map(l => l.slug)).size, lessons.length);
for (const entry of lessons) {
  const lesson = read(entry.slug + '.json');
  assert.equal(lesson.topic, entry.topic);
  assert.deepEqual(validateLesson(lesson), []);
}
console.log('Validated', lessons.length, 'ordered Biology lessons.');
'@ | node
```

Update the expected list only when the verified course outline changes. For another course, use its own topic map, route and tests.

### Review in the actual player

With the application running, open `/ap/lessons.html?course=ap-biology`. A direct lesson example is `/ap/lesson.html?course=ap-biology&lesson=2-2-cell-size`. Use the appropriate signed-in test account if the lesson requires authentication.

1. Play from the beginning, then enter from saved progress. Verify the previous and next topics, lesson title, checkpoint status and current visual style. Check an older completed lesson as well as a fresh one.
2. Watch at normal speed with audio muted. Is the opening object recognizable? Is there enough time to see the change? Does every narrated reference point to an object that is visible at that moment?
3. Pause mid-stroke, seek backward, replay a reveal, change playback speed and try reduced motion. Check that old strokes and arrows do not linger after reset. Open an enlarged diagram and inspect it for clipped washes and missing labels.
4. Test desktop and mobile widths, light and dark application themes, long captions and long options. Confirm that captions stay above the art, the guide avoids important marks, and the assessment boxes stay light and legible.
5. Choose a wrong MCQ, retry correctly, then test Show answer separately. Confirm the explanation still works if the options are rearranged. Test a correct, incomplete, incorrect and equivalent free response. Check the grading criteria for unsupported deductions. Use mock responses during authoring.
6. Verify a question, grade, replay and muted response in the mocked routing test. Check that ordinary playback does not request new Gemini recordings. Reserve live model testing for the approved integration pass.
7. Recalculate numerical examples by hand. Check units, axis names, directions, proportions, sample counts, legends and uncertainty. Re-read the explanation with the art visible. An automated layout pass cannot catch a reversed gradient, an incorrect base pair or a misleading conclusion.

### Troubleshooting

| Symptom | Fix |
| --- | --- |
| Missing, duplicate or unused element ID | Match every draw entry to a single start marker. Check retained sections for collisions. |
| More than 12 words with no board activity | Break the idea into smaller visual steps, lengthen a meaningful drawing or cue the evidence being discussed. |
| Text crowds an object or the arrow crosses a word | Reposition the label or endpoint, shorten the wording, then retest the affected slug. |
| A graph appears correct but teaches the wrong relationship | Check the numerical scale and assumptions. Replace the default comparison with custom axes or a more appropriate model. |
| Atlas story missing or wrong topic | Compare the topic string in the source, data-check key and atlas export. Verify the module is registered. |
| Raw LaTeX, wrong glyphs or an illegible DNA strand | Check escaping, math delimiters, KaTeX loading and plain-sequence labels. Inspect both caption and board output. |
| Old voice or wrong sentence after an edit | Inspect the compiled part, text hash and recording version. Flag it for Umer. Never attach an unrelated clip to silence a warning. |
| Completion looks lost | Check the original course, slug and beat IDs and current index before changing any saved data. |

## 11. Handoff checklist

- [ ] The lesson matches the verified objective and required AP practice. Any exclusions and illustrative data are documented.
- [ ] A specific example connects neighboring lessons, and a separate problem tests transfer.
- [ ] The script sounds natural out loud. It explains cause and effect, reassures students appropriately and gives a concrete recovery step.
- [ ] Opening art and mechanism drawings are specific to the topic. The student can explain the drawing without hearing the audio.
- [ ] Stroke order, fills, curved arrows, delayed underlines and Korah’s pointing hand support the current spoken idea.
- [ ] Round Marker is confined to the board. KaTeX, captions, interface text and light question cards render correctly.
- [ ] At least three meaningful checks include one open response. Every distractor, hint, criterion and reveal has been reviewed.
- [ ] Compilation, course coverage, browser layout, mock Gemini routing and applicable voice checks pass. Record any untested cases.
- [ ] Existing progress identifiers, recordings, private configuration and the approved recording queue are preserved.
- [ ] Give Umer the topic list, source paths, direct preview routes, validation results, pronunciation notes, outstanding issues and a clear statement of which clips remain unrecorded.

**Done means a student can learn the lesson in captions today.** Umer can add the approved Gemini voice later without rewriting the science, redrawing the board or changing the assessment logic.
