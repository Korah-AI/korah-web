# Diagnosis Note: ACT Study Section

Author: Ian
Repo: Korah-AI/korah-web (new `korah-bot/act/` directory)

## 1. What's needed

The site has no ACT study content yet. I need to build the data behind the new ACT study section: find online sources of ACT practice questions (mostly PDFs, plus static HTML, JSON files, and possibly interactive pages), pull the questions out with Python scrapers, reword every question, and store the results as JSON in one consistent format. Each question carries fields (section, category, topic, difficulty) so the site can filter them.

No source is scraped until its use rules are checked in the source audit. Sources marked `no` are not scraped.

## 2. What this needs to do and where it goes

This is a new feature, so there is no bug or root cause. It needs to:

1. **Audit sources.** A spreadsheet of at least 15 sources. For each: URL, format (PDF, HTML, JSON, interactive), sections covered (English, Math, Reading, Science), rough question count, terms of use copied from the site with a link to that page, and how scrapable it is (static HTML, needs JS, scanned PDF, text PDF). Each source is marked `ok to use`, `needs review`, or `no`. The starting sources are the official ACT free forms, Erross/ACT-Exam-Practice, and Samkarya/online-exam-questions.
2. **Scrape.** One Python script per source, using the tool that fits its format: requests with BeautifulSoup for static HTML, pdfplumber for text PDFs, Playwright for pages that need JavaScript, and OCR for scanned PDFs. Shared helper code lives in one base file (`base.py`).
3. **Store.** Every question follows one schema: `id`, `section`, `category`, `topic`, `difficulty`, `set_id` (links to a `passages` entry, so a shared passage is stored once), `stem`, `options`, `correct` (stored as the answer text so options can be shuffled), `explanation`, `source` (name and URL), `license_status`, and `image` paths for figures and tables.
4. **Reword.** Every question is reworded before it is saved to `data/`.
5. **Validate.** `validate.py` checks that every JSON file is valid and matches the schema.

Location: a new `korah-bot/act/` directory inside `korah-web`. Final data goes to `korah-bot/act/data/<section>/*.json`. Downloaded originals go in a gitignored `raw/` folder, since the repo is public and the originals are copyrighted.

## 3. Scope

New files and folders only. Nothing existing is modified.

- `korah-bot/act/sources/source_audit.csv`
- `korah-bot/act/scrapers/base.py` and `scrapers/scrape_<source>.py` (one per source)
- `korah-bot/act/data/{english,math,reading,science}/*.json` and `data/images/`
- `korah-bot/act/SCHEMA.md` and `korah-bot/act/validate.py`
- `korah-bot/act/README.md` (how to run each scraper)
- `korah-bot/act/docs/writeup.md` (what was hard)
- `korah-bot/act/diagnosis_note.md` and the spec

## 4. How I'll know it's done

- The source audit has at least 15 sources, each with a use-rule status and a link to its terms page.
- Each approved source has a working scraper, and the README shows how to run each one.
- `SCHEMA.md` and `validate.py` exist, and `validate.py` passes on every JSON file.
- At least 100 validated, reworded questions cover all 4 sections.
- No unreworded copyrighted text and no raw downloaded files are committed.
- Only questions from sources marked `yes` are saved and published. Sources marked `no` or `undecided` are not published.
- A short write-up covers what was hard: scanned PDFs, tables, images, and passages.

## 5. Open questions

These are questions I need answers to before moving forward. Please reply to each.

- **Rewording standard:** What counts as "unrecognizable"? Proposed approach: change the subject, verbs, situation, and numbers while keeping the question type, skill tested, and difficulty. How close is too close?
- **Rewording at scale:** An agent rewords the questions, and the volume is too large to read every one closely. How should reworded questions be verified (for example, spot checks or cross-referencing against the originals)?
- **Category definition:** Is `category` a broad grouping between `section` and `topic` (for example, section: math, category: geometry, topic: trigonometry)? Which categories and topics should each section use, and is there an official ACT breakdown to follow?
- **Figures, tables, and scanned PDFs:** Are figures and tables from scanned PDFs allowed to be kept as part of the questions?
