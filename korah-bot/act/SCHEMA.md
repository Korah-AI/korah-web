# Data Format (SCHEMA)

The single reference for every file the ACT pipeline writes. `validate.py` enforces this page. Its allowed-value constants match the tables below exactly.

Paths are relative to `korah-bot/act/`.

## 1. Question files: `data/<section>/<source>.json`

One file per section and source, for example `data/reading/erross.json`. Each file is one JSON object with exactly three keys:

| Key | Type | Holds |
|---|---|---|
| `passages` | object | Maps each `set_id` to its passage text. A passage shared by several questions is stored once. Empty (`{}`) for Math |
| `set_info` | object | Maps each `set_id` to the details the source gives about that set (see section 4). Empty (`{}`) for Math |
| `questions` | array | The question objects (see section 3) |

Files are written with a 2-space indent and characters like é kept as they are, and they end with a newline.

## 2. Staging files: `raw/<source>/` and `raw/reworded/<source>/batch_NN/`

Staging files (scraper output, and each reworded batch) have the same three keys plus a fourth, `tables`:

| Key | Type | Holds |
|---|---|---|
| `tables` | object | Maps each `set_id` that has tables to a list of tables, in display order |

Each table:

| Field | Type | Holds |
|---|---|---|
| `caption` | string | The table's title |
| `columns` | array of strings | Column names, left to right |
| `rows` | array of arrays of strings | One array per row, one string per column. Numbers are stored as text exactly as displayed, for example `"352,000"` or `"0°"` |

Reworded questions are kept in one folder per batch, `raw/reworded/<source>/batch_NN/` (two digits: `batch_01`, `batch_02`, ...), each with its own section files and a `batch.json` listing its sets and standalone Math questions. `data/<section>/<source>.json` combines every batch in number order. A question ID may appear in only one batch.

`tables` never goes into `data/`. Each table is drawn as an SVG (section 7) and linked from the questions' `image` field. In staging files `difficulty` (and English, Reading and Science `topic`) may be null until labels are added. Math has no `set_info` key in staging files.

## 3. Question fields

| Field | Type | Required | Sections | Allowed values / notes |
|---|---|---|---|---|
| `id` | string | Yes | All | Unique across all files. Starts with the source prefix, for example `erross-E-L1-Q1` |
| `section` | string | Yes | All | See section 5. Must match the folder the file is in |
| `category` | string | Yes | All | ACT's reporting category for the section (section 5) |
| `topic` | string or null | Yes | All | Null, or a topic listed for the question's category (section 5) |
| `difficulty` | string | Yes | All | `easy`, `medium`, `hard`. Math: from the source. Other sections: from `labels/<source>.json` |
| `modeling` | boolean | Optional | Math only | `true` if a Modeling question in ACT's breakdown. Every Erross Math question has it |
| `variant_group` | string | Optional | Math only | The source's label for questions built on the same template |
| `set_id` | string or null | Yes | All | A key of `passages` and `set_info`; null for standalone questions (all Math) |
| `stem` | string | Yes | All | The reworded question text |
| `options` | array of strings | Yes | All | The answer choices. English questions that ask for the best version of part of the passage list `NO CHANGE` first, as on the ACT. English questions that ask for a replacement for a phrase quoted in the stem do not include `NO CHANGE` |
| `correct` | string | Yes | All | The text (not the letter) of the correct option. Matches exactly one entry in `options` |
| `explanation` | string or null | Yes | All | Null if the source has none |
| `source` | object | Yes | All | `{ "name": string, "url": string }` |
| `license_status` | string | Yes | All | `yes`, `no`, `undecided`. Only `yes` is allowed in `data/` |
| `image` | array of strings | Yes | All | Paths of the set's table SVGs (section 7). Empty if none |
| `background_knowledge` | boolean | Optional | Science only | `true` if the source marks the question as needing outside knowledge. Left out when the source has no value |

An optional field is left out, not set to null, when it does not apply.

## 4. `set_info` keys by section

A key is left out when the source has no value for it. Values are kept as the source gives them. The "Values seen" column lists what Erross uses; other sources may use others.

| Section | Key | Type | Values seen (Erross) |
|---|---|---|---|
| English | `title` | string | Any |
| English | `length` | string | `long`, `short` |
| English | `genre` | string | `informational`, `narrative`, `argumentative` |
| English | `writing_type` | string | `informational`, `narrative`, `argumentative` |
| English | `domain` | string | `SSC`, `NSC`, `HUM` |
| Reading | `title` | string | Any |
| Reading | `genre` | string | `literary`, `informational` |
| Reading | `format` | string | `single`, `paired`, `vqi` |
| Reading | `length` | string | Target word count, for example `"750"`, `"650"` |
| Science | `title` | string | Any |
| Science | `format` | string | `DR` (data representation), `RS` (research summaries), `CV` (conflicting viewpoints) |
| Science | `domain` | string | `life`, `earth`, `physics`, `chemistry` |
| Science | `engineering_design` | boolean | `true` where the source marks it; left out otherwise |

Math has no passage sets, so its `set_info` is empty.

## 5. Allowed values

### `section`

`english`, `math`, `reading`, `science`

### `category` and `topic`

ACT's full category names. A question's `topic` is null or one of the topics in its category's row.

| Section | Category | Topics |
|---|---|---|
| english | Production of Writing | Topic Development; Organization, Unity, and Cohesion |
| english | Knowledge of Language | (none: null) |
| english | Conventions of Standard English | Sentence Structure and Formation; Punctuation; Usage |
| math | Preparing for Higher Mathematics | Number and Quantity; Algebra; Functions; Geometry; Statistics and Probability |
| math | Integrating Essential Skills | (none: null) |
| reading | Key Ideas and Details | (none: null) |
| reading | Craft and Structure | (none: null) |
| reading | Integration of Knowledge and Ideas | (none: null) |
| science | Interpretation of Data | (none: null) |
| science | Scientific Investigation | (none: null) |
| science | Evaluating Scientific Arguments and Models with Evidence | (none: null) |

Notes:
- English topic names are the short forms of ACT's strand names ("Topic Development" for Topic Development in Terms of Purpose and Focus, "Usage" for Conventions of Usage, "Punctuation" for Conventions of Punctuation).
- "Evaluating Scientific Arguments and Models with Evidence" is ACT's current category name for the enhanced ACT, per ACT's FAQ. ACT's College and Career Readiness Standards still code this area EMI, so Science labels use standards such as `EMI 401`.

### `difficulty`

| Value | ACT score range |
|---|---|
| `easy` | 13–19 |
| `medium` | 20–27 |
| `hard` | 28–36 |

Score ranges apply to labeled questions (English, Reading, Science). Math difficulty comes from the source.

### `license_status`

| Value | Meaning | Allowed in `data/` |
|---|---|---|
| `yes` | The source audit says "ok to use" | Yes |
| `undecided` | The source audit says "needs review" | No |
| `no` | The source audit says "no" | No |

## 6. Labels file: `labels/<source>.json`

Labels for questions whose source gives no difficulty or topic, with the evidence behind each one. Contains no source text. Four top-level keys:

| Key | Type | Holds |
|---|---|---|
| `source` | string | The source's short name, for example `erross` |
| `rubric` | string | One line naming the rubric used for difficulty |
| `labels` | object | Maps each question ID to its label |
| `passage_complexity` | object | Maps each Reading `set_id` to its text complexity rating |

Only `difficulty` and `topic` are copied into `data/`. Every other field stays here.

### Each label

| Field | Type | Required | Holds |
|---|---|---|---|
| `difficulty` | string | Yes | `easy`, `medium`, `hard`. Must match `score_range` (table below) |
| `topic` | string or null | Yes | Same allowed values as the question's `topic` |
| `score_range` | string | Yes | The ACT score range of the standard used: `13-15`, `16-19`, `20-23`, `24-27`, `28-32` or `33-36` |
| `standard` | string | Yes | The ACT standard's code, for example `PUN 403` |
| `outside_knowledge_rule` | string | Optional (Science) | Which labeling rule applied to a question that needs outside knowledge |
| `category_review` | object | Optional | `{ "alternative": string or null, "reason": string }` for a question whose source category may be wrong. `alternative` is another category in the same section, or null only when no other category in that section fits |

### Score range to difficulty

| `score_range` | `difficulty` |
|---|---|
| `13-15`, `16-19` (13–19) | `easy` |
| `20-23`, `24-27` (20–27) | `medium` |
| `28-32`, `33-36` (28–36) | `hard` |

### Each `passage_complexity` entry

| Field | Type | Holds |
|---|---|---|
| `rating` | string | The final rating: `somewhat challenging`, `more challenging`, `complex` or `highly complex`. These are the four levels of ACT's text complexity rubric (`raw/labels_notes/act_text_complexity_rubric.txt`), which names them Somewhat Challenging, More Challenging, Complex and Highly Complex. They are stored in lowercase |
| `agent_a` | string | The first rater's rating (same allowed values) |
| `agent_b` | string | The second rater's rating (same allowed values) |
| `decided_by` | string | Who set the final rating: `agents` when both raters agreed, or the person who decided |
| `fk_grade` | number | Flesch-Kincaid grade level |
| `avg_sentence_length` | number | Words per sentence |
| `difficult_word_pct` | number | Percentage of words not on the Dale-Chall easy-word list |
| `word_count` | integer | Words in the passage |

## 7. Image paths

| | |
|---|---|
| Folder | `data/images/` |
| File name | `<source>-<set_id>-table-<n>.svg`, where `n` starts at 1 and follows the order of the set's `tables` list |
| Example | `data/images/erross-S-DR-SOLAR-table-1.svg` |
| In `image` | Written relative to `korah-bot/act/`, starting with `data/images/` |

Every question in a set lists all of that set's table SVGs. SVGs are redrawn from the table data in every batch folder each time `scripts/build/save_batch.py` runs.
