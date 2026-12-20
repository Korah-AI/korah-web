import { access, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { datasetFiles } from "../korah-bot/api/_lib/sat-datasets.js";
import { publicationErrors, validateDataset } from "../korah-bot/api/_lib/sat-dataset-validation.js";
import { checkSatSourceFiles } from "./lib/sat-source-files.mjs";

// Usage: node scripts/validate-sat-dataset.mjs [dataset] [--source-dir PATH] [--sources-only]
const args = process.argv.slice(2);
let name = "november-2026", sourceDir, sourcesOnly = false, named = false, invalid = false;
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === "--source-dir" && !sourceDir && args[i + 1] && !args[i + 1].startsWith("--")) {
    sourceDir = args[++i];
  } else if (arg === "--sources-only" && !sourcesOnly) {
    sourcesOnly = true;
  } else if (!arg.startsWith("-") && !named) {
    name = arg;
    named = true;
  } else invalid = true;
}
if (invalid || (sourcesOnly && !sourceDir)) {
  console.error("Usage: node scripts/validate-sat-dataset.mjs [dataset] [--source-dir PATH] [--sources-only]");
  process.exit(1);
}
const publicRoot = fileURLToPath(new URL("../korah-bot/", import.meta.url));
const errors = [];
const readJson = async url => JSON.parse(await readFile(url, "utf8"));

try {
  const files = datasetFiles(name);
  const manifest = await readJson(files.manifest);
  if (manifest.dataset !== name) errors.push("manifest.dataset: does not match selection");
  if (sourceDir) errors.push(...await checkSatSourceFiles(manifest, sourceDir));
  if (!sourcesOnly) errors.push(...publicationErrors(manifest));
  // Do not read question content before permission has been recorded.
  if (!sourcesOnly) {
    for (const field of ["inventory", "questions"]) {
      try { await access(files[field]); }
      catch { errors.push(field + ": missing " + fileURLToPath(files[field])); }
    }
    if (!errors.length) {
      const [questions, inventory] = await Promise.all([readJson(files.questions), readJson(files.inventory)]);
      errors.push(...validateDataset(questions, inventory, manifest, { publicRoot }));
    }
  }
} catch (error) {
  errors.push(error.message);
}

if (errors.length) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else {
  console.log(name + (sourcesOnly ? ": source files verified" : ": validation passed"));
}
