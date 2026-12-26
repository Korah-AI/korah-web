"""Draw every table in the reworded batches as an SVG image in data/images/.

During rewording, tables are kept as plain data (a caption, column names and
rows) in the "tables" map of raw/reworded/<source>/batch_NN/<section>.json.
It draws the tables of every batch_NN/ folder, in number order. The site
shows tables as images, so this script draws each one as an SVG file:

    data/images/<source>-<set_id>-table-<n>.svg     (n starts at 1)

Each SVG has the caption, a header row with the column names, and the data
rows, with borders around every cell. The table is centered under the
caption. Columns of numbers are centered; columns of word labels are
left-aligned, and each header lines up the same way as its column. It uses dark text on a white
background and a common system font, and it is sized to fit its text.

save_batch.py runs this script every time it saves a batch, so the SVGs are
always redrawn from the current table data. It can also be run by itself
from korah-bot/act/:
    python3 scripts/build/render_tables.py erross

Standard library only.
"""

import json
import re
import sys
from pathlib import Path
from xml.sax.saxutils import escape

# korah-bot/act/, worked out from where this file sits (scripts/build/).
ACT_FOLDER = Path(__file__).resolve().parents[2]
IMAGES_FOLDER = ACT_FOLDER / "data" / "images"
SECTIONS = ["english", "reading", "science", "math"]

# Fonts most phones and computers already have, so the SVG needs no font file.
FONT_FAMILY = "Arial, Helvetica, sans-serif"

# Sizes in pixels. A phone shows an image about 340 px wide, so a table drawn
# 450 px wide shrinks to about 75% and 17 px text shows at about 13 px. That is
# why long column names and row labels wrap (below) to keep tables narrow.
CAPTION_FONT_SIZE = 18
CELL_FONT_SIZE = 17
LINE_HEIGHT = 1.3          # line spacing, as a multiple of the font size
OUTER_MARGIN = 12          # white space around the whole picture
CAPTION_GAP = 10           # space between the caption and the table
CELL_PADDING_X = 12        # space between a cell's border and its text
CELL_PADDING_Y = 9

# Wrap captions, column names and cells onto more lines once they pass these
# widths, so one long name does not make the whole table too wide for a phone.
# Numbers have no spaces, so they never wrap.
MAX_CELL_WIDTH = 90
MAX_CAPTION_WIDTH = 400

TEXT_COLOR = "#1a1a1a"
BORDER_COLOR = "#333333"
BACKGROUND_COLOR = "#ffffff"

# SVG has no way to measure text in advance, so text width is estimated from
# Arial's character widths, as a fraction of the font size. Every estimate is
# rounded up a little, because guessing too wide only adds white space while
# guessing too narrow would clip text.
CHARACTER_WIDTHS = {
    "narrow": (0.30, "ijl.,:;'!|"),
    "slim": (0.36, "frt()-[] °"),
    "wide": (0.86, "mwMW"),
    "digit": (0.56, "0123456789"),
}
UPPERCASE_WIDTH = 0.74
DEFAULT_WIDTH = 0.56
BOLD_FACTOR = 1.08


def load_json(path):
    """Read one JSON file."""
    with open(path, encoding="utf-8") as file:
        return json.load(file)


def character_width(character):
    """Estimate one character's width, as a fraction of the font size."""
    for width, characters in CHARACTER_WIDTHS.values():
        if character in characters:
            return width
    if character.isupper():
        return UPPERCASE_WIDTH
    return DEFAULT_WIDTH


def text_width(text, font_size, bold=False):
    """Estimate how many pixels wide a line of text will be."""
    total = 0.0
    for character in text:
        total += character_width(character)
    if bold:
        total *= BOLD_FACTOR
    return total * font_size


def wrap_text(text, font_size, max_width, bold=False):
    """Split text into lines at spaces so each line fits within max_width.

    A single word longer than max_width gets a line to itself rather than
    being cut, so no text is ever lost.
    """
    lines = []
    current = ""
    for word in text.split(" "):
        candidate = word if current == "" else current + " " + word
        if current == "" or text_width(candidate, font_size, bold) <= max_width:
            current = candidate
        else:
            lines.append(current)
            current = word
    lines.append(current)
    return lines


def column_widths(header_lines, row_lines):
    """Work out each column's width from its widest header line or cell line."""
    widths = []
    for column, lines in enumerate(header_lines):
        widest = 0.0
        for line in lines:
            widest = max(widest, text_width(line, CELL_FONT_SIZE, bold=True))
        for row in row_lines:
            for line in row[column]:
                widest = max(widest, text_width(line, CELL_FONT_SIZE))
        widths.append(round(widest + 2 * CELL_PADDING_X))
    return widths


def row_height(cell_lines):
    """Return a row's height: enough for its cell with the most lines."""
    most_lines = 1
    for lines in cell_lines:
        most_lines = max(most_lines, len(lines))
    return text_block_height(most_lines, CELL_FONT_SIZE) + 2 * CELL_PADDING_Y


def text_block_height(line_count, font_size):
    """Return the height of a block of text lines."""
    return round(line_count * font_size * LINE_HEIGHT)


def svg_text_lines(lines, x, top, font_size, anchor, bold=False):
    """Make the SVG elements for one block of text lines, starting at the top y.

    The lines are wrapped in one <g> group, so a cell or caption that wraps
    onto several lines can still be read back as one piece of text.
    """
    elements = ["<g>"]
    weight = ' font-weight="bold"' if bold else ""
    line_height = font_size * LINE_HEIGHT
    for index, line in enumerate(lines):
        # y is the text's baseline. Placing it about 0.95 em below the top of
        # each line box keeps tall letters and descenders inside the box.
        baseline = round(top + index * line_height + font_size * 0.95, 1)
        elements.append(
            f'<text x="{x}" y="{baseline}" font-size="{font_size}"{weight} '
            f'text-anchor="{anchor}">{escape(line)}</text>'
        )
    elements.append("</g>")
    return elements


def is_number(value):
    """True if a cell holds a number, such as 34, 352,000, 0.5 or 0°."""
    # Thousands commas and a trailing unit sign are part of how the number is
    # written, not words, so they are removed before testing.
    cleaned = value.replace(",", "").strip()
    for unit in ("°", "%"):
        if cleaned.endswith(unit):
            cleaned = cleaned[:-1]
    try:
        float(cleaned)
    except ValueError:
        return False
    return True


def numeric_columns(rows):
    """Return one True/False per column: True when every value in it is a number."""
    column_count = len(rows[0])
    result = []
    for column in range(column_count):
        all_numbers = True
        for row in rows:
            if not is_number(row[column]):
                all_numbers = False
        result.append(all_numbers)
    return result


def cell_text_x(left, width, centered):
    """Return where a cell's text is anchored and how it is aligned.

    Numbers are easier to compare when centered in their column. Word labels
    read better left-aligned, the way text normally starts.
    """
    if centered:
        return round(left + width / 2, 1), "middle"
    return left + CELL_PADDING_X, "start"


def render_table(table):
    """Return the full SVG document for one table, as a string."""
    header_lines = []
    for name in table["columns"]:
        header_lines.append(wrap_text(name, CELL_FONT_SIZE, MAX_CELL_WIDTH, bold=True))
    row_lines = []
    for row in table["rows"]:
        cells = []
        for value in row:
            cells.append(wrap_text(value, CELL_FONT_SIZE, MAX_CELL_WIDTH))
        row_lines.append(cells)

    widths = column_widths(header_lines, row_lines)
    table_width = sum(widths)
    # The header uses the same alignment as its column, so both line up.
    centered_columns = numeric_columns(table["rows"])

    # The caption may use the table's full width, so it only wraps when it
    # would make the picture wider than the table needs to be.
    caption_max_width = max(MAX_CAPTION_WIDTH, table_width)
    caption_lines = wrap_text(table["caption"], CAPTION_FONT_SIZE, caption_max_width, bold=True)

    header_height = row_height(header_lines)
    row_heights = []
    for cells in row_lines:
        row_heights.append(row_height(cells))
    caption_height = text_block_height(len(caption_lines), CAPTION_FONT_SIZE)

    # The caption may be wider than the table, so the picture fits whichever is wider.
    caption_width = 0.0
    for line in caption_lines:
        caption_width = max(caption_width, text_width(line, CAPTION_FONT_SIZE, bold=True))
    content_width = max(table_width, round(caption_width))

    # When the caption is wider than the table, split the extra width evenly
    # on both sides so the table sits centered under the caption.
    table_left = OUTER_MARGIN + (content_width - table_width) / 2
    table_top = OUTER_MARGIN + caption_height + CAPTION_GAP
    table_height = header_height + sum(row_heights)
    total_width = content_width + 2 * OUTER_MARGIN
    total_height = table_top + table_height + OUTER_MARGIN

    parts = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{total_width}" height="{total_height}" '
        f'viewBox="0 0 {total_width} {total_height}" role="img" '
        f'font-family="{FONT_FAMILY}" fill="{TEXT_COLOR}">',
        # <title> is read aloud by screen readers.
        f"<title>{escape(table['caption'])}</title>",
        f'<rect x="0" y="0" width="{total_width}" height="{total_height}" fill="{BACKGROUND_COLOR}"/>',
    ]
    parts.extend(svg_text_lines(caption_lines, OUTER_MARGIN, OUTER_MARGIN, CAPTION_FONT_SIZE, "start", bold=True))

    # Header row first, then each data row below it.
    parts.extend(row_elements(header_lines, widths, centered_columns, table_left, table_top,
                              header_height, bold=True))
    row_top = table_top + header_height
    for cells, height in zip(row_lines, row_heights):
        parts.extend(row_elements(cells, widths, centered_columns, table_left, row_top, height))
        row_top += height

    parts.extend(border_lines(table_left, table_top, widths, header_height, row_heights))
    parts.append("</svg>")
    return "\n".join(parts) + "\n"


def row_elements(cell_lines, widths, centered_columns, table_left, row_top, height, bold=False):
    """Return the SVG text for one row, each cell centered vertically in the row."""
    elements = []
    left = table_left
    for column, lines in enumerate(cell_lines):
        text_height = text_block_height(len(lines), CELL_FONT_SIZE)
        top = row_top + (height - text_height) / 2
        x, anchor = cell_text_x(left, widths[column], centered_columns[column])
        elements.extend(svg_text_lines(lines, x, top, CELL_FONT_SIZE, anchor, bold))
        left += widths[column]
    return elements


def border_lines(table_left, table_top, widths, header_height, row_heights):
    """Return the SVG lines that draw the cell borders."""
    table_width = sum(widths)
    table_height = header_height + sum(row_heights)
    right = table_left + table_width
    bottom = table_top + table_height
    lines = []

    # Horizontal lines: under the header (thicker, to set it apart) and between rows.
    y = table_top + header_height
    lines.append(line_element(table_left, y, right, y, 2))
    for height in row_heights[:-1]:
        y += height
        lines.append(line_element(table_left, y, right, y, 1))

    # Vertical lines between columns.
    x = table_left
    for width in widths[:-1]:
        x += width
        lines.append(line_element(x, table_top, x, bottom, 1))

    # Outer border last, so it sits on top of the inner lines.
    lines.append(
        f'<rect x="{table_left}" y="{table_top}" width="{table_width}" height="{table_height}" '
        f'fill="none" stroke="{BORDER_COLOR}" stroke-width="2"/>'
    )
    return lines


def line_element(x1, y1, x2, y2, stroke_width):
    """Return one SVG <line> element in the border color."""
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" '
            f'stroke="{BORDER_COLOR}" stroke-width="{stroke_width}"/>')


def image_name(source, set_id, number):
    """Return the file name for a set's nth table, such as erross-S-DR-SOLAR-table-1.svg."""
    return f"{source}-{set_id}-table-{number}.svg"


def batch_folders(source_folder):
    """List the batch_NN/ folders inside raw/reworded/<source>/, in number order."""
    folders = []
    for folder in sorted(source_folder.iterdir()):
        # Only folders named exactly batch_ plus two digits count, so the
        # scratch/ folder and loose files next to the batches are skipped.
        # Two digits also make name order the same as number order.
        if folder.is_dir() and re.fullmatch(r"batch_\d\d", folder.name):
            folders.append(folder)
    return folders


def render_source(source):
    """Draw every table in every batch of raw/reworded/<source>/ and return the paths written."""
    source_folder = ACT_FOLDER / "raw" / "reworded" / source
    IMAGES_FOLDER.mkdir(parents=True, exist_ok=True)
    written = []
    for batch_folder in batch_folders(source_folder):
        for section in SECTIONS:
            path = batch_folder / f"{section}.json"
            if not path.exists():
                continue
            tables_by_set = load_json(path)["tables"]
            for set_id, tables in tables_by_set.items():
                # A set can have more than one table, numbered in the order stored.
                for number, table in enumerate(tables, start=1):
                    output = IMAGES_FOLDER / image_name(source, set_id, number)
                    # newline="\n" keeps the bytes the same on every computer.
                    with open(output, "w", encoding="utf-8", newline="\n") as file:
                        file.write(render_table(table))
                    written.append(output)
    return written


def main():
    """Draw the tables for the source named on the command line."""
    if len(sys.argv) != 2:
        sys.exit("usage: python3 scripts/build/render_tables.py <source>")
    for path in render_source(sys.argv[1]):
        print(f"Wrote {path}")


if __name__ == "__main__":
    main()
