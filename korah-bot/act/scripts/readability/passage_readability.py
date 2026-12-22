"""Print readability numbers for every passage in a question JSON file.

For each passage it computes the numbers used to rate passage complexity:
  - Flesch-Kincaid grade level
  - average sentence length (words per sentence)
  - difficult word percentage (words not on the Dale-Chall easy-word list)
  - word count

The input is any file shaped like raw/erross/reading.json, with a "passages"
map from set id to passage text.

This needs the textstat package (pip install textstat). The standard library
can't reproduce textstat's syllable counts or its Dale-Chall word list, and
the numbers in labels/erross.json were made with textstat, so using it keeps
old and new numbers comparable.

Run it from korah-bot/act/:
    python3 scripts/readability/passage_readability.py raw/erross/reading.json
"""

import json
import re
import sys

try:
    import textstat
except ImportError:
    sys.exit("This script needs textstat. Install it with: pip install textstat")


def load_passages(path):
    """Read the passages map from a question JSON file."""
    with open(path, encoding="utf-8") as file:
        return json.load(file)["passages"]


def remove_pair_headers(text):
    """Drop the "PASSAGE A" and "PASSAGE B" header lines in paired sets.

    They are labels, not sentences, so leaving them in would count as extra
    short sentences and lower the scores.
    """
    return re.sub(r"^PASSAGE [AB]\s*$", "", text, flags=re.M)


def readability(text):
    """Compute the four readability numbers for one passage."""
    text = remove_pair_headers(text)
    word_count = textstat.lexicon_count(text)
    difficult_words = textstat.difficult_words(text)
    return {
        "fk_grade": round(textstat.flesch_kincaid_grade(text), 1),
        "avg_sentence_length": round(textstat.words_per_sentence(text), 1),
        "difficult_word_pct": round(100 * difficult_words / word_count, 1),
        "word_count": word_count,
    }


def print_table(results):
    """Print the results as a Markdown table."""
    print("| Set | FK grade | Avg sentence length | Difficult words % | Word count |")
    print("|---|---|---|---|---|")
    for set_id, numbers in results.items():
        print(
            f"| {set_id} | {numbers['fk_grade']} | {numbers['avg_sentence_length']} "
            f"| {numbers['difficult_word_pct']} | {numbers['word_count']} |"
        )


def main():
    """Compute and print readability for every passage in the file given."""
    if len(sys.argv) != 2:
        sys.exit("usage: python3 scripts/readability/passage_readability.py <questions.json>")
    passages = load_passages(sys.argv[1])
    results = {}
    for set_id, text in passages.items():
        results[set_id] = readability(text)
    print_table(results)


if __name__ == "__main__":
    main()
