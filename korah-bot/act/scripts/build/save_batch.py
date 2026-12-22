"""Combine every reworded batch, redraw the table SVGs, and save to data/.

Each round of rewording is kept in its own folder,
raw/reworded/<source>/batch_NN/, so a new batch adds to the earlier ones
instead of replacing them. This script reads every batch_NN/ folder in
number order and combines them, section by section. A question ID that
appears in two batches is an error, and the script stops before writing
anything.

Then it runs render_tables.py, so the SVGs in data/images/ are always drawn
from the current table data and there is no separate step to forget.
Finally, for each section, it merges labels/<source>.json into the combined
questions and writes data/<section>/<source>.json with exactly three keys:
passages, set_info and questions.

On the way in, each question gets:
  - difficulty and topic from the labels file (English, Reading and Science).
    Only these two are copied. score_range, standard and the other label
    fields are the evidence behind a label, so they stay in the labels file.
    Math already has difficulty and topic from its source, so it keeps them.
  - image: the paths of its set's table SVGs, data/images/<file>.svg.
Everything else is copied exactly as it is in the reworded file. The tables
key is left out: tables now live in data/images/ as SVGs.

Run it from korah-bot/act/:
    python3 scripts/build/save_batch.py erross

Standard library only.
"""

import json
import sys
from pathlib import Path

# render_tables.py sits in the same folder. Using its render_source and
# image_name keeps the SVGs and the paths written here from drifting apart.
from render_tables import batch_folders, image_name, render_source

# korah-bot/act/, worked out from where this file sits (scripts/build/).
ACT_FOLDER = Path(__file__).resolve().parents[2]
SECTIONS = ["english", "reading", "science", "math"]

# Sections whose difficulty and topic come from the labels file.
LABELED_SECTIONS = ["english", "reading", "science"]

# The only label fields merged into questions.
MERGED_LABEL_FIELDS = ["difficulty", "topic"]


def load_json(path):
    """Read one JSON file."""
    with open(path, encoding="utf-8") as file:
        return json.load(file)


def stop(message):
    """Stop with a clear error message, so nothing half-built is saved."""
    sys.exit(f"ERROR: {message}")


def image_paths_by_set(source, tables_by_set):
    """Map each set_id to the paths of its table SVGs, stopping if one is missing."""
    paths_by_set = {}
    for set_id, tables in tables_by_set.items():
        paths = []
        for number in range(1, len(tables) + 1):
            relative_path = f"data/images/{image_name(source, set_id, number)}"
            # main() draws every SVG first, so a missing file means the
            # renderer and this script disagree about a name.
            if not (ACT_FOLDER / relative_path).exists():
                stop(f"{relative_path} was not drawn by render_tables.py.")
            paths.append(relative_path)
        paths_by_set[set_id] = paths
    return paths_by_set


def merge_labels(question, labels):
    """Return a copy of a question with difficulty and topic taken from its label."""
    question_id = question["id"]
    if question_id not in labels:
        stop(f"{question_id} has no entry in the labels file.")
    merged = dict(question)
    # Replacing the values of keys the question already has keeps the field
    # order the same as in the reworded file.
    for field in MERGED_LABEL_FIELDS:
        merged[field] = labels[question_id][field]
    return merged


def build_question(section, question, labels, paths_by_set):
    """Build one question for data/: merge its labels and set its image paths."""
    if question["license_status"] != "yes":
        # The spec allows only "yes" in data/. Stopping is safer than quietly
        # dropping the question, which would hide a problem upstream.
        stop(f"{question['id']} has license_status {question['license_status']!r}.")

    if section in LABELED_SECTIONS:
        result = merge_labels(question, labels)
    else:
        result = dict(question)

    # Standalone questions (set_id null) and sets without tables get [].
    result["image"] = paths_by_set.get(question["set_id"], [])
    return result


def empty_section():
    """Return an empty section to add batches into, with the four staging keys."""
    return {"passages": {}, "set_info": {}, "tables": {}, "questions": []}


def add_batch_section(combined, batch_section):
    """Add one batch's section file to the combined section, keeping batch order."""
    combined["passages"].update(batch_section["passages"])
    # Math staging files have no set_info key, so it may be missing.
    combined["set_info"].update(batch_section.get("set_info", {}))
    combined["tables"].update(batch_section["tables"])
    combined["questions"].extend(batch_section["questions"])


def combine_batches(source):
    """Read every batch_NN/ folder in order and combine them into one staging file per section.

    Stops if a question ID appears in two batches, naming both.
    """
    folders = batch_folders(ACT_FOLDER / "raw" / "reworded" / source)
    if not folders:
        stop(f"no batch_NN/ folders in raw/reworded/{source}/.")

    combined = {}
    for section in SECTIONS:
        combined[section] = empty_section()

    # Question ID -> the batch it was first seen in, to name both batches
    # when a duplicate turns up.
    batch_of_question = {}
    for folder in folders:
        for section in SECTIONS:
            path = folder / f"{section}.json"
            if not path.exists():
                continue
            batch_section = load_json(path)
            for question in batch_section["questions"]:
                question_id = question["id"]
                if question_id in batch_of_question:
                    stop(f"{question_id} is in both {batch_of_question[question_id]} and {folder.name}.")
                batch_of_question[question_id] = folder.name
            add_batch_section(combined[section], batch_section)
    return combined


def build_section(source, section, reworded, labels):
    """Build the contents of data/<section>/<source>.json from one combined section."""
    paths_by_set = image_paths_by_set(source, reworded["tables"])

    questions = []
    for question in reworded["questions"]:
        questions.append(build_question(section, question, labels, paths_by_set))

    # Math has no passage sets, so its set_info is empty. It is still written
    # so every data/ file has the same three keys.
    return {
        "passages": reworded["passages"],
        "set_info": reworded["set_info"],
        "questions": questions,
    }


def write_json(path, contents):
    """Save contents as JSON with a 2-space indent and characters like é kept as they are."""
    path.parent.mkdir(parents=True, exist_ok=True)
    # newline="\n" keeps the bytes the same on every computer.
    with open(path, "w", encoding="utf-8", newline="\n") as file:
        json.dump(contents, file, ensure_ascii=False, indent=2)
        file.write("\n")


def main():
    """Save every section of the source named on the command line."""
    if len(sys.argv) != 2:
        sys.exit("usage: python3 scripts/build/save_batch.py <source>")
    source = sys.argv[1]

    # Combine the batches before drawing or writing anything, so a duplicate
    # question ID stops the script with data/ untouched.
    combined = combine_batches(source)

    # Draw the tables, every time, so data/images/ always matches the
    # table data the questions are saved from.
    for path in render_source(source):
        print(f"Wrote {path}")

    labels = load_json(ACT_FOLDER / "labels" / f"{source}.json")["labels"]

    # Build every section before writing any, so an error in one section
    # does not leave data/ with only some sections updated.
    built = {}
    for section in SECTIONS:
        built[section] = build_section(source, section, combined[section], labels)

    for section in SECTIONS:
        path = ACT_FOLDER / "data" / section / f"{source}.json"
        write_json(path, built[section])
        print(f"Wrote {path} ({len(built[section]['questions'])} questions)")


if __name__ == "__main__":
    main()
