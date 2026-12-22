"""Redraw a reworded batch's table SVGs, then save the batch to data/.

First it runs render_tables.py, so the SVGs in data/images/ are always drawn
from the current table data and there is no separate step to forget. Then,
for each section, it reads raw/reworded/<source>/<section>.json and
labels/<source>.json, and writes data/<section>/<source>.json with exactly
three keys: passages, set_info and questions.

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
from render_tables import image_name, render_source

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


def build_section(source, section, labels):
    """Build the contents of data/<section>/<source>.json for one section."""
    reworded = load_json(ACT_FOLDER / "raw" / "reworded" / source / f"{section}.json")
    paths_by_set = image_paths_by_set(source, reworded["tables"])

    questions = []
    for question in reworded["questions"]:
        questions.append(build_question(section, question, labels, paths_by_set))

    # Math has no passage sets, so its set_info is empty. It is still written
    # so every data/ file has the same three keys.
    return {
        "passages": reworded["passages"],
        "set_info": reworded.get("set_info", {}),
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

    # Draw the tables first, every time, so data/images/ always matches the
    # table data the questions are saved from.
    for path in render_source(source):
        print(f"Wrote {path}")

    labels = load_json(ACT_FOLDER / "labels" / f"{source}.json")["labels"]

    # Build every section before writing any, so an error in one section
    # does not leave data/ with only some sections updated.
    built = {}
    for section in SECTIONS:
        built[section] = build_section(source, section, labels)

    for section in SECTIONS:
        path = ACT_FOLDER / "data" / section / f"{source}.json"
        write_json(path, built[section])
        print(f"Wrote {path} ({len(built[section]['questions'])} questions)")


if __name__ == "__main__":
    main()
