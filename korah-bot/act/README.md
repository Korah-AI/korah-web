# ACT Question Data

This folder turns free ACT practice questions from outside sources into reworded, labeled questions the site can use. Each source is scraped, labeled with ACT difficulty and topics, reworded, checked, and saved to `data/` as JSON, with tables drawn as SVG images.

Run every command from `korah-bot/act/`.

## Setup

- **Python 3** (built and tested with Python 3.15). The scripts use only the standard library.
- **Node 22 or newer**, needed only for the Erross scraper's export step.
- **textstat**, needed only for the readability script: `pip install textstat`

## Pipeline

| Step | How | Output |
|---|---|---|
| 1. Scrape a source | `python3 scrapers/scrape_erross.py` (clones the source repo on the first run, then exports and reshapes it) | `raw/erross/<section>.json` |
| 2. Label difficulty and topic | Done by an agent, then reviewed by a person. See `spec.md` section 5, "Labels file" | `labels/erross.json` |
| 3. Reword a batch | Done by an agent, then reviewed by a person. See `spec.md` section 6 | `raw/reworded/erross/batch_NN/<section>.json`, with the batch list in `batch.json` |
| 4. Check the rewording | `python3 scripts/checks/check_rewording.py erross batch_NN` (checks one batch) | Printed report: counts, unchanged fields, answers, copied text, tables |
| 5. Measure Reading readability | `python3 scripts/readability/passage_readability.py raw/reworded/erross/batch_NN/reading.json` | Printed table of grade level, sentence length, difficult words and word count |
| 6. Save the batches | `python3 scripts/build/save_batch.py erross` (combines every batch, redraws the table SVGs, then merges the labels, in one step) | `data/<section>/erross.json` and `data/images/*.svg` |
| 7. Validate | `python3 validate.py` | Each error on its own line, then a summary like `104 questions checked, 0 errors`. Exits with code 1 if there are errors |

Each round of rewording goes in its own folder, `raw/reworded/<source>/batch_NN/` (`batch_01`, `batch_02`, ...), so a new batch adds to the earlier ones instead of replacing them. `save_batch.py` combines every batch folder in number order into one `data/` file per section, and stops if a question ID is in two batches.

Run `validate.py` before every commit. If a file's top-level keys are wrong, the validator skips that file's questions until the keys are fixed, so rerun it after fixing them.

## What's not in git

`raw/` is gitignored. It holds the downloaded originals and the reworded batches, and the repo is public while the originals are third-party copyrighted material. On a fresh clone, `raw/` is empty: `validate.py` still checks `data/` and `labels/`, and skips its stale-table check with a note.

## Adding a new source

1. Audit it first: add it to `sources/source_audit.csv` with its license status and use rules. Only sources marked "ok to use" go into `data/`.
2. Write `scrapers/scrape_<source>.py`, using `scrapers/base.py` for question IDs, the source object, the `raw/<source>/` folder, writing section files and error messages.
3. Run the pipeline above with the new source's name in place of `erross`.

## Read more

- `spec.md`: the plan, and the reasons behind each part
- `SCHEMA.md`: the data format, every field, and its allowed values
