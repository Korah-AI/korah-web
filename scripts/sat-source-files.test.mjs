import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { checkSatSourceFiles } from "./lib/sat-source-files.mjs";

test("source check reads PDFs and reports missing or changed files", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "sat-source-test-"));
  try {
    const bytes = Buffer.from("%PDF-1.4\nsynthetic test file");
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    await writeFile(path.join(dir, "sample.pdf"), bytes);
    const check = sources => checkSatSourceFiles({ sources }, dir);
    assert.deepEqual(await check([{ file: "sample.pdf", sha256 }]), []);
    assert.match((await check([{ file: "missing.pdf", sha256 }]))[0], /could not read/);
    assert.match((await check([{ file: "sample.pdf", sha256: "0".repeat(64) }]))[0], /mismatch/);
    await writeFile(path.join(dir, "sample.pdf"), "not a PDF");
    assert.ok((await check([{ file: "sample.pdf", sha256 }])).some(e => e.includes("not a PDF")));
    assert.match((await check([{ file: "../sample.pdf", sha256 }]))[0], /filename/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
