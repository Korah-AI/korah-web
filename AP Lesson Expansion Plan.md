# Korah AP lesson expansion plan

This is a proposed production backlog. No new lessons or generation jobs have been started by this plan.

## Scope and sequencing

The website lists 11 courses in korah-bot/ap/js/mcq-bank.js. The three existing lesson courses have 232 voiced lessons. Preserve their URLs, saved progress and audio. The remaining eight courses account for 53 catalog units or periods. Each row below is a proposed teaching anchor for a unit. Each unit still requires a complete topic map and individual storyboards.

1. Start with Precalculus and Physics 1. Test graphing, motion, equations and synchronized narration together.
2. Start Environmental Science alongside Physics C Mechanics. Reuse tested drawing tools and data displays, with original examples at the appropriate mathematical level.
3. Build Physics 2 and Psychology. Review fields, optical rays and experimental reasoning independently.
4. Build U.S. Government and U.S. History. Start source collection during wave one. Share citation tools, keep course objectives distinct.

## Workflow for every course

- **Map.** Verify the current official course and exam description against the site. Save edition, URL, access date, unit and topic IDs, objectives, skills, exclusions and an independent coverage check. Keep Physics 2 numbered 9–15. The site currently lists Precalculus 1–3. Track Unit 4 separately as optional enrichment. Resolve discrepancies before assigning lesson totals.
- **Pilot.** Produce the first two adjacent topics and one visually demanding topic. Compare opening, middle and finished frames with Biology 1.1 and a relevant second scene. Review an actual audio sample before scaling. Record findings and correct the underlying authoring tools.
- **Write.** Follow [AP Lesson Creation](AP%20Lesson%20Creation.md). For each topic record a measurable goal, misconception, evidence carried from the preceding topic, hook, explanation, two worked examples with changed conditions, two four-option checks, open response and next connection. Require at least 11 beats. Review exceptions below 300 spoken words. Give specific reassurance, explain each distractor and include a retry hint, acceptable alternatives and scoring criteria.
- **Illustrate.** Create at least two original topic-specific scenes per lesson, each drawn in three or more timed stages. Use the faint light-mode dot grid, Round Marker board lettering, KaTeX math, regular interface and caption fonts, light assessment panels, curved arrows, delayed underlines and pixel Korah pointing with a hand. Keep captions to 4–9 words where phrasing allows. Check labels, motion, units, provenance and legibility. Avoid answer leakage.
- **Review.** A separate reviewer solves questions blind, verifies evidence, flags ambiguity and checks alternate answers. Cite primary sources and record reuse rights. Label simulations and illustrative data. Use course-specific reasoning tasks alongside the common checks.
- **Integrate.** Register the course in lesson-format.js and check catalog, routing, progress, local preview, compiler and Gemini context. Extend course-specific validation to every new course. Preserve existing scripts and audio when rebuilding. Run compilation, layout checks, and playback and routing tests. Verify desktop, phone, both themes, reduced motion, replay, resume, wrong-to-right retry and open grading. Test signed-in access before release.
- **Record.** After script review, preview the exact queue and confirm that only approved scripts enter it. The current guided-queue.mjs scans every course index. Add unit filtering or a staging directory before parallel authoring. Use the local Guided Soft worker and incremental publisher. Keep scheduled Gemini recording paused. Use Gemini for dynamic explanations and grading. Verify pronunciation of symbols, names, years and units, caption alignment, breathing and transitions. Check every file and listen to tricky terms plus representative samples from each unit. Track changes to spoken text and pronunciation settings to prevent stale cache reuse.
- **Release.** Keep separate statuses for content, art, assessment, player, audio and release. Save a review log, screenshots, audio samples and rollback copy for each unit. Fix blockers, retest, then release approved units separately. Keep drafts out of the public catalog. Recheck existing courses after shared changes.

## Staffing and estimates

Assign separate owners for curriculum and scripts, illustration and animation, independent review, and integration and audio. Only one owner edits shared player code or publishes at a time. Parallelize authoring and CPU checks with a single local GPU renderer. Queue the next approved unit during review of the next draft.

After pilots, estimate remaining effort from reviewed topics per day by subject, revision rate, unique clips and observed rendering time. The first 232 lessons averaged about 21 unique recordings each. Use roughly 5 GPU hours per 1,000 clips as an initial allowance, then replace with measured timings. This excludes writing, review, corrections and deployment.

## Unit backlog

### AP Precalculus

- [ ] **Unit 1 · Polynomial and Rational Functions** — Track a delivery company’s average cost curve. Derive the asymptote and explain which inputs are impossible.
- [ ] **Unit 2 · Exponential and Logarithmic Functions** — Compare two savings plans in a table and graph. Use logarithms to find when one overtakes the other.
- [ ] **Unit 3 · Trigonometric and Polar Functions** — Follow a Ferris wheel seat. Connect height, phase and period to the unit circle, then distinguish polar position from height.

### AP Physics 1

- [ ] **Unit 1 · Kinematics** — Animate a cart reversing direction. Synchronize position and velocity graphs and distinguish speed from signed velocity.
- [ ] **Unit 2 · Force and Translational Dynamics** — Move the cart onto a ramp. Isolate the cart, resolve weight and check the measured acceleration.
- [ ] **Unit 3 · Work, Energy, and Power** — Add friction. Compare gravitational energy lost with kinetic energy gained and thermal transfer.
- [ ] **Unit 4 · Linear Momentum** — Collide two carts. Align force-time areas with each cart’s momentum change.
- [ ] **Unit 5 · Torque and Rotational Dynamics** — Move masses along a beam. Draw perpendicular lever arms and predict the rotation.
- [ ] **Unit 6 · Energy and Momentum of Rotating Systems** — Roll a hoop and disk down the same ramp. Compare rotational and translational energy.
- [ ] **Unit 7 · Oscillations** — Attach the cart to a spring. Track equilibrium, turning points and restoring force.
- [ ] **Unit 8 · Fluids** — Submerge a block on a scale. Compare displaced fluid with the change in apparent weight.

### AP Environmental Science

- [ ] **Unit 1 · The Living World: Ecosystems** — Trace energy through a wetland food web and distinguish energy flow from nutrient cycling.
- [ ] **Unit 2 · The Living World: Biodiversity** — Fragment the wetland. Compare species richness and evenness before and after.
- [ ] **Unit 3 · Populations** — Graph population counts against resource limits. Explain an overshoot.
- [ ] **Unit 4 · Earth Systems and Resources** — Cut through the watershed to connect soil layers with infiltration and runoff.
- [ ] **Unit 5 · Land and Water Use** — Compare farm runoff before and after a buffer strip, holding rainfall constant.
- [ ] **Unit 6 · Energy Resources and Consumption** — Compare electricity sources at equal output. Calculate fuel demand and land use.
- [ ] **Unit 7 · Atmospheric Pollution** — Draw an inversion trapping pollutants over a valley and interpret a monitoring record.
- [ ] **Unit 8 · Aquatic and Terrestrial Pollution** — Trace fertilizer to an algal bloom and falling dissolved oxygen. Identify the role of decomposers.
- [ ] **Unit 9 · Global Change** — Compare measured shoreline changes with projected sea levels and label uncertainty.

### AP Physics C: Mechanics

- [ ] **Unit 1 · Kinematics** — Derive velocity and acceleration from a cart’s position function, then recover displacement by integration.
- [ ] **Unit 2 · Force and Translational Dynamics** — Model velocity-dependent drag. Check the initial acceleration and limiting speed.
- [ ] **Unit 3 · Work, Energy, and Power** — Integrate a variable force and compare work with a measured change in kinetic energy.
- [ ] **Unit 4 · Linear Momentum** — Integrate a collision pulse. Compare center-of-mass motion before and after impact.
- [ ] **Unit 5 · Torque and Rotational Dynamics** — Build a rod from thin slices, integrate its rotational inertia and change the pivot.
- [ ] **Unit 6 · Energy and Momentum of Rotating Systems** — Analyze a rotating system with changing inertia. Check external torque and energy separately.
- [ ] **Unit 7 · Oscillations** — Derive the oscillator equation and fit the initial conditions to measured motion.

### AP Physics 2

- [ ] **Unit 9 · Thermodynamics** — Trace a piston cycle on a pressure-volume diagram. Declare the work sign convention.
- [ ] **Unit 10 · Electric Force, Field, and Potential** — Move a test charge across equipotentials. Separate field direction from potential change.
- [ ] **Unit 11 · Electric Circuits** — Predict branch currents and draw measured voltage changes around a closed loop.
- [ ] **Unit 12 · Magnetism and Electromagnetism** — Move a magnet through a coil. Reverse motion and predict the induced current.
- [ ] **Unit 13 · Geometric Optics** — Trace principal rays through a lens and compare with the measured image distance.
- [ ] **Unit 14 · Waves, Sound, and Physical Optics** — Change slit spacing and predict fringe separation using path differences.
- [ ] **Unit 15 · Modern Physics** — Vary light frequency and intensity separately in a photoelectric experiment.

### AP Psychology

- [ ] **Unit 1 · Biological Bases of Behavior** — Follow a sensory signal across a synapse. Distinguish neural signaling from a behavioral observation.
- [ ] **Unit 2 · Cognition** — Compare recall after two study strategies. Identify a confound and improve the design.
- [ ] **Unit 3 · Development and Learning** — Trace a learned response through acquisition and extinction. Test transfer to a new stimulus.
- [ ] **Unit 4 · Social Psychology and Personality** — Change group unanimity in a fictional experiment and distinguish conformity from compliance.
- [ ] **Unit 5 · Mental and Physical Health** — Compare evidence for two interventions using anonymized study summaries. Separate group outcomes from individual diagnosis.

### AP U.S. Government and Politics

- [ ] **Unit 1 · Foundations of American Democracy** — Compare two founding arguments over factions. Connect textual evidence to a proposed institutional safeguard.
- [ ] **Unit 2 · Interactions Among Branches of Government** — Follow a disputed bill through committees, veto and override. Distinguish formal authority from influence.
- [ ] **Unit 3 · Civil Liberties and Civil Rights** — Map facts, constitutional question, holding and reasoning in a required case. Change one fact and defend an analogy.
- [ ] **Unit 4 · American Political Ideologies and Beliefs** — Compare polls with different sampling frames. Explain what the margin of error omits.
- [ ] **Unit 5 · Political Participation** — Compare turnout using two denominators and defend a claim about participation.

### AP U.S. History

- [ ] **Period 1: 1491–1607** — Map distinct Indigenous trade networks and environmental adaptations before contact. Source the map.
- [ ] **Period 2: 1607–1754** — Compare two colonial regions using labor records and a geographic constraint.
- [ ] **Period 3: 1754–1800** — Pair a political pamphlet with a competing account. Explain a shift in support for independence.
- [ ] **Period 4: 1800–1848** — Connect canal routes to market prices and compare regional effects.
- [ ] **Period 5: 1844–1877** — Layer territorial changes over a timeline of slavery debates. Distinguish triggers from long-term causes.
- [ ] **Period 6: 1865–1898** — Compare an industrial wage record with a worker account. Explain audience and limits.
- [ ] **Period 7: 1890–1945** — Contrast two responses to economic crisis using a chart and a primary document.
- [ ] **Period 8: 1945–1980** — Pair a civil rights campaign timeline with court decisions and local evidence. Evaluate causation.
- [ ] **Period 9: 1980–Present** — Compare demographic data and political arguments across decades. Defend a continuity-and-change thesis.

