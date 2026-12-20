import { createHash } from "node:crypto";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { datasetFiles } from "../korah-bot/api/_lib/sat-datasets.js";
import { publicationErrors, validateDataset } from "../korah-bot/api/_lib/sat-dataset-validation.js";

// Usage: node scripts/validate-sat-dataset.mjs november-2026 [--source-dir PATH]
const args = process.argv.slice(2);
const name = args[0] || "november-2026";
const sourceFlag = args.indexOf("--source-dir");
if ((sourceFlag !== -1 && !args[sourceFlag + 1]) ||
    args.some((arg, i) => i > 0 && i !== sourceFlag && i !== sourceFlag + 1)) {
  console.error("Usage: node scripts/validate-sat-dataset.mjs [dataset] [--source-dir PATH]");
  process.exit(1);
}
const publicRoot = fileURLToPath(new URL("../korah-bot/", import.meta.url));
const errors = [];
const readJson = async url => JSON.parse(await readFile(url, "utf8"));

try {
  const files = datasetFiles(name);
  const manifest = await readJson(files.manifest);
  if (manifest.dataset !== name) errors.push("manifest.dataset: does not match selection");
  errors.push(...publicationErrors(manifest));
  for (const field of ["inventory", "questions"]) {
    try { await access(files[field]); }
    catch { errors.push(field + ": missing " + fileURLToPath(files[field])); }
  }
  if (sourceFlag !== -1) {
    for (const source of manifest.sources || []) {
      try {
        const bytes = await readFile(path.join(args[sourceFlag + 1], source.file));
        const hash = createHash("sha256").update(bytes).digest("hex");
        if (hash !== source.sha256) errors.push("sources[" + source.file + "].sha256: mismatch");
      } catch (error) {
        errors.push("sources[" + source.file + "]: " + error.message);
      }
    }
  }
  // Do not read question content before permission has been recorded.
  if (!errors.length) {
    const [questions, inventory] = await Promise.all([readJson(files.questions), readJson(files.inventory)]);
    errors.push(...validateDataset(questions, inventory, manifest, { publicRoot }));
  }
} catch (error) {
  errors.push(error.message);
}

if (errors.length) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else {
  console.log(name + ": validation passed");
}
