# Spec: ACT Question Data Pipeline

Repo: Korah-AI/korah-web
Location: `korah-bot/act/`

## 1. Overview

Build a pipeline that collects ACT practice questions from approved online sources, rewords them, and stores them as validated JSON for the ACT study section. The pipeline runs in stages:

1. **Audit** sources and record their use rules.
2. **Download** originals from approved sources to `raw/` (gitignored).
3. **Extract** questions with one scraper per source. Extracted questions are saved to `raw/<source>/` (gitignored) until every later step is done.
4. **Remove duplicates.** When the same question appears in more than one source, one copy is kept.
5. **Label** each question with a difficulty (where the source has none) and, for English, an ACT topic.
6. **Reword** each question.
7. **Save** to `data/<section>/*.json`.
8. **Validate** every file with `validate.py`.

Only reworded questions are committed. Raw downloads and unreworded text are never committed.

## 2. Directory Structure

```
korah-bot/act/
├── README.md              how to run each scraper
├── SCHEMA.md              field definitions and allowed values
├── spec.md                this document
├── diagnosis_note.md      problem statement and scope
├── validate.py            checks every JSON file against the schema
├── sources/
│   └── source_audit.csv   the source list with use rules
├── scripts/
│   ├── checks/            reusable checks (for example check_rewording.py)
│   ├── readability/       passage readability measures
│   └── build/             table SVGs and saving batches to data/
├── scrapers/
│   ├── base.py            shared helpers used by every scraper
│   └── scrape_<source>.py one extraction script per source
├── raw/                   downloaded originals (gitignored)
├── labels/
│   └── <source>.json      labels and their evidence, by question ID
├── data/
│   ├── english/           final reworded questions, one file per source (<source>.json)
│   ├── math/
│   ├── reading/
│   ├── science/
│   └── images/            figures and tables referenced by questions
└── docs/
    └── writeup.md         what was hard
```

**Purpose of each location:**

| Path | Why it exists |
|---|---|
| `README.md` | Gives anyone the exact command to run each scraper and where its output goes |
| `SCHEMA.md` | Single reference for every field, its type, and its allowed values, so scrapers and the validator agree |
| `spec.md`, `diagnosis_note.md` | Record what was planned and why; attached to the PR for review |
| `validate.py` | Enforces the schema across every file so bad data is caught before commit |
| `sources/` | Keeps the audit separate from question data, so provenance and license status are reviewable on their own |
| `scripts/` | Holds reusable tools that are not scrapers, grouped by purpose, so each step can be rerun for future sources and batches |
| `scrapers/base.py` | Holds code shared by all scrapers so it is written and fixed once |
| `scrapers/scrape_<source>.py` | One file per source, so each can be tested, reviewed, and committed independently |
| `raw/` | Holds downloaded originals during extraction. Gitignored because the repo is public and the originals are third-party copyrighted material |
| `labels/` | Holds labels added after extraction, keyed by question ID, with the evidence behind each one. Kept outside `raw/` so the labels are committed, reviewable, and not overwritten when a scraper reruns. Only `difficulty` and `topic` are merged into the questions when they are saved to `data/` |
| `data/<section>/` | Final output, split by section so the site can load or filter one section at a time |
| `data/images/` | Keeps figure and table files out of the JSON, referenced by path |
| `docs/writeup.md` | The write-up deliverable covering what was hard |

## 3. Part 1: Source Audit

**Output:** `sources/source_audit.csv`, with at least 15 sources. The list can grow as the work progresses.

**Starting sources:**
- Official ACT free forms: https://www.act.org/freetestprep (terms: https://www.act.org/content/act/en/terms-of-use.html)
- https://github.com/Erross/ACT-Exam-Practice (MIT license declared in `package.json`)
- https://github.com/Samkarya/online-exam-questions (non-commercial license; check for ACT files)

**Candidate sources to audit (format and sections are as listed on each site and are verified during the audit):**

| # | Source | URL | Likely format | Sections |
|---|---|---|---|---|
| 4 | ACT official practice test 2 form | https://www.act.org/content/dam/act/unsecured/documents/ACT-Test-Prep-ACT-Practice-Test-2-Form.pdf | PDF | All four |
| 5 | ACT "Preparing for the ACT" booklet | https://www.act.org/content/dam/act/unsecured/documents/Preparing-for-the-ACT.pdf | PDF | All four |
| 6 | ACT official sample questions | https://www.act.org/content/act/en/new-act-options/online-testing/sample-questions.html | HTML / interactive | All four |
| 7 | ACT Question of the Day and QuizMe | https://www.act.org/qotd | HTML / interactive | All four |
| 8 | The Princeton Review ACT practice questions | https://www.princetonreview.com/college-advice/act-practice-questions | HTML | Math, Reading, Science |
| 9 | Magoosh free ACT practice test | https://magoosh.com/act/act-practice-test/ | PDF (email-gated) and online | All four |
| 10 | Mometrix free ACT practice tests | https://www.mometrix.com/academy/act-practice-test/ | Interactive | All four |
| 11 | Varsity Tutors ACT practice (per subject) | https://www.varsitytutors.com/practice/subjects/act-math/practice | HTML / interactive (free account for some features) | All four |
| 12 | Union Test Prep ACT practice tests | https://uniontestprep.com/act/practice-test | Interactive (free account) | All four |
| 13 | Peterson's free sample ACT questions | https://petersons.com/blog/?p=82 | HTML | All four |
| 14 | Entrenau free ACT practice (labels easy, medium, hard per topic) | https://entrenau.com/us/act/simulacros | Interactive | To verify |
| 15 | UWorld free ACT practice test | https://collegeprep.uworld.com/blog/benefits-of-taking-sat-practice-test/ | PDF (with answers and explanations) | To verify |

**Columns:**

| Column | Content |
|---|---|
| `url` | Source URL |
| `format` | PDF, HTML, JSON, or interactive |
| `sections` | Which of English, Math, Reading, Science the source covers |
| `question_count` | Rough count, verified by opening the source rather than estimated |
| `terms_text` | Terms of use copied from the site |
| `terms_url` | Link to the page the terms were copied from |
| `scrapability` | static HTML, needs JS, scanned PDF, or text PDF |
| `status` | `ok to use`, `needs review`, or `no` |

**Rules:**
- Terms of use are read and recorded for every source before any scraping.
- Sources marked `no` are never downloaded or scraped.
- Sources with unclear terms are marked `needs review` and reported to Oscar. They are not scraped until cleared.
- Part 1 is submitted for mentor review before Part 2 begins.

## 4. Part 2: Scrapers

**One script per approved source:** `scrapers/scrape_<source>.py`.

**Shared code in `base.py`:**
- Question ID generation
- Schema field construction with defaults
- Writing JSON to the correct section file
- Saving image files and returning their paths
- Logging and error handling

Each scraper imports from `base.py` and contains only the extraction logic for its source. `base.py` is tested against the Erross scraper, and remaining scrapers are adapted from it for each source's format.

**Tool selection by format:**

| Source type | Tool |
|---|---|
| Static HTML | `requests` + BeautifulSoup (BeautifulSoup parses HTML; `requests` downloads it) |
| Text PDF | `pdfplumber` |
| Scanned PDF | OCR (for example `pytesseract`) |
| Page that loads content with JavaScript, or interactive | Playwright (controls a real browser) |
| JSON file or API | `requests` + the built-in `json` module |

The best tool for each format is confirmed by testing before the scrapers are built, and any additional useful libraries are evaluated at that point.

**Accuracy checks per scraper:**
- **Count check:** the extracted question count matches the count in the source.
- **Spot check:** 5 to 10 randomly chosen questions are compared against the original by hand: stem, every option, passage, and answer. Random selection is used because errors cluster at page breaks.
- **Answer key check:** for sources with a separate answer key, each `correct` text matches the key's letter.
- **Empty and odd values check:** `validate.py` flags missing options, fewer options than expected, empty stems, and garbled characters.
- **Edge case check:** each scraper is first run on its hardest page (a table, a multi-column layout, or a passage that spans pages).
- **Re-run check:** each scraper is run twice and the output compared, to confirm identical results.
- Tables and figures are captured or flagged.

**Documentation:** `README.md` lists the exact command to run each scraper and the output location.

## 5. Part 3: Schema and Storage

**File format:** Each JSON file in `data/` contains one object with three keys: `passages`, `set_info` and `questions`. Staging files in `raw/<source>/` also carry a fourth key, `tables`, described under Tables below. `questions` is an array of question objects. `set_info` maps each `set_id` to the details a source gives about that set (for example `title`, `genre`, `length`, `format`, `domain`, `writing_type`, and `engineering_design`), so the details are kept even where the site does not use them. A key is left out when the source has no value for it. `passages` maps each `set_id` to its passage text, so a passage shared by several questions is stored once. This is a deliberate design choice: each passage appears a single time, and questions reference it by `set_id`, which avoids duplicated text and keeps files smaller.

```json
{
  "passages": {
    "reading_set_001": "…reworded passage text…"
  },
  "questions": [
    { "id": "…", "section": "reading", "set_id": "reading_set_001", "…": "…" }
  ]
}
```

**Question fields:**

| Field | Type | Notes |
|---|---|---|
| `id` | string | Unique across all files. Starts with a source prefix, for example `erross-E-L1-Q1`, so IDs cannot collide when sources are combined and each question shows where it came from |
| `section` | string | `english`, `math`, `reading`, or `science` |
| `category` | string | ACT's reporting category, using ACT's full name (for example "Production of Writing" or "Key Ideas and Details"). Allowed values listed in `SCHEMA.md` |
| `topic` | string or null | ACT's topic name where ACT defines one for the category (for example "Algebra" or "Punctuation"); null where it does not. Allowed values listed in `SCHEMA.md` |
| `difficulty` | string | `easy`, `medium`, or `hard`. Taken from the source's own label. Where a source has none, the label is recorded in `labels/<source>.json` and assigned using ACT's published College and Career Readiness Standards score ranges as the rubric: 13–19 is `easy`, 20–27 is `medium`, and 28–36 is `hard`. A sample of English labels was reviewed by hand. These labels are a starting point: difficulty is recalibrated from student response data, so it reflects how a wide range of students actually perform. Null in staging files until labels are added. Every question in `data/` has a value |
| `modeling` | boolean | Math only. `true` if the question is a Modeling question in ACT's breakdown, `false` if not. Omitted for the other sections |
| `set_id` | string or null | Links a question to an entry in `passages`; null for standalone questions |
| `stem` | string | The reworded question text |
| `options` | array of strings | Answer choices |
| `correct` | string | The text of the correct option, not a letter, so options can be shuffled. Must exactly match one entry in `options` |
| `explanation` | string or null | Reworded explanation; null if the source has none |
| `source` | object | `{ "name": …, "url": … }` |
| `license_status` | string | `yes`, `no`, or `undecided`. Copied from the audit's `status`: `ok to use` is `yes`, `needs review` is `undecided`, and `no` is `no`. Only `yes` questions are saved to `data/` and published |
| `image` | array of strings | Paths under `data/images/` for figures and tables; empty if none |
| `variant_group` | string | Optional. Math only. The source's label for questions built on the same template. Omitted when the source has none |
| `background_knowledge` | boolean | Optional. Science only. `true` if the source marks the question as needing outside knowledge. Omitted when the source has no value |

`SCHEMA.md` documents every field, its type, and its allowed values. The category and topic lists are defined there before extraction begins, so the site's filters have a fixed vocabulary.

**Labels file:** `labels/<source>.json` holds the labels for questions whose source has no difficulty or topic. It contains no source text.

| Key | Contents |
|---|---|
| `source` | The source name, for example `erross` |
| `rubric` | A one-line summary of the labeling rubric, including the score-range-to-difficulty mapping |
| `labels` | Maps each question ID to `difficulty`, `topic`, `score_range` (the ACT score range used), and `standard` (the code of the ACT standard the label is based on). Optional per question: `outside_knowledge_rule` for Science questions that need outside knowledge, recording which labeling rule applied; `category_review` for questions whose source category may be wrong, recording an `alternative` category (or null when no other category in that section fits) and a `reason`, until the category is confirmed with a mentor |
| `passage_complexity` | Maps each Reading `set_id` to its ACT text complexity rating, the ratings from two independent raters, who made the final decision, and the passage's readability measures (grade level, average sentence length, percentage of difficult words, word count). Reading difficulty depends on these ratings |

**Tables:** During extraction and rewording, each table is kept as structured data (caption, columns, and rows) in a `tables` map in the staging file, keyed by `set_id`. After rewording, each table is rendered as an SVG file in `data/images/`, and the SVG path is listed in the `image` field of every question in that set. Rendering after rewording keeps the table consistent with any reworded numbers.

## 6. Part 4: Rewording

- An agent rewords every question stem, option set, passage, and explanation before it is saved. The output is cross-referenced against the original.
- Every question is reworded at least somewhat. The wording of its stem, options, passage, and explanation differs from the original.
- Rewording can change the subject, verbs, and situation, and use different numbers where applicable. The type of material, the skill tested, and the difficulty level stay the same.
- Reworded passages stay within the source passage's length.
- Rewording must not change the correct answer. For math and science, numbers and data are re-solved after rewording.

## 7. Validation

`validate.py` runs over every file in `data/` and checks:
- Valid JSON
- All required fields present, with correct types
- `section` matches the folder, and matches an allowed value
- `difficulty` is `easy`, `medium`, or `hard`; `category` is from its allowed list; `topic` is from its allowed list or null
- `modeling`, where present, is `true` or `false`
- `id` is unique across all files
- `correct` matches exactly one entry in `options`
- Every non-null `set_id` exists in `passages`
- Every `image` path points to an existing file
- `license_status` is `yes`, `no`, or `undecided`. Only `yes` is allowed in `data/`. A question with `no` or `undecided` fails validation, so it cannot be committed or published

It exits with a failure code and prints each error, so it can be run before every commit.

## 8. Edge Cases

- Questions that share a passage or data set (stored once, linked by `set_id`)
- Tables and figures, including those only available as images
- Answer keys on a separate page or file from the questions
- Duplicate questions across sources (one copy is kept; the rest are removed)
- Multi-column PDF layouts and page-break splits
- Scanned PDFs where OCR output has errors
- Questions with answer choices that are letters, numbers, or expressions

## 9. Process

- Work is done on a dedicated feature branch, with one commit per sub-feature.
- Each scraper is tested against its source before the next is started.
- `README.md`, `SCHEMA.md`, and `docs/writeup.md` are written as the work progresses.
- The first batch is 100 validated questions covering all four sections.

## 10. Deliverables

1. Source audit with use rules
2. Scrapers and a README showing how to run each one
3. `SCHEMA.md` and `validate.py`
4. At least 100 validated, reworded questions across all four sections
5. Short write-up covering what was hard (scanned PDFs, tables, images, passages)
