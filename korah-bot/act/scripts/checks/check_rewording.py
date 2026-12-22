"""Check a reworded batch of questions against the originals it came from.

Runs five checks and prints a report:
  1. Counts: questions per section, and every question in batch.json appears exactly once.
  2. Fields kept: every field that isn't text (id, category, difficulty, ...) is unchanged.
  3. Answers valid: the correct answer matches exactly one option, the number of options
     is the same, and the correct answer sits in the same letter position (A-D).
  4. Not copied: a similarity score for every passage, stem, option set and explanation,
     the 10 most similar items, and any run of 8 or more words shared with the original.
  5. Tables: every table was reworded, and the numbers in each answer and explanation
     can be found in the table or passage.

It reads the originals from raw/<source>/ and one reworded batch from
raw/reworded/<source>/<batch>/, so each round is checked on its own.

Run it from korah-bot/act/ with the source and the batch folder's name:
    python3 scripts/checks/check_rewording.py erross batch_01
"""

import difflib
import json
import re
import sys
from pathlib import Path

ACT_ROOT = Path(__file__).resolve().parents[2]
SECTIONS = ["english", "reading", "science", "math"]

# Fields that rewording is allowed to change. Every other field must stay the same.
TEXT_FIELDS = {"stem", "options", "correct", "explanation"}

# How many words in a row count as "copied".
COPIED_RUN_LENGTH = 8


def load_json(path):
    """Read one JSON file."""
    with open(path, encoding="utf-8") as file:
        return json.load(file)


def load_sections(folder):
    """Read every section file that exists in a folder, keyed by section name."""
    sections = {}
    for section in SECTIONS:
        path = folder / f"{section}.json"
        if path.exists():
            sections[section] = load_json(path)
    return sections


def index_questions_by_id(sections):
    """Make a lookup from question id to question across all sections."""
    questions_by_id = {}
    for section_data in sections.values():
        for question in section_data["questions"]:
            questions_by_id[question["id"]] = question
    return questions_by_id


def letter_of_correct(question):
    """Return the letter (A, B, C ...) of the correct option."""
    position = question["options"].index(question["correct"])
    return "ABCDEFGH"[position]


def expected_question_ids(batch, original_sections):
    """List the question ids batch.json asks for.

    An entry in batch.json is either a whole set (all its questions are in)
    or a single question id (used for standalone Math questions).
    """
    expected = []
    for section, entries in batch.items():
        questions = original_sections[section]["questions"]
        for entry in entries:
            matched_as_question = False
            for question in questions:
                if question["id"] == entry:
                    expected.append(question["id"])
                    matched_as_question = True
            if matched_as_question:
                continue
            for question in questions:
                if question["set_id"] == entry:
                    expected.append(question["id"])
    return expected


def check_counts(batch, original_sections, reworded_sections):
    """Check 1: count questions and compare them with batch.json."""
    print("== 1. Counts")
    total = 0
    for section, section_data in reworded_sections.items():
        count = len(section_data["questions"])
        total += count
        print(f"  {section}: {count}")
    print(f"  total: {total}")

    expected = expected_question_ids(batch, original_sections)
    found = []
    for section_data in reworded_sections.values():
        for question in section_data["questions"]:
            found.append(question["id"])

    problems = []
    for question_id in expected:
        times = found.count(question_id)
        if times != 1:
            problems.append(f"{question_id} appears {times} times")
    for question_id in found:
        if question_id not in expected:
            problems.append(f"{question_id} is not in batch.json")
    report_result("every batch question appears exactly once", problems)


def check_fields_kept(original_by_id, reworded_sections):
    """Check 2: every non-text field matches the original, and each set has its passage."""
    print("== 2. Fields kept")
    problems = []
    for section_data in reworded_sections.values():
        for question in section_data["questions"]:
            original = original_by_id[question["id"]]
            if set(question) != set(original):
                problems.append(f"{question['id']}: different list of fields")
            for field in original:
                if field in TEXT_FIELDS:
                    continue
                if question.get(field) != original[field]:
                    problems.append(f"{question['id']}: {field} changed")
            set_id = question.get("set_id")
            if set_id and set_id not in section_data["passages"]:
                problems.append(f"{question['id']}: no passage for set {set_id}")
    report_result("non-text fields unchanged and every set has a passage", problems)


def check_answers_valid(original_by_id, reworded_sections):
    """Check 3: one matching option, same option count, same letter position."""
    print("== 3. Answers valid")
    problems = []
    for section_data in reworded_sections.values():
        for question in section_data["questions"]:
            original = original_by_id[question["id"]]
            matches = question["options"].count(question["correct"])
            if matches != 1:
                problems.append(f"{question['id']}: correct answer matches {matches} options")
                continue
            if len(question["options"]) != len(original["options"]):
                problems.append(f"{question['id']}: number of options changed")
            if letter_of_correct(question) != letter_of_correct(original):
                problems.append(
                    f"{question['id']}: answer moved from {letter_of_correct(original)} "
                    f"to {letter_of_correct(question)}"
                )
    report_result("answers valid", problems)


def collect_text_pairs(original_sections, original_by_id, reworded_sections):
    """Pair each reworded piece of text with its original: passages, stems, option sets, explanations."""
    pairs = []
    for section, section_data in reworded_sections.items():
        for set_id, passage in section_data["passages"].items():
            original_passage = original_sections[section]["passages"][set_id]
            pairs.append((f"passage {set_id}", original_passage, passage))
        for question in section_data["questions"]:
            original = original_by_id[question["id"]]
            name = question["id"]
            pairs.append((f"stem {name}", original["stem"], question["stem"]))
            # Options are compared as one block so a reused option list shows up as a copy.
            original_options = " | ".join(original["options"])
            reworded_options = " | ".join(question["options"])
            pairs.append((f"options {name}", original_options, reworded_options))
            pairs.append((f"explanation {name}", original["explanation"], question["explanation"]))
    return pairs


def similarity(original_text, reworded_text):
    """Score how alike two texts are, from 0.0 (nothing shared) to 1.0 (identical).

    difflib.SequenceMatcher finds the longest blocks of characters the two texts
    share and reports 2 * (characters in shared blocks) / (total characters).
    It looks at characters, not meaning, so short stock phrases like
    "Day 1 | Day 3" score high even when the question is new. That is why the
    report lists the top items for a person to look at instead of failing them.
    """
    return difflib.SequenceMatcher(None, original_text, reworded_text).ratio()


def split_into_words(text):
    """Lowercase a text and split it into words, ignoring punctuation."""
    return re.findall(r"[a-z0-9']+", text.lower())


def shared_word_runs(original_text, reworded_text, run_length=COPIED_RUN_LENGTH):
    """Find every stretch of run_length or more words that appears in both texts.

    Why: a similarity score can stay low even when one whole sentence was copied
    word for word, so this search catches copying the score can miss.

    How: first collect every group of run_length words in a row from the
    original (its "windows"). Then slide the same size window along the
    reworded text. When a window is also in the original, keep extending it one
    word at a time while the newest run_length words are still in the original,
    so one long copied passage is reported once instead of as many overlapping
    pieces.
    """
    original_words = split_into_words(original_text)
    reworded_words = split_into_words(reworded_text)

    original_windows = set()
    for start in range(len(original_words) - run_length + 1):
        window = tuple(original_words[start:start + run_length])
        original_windows.add(window)

    runs = []
    position = 0
    while position <= len(reworded_words) - run_length:
        window = tuple(reworded_words[position:position + run_length])
        if window not in original_windows:
            position += 1
            continue
        end = position + run_length
        while end < len(reworded_words):
            next_window = tuple(reworded_words[end - run_length + 1:end + 1])
            if next_window not in original_windows:
                break
            end += 1
        runs.append(" ".join(reworded_words[position:end]))
        position = end
    return runs


def check_not_copied(original_sections, original_by_id, reworded_sections):
    """Check 4: similarity scores, the 10 most similar items, and shared 8-word runs."""
    print("== 4. Not copied")
    pairs = collect_text_pairs(original_sections, original_by_id, reworded_sections)

    scores = []
    identical = 0
    for name, original_text, reworded_text in pairs:
        score = similarity(original_text, reworded_text)
        scores.append((score, name))
        if original_text == reworded_text:
            identical += 1
    scores.sort(reverse=True)

    total_score = 0
    for score, _ in scores:
        total_score += score
    print(f"  {len(pairs)} items, mean similarity {total_score / len(pairs):.2f}, identical items: {identical}")
    print("  10 most similar:")
    for score, name in scores[:10]:
        print(f"    {score:.2f}  {name}")

    all_runs = []
    for name, original_text, reworded_text in pairs:
        for run in shared_word_runs(original_text, reworded_text):
            all_runs.append((name, run))
    print(f"  runs of {COPIED_RUN_LENGTH}+ words shared with the original: {len(all_runs)}")
    for name, run in all_runs:
        print(f'    {name}: "{run}"')


def numbers_in(text):
    """List the numbers written in a text, with thousands commas removed."""
    numbers = []
    for match in re.findall(r"\d[\d,]*(?:\.\d+)?", text):
        numbers.append(match.replace(",", ""))
    return numbers


def table_numbers(tables):
    """Collect every number that appears in a set's table cells."""
    numbers = set()
    for table in tables:
        for row in table["rows"]:
            for cell in row:
                for number in numbers_in(str(cell)):
                    numbers.add(number)
    return numbers


def table_was_reworded(original_table, reworded_table):
    """True if the caption, the column names and the rows all changed."""
    return (
        original_table["caption"] != reworded_table["caption"]
        and original_table["columns"] != reworded_table["columns"]
        and original_table["rows"] != reworded_table["rows"]
    )


def check_tables(original_sections, reworded_sections):
    """Check 5: each table was reworded, and answer/explanation numbers are in the table or passage."""
    print("== 5. Tables")
    for section, section_data in reworded_sections.items():
        for set_id, tables in section_data["tables"].items():
            original_tables = original_sections[section]["tables"][set_id]
            reworded_ok = len(tables) == len(original_tables)
            for original_table, reworded_table in zip(original_tables, tables):
                if not table_was_reworded(original_table, reworded_table):
                    reworded_ok = False

            known_numbers = table_numbers(tables)
            passage_numbers = set(numbers_in(section_data["passages"][set_id]))
            not_found = []
            for question in section_data["questions"]:
                if question["set_id"] != set_id:
                    continue
                for text in [question["correct"], question["explanation"]]:
                    for number in numbers_in(text):
                        if number not in known_numbers and number not in passage_numbers:
                            not_found.append(f"{question['id']} mentions {number}")

            print(f"  {set_id}: reworded {'PASS' if reworded_ok else 'FAIL'}")
            if not_found:
                # A number missing from the table is often a value worked out from it
                # (like a difference), so these are listed for a person to check.
                print("    numbers not in the table or passage (check by hand, may be computed):")
                for item in not_found:
                    print(f"      {item}")
            else:
                print("    every number in answers and explanations is in the table or passage: PASS")


def report_result(label, problems):
    """Print PASS, or FAIL with each problem."""
    if not problems:
        print(f"  {label}: PASS")
        return
    print(f"  {label}: FAIL")
    for problem in problems:
        print(f"    {problem}")


def main():
    """Run all five checks for the source and batch named on the command line."""
    if len(sys.argv) != 3:
        print("usage: python3 scripts/checks/check_rewording.py <source> <batch>")
        sys.exit(1)
    source = sys.argv[1]
    batch_name = sys.argv[2]
    original_folder = ACT_ROOT / "raw" / source
    reworded_folder = ACT_ROOT / "raw" / "reworded" / source / batch_name
    if not reworded_folder.is_dir():
        print(f"no batch folder at {reworded_folder}")
        sys.exit(1)

    batch = load_json(reworded_folder / "batch.json")
    original_sections = load_sections(original_folder)
    reworded_sections = load_sections(reworded_folder)
    original_by_id = index_questions_by_id(original_sections)

    check_counts(batch, original_sections, reworded_sections)
    check_fields_kept(original_by_id, reworded_sections)
    check_answers_valid(original_by_id, reworded_sections)
    check_not_copied(original_sections, original_by_id, reworded_sections)
    check_tables(original_sections, reworded_sections)


if __name__ == "__main__":
    main()
