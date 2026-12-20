"""Export local PDF review drafts. Requires PyMuPDF. Never publishes a dataset."""
import argparse
import base64
import hashlib
import json
import re
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "korah-bot/api/_lib/sat-datasets/november-2026.manifest.json"
QUESTION = re.compile(
    r"(?m)^(\d+)\n(Easy|Medium|Hard)\n([^\n]+) · ID\s+([0-9a-f]{8})\n"
    r"Answer(?: and explanation)? ↓\n"
)
EXPLANATION = re.compile(
    r"(?m)^(\d+)\n(Easy|Medium|Hard)\nAnswer: ([^\n]+)\n"
    r"ID ([0-9a-f]{8})\nBack to question ↑\n"
)
KEY_ROW = re.compile(r"(?m)^(\d+)\n([EMH])\n([^\n]+(?:\n[0-9.,/− -]+)*)\n([0-9a-f]{8})\s*↑(?:\n|$)")
DOMAINS = {
    "Information and Ideas": "Information and Ideas",
    "Craft and Structure": "Craft and Structure",
    "Expression of Ideas": "Expression of Ideas",
    "Standard English Conventions": "Standard English Conventions",
    "Algebra": "Algebra",
    "Advanced Math": "Advanced Math",
    "Problem-Solving & Data": "Problem-Solving and Data Analysis",
    "Problem-Solving and Data Analysis": "Problem-Solving and Data Analysis",
    "Geometry & Trig": "Geometry and Trigonometry",
    "Geometry and Trigonometry": "Geometry and Trigonometry",
}
LEVELS = {"Easy": "E", "Medium": "M", "Hard": "H"}
SKILL_PREFIX = {
    "Information and Ideas": {"CID", "INF", "COE"},
    "Craft and Structure": {"WIC", "TSP", "CTC"},
    "Expression of Ideas": {"SYN", "TRA"},
    "Standard English Conventions": {"BOU", "FSS"},
    "Algebra": {"H.A.", "H.B.", "H.C.", "H.D.", "H.E."},
    "Advanced Math": {"P.A.", "P.B.", "P.C."},
    "Problem-Solving and Data Analysis": {"Q.A.", "Q.B.", "Q.C.", "Q.D.", "Q.E.", "Q.F.", "Q.G."},
    "Geometry and Trigonometry": {"S.A.", "S.B.", "S.C.", "S.D."},
}
SKILL_ALIASES = {
    "Nonlinear equations in one variable and systems of equations in two variables": "P.B.",
    "One-variable data: Distributions and measures of center and spread": "Q.C.",
}


def read_skill_catalog():
    catalog = (ROOT / "korah-bot/sat/js/sat-shared.js").read_text(encoding="utf-8")
    skills = dict(re.findall(r'key: "([^"]+)", code: "([^"]+)"', catalog))
    skills.update(SKILL_ALIASES)
    return skills


def export_pdf(source, source_path, destination):
    digest = hashlib.sha256(source_path.read_bytes()).hexdigest()
    if digest != source["sha256"]:
        raise ValueError(f"Source hash mismatch: {source_path.name}")
    pages, questions, answers, warnings = [], {}, {}, []
    domain = None
    skills = read_skill_catalog()
    with pymupdf.open(source_path) as document:
        for page_index, page in enumerate(document, 1):
            text = page.get_text()
            # A full-page rendering retains equations, graphs and choice labels
            # that PDF text extraction may omit or reorder.
            image = page.get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5), alpha=False)
            pages.append({
                "page": page_index,
                "text": text,
                "imagePngBase64": base64.b64encode(image.tobytes("png")).decode("ascii"),
            })
            first_line = text.split("\n", 1)[0].split(" · ", 1)[0]
            if first_line in DOMAINS:
                domain = DOMAINS[first_line]
            matches = list(QUESTION.finditer(text)) + list(EXPLANATION.finditer(text))
            matches.sort(key=lambda match: match.start())
            for i, match in enumerate(matches):
                body = text[match.end():matches[i + 1].start() if i + 1 < len(matches) else len(text)]
                if match.re is QUESTION:
                    number, level, skill, question_id = match.groups()
                    if question_id in questions:
                        warnings.append(f"Duplicate question ID {question_id} on page {page_index}")
                        continue
                    questions[question_id] = {
                        "sourceQuestionId": question_id, "number": int(number),
                        "sourceFile": source["file"],
                        "section": source["section"], "domain": domain,
                        "sourceSkill": skill, "skillCd": skills.get(skill),
                        "difficulty": LEVELS[level],
                        "sourcePage": page_index, "rawQuestionText": body.strip(),
                        "correctAnswer": None, "correctAnswers": [], "answerPage": None,
                        "rawExplanation": None, "reviewStatus": "pending",
                    }
                else:
                    _, _, answer, question_id = match.groups()
                    if question_id in answers:
                        warnings.append(f"Duplicate answer ID {question_id} on page {page_index}")
                    answers[question_id] = (answer, page_index, body.strip())
            for match in KEY_ROW.finditer(text):
                _, _, answer, question_id = match.groups()
                if question_id in answers:
                    warnings.append(f"Duplicate answer ID {question_id} on page {page_index}")
                answers[question_id] = (answer, page_index, None)
    for question_id, question in questions.items():
        if question_id in answers:
            answer, page_number, explanation = answers[question_id]
            accepted = [part.strip() for part in answer.split(",") if part.strip()]
            question.update(correctAnswer=accepted[0], correctAnswers=accepted,
                            answerPage=page_number, rawExplanation=explanation)
        else:
            warnings.append(f"No matched answer for {question_id}")
        if not question["domain"]:
            warnings.append(f"Unresolved domain for {question_id}")
        elif question["skillCd"] not in SKILL_PREFIX[question["domain"]]:
            warnings.append(f"Unmapped skill for {question_id}: {question['sourceSkill']}")
    for question_id in answers.keys() - questions.keys():
        warnings.append(f"Answer without question: {question_id}")
    if len(questions) != source["count"]:
        warnings.append(f"Expected {source['count']} questions, detected {len(questions)}")
    result = {
        "format": "sat-pdf-review-draft-v1", "sourceFile": source["file"],
        "sourceUrl": source.get("url"), "sourceSha256": digest,
        "section": source["section"], "rightsStatus": "unconfirmed",
        "reviewStatus": "pending", "warnings": warnings,
        "questions": list(questions.values()), "pages": pages,
    }
    destination.write_text(json.dumps(result, ensure_ascii=False), encoding="utf-8")
    print(f"{destination.name}: {len(questions)} questions, {len(answers)} answers, {len(warnings)} warnings")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, required=True)
    parser.add_argument("--output-dir", type=Path, required=True)
    parser.add_argument("--overwrite", action="store_true", help="Replace existing draft files")
    args = parser.parse_args()
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    args.output_dir.mkdir(parents=True, exist_ok=True)
    for source in manifest["sources"]:
        output = args.output_dir / (Path(source["file"]).stem + ".draft.json")
        if output.exists() and not args.overwrite:
            raise FileExistsError(f"Refusing to overwrite {output}")
        export_pdf(source, args.source_dir / source["file"], output)


if __name__ == "__main__":
    main()
