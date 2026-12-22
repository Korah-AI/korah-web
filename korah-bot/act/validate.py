"""Check every question file in data/ and every labels file in labels/.

The rules come from SCHEMA.md, and the allowed values below are copied from
its tables. It prints each problem on its own line with the file and the
question ID, ends with a one-line summary, and exits with code 1 if it found
any problem (0 if none), so it can be run before every commit.

Run it from korah-bot/act/:
    python3 validate.py            checks this folder's data/ and labels/
    python3 validate.py <folder>   checks another folder laid out the same way
                                   (<folder>/data/, <folder>/labels/, and
                                   optionally <folder>/raw/reworded/<source>/batch_NN/)

Standard library only.
"""

import json
import sys
from pathlib import Path

# The table-drawing code lives in scripts/build/. validate.py redraws tables
# with that same code to spot stale SVGs, so it imports it from there.
ACT_FOLDER = Path(__file__).resolve().parent
sys.path.insert(0, str(ACT_FOLDER / "scripts" / "build"))
# Importing a module normally saves a compiled copy in __pycache__/. This
# script is run before every commit, so it skips that to leave no clutter.
sys.dont_write_bytecode = True
from render_tables import batch_folders, image_name, render_table  # noqa: E402

# ---------------------------------------------------------------------------
# Allowed values (must match SCHEMA.md exactly)
# ---------------------------------------------------------------------------

SECTIONS = ["english", "math", "reading", "science"]

# Section -> category -> the topics allowed in that category.
# An empty list means the category has no topics, so topic must be null.
# Any question's topic may also be null.
CATEGORIES_AND_TOPICS = {
    "english": {
        "Production of Writing": ["Topic Development", "Organization, Unity, and Cohesion"],
        "Knowledge of Language": [],
        "Conventions of Standard English": ["Sentence Structure and Formation", "Punctuation", "Usage"],
    },
    "math": {
        "Preparing for Higher Mathematics": [
            "Number and Quantity", "Algebra", "Functions", "Geometry", "Statistics and Probability",
        ],
        "Integrating Essential Skills": [],
    },
    "reading": {
        "Key Ideas and Details": [],
        "Craft and Structure": [],
        "Integration of Knowledge and Ideas": [],
    },
    "science": {
        "Interpretation of Data": [],
        "Scientific Investigation": [],
        "Evaluating Scientific Arguments and Models with Evidence": [],
    },
}

DIFFICULTIES = ["easy", "medium", "hard"]
LICENSE_STATUSES = ["yes", "no", "undecided"]
LICENSE_ALLOWED_IN_DATA = "yes"

# ACT's text complexity levels, as stored in labels files (lowercase).
COMPLEXITY_LEVELS = ["somewhat challenging", "more challenging", "complex", "highly complex"]

# ACT score range of a standard -> the difficulty it means.
SCORE_RANGE_DIFFICULTY = {
    "13-15": "easy",
    "16-19": "easy",
    "20-23": "medium",
    "24-27": "medium",
    "28-32": "hard",
    "33-36": "hard",
}

# ---------------------------------------------------------------------------
# File layouts
# ---------------------------------------------------------------------------

DATA_FILE_KEYS = ["passages", "set_info", "questions"]
LABELS_FILE_KEYS = ["source", "rubric", "labels", "passage_complexity"]
LABEL_REQUIRED_FIELDS = ["difficulty", "topic", "score_range", "standard"]

# Field -> a short name for its type. Types are checked by check_type().
REQUIRED_FIELDS = {
    "id": "string",
    "section": "string",
    "category": "string",
    "topic": "string or null",
    "difficulty": "string",
    "set_id": "string or null",
    "stem": "string",
    "options": "list of strings",
    "correct": "string",
    "explanation": "string or null",
    "source": "source object",
    "license_status": "string",
    "image": "list of strings",
}

# Optional field -> (its type, the only section it may appear in).
OPTIONAL_FIELDS = {
    "modeling": ("true/false", "math"),
    "variant_group": ("string", "math"),
    "background_knowledge": ("true/false", "science"),
}


# ---------------------------------------------------------------------------
# Small helpers
# ---------------------------------------------------------------------------

def is_list_of_strings(value):
    """True if value is a list whose items are all strings."""
    if not isinstance(value, list):
        return False
    for item in value:
        if not isinstance(item, str):
            return False
    return True


def check_type(value, type_name):
    """True if value has the type named in REQUIRED_FIELDS or OPTIONAL_FIELDS."""
    if type_name == "string":
        return isinstance(value, str)
    if type_name == "string or null":
        return value is None or isinstance(value, str)
    if type_name == "list of strings":
        return is_list_of_strings(value)
    if type_name == "true/false":
        # isinstance(1, bool) is False but isinstance(True, int) is True, so
        # test for bool itself: only true and false count.
        return isinstance(value, bool)
    if type_name == "source object":
        return (isinstance(value, dict)
                and isinstance(value.get("name"), str)
                and isinstance(value.get("url"), str))
    raise ValueError(f"unknown type name {type_name}")


def add_error(errors, file_label, question_id, message):
    """Record one problem as "<file>: <question id>: <message>"."""
    if question_id is None:
        errors.append(f"{file_label}: {message}")
    else:
        errors.append(f"{file_label}: {question_id}: {message}")


def load_json_file(path, file_label, errors):
    """Read a JSON file. Records an error and returns None if it is not valid JSON."""
    try:
        with open(path, encoding="utf-8") as file:
            return json.load(file)
    except json.JSONDecodeError as problem:
        add_error(errors, file_label, None, f"not valid JSON ({problem})")
        return None


# ---------------------------------------------------------------------------
# Checks on one question in data/
# ---------------------------------------------------------------------------

def check_required_fields(question, file_label, question_id, errors):
    """Every required field is present, with the right type."""
    for field, type_name in REQUIRED_FIELDS.items():
        if field not in question:
            add_error(errors, file_label, question_id, f"missing required field {field}")
        elif not check_type(question[field], type_name):
            add_error(errors, file_label, question_id, f"{field} should be a {type_name}")


def check_allowed_values(question, section, file_label, question_id, errors):
    """section, difficulty, category, topic and license_status use allowed values."""
    if question.get("section") != section:
        add_error(errors, file_label, question_id,
                  f"section is {question.get('section')!r} but the file is in data/{section}/")

    if question.get("difficulty") not in DIFFICULTIES:
        add_error(errors, file_label, question_id,
                  f"difficulty {question.get('difficulty')!r} is not one of {DIFFICULTIES}")

    if question.get("license_status") not in LICENSE_STATUSES:
        add_error(errors, file_label, question_id,
                  f"license_status {question.get('license_status')!r} is not one of {LICENSE_STATUSES}")
    elif question["license_status"] != LICENSE_ALLOWED_IN_DATA:
        # The repo is public, so only questions cleared for use may be published.
        add_error(errors, file_label, question_id,
                  f"license_status is {question['license_status']!r}; only 'yes' is allowed in data/")

    categories = CATEGORIES_AND_TOPICS.get(section, {})
    category = question.get("category")
    if category not in categories:
        add_error(errors, file_label, question_id, f"category {category!r} is not an allowed {section} category")
        return
    topic = question.get("topic")
    if topic is not None and topic not in categories[category]:
        add_error(errors, file_label, question_id, f"topic {topic!r} is not allowed in category {category!r}")


def check_optional_fields(question, section, file_label, question_id, errors):
    """Optional fields appear only in their section, with the right type."""
    for field, (type_name, allowed_section) in OPTIONAL_FIELDS.items():
        if field not in question:
            continue
        if section != allowed_section:
            add_error(errors, file_label, question_id, f"{field} is only allowed in {allowed_section}")
        elif not check_type(question[field], type_name):
            add_error(errors, file_label, question_id, f"{field} should be {type_name}")


def check_correct_answer(question, file_label, question_id, errors):
    """correct matches exactly one entry in options."""
    options = question.get("options")
    if not isinstance(options, list):
        return  # already reported by check_required_fields
    matches = options.count(question.get("correct"))
    if matches != 1:
        add_error(errors, file_label, question_id, f"correct matches {matches} options, not exactly 1")


def check_set_and_images(question, contents, folder, file_label, question_id, errors):
    """A non-null set_id has a passage and set_info entry, and every image file exists."""
    set_id = question.get("set_id")
    if isinstance(set_id, str):
        if set_id not in contents["passages"]:
            add_error(errors, file_label, question_id, f"set_id {set_id} has no entry in passages")
        if set_id not in contents["set_info"]:
            add_error(errors, file_label, question_id, f"set_id {set_id} has no entry in set_info")

    images = question.get("image")
    if not is_list_of_strings(images):
        return  # already reported by check_required_fields
    for image_path in images:
        # Image paths are written relative to korah-bot/act/, which is the
        # folder being checked.
        if not (folder / image_path).is_file():
            add_error(errors, file_label, question_id, f"image {image_path} does not exist")


# ---------------------------------------------------------------------------
# Checks on data/
# ---------------------------------------------------------------------------

def data_files(folder, errors):
    """List (section, path) for every JSON file in data/<section>/."""
    found = []
    data_folder = folder / "data"
    if not data_folder.is_dir():
        add_error(errors, "data/", None, "folder not found")
        return found
    for section_folder in sorted(data_folder.iterdir()):
        if not section_folder.is_dir() or section_folder.name == "images":
            continue
        if section_folder.name not in SECTIONS:
            add_error(errors, f"data/{section_folder.name}/", None, "is not a section folder")
            continue
        for path in sorted(section_folder.glob("*.json")):
            found.append((section_folder.name, path))
    return found


def check_data_file(section, path, folder, seen_ids, errors):
    """Run every question check on one data file. Returns the questions it holds."""
    file_label = str(path.relative_to(folder))
    contents = load_json_file(path, file_label, errors)
    if contents is None:
        return []
    if not isinstance(contents, dict) or list(contents) != DATA_FILE_KEYS:
        keys = list(contents) if isinstance(contents, dict) else type(contents).__name__
        add_error(errors, file_label, None, f"top-level keys are {keys}, expected {DATA_FILE_KEYS}")
        return []

    for question in contents["questions"]:
        question_id = question.get("id", "(no id)")
        check_required_fields(question, file_label, question_id, errors)
        check_allowed_values(question, section, file_label, question_id, errors)
        check_optional_fields(question, section, file_label, question_id, errors)
        check_correct_answer(question, file_label, question_id, errors)
        check_set_and_images(question, contents, folder, file_label, question_id, errors)

        # IDs must be unique across every file, not just within one.
        if question_id in seen_ids:
            add_error(errors, file_label, question_id, f"duplicate id (also in {seen_ids[question_id]})")
        else:
            seen_ids[question_id] = file_label
    return contents["questions"]


def check_stale_tables(folder, errors, notes):
    """Redraw every staging table in memory and compare it with its SVG in data/images/.

    Tables are read from every batch_NN/ folder of every source in
    raw/reworded/. An SVG that differs was drawn from older table data.
    raw/ is not in git, so on a fresh clone this check is skipped with a
    note instead of failing.
    """
    reworded_folder = folder / "raw" / "reworded"
    if not reworded_folder.is_dir():
        notes.append("Note: raw/reworded/ not found, so the stale-table check was skipped.")
        return
    for source_folder in sorted(reworded_folder.iterdir()):
        if not source_folder.is_dir():
            continue
        # batch_folders() is the same function save_batch.py uses, so both
        # agree on which folders count as batches.
        for batch_folder in batch_folders(source_folder):
            check_batch_tables(batch_folder, source_folder.name, folder, errors)


def check_batch_tables(batch_folder, source, folder, errors):
    """Check the SVG of every table in one batch_NN/ folder."""
    for section in SECTIONS:
        staging_path = batch_folder / f"{section}.json"
        if not staging_path.is_file():
            continue
        staging_label = str(staging_path.relative_to(folder))
        staging = load_json_file(staging_path, staging_label, errors)
        if staging is None:
            continue
        for set_id, tables in staging.get("tables", {}).items():
            for number, table in enumerate(tables, start=1):
                svg_path = folder / "data" / "images" / image_name(source, set_id, number)
                check_one_svg(svg_path, table, folder, errors)


def check_one_svg(svg_path, table, folder, errors):
    """Compare one SVG file with a fresh drawing of its table."""
    svg_label = str(svg_path.relative_to(folder))
    if not svg_path.is_file():
        add_error(errors, svg_label, None, "SVG missing, run save_batch.py")
        return
    with open(svg_path, encoding="utf-8") as file:
        current = file.read()
    if current != render_table(table):
        add_error(errors, svg_label, None, "SVG out of date, run save_batch.py")


# ---------------------------------------------------------------------------
# Checks on labels/
# ---------------------------------------------------------------------------

def check_labels_file(path, folder, questions_by_id, errors):
    """Check one labels file's labels and passage ratings, and compare labels with data/."""
    file_label = str(path.relative_to(folder))
    contents = load_json_file(path, file_label, errors)
    if contents is None:
        return
    for key in contents:
        if key not in LABELS_FILE_KEYS:
            add_error(errors, file_label, None, f"unexpected top-level key {key!r}")
    if "labels" not in contents:
        add_error(errors, file_label, None, "missing the labels key")
        return

    for question_id, label in contents["labels"].items():
        check_one_label(label, file_label, question_id, errors)
        # A labeled question in data/ must carry the same difficulty and topic.
        if question_id in questions_by_id:
            question = questions_by_id[question_id]
            for field in ("difficulty", "topic"):
                if question.get(field) != label.get(field):
                    add_error(errors, file_label, question_id,
                              f"{field} is {label.get(field)!r} here but {question.get(field)!r} in data/")

    for set_id, entry in contents.get("passage_complexity", {}).items():
        if entry.get("rating") not in COMPLEXITY_LEVELS:
            add_error(errors, file_label, set_id,
                      f"passage_complexity rating {entry.get('rating')!r} is not one of {COMPLEXITY_LEVELS}")


def check_one_label(label, file_label, question_id, errors):
    """A label has its four required fields, and its difficulty matches its score range."""
    for field in LABEL_REQUIRED_FIELDS:
        if field not in label:
            add_error(errors, file_label, question_id, f"label is missing {field}")
    score_range = label.get("score_range")
    if score_range not in SCORE_RANGE_DIFFICULTY:
        add_error(errors, file_label, question_id, f"score_range {score_range!r} is not an ACT score range")
        return
    expected = SCORE_RANGE_DIFFICULTY[score_range]
    if label.get("difficulty") != expected:
        add_error(errors, file_label, question_id,
                  f"difficulty is {label.get('difficulty')!r} but score_range {score_range} means {expected!r}")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def validate(folder):
    """Run every check on a folder. Returns (errors, notes, number of questions checked)."""
    errors = []
    notes = []

    seen_ids = {}
    questions_by_id = {}
    question_count = 0
    for section, path in data_files(folder, errors):
        for question in check_data_file(section, path, folder, seen_ids, errors):
            question_count += 1
            if isinstance(question.get("id"), str):
                questions_by_id[question["id"]] = question

    check_stale_tables(folder, errors, notes)

    labels_folder = folder / "labels"
    if labels_folder.is_dir():
        for path in sorted(labels_folder.glob("*.json")):
            check_labels_file(path, folder, questions_by_id, errors)
    else:
        notes.append("Note: labels/ not found, so the label checks were skipped.")

    return errors, notes, question_count


def main():
    """Validate the folder named on the command line, or this folder by default."""
    if len(sys.argv) > 2:
        sys.exit("usage: python3 validate.py [folder]")
    folder = Path(sys.argv[1]).resolve() if len(sys.argv) == 2 else ACT_FOLDER

    errors, notes, question_count = validate(folder)
    for error in errors:
        print(error)
    for note in notes:
        print(note)
    error_word = "error" if len(errors) == 1 else "errors"
    print(f"{question_count} questions checked, {len(errors)} {error_word}")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
