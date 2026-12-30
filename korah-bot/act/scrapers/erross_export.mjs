// Export the finished Erross question lists to one plain JSON file.
//
// The Erross repo builds its questions in layers: small files hold the raw
// questions, and data/english.js, math.js, reading.js and science.js combine
// them and apply fixes on top. The finished questions only exist after that
// JavaScript runs, so this script imports those four files and saves the result.
//
// Usage: node erross_export.mjs <path-to-cloned-repo> <output-json-path>
// Needs Node 22 or newer. Uses only built-in Node modules.

import { writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Import one export (for example ENGLISH_PASSAGES) from a file inside the repo.
// import() needs a file:// URL, so the path is converted first.
async function loadList(repoDir, relativeFile, exportName) {
  const fileUrl = pathToFileURL(path.resolve(repoDir, relativeFile)).href;
  const module = await import(fileUrl);
  const list = module[exportName];
  if (!Array.isArray(list)) {
    throw new Error(`${relativeFile} did not export an array named ${exportName}`);
  }
  return list;
}

// Read the two command-line arguments, load all four sections, and write them
// to one JSON file shaped like {"english": [...], "math": [...], ...}.
async function main() {
  const [repoDir, outputPath] = process.argv.slice(2);
  if (!repoDir || !outputPath) {
    console.error("Usage: node erross_export.mjs <repo-dir> <output-json>");
    process.exit(1);
  }

  const result = {
    english: await loadList(repoDir, "data/english.js", "ENGLISH_PASSAGES"),
    math: await loadList(repoDir, "data/math.js", "MATH_QUESTIONS"),
    reading: await loadList(repoDir, "data/reading.js", "READING_PASSAGES"),
    science: await loadList(repoDir, "data/science.js", "SCIENCE_SETS"),
  };

  await writeFile(outputPath, JSON.stringify(result, null, 2) + "\n", "utf8");
  console.log(`Wrote ${outputPath}`);
}

main();
