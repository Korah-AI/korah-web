import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

// Check the original files without extracting or publishing their contents.
export async function checkSatSourceFiles(manifest, sourceDir) {
  const errors = [];
  if (!sourceDir || !Array.isArray(manifest?.sources) || !manifest.sources.length) {
    return ["sources: a source directory and a nonempty source manifest are required"];
  }
  for (const source of manifest.sources) {
    const label = "sources[" + (source?.file || "?") + "]";
    if (typeof source?.file !== "string" || path.basename(source.file) !== source.file ||
        !/^[a-f0-9]{64}$/i.test(source.sha256 || "")) {
      errors.push(label + ": expected a filename and SHA-256 hash");
      continue;
    }
    try {
      const bytes = await readFile(path.join(sourceDir, source.file));
      if (!bytes.subarray(0, 5).equals(Buffer.from("%PDF-"))) errors.push(label + ": not a PDF");
      const hash = createHash("sha256").update(bytes).digest("hex");
      if (hash !== source.sha256.toLowerCase()) errors.push(label + ".sha256: mismatch");
    } catch (error) {
      errors.push(label + ": could not read file (" + (error.code || error.message) + ")");
    }
  }
  return errors;
}
