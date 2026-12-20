"""Read the Erross ACT questions and save them in our JSON format.

Source: https://github.com/Erross/ACT-Exam-Practice (MIT license in package.json).

The questions live in JavaScript files that are built in layers, so we cannot
just read them as text. The steps are:

1. Clone the repo into raw/erross/repo (skipped if it is already there).
2. Run erross_export.mjs with Node, which imports the finished question lists
   and saves them as one plain JSON file.
3. Reshape that JSON into our format and save one file per section in
   raw/erross/.

Usage (from korah-bot/act/):  python3 scrapers/scrape_erross.py
Needs Python 3 and Node 22 or newer. Standard library only.
"""

import json
import subprocess
import sys
from pathlib import Path

# ---------------------------------------------------------------------------
# Settings
# ---------------------------------------------------------------------------

REPO_URL = "https://github.com/Erross/ACT-Exam-Practice.git"
SOURCE_NAME = "Erross/ACT-Exam-Practice"
SOURCE_URL = "https://github.com/Erross/ACT-Exam-Practice"

# Copied from the audit's status for this source. "needs review" means
# "undecided". Do not change this to "yes" until the source is approved.
LICENSE_STATUS = "undecided"

# Every question id gets this prefix so ids stay unique across sources.
ID_PREFIX = "erross-"

# Folders, worked out from where this file sits (korah-bot/act/scrapers/).
ACT_DIR = Path(__file__).resolve().parent.parent
OUTPUT_DIR = ACT_DIR / "raw" / "erross"
REPO_DIR = OUTPUT_DIR / "repo"
EXPORT_FILE = OUTPUT_DIR / "export.json"
EXPORT_SCRIPT = Path(__file__).resolve().parent / "erross_export.mjs"

SECTIONS = ["english", "math", "reading", "science"]

# Erross stores the answer as a letter. Its position in this string is the
# index of the matching choice: A is 0, B is 1, and so on.
LETTERS = "ABCD"

# Erross category code -> (ACT's full category name, ACT's topic name or None).
# ACT writes "and", not "&". English topics are filled in by a later step.
CATEGORY_MAP = {
    "english": {
        "POW": ("Production of Writing", None),
        "KLA": ("Knowledge of Language", None),
        "CSE": ("Conventions of Standard English", None),
    },
    "math": {
        "NQ": ("Preparing for Higher Mathematics", "Number and Quantity"),
        "A": ("Preparing for Higher Mathematics", "Algebra"),
        "F": ("Preparing for Higher Mathematics", "Functions"),
        "G": ("Preparing for Higher Mathematics", "Geometry"),
        "S": ("Preparing for Higher Mathematics", "Statistics and Probability"),
        "IES": ("Integrating Essential Skills", None),
    },
    "reading": {
        "KID": ("Key Ideas and Details", None),
        "CS": ("Craft and Structure", None),
        "IKI": ("Integration of Knowledge and Ideas", None),
    },
    "science": {
        "IOD": ("Interpretation of Data", None),
        "SIN": ("Scientific Investigation", None),
        "EAM": ("Evaluating Scientific Arguments and Models with Evidence", None),
    },
}

# Expected totals, from the source audit. Used by the checks at the end.
EXPECTED_COUNTS = {"english": 150, "math": 140, "reading": 117, "science": 137}
EXPECTED_TABLE_SETS = 9


# ---------------------------------------------------------------------------
# Step 1 and 2: get the repo and export its finished lists
# ---------------------------------------------------------------------------

def clone_repo():
    """Clone the Erross repo, unless a copy is already on disk."""
    if REPO_DIR.exists():
        print(f"Repo already at {REPO_DIR}, not cloning again.")
        return
    REPO_DIR.parent.mkdir(parents=True, exist_ok=True)
    print(f"Cloning {REPO_URL} ...")
    subprocess.run(
        ["git", "clone", "--depth", "1", REPO_URL, str(REPO_DIR)],
        check=True,
    )


def export_with_node():
    """Run erross_export.mjs so Node builds the finished lists and saves them as JSON."""
    subprocess.run(
        ["node", str(EXPORT_SCRIPT), str(REPO_DIR), str(EXPORT_FILE)],
        check=True,
    )


def load_export():
    """Read the JSON file that the Node script wrote."""
    with open(EXPORT_FILE, encoding="utf-8") as f:
        return json.load(f)


# ---------------------------------------------------------------------------
# Step 3: reshape into our format
# ---------------------------------------------------------------------------

def map_category(section, code):
    """Turn an Erross code like "POW" into ACT's (category, topic).

    Stops with an error on an unknown code, so we never guess a name.
    """
    section_map = CATEGORY_MAP[section]
    if code not in section_map:
        sys.exit(f"ERROR: unknown {section} category code {code!r}. "
                 f"Add it to CATEGORY_MAP before running again.")
    return section_map[code]


def correct_text(question):
    """Return the text of the correct choice, using the letter Erross stores."""
    letter = question["correct"]
    index = LETTERS.index(letter)
    return question["choices"][index]


def convert_question(section, question, set_id):
    """Build one question in our format from one Erross question."""
    category, topic = map_category(section, question["category"])

    result = {
        "id": ID_PREFIX + question["id"],
        "section": section,
        "category": category,
        "topic": topic,
    }

    # Only Math has difficulty and modeling in Erross.
    if section == "math":
        result["difficulty"] = question["difficulty"]
        result["modeling"] = question["modeling"]
    else:
        result["difficulty"] = None

    result["set_id"] = set_id
    result["stem"] = question["stem"]
    result["options"] = list(question["choices"])
    result["correct"] = correct_text(question)
    result["explanation"] = question.get("rationale")
    result["source"] = {"name": SOURCE_NAME, "url": SOURCE_URL}
    result["license_status"] = LICENSE_STATUS
    result["image"] = []
    return result


def passage_text(passage):
    """Use the passage's displayText if it has one, otherwise its text.

    For sets with tables, displayText leaves the table data out of the prose.
    """
    if passage.get("displayText") is not None:
        return passage["displayText"]
    return passage["text"]


def passage_tables(passage):
    """Return the passage's tables as a list, or an empty list if it has none.

    Erross's supplement is either one table (type "table") or several
    (type "tables"). Either way we store a list of {caption, columns, rows}.
    """
    supplement = passage.get("supplement")
    if not supplement:
        return []
    if supplement["type"] == "table":
        return [{
            "caption": supplement["caption"],
            "columns": supplement["columns"],
            "rows": supplement["rows"],
        }]
    if supplement["type"] == "tables":
        return supplement["tables"]
    sys.exit(f"ERROR: unknown supplement type {supplement['type']!r} "
             f"in {passage['id']}.")


def convert_passage_section(section, passages):
    """Convert English, Reading or Science, where questions come in passage sets."""
    output = {"passages": {}, "tables": {}, "questions": []}
    for passage in passages:
        set_id = passage["id"]
        output["passages"][set_id] = passage_text(passage)

        tables = passage_tables(passage)
        if tables:
            output["tables"][set_id] = tables

        for question in passage["questions"]:
            output["questions"].append(convert_question(section, question, set_id))
    return output


def convert_math(questions):
    """Convert Math, where every question stands alone and there are no passages."""
    output = {"passages": {}, "tables": {}, "questions": []}
    for question in questions:
        output["questions"].append(convert_question("math", question, None))
    return output


def convert_all(exported):
    """Convert all four sections. Returns {section: section_file_contents}."""
    return {
        "english": convert_passage_section("english", exported["english"]),
        "math": convert_math(exported["math"]),
        "reading": convert_passage_section("reading", exported["reading"]),
        "science": convert_passage_section("science", exported["science"]),
    }


def save_sections(converted):
    """Write raw/erross/<section>.json for each section."""
    for section in SECTIONS:
        path = OUTPUT_DIR / f"{section}.json"
        with open(path, "w", encoding="utf-8") as f:
            json.dump(converted[section], f, ensure_ascii=False, indent=2)
            f.write("\n")
        print(f"Wrote {path}")


# ---------------------------------------------------------------------------
# Checks
# ---------------------------------------------------------------------------

def run_checks(converted):
    """Check the output and print a list of problems. Returns True if none."""
    problems = []
    seen_ids = set()
    erross_codes = {code for codes in CATEGORY_MAP.values() for code in codes}
    table_sets = 0

    for section in SECTIONS:
        data = converted[section]
        questions = data["questions"]
        table_sets += len(data["tables"])

        # 1. Totals match the source audit.
        if len(questions) != EXPECTED_COUNTS[section]:
            problems.append(f"{section}: {len(questions)} questions, "
                            f"expected {EXPECTED_COUNTS[section]}")

        for q in questions:
            # 2. Ids are unique.
            if q["id"] in seen_ids:
                problems.append(f"duplicate id {q['id']}")
            seen_ids.add(q["id"])
            # 3. The correct text is one of the options.
            if q["correct"] not in q["options"]:
                problems.append(f"{q['id']}: correct not in options")
            # 4. The set_id points at a stored passage.
            if q["set_id"] is not None and q["set_id"] not in data["passages"]:
                problems.append(f"{q['id']}: set_id {q['set_id']} has no passage")
            # 5. No Erross code is left in category.
            if q["category"] in erross_codes:
                problems.append(f"{q['id']}: category is still a code")

    # 6. Exactly 9 sets have tables.
    if table_sets != EXPECTED_TABLE_SETS:
        problems.append(f"{table_sets} sets with tables, expected {EXPECTED_TABLE_SETS}")

    total = sum(len(converted[s]["questions"]) for s in SECTIONS)
    print(f"\nTotal questions: {total}, sets with tables: {table_sets}")
    if problems:
        print(f"{len(problems)} problem(s):")
        for p in problems:
            print("  -", p)
        return False
    print("All checks passed.")
    return True


def main():
    """Clone, export, convert, save, and check."""
    clone_repo()
    export_with_node()
    converted = convert_all(load_export())
    save_sections(converted)
    if not run_checks(converted):
        sys.exit(1)


if __name__ == "__main__":
    main()
