# Connected AP lessons

Each lesson should answer a question the previous lesson made worth asking. Write the pair together. Use the course's actual topic order and check the neighboring source files before editing. Keep the first lesson self-contained and give a student entering midway enough context to participate.

## How to connect two lessons

1. Choose a specific object, data set, quotation, diagram, or decision. Record the values, units, names, assumptions and result here. Distinguish a deliberately changed condition from a continuity error.
2. In the earlier lesson, teach the current objective fully. End with a question that the next topic can answer using the same evidence.
3. Open the next lesson by briefly rebuilding the example on its own board. Invite a prediction before naming the new concept. Give the familiar evidence a new job, such as turning a table into a graph or using a known mechanism to predict an experimental result.
4. Include a check that requires the student to make the connection. Reflect the link in the model answer, criteria or distractor feedback, and reveal. Also use a different case to test transfer.
5. Revisit the example in the recap. When a neighboring lesson is missing, record a proposed connection here and avoid implying students have completed unpublished work.
6. Compile both sources, inspect index order, and verify the next lesson link, spoken math, units, checks, and board layout. Keep published slugs and progress IDs stable. If a check changes meaning, consider how saved outcomes will be interpreted.

## Implemented connections

| Course and topics | Shared evidence | Question carried forward | What students do next |
| --- | --- | --- | --- |
| AP Biology 1.1 to 1.2 | A pond: water strider on the surface, slow warming, ice on top. 1.1 ends on water dissolving nitrate and phosphate ions. | Which atoms does a pond plant need, and where does it get them? | Duckweed takes H₂O, CO₂, NO₃⁻, PO₄³⁻ and SO₄²⁻ from the pond. Students trace each element to a macromolecule family, interpret a phosphate-free growth experiment (illustrative data), and transfer to fertilizer runoff and an algal bloom. |
| AP Biology 1.2 to 1.3 | Duckweed built from those atoms; a snail eats it. | How are big molecules built and broken? | Dehydration synthesis (duckweed builds starch) and hydrolysis (snail digests it). Count waters for n monomers. Transfer: a generic A–B hydrolysis. |
| AP Biology 1.3 to 1.4 | Glucose chains built by dehydration synthesis. | Why do starch, glycogen and cellulose differ when all are glucose? | Linear vs branched chains; the runner's glycogen releases glucose quickly from many ends; cellulose's straight chains hydrogen-bond into fibres. Check predicts the effect of fewer branches. |
| AP Biology 1.4 to 1.5 | The runner's stored energy; waxy duckweed leaves bead rain. | Which molecules store energy long term and repel water? | Fats, saturation and packing, steroids, cholesterol, phospholipid bilayers. Beaver insulation; cold-water fish transfer check (more unsaturated). 1.5 ends: the phosphate-free duckweed also lacks phosphate for DNA. |
| AP Biology 1.5 to 1.6 | The phosphate-free duckweed from 1.2 stops making new fronds. | What does DNA look like, and why does it need phosphorus? | Nucleotides, 5′/3′ ends, growth at 3′, antiparallel pairing (hydrogen bonds from 1.1), DNA vs RNA. Pond-virus base composition (A 24%, U 18%, G 30%, C 28%) tests RNA and single-strandedness. |
| AP Biology 1.6 to 1.7 | DNA spells out amino acid order; the radioactive sulfur from 1.2 ended up in proteins; the runner's oxygen transport. | How does one amino acid change alter a protein? | Amino acid parts, peptide bonds, R group classes, four levels of structure. Sulfur returns as disulfide bridges; hemoglobin shows quaternary structure; sickle cell (ionic R group → nonpolar) shows sequence → shape → function. |

## Planned connections

- Biology 1.7 to Unit 2. 1.7 ends: "All four families, organised into cells." Unit 2 should open on a duckweed cell and place each macromolecule family in its structures (membranes from 1.5, ribosomes making 1.7's proteins). The existing 2-1 lesson predates the 2025 CED and needs re-verification before it is linked.

## Narration

Korah is the approved working voice name. Compare delivery against ap-media/voice-auditions/Korah.wav. The local engine, saved MP3 builder and dynamic reply service are documented in [the Korah voice guide](../korah-voice/README.md). The audition includes hand edits, so generated delivery will vary.

## AP Calculus AB

Follow the [College Board course description](https://apcentral.collegeboard.org/media/pdf/ap-calculus-ab-and-bc-course-and-exam-description.pdf). Preserve the gaps at 6.11 through 6.13 and 7.5 for BC-only topics. The AB index has 81 lessons.

- Unit 1 introduces the cart at two seconds. Keep the left and right time intervals visible when moving from 1.1 to 1.2.
- Unit 2 returns to the cart. Connect the shrinking interval to the derivative definition.
- Unit 3 uses a radius-five circle for implicit differentiation. Save that constraint for 5.12.
- Unit 4 distinguishes position, velocity and acceleration. Carry the units forward when interpreting rates.
- Unit 5 revisits the cubic x³ − 3x for sign changes and concavity. Keep the river side unfenced between 5.10 and 5.11.
- Unit 6 moves from rectangles under x² on [0, 2] to exact accumulation. Contrast signed change with distance in Unit 8.
- Unit 7 keeps the surroundings at 20 degrees. Return to the cooling model when solving for temperature from an initial condition.
- Unit 8 carries slice dimensions from area into volume. When moving from disks to washers, measure both radii from the axis of rotation.

Compile with `node scripts/ap-lesson-build/compile.cjs ap-calculus-ab`. Check with `node scripts/ap-lesson-build/check-layout.cjs ap-calculus-ab`. Leave caption timing estimated until Umer requests the Korah recording pass.
