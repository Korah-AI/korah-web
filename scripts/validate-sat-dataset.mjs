import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { datasetFiles } from "../korah-bot/api/_lib/sat-datasets.js";
import { validateDataset } from "../korah-bot/api/_lib/sat-dataset-validation.js";

// Usage: node scripts/validate-sat-dataset.mjs [dataset]
const EXPECTED = {
  "november-2026": {
    total: 355,
    sections: { english: 185, math: 170 },
    domains: {
      "Information and Ideas": 54, "Craft and Structure": 50,
      "Expression of Ideas": 40, "Standard English Conventions": 41,
      "Algebra": 63, "Advanced Math": 45,
      "Problem-Solving and Data Analysis": 43, "Geometry and Trigonometry": 19,
    },
  },
};
const name = process.argv[2] || "november-2026";
const publicRoot = fileURLToPath(new URL("../korah-bot/", import.meta.url));
let errors;
try {
  const questions = JSON.parse(await readFile(datasetFiles(name).questions, "utf8"));
  errors = validateDataset(questions, { publicRoot, expected: EXPECTED[name] });
} catch (error) {
  errors = [error.message];
}

if (errors.length) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else {
  console.log(name + ": validation passed");
}
