---
description: Turn a landscape 16:9 recording of a teammate explaining SAT math into a long-form paper-style video that visualizes what is said, with zooms on the key work
argument-hint: <video or audio path> [image paths] [edit notes]
allowed-tools: Bash, Read, Edit, Write, Glob, Grep
---

Make a new landscape lesson video from this input: `$ARGUMENTS`

If no audio or video path was given, ask for one and stop. The first path is the voice
track (mp4, mov, mp3, wav or m4a). Any image paths after it are assets to use. Everything
else is the user's edit notes. Notes override every default below.

This is the long-form, 16:9 sibling of `/sat-advice-video`. Same paper look, same virtual
camera, same sound, same render pipeline, but the canvas is landscape and the video runs for
minutes, not seconds. A teammate talks through SAT math (concepts, worked problems, tricks).
The picture visualizes everything he says as it is said: the problem, the equations, the
graphs, the steps, the mistakes. It zooms in on whatever is being worked on. It should feel
hand-edited, like a good explainer channel, not like a slideshow.

Reference material, all in `/Users/oscareuceda/Documents/korah-repos/korah-web/animations/`:

- `docs/y-intercept.md`: style spec, camera rules, sound levels, process, render gotchas
- `docs/parabola-b.md`: hand-made marks (highlighter, pen underline, circled answer)
- `docs/` for the advice video doc, if one exists, for pop-in vocabulary
- `y-intercept/` (`render.js`, `timeline.js`, `audio.js`): the pipeline to copy
- `korah-not-cooked/paper.js`: easing, `cut()` hand-cut edges, `rng`
- `sat-advice-ref/reference.mp4`: pacing reference (a new pop every 1 to 3 seconds)

## Phase 0: Read

1. Read `docs/y-intercept.md` and the "Hand-made marks" section of `docs/parabola-b.md`.
2. Read `y-intercept/render.js`, `timeline.js` and `audio.js` in full. They are 9:16
   (`W = 1080, H = 1920`, captions at `CAP_Y = 1470`). Find every hard-coded vertical-layout
   number before you change anything.
3. Look at every image the user gave (Read the files). Note size, background, content.

## The brief (standing)

- Audio is the teammate's file only. No re-recording, no TTS, no music unless asked.
  Mechanical SFX go under the voice at cuts and pops, 16 to 20 dB below the voice RMS, never
  clipping.
- If the input is video, use its audio. Do not show the speaker or the original picture
  unless the notes say so. Look at sampled frames first (1 frame per 10 to 15s plus every
  scene change). If he shares a screen, whiteboard or Desmos window, that footage may be
  reused as-is on the page (scaled, cropped, panned, blurred, never redrawn), like Desmos in
  `/sat-problem-video`. Say in the report what you reused.
- Visualize what is said, when it is said. Every idea gets a visual: a problem card, an
  equation written out, a graph, a number line, a diagram, a table, a labeled figure. Math is
  drawn in code, accurately (check values against the transcript and recompute, do not trust
  eyeballed numbers).
- Output **1920x1080, 30fps, H.264 + AAC**. Page `#e9e9e9` with grain, dust and creases.
  Yellow frame `#f4d56a`, scaled to about 14px. Spell the brand "Korah.ai". Everything is
  drawn in code except the user's images and any reused screen footage.
- Captions are the blue pill at the bottom, phrases of 3 to 6 words from the audio, one line,
  centered. Keep the caption row at about 88% of the height (y ~950) and keep active content
  above y ~900. No Reels-UI safe area needed in landscape, but keep a 60px margin from every
  edge.
- Long form: never leave the screen on one static composition for more than about 4 seconds.
  Over minutes the edit needs structure (see "Pacing a long video").

## Landscape layout

The page is wide, so use it:

- **Two-zone layouts.** Problem or equation on the left 55%, working or graph on the right
  45%, or the reverse. Move the camera between zones instead of stacking vertically.
- **Problem card** is a landscape paper card, larger type than the vertical version, at most
  about 60% of the width, left-aligned text in Times with answer choices in a 2x2 grid.
- **Working column.** Handwritten blue-pen steps (`#0a3e7a`) stack down a column, one line per
  spoken step, with the previous steps blurred or dimmed as the camera follows the newest.
- **Graphs and figures** are drawn on their own paper sheet (grid, axes, labeled points),
  built by the audio: curve draws as he describes it, points pop when he names them.
- Re-derive every coordinate, font size and camera `frame()` for 1920x1080. Do not just
  scale the vertical numbers.

## Visual vocabulary

Reuse everything in the advice command (paper cut-outs, sentence/problem cards, big words,
handwritten notes, lists and compares, stickers, hand marks) plus these math scenes. Mix
them; vary scale and angle.

- **Problem card.** The question reads in, with highlighter on the words he stresses and
  underline on the quantity being asked for.
- **Equation build.** Equations written step by step in blue pen. Terms he is acting on turn
  red on the spoken word; a term that moves, cancels or combines gets a hand-drawn arrow or
  a strike. Fractions, exponents and radicals are drawn properly.
- **Graph.** Axes and grid on paper, the curve drawing itself, intercepts/vertex/points
  popping with labels, a dashed guide line for the thing being read off.
- **Number line / table / diagram.** Built one piece per spoken item (tiles, ticks, rows).
- **Do / don't compare.** Two columns with a tick and an X, filled in per spoken item.
- **Trick or rule card.** A boxed rule (formula, mnemonic) that appears once and stays on
  the page's corner as a reference to point back to.
- **Common mistake.** The wrong step shown, struck in red pen, the right one written beside
  it.
- **Final answer.** Wide shot, the correct choice circled in one stroke, then the CTA caption.

## Talking sections (no specific problem)

Sometimes he gives general advice, explains what a section of the test covers, or tells a
story. There is no problem to show, so illustrate the idea with hand-drawn doodles on the
paper page. Same rule as everything else: something new every 2 to 4s, tied to the word
being said.

- **Style.** Marker or pen line work, slightly wobbly, round caps, drawn in code with the
  same stroke-reveal as the pen marks. Mostly blue pen (`#0a3e7a`) and black, with one or
  two accent colors per sheet (Korah yellow, red for mistakes, green for correct). Flat fills
  only if cut as paper stickers. Do not use emoji or clip-art.
- **Math symbols as icons.** `+ - x ÷ = < > √ π %`, fractions, exponents, a few digits, `x`
  and `y`, a parabola, a number line. Use them big and loose on the page when he talks about
  a topic by name ("algebra", "geometry", "word problems"), as section tags, or as stickers
  that pop on the spoken word. They are decoration here, so keep them hand-drawn and tilted,
  not typeset.
- **Concept doodles.** Turn each idea into a simple drawing: clock or stopwatch (timing),
  calendar (study plan), brain (thinking), lightbulb (tip), calculator, pencil, notebook,
  checklist, ladder or stairs (progress), arrow going up (score), warning triangle or red X
  (mistake), flag (goal), magnifier (reading closely), scissors (cut a wrong choice).
- **Diagrams.** Use mini diagrams for structure: a pie or bar for time split, a timeline for
  a study schedule, a flow of boxes and arrows for steps, a two-column do/don't, a mind-map
  with the keyword in the middle and spokes drawn as he lists points.
- **Keywords.** Pop the key phrase in big Marker Felt or Plus Jakarta Sans Bold, underline it
  by hand, then push it aside. A few per section, not every sentence.
- **Numbers he cites** ("35 questions", "70 minutes", "800") are drawn big as hand-written
  numerals with a doodle (a clock next to the time, a circled score).
- **Characters.** A simple stick figure or a doodled face can act out a point (confused,
  rushing, relaxed). Keep it to a few lines and use sparingly.
- **User images.** If the user supplied photos or screenshots, they still go on as paper
  cut-outs and the doodles surround them.
- Mix with the problem scenes. When he moves from advice into a worked problem, whip to a
  fresh sheet and switch to the math vocabulary above.

## Camera

Same virtual camera as the problem videos (quick eased pushes with a small overshoot,
selective blur on everything not in play, hard punch-in on the key term) plus:

- **Zoom on the thing in play.** Whenever he points at a term, a coefficient, a point on a
  graph or a line of working, push to 1.5 to 2.2x on it. Return to a wide shot when he
  summarizes or moves to the next idea. A full-page wide shot at least every 20 to 30s so
  the viewer keeps the layout in their head.
- **Follow the writing.** While a line is being written, the camera sits slightly ahead of
  the pen and drifts right as it goes.
- Handheld drift: a slow sine under 8 px so holds never look frozen.
- Cut on the beat of the speech. Prefer a whip or slide of the next element over a dissolve.
  Between sections, a clean whip-pan to a fresh sheet of paper.

## Pacing a long video

- Split the transcript into **sections** (intro/hook, concept, worked example 1, worked
  example 2, trick, recap, outro). Each section gets its own sheet or layout so the viewer
  can feel the structure. A small section title (Plus Jakarta Sans Bold, on a paper tag) can
  introduce each, only if the speaker names it.
- Within a section, something new lands every 2 to 4s: a mark, a term turning red, a pen
  stroke, a camera push, a sticker. Slow stretches (he thinks aloud, repeats himself) get a
  slow push and a small drift, not new clutter.
- Do not fill every second. A breath or a pause (>0.6s) is where the next element lands.
- Do not repeat the same effect more than three times in a row. Rotate through the vocabulary.

## User edit notes

Notes can come in any form: "show `graph.png` when he says 'the parabola opens up'", "zoom
hard on the 3x", "cut from 4:10 to 4:32", "end on `logo.png`", "he makes a mistake at 7:20,
show it struck".

- Match a note to a moment by quoted phrase or timestamp. Say which word timing you used if
  ambiguous.
- All supplied images must appear. If a note says where, follow it exactly; if not, place it
  where the transcript discusses what it shows and list the choice in the report.
- Never redraw or restyle a supplied image beyond placing, scaling, rotating, cropping to a
  cut edge, adding border, tape, shadow, and (only if asked) a mark on top. If one is too
  low-res for the scale you need, keep it smaller and tell the user.
- If a note conflicts with the audio or cannot be done, do the closest thing and say so in
  the report. Only stop to ask if a supplied file is missing or unreadable.
- Cuts: if told to remove a range, cut the narration and every layer together, and keep the
  audio crossfade under 40ms so there is no pop.

## Phase 1: Set up

1. Check `ffmpeg`/`ffprobe` and `animations/node_modules` (`npm install` in `animations/` if
   missing). Create a Python venv in the scratchpad with `mlx-whisper`.
2. Probe the input. Convert to the narration track:
   `ffmpeg -i <input> -vn -ac 2 -ar 48000 -c:a pcm_s16le assets/narration.wav`. If the peak
   is near 0 dBFS, trim the voice by about 1.5 dB.
3. If the input has video, make contact sheets (1 frame per 10 to 15s) and look at all of
   them. Decide what, if anything, is reusable screen footage.
4. Pick a short slug from the topic. Create `animations/<slug>/` with `assets/` and
   `assets/fonts/` (copy from `y-intercept/`), copy user images into
   `animations/<slug>/assets/img/` with original names, and copy `render.js`, `timeline.js`
   and `audio.js` from `y-intercept/`. Rename output paths to the slug. Set `W = 1920,
   H = 1080`. Remove the Desmos reader, `REG`, the problem card, table, choices and header
   code unless you are reusing them. Keep the paper/grain builders, `sheet()`, `group()`
   blur compositing, camera, caption, frame and the segmented export.
5. For minutes of video, keep memory in check: render in segments (the exporter already does
   this), build static sheets once and reuse their canvases, and drop canvases for sections
   that have finished.
6. `DURATION` comes from the narration length. Frame count is round(duration x 30).

## Phase 2: Analyze the audio

1. Transcribe with word timestamps (`whisper-small.en`). Math speech is error-prone:
   numbers, variables ("x squared" vs "x two"), operators, "negative" vs "minus", fractions.
   Cross-check doubtful passages with `base.en`, and for every number or equation check
   that it is mathematically consistent with the surrounding steps (for example, the answer
   he states must follow from the working he states). List real doubts for the user.
2. Split into sections, then into ideas (a statement, a step, a contrast, a rule, a tip).
   Write a beat sheet: time range, what is said, what is on screen, which user image or
   note applies, camera shot.
3. Put the beat sheet in `animations/docs/<slug>.md` as you go. It is the plan and the doc.
4. Mark pauses and breaths longer than 0.6s. The picture should land a new element there.
5. Math content must be exactly right on screen. Where he misspeaks or the transcript is
   ambiguous, draw what he means only if it is unambiguous; otherwise draw what he said and
   flag it in the report.

## Phase 3: Build

1. `timeline.js`: `CAPTIONS` (3 to 6 words, grouped by start word, end at the next phrase if
   the gap is under 0.7s, else 0.35s after the last word), `SCENES` (start, end, kind,
   props), `SHOTS` (camera) on the narration clock. For a long video, define scenes per
   section in separate arrays and concatenate them.
2. `render.js`: one draw function per scene kind actually used, in world units, drawn back to
   front with the camera transform. Blur groups are per element so the camera can defocus
   everything but the thing being discussed. Scenes overlap by about 0.3s.
3. Build small reusable math helpers where you use them more than once (write a fraction,
   draw axes with a grid, plot a function by sampling). Keep them in the slug folder.
4. User images are loaded once into canvases and drawn through the same paper-cut sheet
   helper as cards.
5. `audio.js`: keep the camera click/whirr cues. Add a paper slide per entrance, a soft
   thock when something lands, a pen scratch while writing, small wooden ticks for marks.
   Quieter and sparser than a problem video; if two effects land within 0.15s, keep one.

## Phase 4: Review and fix

1. Render stills at the start, middle and end of every scene and mid-move
   (`node <slug>/render.js --stills ... <scratchpad dir>`), tile into contact sheets and
   look. Check for cut-off text, captions covering content, blur too weak to read, images
   clipped by the frame, wrong or mis-typeset math, elements off-center, and holds with
   nothing happening.
2. For a long video, do a first pass at low resolution (for example 960x540, 15fps) to
   check timing and structure before the full-quality render.
3. Check every supplied image appears and every edit note was followed.
4. Measure SFX against the voice (16 to 20 dB under, no clipping).
5. Run the full render. Review the output as a 1fps contact sheet (every 2 to 5s for videos
   over 5 minutes) and 10fps strips around the busiest cuts. Check frame count, and that the
   audio offset against the narration is 0 by cross-correlation.
6. Fix anything visible and re-render before reporting.

## Phase 5: Deliver

1. Add `"render:<slug>": "node <slug>/render.js"` to `animations/package.json`.
2. Finish `animations/docs/<slug>.md`: input and transcript doubts, section list and beat
   sheet with final times, which user image went where, edit notes and how each was handled,
   new gotchas. Point to `y-intercept.md` for the shared style. If something applies to
   every future video (landscape layout rules, long-form memory), update `y-intercept.md`
   too.
3. Report: output path, duration and resolution, what was verified, where you placed
   unplaced images, notes that were adjusted, and anything doubtful in the transcript or
   the math. Ask the user to check the SFX levels by ear, since you cannot hear the mix.

Notes: `animations/` is tracked in git. Commit new slug work (code, assets, renders) along
with the rest of the change. Write review stills to the scratchpad rather than deleting
files in the project.
