import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import {
  datasetStats, filterDatasetQuestions, selectDataset, selectDatasetFromQuery,
} from "../api/_lib/sat-datasets.js";
import { SKILLS_BY_DOMAIN, validateDataset } from "../api/_lib/sat-dataset-validation.js";
import { DOMAIN_CODE_TO_NAME } from "../api/_lib/collegeboard.js";
import list, { createQuestionListHandler } from "../api/sat/q.js";
import detail, { createQuestionDetailHandler } from "../api/sat/qi.js";
import stats, { createQuestionStatsHandler } from "../api/sat/s.js";

// Original, synthetic examples. No source PDF question content is used in tests.
const rows = [
  ["english", "Information and Ideas", "CID", "E", "mcq"],
  ["english", "Information and Ideas", "INF", "M", "mcq"],
  ["math", "Algebra", "H.A.", "E", "mcq"],
  ["math", "Algebra", "H.B.", "H", "spr"],
  ["math", "Algebra", "H.C.", "M", "spr"],
  ["math", "Advanced Math", "P.A.", "H", "mcq"],
  ["math", "Geometry and Trigonometry", "S.A.", "E", "mcq"],
];
const questions = rows.map(([section, domain, skillCd, difficulty, type], i) => {
  const id = "synthetic-" + i;
  const correctAnswers = type === "mcq" ? ["B"] : i === 3 ? ["-1/4", "-0.25"] : ["2", "3"];
  return {
    id, detailKey: id, section, domain, skillCd, difficulty, type, loaded: true,
    paragraph: i === 0 ? "<p>A garden has three rows.</p>" : "",
    stem: i === 5
      ? "<table><tr><th>t</th><td>2</td></tr></table><math><mfrac><mn>1</mn><mn>2</mn></mfrac></math>"
      : "<p>Choose the value in example " + i + ".</p>",
    options: type === "mcq" ? [{ key: "A", text: "1" }, { key: "B", text: "2" }] : [],
    correctAnswer: correctAnswers[0], correctAnswers,
    explanation: "<p>The example establishes the stated answer.</p>",
    sourceFile: section + ".pdf", sourceQuestionId: id, sourcePage: 1, answerPage: 2,
  };
});
const inventory = questions.map(q => ({
  sourceFile: q.sourceFile, sourceQuestionId: q.sourceQuestionId,
  sourcePage: q.sourcePage, answerPage: q.answerPage, section: q.section,
  domain: q.domain, skillCd: q.skillCd, difficulty: q.difficulty,
  reviewStatus: "verified", reviewReference: "synthetic test review",
}));
const manifest = {
  dataset: "synthetic",
  rights: { status: "approved", reference: "synthetic test content" },
  verification: { status: "verified", reference: "synthetic test review" },
  expected: {
    total: 7, sections: { english: 2, math: 5 },
    domains: { "Information and Ideas": 2, Algebra: 3, "Advanced Math": 1, "Geometry and Trigonometry": 1 },
  },
  sources: [
    { file: "english.pdf", section: "english", count: 2, pages: 2 },
    { file: "math.pdf", section: "math", count: 5, pages: 2 },
  ],
};
const collection = { questions, byId: new Map(questions.map(q => [q.id, q])) };
const load = async name => { assert.equal(name, "november-2026"); return collection; };
const handlers = [
  createQuestionListHandler({ load }),
  createQuestionDetailHandler({ load }),
  createQuestionStatsHandler({ load }),
];
async function request(handler, query, method = "GET") {
  const res = {
    headers: {}, setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; }, end() { return this; },
  };
  await handler({ method, query }, res);
  return res;
}
const selected = query => request(handlers[0], { dataset: "november-2026", ...query });

test("browser catalog agrees with the server classification mapping", () => {
  const context = { window: {} };
  vm.runInNewContext(readFileSync(new URL("../sat/js/sat-shared.js", import.meta.url), "utf8"), context);
  const catalog = context.window.KorahSAT.OPENSAT_CATALOG;
  for (const section of catalog.sections) for (const domain of section.domains) {
    assert.equal(DOMAIN_CODE_TO_NAME[domain.code], domain.key);
    assert.deepEqual(Array.from(domain.skills, skill => skill.code), SKILLS_BY_DOMAIN[domain.code]);
  }
});

test("full sections, filters and limits return only matching distinct questions", async () => {
  for (const [section, count] of [["english", 2], ["math", 5]]) {
    const r = await selected({ sections: section });
    assert.equal(r.code, 200);
    assert.equal(r.body.count, count);
    assert.ok(r.body.questions.every(q => q.section === section && q.loaded));
  }
  const cases = [
    [{ sections: "math", domains: "H" }, ["synthetic-2", "synthetic-3", "synthetic-4"]],
    [{ sections: "math", skills: "H.A.,H.C." }, ["synthetic-2", "synthetic-4"]],
    [{ difficulties: "E" }, ["synthetic-0", "synthetic-2", "synthetic-6"]],
    [{ difficulties: "M,H" }, ["synthetic-1", "synthetic-3", "synthetic-4", "synthetic-5"]],
    [{ sections: "math", domains: "Algebra", skills: "H.A.,H.B.", difficulties: "E" }, ["synthetic-2"]],
    [{ sections: "english", domains: "Algebra" }, []],
    [{ sections: "math", domains: "unknown" }, []],
    [{ sections: "math", domains: "H", difficulties: "M,H" }, ["synthetic-3", "synthetic-4"]],
  ];
  for (const [query, expected] of cases) {
    const r = await selected(query);
    assert.deepEqual(r.body.questions.map(q => q.id).sort(), [...expected].sort());
    assert.equal(r.body.count, expected.length);
  }
  for (const [limit, count] of [["2", 2], ["99", 5], ["", 5], ["none", 5], ["invalid", 5]]) {
    const r = await selected({ sections: "math", limit });
    assert.equal(r.body.count, count);
    assert.equal(new Set(r.body.questions.map(q => q.id)).size, count);
  }
  assert.equal(filterDatasetQuestions(questions, { sections: "math", limit: 1 }).length, 1);
});

test("statistics agree with list counts and all details remain available beyond 20", async () => {
  const r = await request(handlers[2], { dataset: "november-2026" });
  assert.equal(r.code, 200);
  const s = r.body.data.stats;
  assert.equal(s.totalQuestions, questions.length);
  assert.deepEqual(s.domainBreakdownByDifficulty.H, { total: 3, E: 1, M: 1, H: 1 });
  assert.deepEqual(s.skillBreakdownByDifficulty["H.B."], { total: 1, E: 0, M: 0, H: 1 });
  assert.deepEqual(s.difficultyBreakdown, { E: 3, M: 2, H: 2 });
  assert.equal((await selected({ sections: "math", domains: "H", difficulties: "E,M,H" })).body.count, s.domainBreakdown.H);
  const many = Array.from({ length: 25 }, (_, i) => ({ ...questions[2], id: "test-batch-" + i }));
  const batchLoad = async () => ({ questions: many, byId: new Map(many.map(q => [q.id, q])) });
  const batch = await request(createQuestionListHandler({ load: batchLoad }), { dataset: "november-2026" });
  assert.equal(batch.body.count, 25);
  const last = batch.body.questions[24];
  const d = await request(createQuestionDetailHandler({ load: batchLoad }), { dataset: "november-2026", id: last.id });
  assert.deepEqual(d.body, last);
  for (const q of questions) {
    const d = await request(handlers[1], { dataset: "november-2026", id: q.id });
    assert.deepEqual(d.body, q);
  }
});

test("explicit IDs, unknown selectors and unavailable collections are predictable", async () => {
  const r = await selected({ ids: "synthetic-2,synthetic-2,missing" });
  assert.deepEqual(r.body.questions.map(q => q.id), ["synthetic-2"]);
  assert.deepEqual(r.body.missingIds, ["missing"]);
  assert.equal((await request(handlers[1], { dataset: "november-2026", id: "missing" })).code, 404);
  for (const handler of [list, detail, stats]) {
    assert.equal((await request(handler, { dataset: "unknown", id: "x" })).code, 400);
    assert.equal((await request(handler, { dataset: "november-2026", id: "x" })).code, 503);
    assert.equal((await request(handler, { dataset: "november-2026", assessment: "PSAT", id: "x" })).code, 400);
    assert.equal((await request(handler, {}, "POST")).code, 405);
  }
  assert.equal(selectDataset(), null);
  assert.equal(selectDataset("live"), null);
  assert.throws(() => selectDataset(["november-2026"]));
  assert.equal(selectDatasetFromQuery({ dataset: "november-2026" }), "november-2026");
});

test("validator detects omissions, substitution, invalid classification, answers and assets", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "korah-dataset-"));
  try {
    writeFileSync(path.join(root, "figure.svg"), '<svg xmlns="http://www.w3.org/2000/svg"><circle cx="5" cy="5" r="3"/></svg>');
    assert.deepEqual(validateDataset(questions, inventory, manifest, { publicRoot: root }), []);
    const changed = structuredClone(questions);
    changed[0].skillCd = "H.A.";
    changed[1].id = changed[0].id;
    changed[2].correctAnswer = "Z";
    changed[3].correctAnswers = ["1/0"];
    changed[3].correctAnswer = "1/0";
    changed[4].stem = '<img src="/missing.svg">';
    changed[5].explanation = "";
    changed[6].stem = '<img src="/figure.svg">';
    const errors = validateDataset(changed, inventory, manifest, { publicRoot: root }).join("\n");
    for (const field of ["skillCd", "id", "correctAnswer", "correctAnswers", "assets", "explanation"]) {
      assert.ok(errors.includes("." + field + ":"), field);
    }
    assert.ok(validateDataset(questions.slice(1), inventory, manifest, { publicRoot: root }).some(e => e.includes("missing question")));
    const unreviewed = structuredClone(inventory);
    unreviewed[0].reviewStatus = "pending";
    assert.ok(validateDataset(questions, unreviewed, manifest, { publicRoot: root }).some(e => e.includes("reviewStatus")));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("URL handoff and grading preserve MCQ and numerical SPR behavior", () => {
  const context = { window: { location: { search: "" } }, URLSearchParams };
  vm.runInNewContext(readFileSync(new URL("../sat/js/sat-shared.js", import.meta.url), "utf8"), context);
  const api = context.window.KorahSAT;
  const url = api.buildOpenSatV1QuestionUrl({
    dataset: "november-2026", sections: ["math"], domains: ["Algebra"],
    skills: ["H.A.", "H.B."], difficulties: ["E", "H"], limit: 2, random: true,
    saved: "saved",
  });
  const parsed = api.parseOpenSatV1Query(url.slice(url.indexOf("?")));
  assert.equal(parsed.dataset, "november-2026");
  assert.equal(parsed.limit, 2);
  assert.equal(parsed.random, true);
  assert.equal(parsed.saved, "saved");
  assert.deepEqual(Array.from(parsed.skills), ["H.A.", "H.B."]);
  assert.equal(api.isAnswerCorrect(questions[2], "B"), true);
  assert.equal(api.isAnswerCorrect(questions[2], "A"), false);
  for (const answer of ["-1/4", "-0.25", "-.25"]) assert.equal(api.isAnswerCorrect(questions[3], answer), true);
  for (const answer of ["2", "3", "2.0"]) assert.equal(api.isAnswerCorrect(questions[4], answer), true);
  for (const answer of ["0", "1/0", "abc", "0.3"]) assert.equal(api.isAnswerCorrect(questions[3], answer), false);
});

test("statistics helper includes zero buckets for unselected domains", () => {
  const s = datasetStats(questions, "synthetic");
  assert.equal(s.domainBreakdown.CAS, 0);
  assert.deepEqual(s.domainBreakdownByDifficulty.CAS, { total: 0, E: 0, M: 0, H: 0 });
});

test("unselected datasets preserve live SAT and PSAT routes", async () => {
  const originalFetch = globalThis.fetch;
  const assessments = new Set();
  globalThis.fetch = async (url, options) => {
    const body = JSON.parse(options.body);
    if (String(url).endsWith("/get-questions")) {
      assessments.add(body.asmtEventId);
      return { ok: true, json: async () => [{
        external_id: "live-test-" + body.asmtEventId,
        primary_class_cd: "H", skill_cd: "H.A.", difficulty: "E",
      }] };
    }
    if (String(url).endsWith("/get-question")) {
      return { ok: true, json: async () => ({
        externalid: body.external_id, type: "mcq", stem: "Synthetic live example",
        answerOptions: [{ content: "One" }, { content: "Two" }],
        correct_answer: ["B"], rationale: "Two is the second value.",
      }) };
    }
    throw new Error("Unexpected request");
  };
  try {
    for (const [assessment, event] of [["SAT", 99], ["PSAT/NMSQT", 100], ["PSAT", 102]]) {
      const r = await request(list, { sections: "math", assessment });
      assert.equal(r.code, 200);
      assert.equal(r.body.questions[0].id, "live-test-" + event);
      assert.equal(r.body.questions[0].loaded, true);
      const s = await request(stats, { assessment });
      assert.equal(s.body.data.stats.assessmentInfo.asmtEventId, event);
      const d = await request(detail, { id: "live-test-" + event });
      assert.equal(d.code, 200);
      assert.equal(d.body.correctAnswer, "B");
    }
    assert.deepEqual([...assessments].sort(), [100, 102, 99].sort());
  } finally { globalThis.fetch = originalFetch; }
});
