import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import {
  ASSESSMENTS, DOMAIN_CODE_TO_NAME, DOMAIN_NAME_TO_CODE, shuffleArray,
} from "./collegeboard.js";
import { publicationErrors, validateDataset } from "./sat-dataset-validation.js";

// Register collections here. Files are loaded only after rights and review are recorded.
const COLLECTIONS = {
  "november-2026": {
    manifest: new URL("./sat-datasets/november-2026.manifest.json", import.meta.url),
    inventory: new URL("./sat-datasets/november-2026.inventory.json", import.meta.url),
    questions: new URL("./sat-datasets/november-2026.questions.json", import.meta.url),
  },
};
const publicRoot = fileURLToPath(new URL("../../", import.meta.url));
const loaded = new Map();

export class DatasetError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function selectDataset(value) {
  if (value == null || value === "" || value === "live") return null;
  if (typeof value !== "string" || !Object.hasOwn(COLLECTIONS, value)) {
    throw new DatasetError(400, "Unknown SAT dataset");
  }
  return value;
}

export function datasetFiles(name) {
  const selected = selectDataset(name);
  if (!selected) throw new DatasetError(400, "A dataset must be selected");
  return COLLECTIONS[selected];
}

export function selectDatasetFromQuery(query = {}) {
  const name = selectDataset(query.dataset);
  if (name && query.assessment && String(query.assessment).toUpperCase() !== "SAT") {
    throw new DatasetError(400, "This dataset is available for SAT only");
  }
  return name;
}

async function readJson(url) {
  return JSON.parse(await readFile(url, "utf8"));
}

export async function loadDataset(name) {
  const selected = selectDataset(name);
  if (!selected) throw new DatasetError(400, "A dataset must be selected");
  if (!loaded.has(selected)) {
    const promise = (async () => {
      try {
        const files = COLLECTIONS[selected];
        const manifest = await readJson(files.manifest);
        if (manifest.dataset !== selected || publicationErrors(manifest).length) {
          throw new DatasetError(503, "This question collection is awaiting permission and independent review.");
        }
        const [inventory, questions] = await Promise.all([
          readJson(files.inventory), readJson(files.questions),
        ]);
        const errors = validateDataset(questions, inventory, manifest, { publicRoot });
        if (errors.length) throw new DatasetError(503, "This question collection did not pass validation.");
        return { manifest, questions, byId: new Map(questions.map(q => [q.id, q])) };
      } catch (error) {
        if (error instanceof DatasetError) throw error;
        throw new DatasetError(503, "This question collection is unavailable.");
      }
    })();
    loaded.set(selected, promise);
    promise.catch(() => { if (loaded.get(selected) === promise) loaded.delete(selected); });
  }
  return loaded.get(selected);
}

// Saved and review links may contain only the original question ID.
// Do not read question files for collections that have not been approved.
export async function findPublishedQuestions(ids) {
  const found = new Map();
  for (const name of Object.keys(COLLECTIONS)) {
    try {
      const dataset = await loadDataset(name);
      for (const id of ids) {
        if (dataset.byId.has(id)) found.set(id, dataset.byId.get(id));
      }
    } catch (error) {
      if (!(error instanceof DatasetError) || error.status !== 503) throw error;
    }
  }
  return found;
}

function uniqueValues(value) {
  if (value == null || value === "") return [];
  const list = Array.isArray(value) ? value : String(value).split(",");
  return [...new Set(list.map(v => String(v).trim()).filter(Boolean))];
}

function values(value) {
  const clean = uniqueValues(value);
  return !clean.length || clean.some(v => v.toLowerCase() === "any") ? null : clean;
}

export function filterDatasetQuestions(questions, filters = {}) {
  const ids = uniqueValues(filters.questionIds);
  if (ids.length) {
    const byId = new Map(questions.map(q => [q.id, q]));
    return ids.map(id => byId.get(id)).filter(Boolean);
  }
  const sections = values(filters.sections);
  const domains = values(filters.domains);
  const skills = values(filters.skills);
  const difficulties = values(filters.difficulties)?.map(d => d.toUpperCase());
  const domainNames = domains?.map(d => DOMAIN_CODE_TO_NAME[d] || d);
  const matches = questions.filter(q =>
    (!sections || sections.includes(q.section)) &&
    (!domainNames || domainNames.includes(q.domain)) &&
    (!skills || skills.includes(q.skillCd)) &&
    (!difficulties || difficulties.includes(q.difficulty))
  );
  const result = shuffleArray(matches);
  const rawLimit = filters.limit;
  const parsed = rawLimit == null || rawLimit === "" ? NaN : parseInt(String(rawLimit), 10);
  return Number.isNaN(parsed) ? result : result.slice(0, Math.max(1, parsed));
}

export function datasetFilters(query = {}) {
  return {
    sections: query.sections || query.section,
    domains: query.domains || query.domain,
    skills: query.skills || query.skill,
    difficulties: query.difficulties || query.difficulty,
    questionIds: query.questionIds || query.ids,
    limit: query.limit,
  };
}

export function datasetStats(questions, name) {
  const bucket = () => ({ total: 0, E: 0, M: 0, H: 0 });
  const stats = {
    totalQuestions: questions.length,
    domainBreakdown: {}, domainBreakdownByDifficulty: {},
    difficultyBreakdown: { E: 0, M: 0, H: 0 },
    skillBreakdown: {}, skillBreakdownByDifficulty: {},
    assessmentInfo: { assessment: "SAT", asmtEventId: ASSESSMENTS.SAT, dataset: name },
  };
  for (const code of Object.keys(DOMAIN_CODE_TO_NAME)) {
    stats.domainBreakdown[code] = 0;
    stats.domainBreakdownByDifficulty[code] = bucket();
  }
  for (const q of questions) {
    const code = DOMAIN_NAME_TO_CODE[q.domain];
    stats.domainBreakdown[code]++;
    const domain = stats.domainBreakdownByDifficulty[code];
    domain.total++;
    domain[q.difficulty]++;
    stats.difficultyBreakdown[q.difficulty]++;
    stats.skillBreakdown[q.skillCd] = (stats.skillBreakdown[q.skillCd] || 0) + 1;
    const skill = stats.skillBreakdownByDifficulty[q.skillCd] ||= bucket();
    skill.total++;
    skill[q.difficulty]++;
  }
  return stats;
}

export function respondDatasetError(res, error) {
  if (!(error instanceof DatasetError)) throw error;
  return res.status(error.status).json({ error: error.message });
}
