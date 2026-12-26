"""Shared helpers for every ACT question scraper.

Each scraper (for example scrape_erross.py) reads one outside source and saves
its questions in our JSON format. The parts that are the same for every source
live here, so each scraper only has to describe what is special about its own
source:

- building a question id with the source's prefix
- building the "source" object stored on every question
- the standard folder for a source's raw output (raw/<source>/)
- writing one section file with the right keys and formatting
- printing progress, and stopping with a clear error message

This file is not run by itself. A scraper imports it:

    import base
    output_folder = base.raw_folder("erross")

Standard library only.
"""

import json
import sys
from pathlib import Path

# korah-bot/act/, worked out from where this file sits (korah-bot/act/scrapers/).
ACT_FOLDER = Path(__file__).resolve().parent.parent

# Keys every section file must have, in the order they are written.
REQUIRED_SECTION_KEYS = ["passages", "tables", "questions"]

# Keys a section file may also have. set_info holds the details a source gives
# about each passage set (title, genre and so on).
OPTIONAL_SECTION_KEYS = ["set_info"]


def log(message):
    """Print one progress message."""
    # print with flush=True so messages appear in order with output from
    # programs the scraper runs, such as git or node.
    print(message, flush=True)


def stop(message):
    """Stop the scraper with a clear error message."""
    # sys.exit with a string prints it and exits with status 1, so a shell
    # script or a person running the scraper can tell that it failed.
    sys.exit(f"ERROR: {message}")


def question_id(source_slug, source_question_id):
    """Build our question id, such as "erross-E-L1-Q1", from the source's own id."""
    # The prefix keeps ids unique when two sources both have a question "Q1".
    return f"{source_slug}-{source_question_id}"


def source_object(name, url):
    """Build the "source" object stored on every question."""
    return {"name": name, "url": url}


def raw_folder(source_slug):
    """Return the folder where a source's raw output is saved: raw/<source>/."""
    return ACT_FOLDER / "raw" / source_slug


def check_section_keys(section, contents):
    """Stop with an error if a section file's top-level keys are wrong."""
    for key in REQUIRED_SECTION_KEYS:
        if key not in contents:
            stop(f"{section} is missing the key {key!r}.")

    allowed_keys = REQUIRED_SECTION_KEYS + OPTIONAL_SECTION_KEYS
    for key in contents:
        if key not in allowed_keys:
            stop(f"{section} has an unexpected key {key!r}. "
                 f"Allowed keys are {allowed_keys}.")


def write_section_file(output_folder, section, contents):
    """Check a section's keys, then save it as <output_folder>/<section>.json."""
    check_section_keys(section, contents)

    path = Path(output_folder) / f"{section}.json"
    with open(path, "w", encoding="utf-8") as file:
        # indent=2 keeps the file readable and diffs small. ensure_ascii=False
        # keeps characters like é as they are instead of writing \u00e9.
        json.dump(contents, file, ensure_ascii=False, indent=2)
        # json.dump does not end the file with a newline, and most tools expect one.
        file.write("\n")
    log(f"Wrote {path}")
