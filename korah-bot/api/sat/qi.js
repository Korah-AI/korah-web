import { normalizeQuestionContent, fetchQuestionDetail } from "../_lib/collegeboard.js";
import {
  DatasetError, findPublishedQuestions, loadDataset, respondDatasetError, selectDatasetFromQuery,
} from "../_lib/sat-datasets.js";

export const config = {
  maxDuration: 30,
};

// On-demand detail fetch for a single question. Used by the frontend's lazy
// loader as the user navigates into questions that weren't part of the initial
// "first batch" returned by /api/sat/q.
export function createQuestionDetailHandler({ load = loadDataset } = {}) {
return async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const id = String(req.query?.id || "").trim();
  if (!id) {
    return res.status(400).json({ error: "Missing id parameter" });
  }

  try {
    const name = selectDatasetFromQuery(req.query);
    const question = name
      ? (await load(name)).byId.get(id)
      : (await findPublishedQuestions([id])).get(id);
    if (question) {
      res.setHeader("Cache-Control", "public, s-maxage=86400");
      return res.status(200).json(question);
    }
    if (name) throw new DatasetError(404, "Question not found in selected dataset");
  } catch (error) {
    return respondDatasetError(res, error);
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);
    let detail;
    try {
      detail = await fetchQuestionDetail(id, controller.signal);
    } finally {
      clearTimeout(timeout);
    }

    if (!detail) {
      return res.status(404).json({ error: "Question not found", id });
    }

    res.setHeader("Cache-Control", "public, s-maxage=86400");
    res.setHeader("CDN-Cache-Control", "public, s-maxage=3600");
    res.setHeader("Vercel-CDN-Cache-Control", "public, s-maxage=86400");
    return res.status(200).json({
      id,
      ...normalizeQuestionContent(detail),
    });
  } catch (err) {
    console.error("question detail error:", err);
    const body = { error: "College Board unavailable" };
    if (process.env.VERCEL_ENV !== "production") {
      body.detail = err instanceof Error ? err.message : String(err);
    }
    return res.status(502).json(body);
  }
};
}

export default createQuestionDetailHandler();
