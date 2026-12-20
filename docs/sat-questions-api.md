# SAT questions API

The SAT player uses three GET routes. With no dataset selector they use the
existing live College Board adapter. A named collection uses only its local,
validated questions. The November collection is registered as
`november-2026` and is unavailable until permission, independent review, the
question file and the source inventory are complete. The registry currently
contains no November questions.

## List questions

`GET /api/sat/q` accepts the following parameters.

| Parameter | Behavior |
| --- | --- |
| `dataset` | Omit or use `live` for the existing bank. Use `november-2026` for the fixed SAT collection. Unknown values return 400. |
| `sections` or `section` | Comma-separated `english` and `math`, or `any`. |
| `domains` or `domain` | Comma-separated domain names or codes, or `any`. |
| `skills` or `skill` | Comma-separated skill codes, or `any`. |
| `difficulties` or `difficulty` | Comma-separated `E`, `M` and `H`. |
| `limit` | Maximum number after filtering. Blank, `none`, `unlimited` and `max` mean no limit. |
| `assessment` | Live bank assessment, such as `SAT`, `PSAT/NMSQT` or `PSAT`. A fixed SAT collection rejects a different assessment. |
| `since` | Live bank creation-date cutoff in epoch milliseconds. Fixed collections ignore this parameter. |
| `questionIds` or `ids` | Comma-separated IDs. Explicit IDs bypass topic filters and the limit. |

For a fixed collection, every nonempty filter category must match. Values
within a category are alternatives. The adapter shuffles matching questions
and then applies the limit. A limit above the available count returns the
whole matching set. An unknown domain or skill produces no matches. Explicit
ID requests return matching questions once and include `missingIds` for
unknown IDs. The response includes `count`, `questions` and `batchSize`.
Ordinary list responses also include the requested filter fields.

The live bank returns up to 20 detailed questions followed by stubs. The
player loads stubs through `/api/sat/qi`. Fixed-collection questions are
already loaded and the batch size equals the returned count. When the player
uses personal history filters, it requests the full pool, applies those
filters locally, and then applies the limit.

## Question format and grading

Each fixed question has these fields.

| Field | Meaning |
| --- | --- |
| `id`, `detailKey` | The original source question ID, used for saved questions and analytics. Both values are equal. |
| `section`, `domain`, `skillCd`, `difficulty` | Catalog section, domain name, skill code and `E`, `M` or `H`. |
| `paragraph`, `stem`, `explanation` | HTML content. The paragraph may be empty. MathML, tables and figures use the existing question renderer. |
| `options` | MCQ choices as `{ "key": "A", "text": "..." }` objects. SPR questions have an empty array. |
| `type` | `mcq` or `spr`. |
| `correctAnswer`, `correctAnswers` | The first accepted answer and the complete accepted-answer list. For MCQs the answer is an option key. |
| `loaded` | `true` for a complete fixed question. |
| `sourceFile`, `sourceQuestionId`, `sourcePage`, `answerPage` | Source filename, original ID and one-based page references. |

The player compares MCQ keys. For SPR questions it compares numeric values
against every accepted answer, including equivalent fractions and decimals.
The shared grader also supports its existing rounding rules.

Use root-relative paths under `/sat/assets/datasets/<collection>/` for local
figures. Include meaningful alternative text. Preserve equations as MathML
and table relationships as HTML tables. The Vercel configuration includes
collection files and figures in function bundles.

## Retrieve one question

`GET /api/sat/qi?id=ID&dataset=november-2026` returns the same complete
question as the list route. An unknown ID in an available collection returns
404. Without a selector, published local IDs are resolved first for saved
questions, followed by the existing live lookup. Other live detail responses
retain their existing shape.

## Statistics

`GET /api/sat/s?dataset=november-2026` returns `success` and `data`. The
`data.stats` object and the corresponding fields on `data` include
`totalQuestions`, `domainBreakdown`, `domainBreakdownByDifficulty`,
`difficultyBreakdown`, `skillBreakdown` and `skillBreakdownByDifficulty`.
Difficulty buckets include `total`, `E`, `M` and `H`. Domain codes are `INI`,
`CAS`, `EOI`, `SEC`, `H`, `P`, `Q` and `S`. Counts come from the same
questions used by the list route. Live statistics retain their existing
assessment-specific cache. Fixed statistics are computed separately.

Unknown dataset values return 400. A registered collection awaiting rights,
review or valid files returns 503 on all three routes. Fixed requests never
fall back to live questions.

## Source and validation

The November collection refers to the Reading and Writing and Math PDFs
listed in the [source manifest](../korah-bot/api/_lib/sat-datasets/november-2026.manifest.json).
Sigma Prep compiled the PDFs and attributes the questions to College Board.
The manifest records file hashes and the expected counts. See the
[review and release instructions](sat-collection-review.md) before adding
source content.

Run from the repository root.

```sh
node scripts/validate-sat-dataset.mjs november-2026
node scripts/validate-sat-dataset.mjs november-2026 --source-dir /path/to/pdfs
node scripts/validate-sat-dataset.mjs november-2026 --source-dir /path/to/pdfs --sources-only
```

The second command also checks source-file hashes. The third checks that the
original PDFs can be read and match their recorded hashes without extracting
content or requiring publication approval. The app reads the normalized JSON
files in `korah-bot/api/_lib/sat-datasets/`, not the PDFs in Downloads. PDF
verification alone does not make the collection available to the player.
The validator exits with
status 1 when permission, review, files or question checks are incomplete.
Run the application tests from `korah-bot` with `node tests/run.js`.
