import { existsSync } from "node:fs";
import path from "node:path";
import { DOMAIN_CODE_TO_NAME, SECTION_DOMAIN_CODES } from "./collegeboard.js";

// Keep this mapping in sync with the browser catalog in sat-shared.js.
export const SKILLS_BY_DOMAIN = {
  INI: ["CID", "INF", "COE"],
  CAS: ["WIC", "TSP", "CTC"],
  EOI: ["SYN", "TRA"],
  SEC: ["BOU", "FSS"],
  H: ["H.A.", "H.B.", "H.C.", "H.D.", "H.E."],
  P: ["P.A.", "P.B.", "P.C."],
  Q: ["Q.A.", "Q.B.", "Q.C.", "Q.D.", "Q.E.", "Q.F.", "Q.G."],
  S: ["S.A.", "S.B.", "S.C.", "S.D."],
};

const DOMAIN_CODES = Object.fromEntries(
  Object.entries(DOMAIN_CODE_TO_NAME).map(([code, name]) => [name, code])
);
const present = value => typeof value === "string" && value.trim().length > 0;
const content = value => present(value) && (
  /<(?:math|img|svg|table)\b/i.test(value) ||
  value.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").trim().length > 0
);

function validSprAnswer(value) {
  if (!present(value)) return false;
  const parts = value.trim().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[\s,$]/g, "").split("/");
  return parts.length <= 2 && parts.every(p => /^-?\d*\.?\d+$/.test(p) && Number.isFinite(Number(p))) &&
    (parts.length === 1 || Number(parts[1]) !== 0);
}

// `expected` is optional: { total, sections: {name: n}, domains: {name: n} }.
export function validateDataset(questions, { publicRoot, expected = {} } = {}) {
  const errors = [];
  if (!Array.isArray(questions)) return ["questions: expected an array"];
  const counts = { sections: {}, domains: {} };
  const ids = new Set();
  const sourceKeys = new Set();
  const keyFor = q => JSON.stringify([q?.sourceFile, q?.sourceQuestionId]);
  const increment = (bucket, key) => { bucket[key] = (bucket[key] || 0) + 1; };

  if (expected.total != null && questions.length !== expected.total) {
    errors.push("questions.length: expected " + expected.total + ", got " + questions.length);
  }

  for (const q of questions) {
    const label = "question[" + (q?.id || "?") + "]";
    const fail = (field, message) => errors.push(label + "." + field + ": " + message);
    if (!q || typeof q !== "object") { fail("record", "expected an object"); continue; }
    if (!present(q.id)) fail("id", "required");
    else if (ids.has(q.id)) fail("id", "duplicate");
    ids.add(q.id);
    if (q.detailKey !== q.id) fail("detailKey", "must equal the stable source ID");
    if (!present(q.sourceQuestionId) || q.id !== q.sourceQuestionId) {
      fail("sourceQuestionId", "must match the stable question ID");
    }
    for (const field of ["sourcePage", "answerPage"]) {
      if (!Number.isInteger(q[field]) || q[field] < 1) fail(field, "must be a valid one-based source page");
    }
    const sourceKey = keyFor(q);
    if (sourceKeys.has(sourceKey)) fail("sourceQuestionId", "duplicate source identity");
    sourceKeys.add(sourceKey);
    const code = DOMAIN_CODES[q.domain];
    if (!SECTION_DOMAIN_CODES[q.section]) fail("section", "must be english or math");
    else increment(counts.sections, q.section);
    if (!code || !SECTION_DOMAIN_CODES[q.section]?.includes(code)) fail("domain", "invalid for section");
    else {
      increment(counts.domains, q.domain);
      if (!SKILLS_BY_DOMAIN[code]?.includes(q.skillCd)) fail("skillCd", "does not belong to domain");
    }
    if (!["E", "M", "H"].includes(q.difficulty)) fail("difficulty", "must be E, M or H");
    if (!["mcq", "spr"].includes(q.type)) fail("type", "must be mcq or spr");
    if (q.loaded !== true) fail("loaded", "must be true");
    if (typeof q.paragraph !== "string") fail("paragraph", "must be a string");
    for (const field of ["stem", "explanation"]) if (!content(q[field])) fail(field, "content is required");
    const answers = q.correctAnswers;
    if (!Array.isArray(answers) || !answers.length || !answers.every(present)) {
      fail("correctAnswers", "nonempty strings are required");
    } else if (q.correctAnswer !== answers[0]) fail("correctAnswer", "must equal the first accepted answer");
    if (!Array.isArray(q.options)) fail("options", "must be an array");
    else if (q.type === "mcq") {
      const keys = q.options.map(o => o?.key);
      if (keys.length < 2 || new Set(keys).size !== keys.length ||
          !q.options.every(o => present(o?.key) && content(o?.text))) {
        fail("options", "at least two unique keyed, nonempty choices are required");
      }
      if (!keys.includes(q.correctAnswer) || answers?.length !== 1) {
        fail("correctAnswer", "must be one existing option key");
      }
    } else if (q.type === "spr") {
      if (q.options.length) fail("options", "SPR options must be empty");
      if (Array.isArray(answers) && !answers.every(validSprAnswer)) {
        fail("correctAnswers", "SPR answers must be valid numbers or fractions");
      }
    }

    const fragments = [q.paragraph, q.stem, q.explanation, ...(Array.isArray(q.options) ? q.options.map(o => o?.text) : [])];
    for (const fragment of fragments.filter(present)) {
      for (const match of fragment.matchAll(/<(?:img|image)\b[^>]*?\b(?:src|href|xlink:href)\s*=\s*["']([^"']+)["']/gi)) {
        const asset = match[1];
        if (/^data:image\//i.test(asset)) continue;
        if (!publicRoot || !asset.startsWith("/") || asset.startsWith("//")) {
          fail("assets", "expected a root-relative local image: " + asset);
          continue;
        }
        const target = path.resolve(publicRoot, "." + asset.split(/[?#]/)[0]);
        const relative = path.relative(path.resolve(publicRoot), target);
        if (relative.startsWith("..") || path.isAbsolute(relative) || !existsSync(target)) {
          fail("assets", "missing local image: " + asset);
        }
      }
    }
  }
  for (const category of ["sections", "domains"]) {
    for (const [name, total] of Object.entries(expected[category] || {})) {
      if ((counts[category][name] || 0) !== total) {
        errors.push("counts." + category + "[" + name + "]: expected " + total + ", got " + (counts[category][name] || 0));
      }
    }
  }
  return errors;
}
