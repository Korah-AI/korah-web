import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { loadDataset } from "../api/_lib/sat-datasets.js";
import { validateDataset } from "../api/_lib/sat-dataset-validation.js";
import list from "../api/sat/q.js";
import detail from "../api/sat/qi.js";
import stats from "../api/sat/s.js";

const name = "november-2026";
const publicRoot = fileURLToPath(new URL("../", import.meta.url));
async function request(handler, query) {
  const res = {
    setHeader() {},
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; },
  };
  await handler({ method: "GET", query: { dataset: name, ...query } }, res);
  return res;
}

test("November collection contains the complete validated section counts", async () => {
  const { questions, byId } = await loadDataset(name);
  assert.equal(questions.length, 355);
  assert.equal(byId.size, 355);
  assert.equal(questions.filter(q => q.section === "english").length, 185);
  assert.equal(questions.filter(q => q.section === "math").length, 170);
  assert.deepEqual(validateDataset(questions, {
    publicRoot, expected: { total: 355, sections: { english: 185, math: 170 } },
  }), []);
});

test("November filtered list agrees with counts and detail for later questions", async () => {
  const { questions } = await loadDataset(name);
  const matching = questions.filter(q => q.section === "math" && q.domain === "Algebra" && q.difficulty === "E");
  const result = await request(list, { sections: "math", domains: "Algebra", difficulties: "E" });
  assert.equal(result.code, 200);
  assert.equal(result.body.count, matching.length);
  assert.deepEqual(new Set(result.body.questions.map(q => q.id)), new Set(matching.map(q => q.id)));
  const limited = await request(list, { sections: "math", domains: "Algebra", difficulties: "E", limit: "3" });
  assert.equal(limited.body.count, Math.min(3, matching.length));
  const q = questions[100];
  const one = await request(detail, { id: q.id });
  assert.equal(one.code, 200);
  assert.deepEqual(one.body, q);
  const counts = await request(stats, {});
  assert.equal(counts.code, 200);
  assert.equal(counts.body.data.stats.totalQuestions, questions.length);
});

test("November median-range response accepts every supported integer", async () => {
  const { byId } = await loadDataset(name);
  const question = byId.get("87fa9a4c");
  const context = { window: {} };
  vm.runInNewContext(readFileSync(new URL("../sat/js/sat-shared.js", import.meta.url), "utf8"), context);
  const { isAnswerCorrect } = context.window.KorahSAT;
  for (let value = 25; value <= 34; value++) {
    assert.equal(isAnswerCorrect(question, String(value)), true);
  }
  for (const value of ["24", "35", "invalid"]) {
    assert.equal(isAnswerCorrect(question, value), false);
  }
});
