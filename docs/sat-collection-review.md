# SAT collection review and release

## November 2026 status

The two Sigma Prep PDFs identify College Board as the question owner. Their
cover notices describe a study guide and provide no express redistribution or
processing grant. The source manifest records their names, hashes and
expected totals. No question content has been included.

College Board’s [permission instructions](https://privacy.collegeboard.org/copyright-trademark/request-instructions)
restrict reproduction of official SAT material in test-prep and commercial
settings. Its [permission form](https://privacy.collegeboard.org/copyright-trademark/request-form)
also states that it does not grant permission for its copyrighted content to
be used with generative AI or similar technologies. Free access to a
question bank does not establish permission to republish it. Third-party
passages and figures may require separate rights.

Obtain a documented rights determination covering the intended use,
processing, distribution and any third-party material before preparing or
publishing the collection. Use only methods the rights holder permits.
College Board’s stated AI restriction must be respected. Keep private
permission documents outside the public repository and record a reference
that reviewers can verify. A project maintainer should approve release.

## Prepare an authorized collection

1. Check the PDF hashes against the manifest. Prepare an independent source
   inventory from the permitted source pages and answer key. Match by source
   ID and filename, recording one-based question and answer pages.
2. Map every source heading to the browser catalog. Resolve unknown skills
   explicitly. Preserve page continuations, choices, explanations, tables,
   equations and figure labels. Record any uncertainty for manual review.
3. Place normalized questions in
   `korah-bot/api/_lib/sat-datasets/november-2026.questions.json` and the
   independent inventory in `november-2026.inventory.json`. Both files are
   JSON arrays. Each inventory entry contains `sourceFile`,
   `sourceQuestionId`, `sourcePage`, `answerPage`, `section`, `domain`,
   `skillCd`, `difficulty`, `reviewStatus` and `reviewReference`.
4. Use the original question ID for `id` and `detailKey`. Check it against
   saved records and live-bank IDs. Add permitted figures under
   `korah-bot/sat/assets/datasets/november-2026/` and reference them with
   root-relative URLs. The existing renderer handles MathML and tables.
5. Have a reviewer independently compare every question and answer with
   rendered source pages. Check text, choices, classifications, answer
   explanations, math, figures and page breaks. Record discrepancies and
   their resolution. Mark an inventory entry verified only after review,
   with a reference to the review record.
6. After permission and review are confirmed, update the manifest’s
   `rights` and `verification` statuses and references. Run the validator
   with `--source-dir` and the application tests. Check representative
   graphs, tables and complex math in the player at desktop and mobile widths.
   Keep publication blocked while any discrepancy remains.

The validator checks counts, IDs, classifications, source inventory, page
references, content fields, answers and local figures. It cannot establish
visual accuracy or rights by itself. The independent review remains
necessary. The API returns 503 until all checks pass.

## Local PDF review drafts

For permitted local conversion, install PyMuPDF in a Python environment and run
from the repository root.

```sh
python -m pip install pymupdf
python scripts/extract-sat-pdf-drafts.py --source-dir /path/to/pdfs --output-dir /path/to/private/drafts
```

The tool checks the source hashes and creates one draft JSON per PDF.
Each draft contains ID-matched answers, source skill names and catalog codes,
page references, raw text and rendered page images. Reading and Writing
explanations are captured as raw text. The Math PDF provides an answer key,
so its explanations remain null.

These are review drafts, not player-ready question files. PDF text can omit
equations or reorder choices. Use the embedded page images for review and
prepare normalized stems, choices, figures and any missing explanations
before independent verification. Keep drafts outside the public repository.
The conversion does not establish permission to process or publish the source
material. Preserve attribution and obtain the required permission before release.
