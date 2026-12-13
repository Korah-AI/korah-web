# AP Biology Unit 1: Chemistry of Life

Curriculum inventory and status for the Unit 1 lessons. Connections between lessons are recorded in [LESSON-CONTINUITY.md](LESSON-CONTINUITY.md).

## Source

- AP Biology Course and Exam Description, the edition AP Central lists as updated for the 2025-26 school year: https://apcentral.collegeboard.org/media/pdf/ap-biology-course-and-exam-description.pdf (course page: https://apcentral.collegeboard.org/courses/ap-biology).
- Unit 1 has seven topics and an exam weighting of 8–11%.
- This edition uses codes such as `1.1.A` and `1.1.A.1`. The older `SYI-1.A` style no longer applies. Codes below are copied from the CED, none invented.
- Questions and explanations are original. Nothing is taken from AP Classroom.

## Lessons

| Topic | Slug | Objective | Skill | Beats / checks | Est. length |
| --- | --- | --- | --- | --- | --- |
| 1.1 Structure of Water and Hydrogen Bonding | `1-1-water-and-hydrogen-bonding` | 1.1.A | 2.A | 15 / 4 | ~10 min |
| 1.2 Elements of Life | `1-2-elements-of-life` | 1.2.A | 2.A | 13 / 4 | ~8 min |
| 1.3 Introduction to Macromolecules | `1-3-introduction-to-macromolecules` | 1.3.A | 2.A | 13 / 4 | ~8 min |
| 1.4 Carbohydrates | `1-4-carbohydrates` | 1.4.A | 1.A | 12 / 4 | ~8 min |
| 1.5 Lipids | `1-5-lipids` | 1.5.A | 6.E | 14 / 4 | ~9 min |
| 1.6 Nucleic Acids | `1-6-nucleic-acids` | 1.6.A | 2.A | 15 / 4 | ~9 min |
| 1.7 Proteins | `1-7-proteins` | 1.7.A | 6.E | 16 / 4 | ~9 min |

The 1.1 lesson was rewritten in place. Its slug and the check IDs `check-hbond`, `check-explain` and `check-heat` are unchanged, so saved progress still matches.

## Essential knowledge coverage

- **1.1.A.1.** Polarity from polar covalent bonds, and hydrogen bonds between and within molecules. Specific heat and pond temperature; heat of vaporization and the runner's sweating, plus the humid-day check.
- **1.1.A.2.** Cohesion, adhesion and surface tension: the water strider and the cattail's xylem.
- **1.2.A.1.** Atoms come from the environment, with C, H and O most common. S goes into proteins, P into phospholipids and nucleic acids, N into nucleic acids. Covered by the element table, the tracer check and the phosphate experiment. N in proteins is also shown, since every amino acid has an amine group.
- **1.3.A.1–2.** Hydrolysis puts H on one monomer and OH on the other; dehydration synthesis removes them; polymerization. Water counting (10 monomers make 9 waters) and the A–B diagram check.
- **1.4.A.** Monosaccharide monomers; linear vs branched polymers. Starch, glycogen and cellulose are the CED's illustrative examples. Glucose is drawn as a plain hexagon, following the exclusion of specific molecular structures.
- **1.5.A.** Nonpolar and hydrophobic; saturated vs unsaturated and kinks; more double bonds means more liquid. Fats store energy and insulate (beaver); steroids act as hormones; cholesterol stabilizes animal membranes; phospholipids form bilayers.
- **1.6.A.** A nucleotide is sugar, phosphate and base; five bases. 5′ phosphate and 3′ hydroxyl ends; nucleotides are added at the 3′ end by covalent bonds. Antiparallel double helix; A–T and C–G hydrogen-bond pairing; A–U in RNA. DNA vs RNA: sugar, T vs U, strand number. Nucleotides are drawn as shapes, following the exclusion.
- **1.7.A.** Peptide bond between the carboxyl of one amino acid and the amine of the next. Amino acid parts; R groups are nonpolar, polar or ionic. Primary structure is the sequence. Secondary is backbone hydrogen bonds forming the α-helix and β-pleated sheet. Tertiary is hydrogen bonds, hydrophobic and ionic interactions, and disulfide bridges. Quaternary is several polypeptides (hemoglobin). All four levels determine function. Amino acid side chains are not drawn, following the exclusion.

## Recurring examples

- **The pond** (1.1–1.7): surface tension, temperature stability, dissolved ions.
- **Duckweed:** its nutrient sources (1.2), building starch (1.3), waxy leaves (1.5), the phosphate-free growth experiment (1.2, revisited in 1.5 and 1.6), and its DNA (1.6).
- **The snail** eats duckweed and hydrolyses starch (1.3).
- **The runner:** sweating (1.1), glycogen (1.4), fat (1.5), hemoglobin and sickle cell (1.7).
- **The radioactive sulfur tracer** ends up in proteins (1.2) and returns as disulfide bridges (1.7).
- **Transfer cases:** fertilizer runoff and algal bloom (1.2), cows and termites digesting cellulose with microbes (1.4), beaver insulation and cold-water fish (1.5), the pond virus genome (1.6), and the enzyme R-group swap (1.7).

Experimental data in 1.2 is labelled on the board as "Illustrative data, not a real study".

## Status

All seven Unit 1 lessons are compiled and voiced. They contain 98 teaching segments, 20 multiple-choice checks and 8 written checks. The 186 local Korah recordings cover the teaching segments, 28 explanations and 60 hints. A separate set of 20 specific acknowledgements and a retry clip plays only after a correct choice. Regenerate with node encouragement.mjs --force after editing lesson-encouragement.js.

The sketchbook uses pond-art.cjs and biology-illustrations.cjs for diagrams, sketch-pen.js for lettering and sketch-guide.js with korah-motion.js for 12 animated poses. Select a diagram to pause and enlarge it. Top captions use lesson-captions.js to group 4–9 words at a time. Word timing is estimated from recording duration and pauses.

The app uses Gemini for student questions and written grading with optional spoken feedback. The standalone biology-preview/Unit-1.html includes explanations for self-review and runs offline.

## Validation results

Run from scripts/ap-lesson-build.

- `node check-layout.cjs` checks layout across 15 lessons.
- `node check-voice.mjs --unit-1` checks the recordings and 1,074 caption phrases.
- `node check-gemini-routing.mjs` uses simulated replies for questions and grading. Live Gemini responses remain unverified.
- Browser walkthroughs covered all 28 checks.

## Known issues and remaining work

- Lessons `2-1-subcellular-components`, `3-4-cellular-energy` and `6-3-transcription-and-rna-processing` use pre-2025 codes (SYI-1.D, ENE-1.H, IST-1.N) and old topic numbering. Check them against this CED before linking them from Unit 1.
- AP Calculus AB lessons have not been checked against the current Calculus CED.
- Units 2–8 are not written yet.
