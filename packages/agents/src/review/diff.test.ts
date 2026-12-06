import assert from "node:assert/strict";
import { test } from "node:test";
import { addFilesPatch } from "../evals/fixture.js";
import { selectReviewedDiff } from "./diff.js";

test("keeps a diff that fits the review budget", () => {
  const selected = selectReviewedDiff(addFilesPatch(2));

  assert.equal(selected.includedFiles.length, 2);
  assert.deepEqual(selected.includedFiles, ["src/modules/item-01.ts", "src/modules/item-02.ts"]);
  assert.deepEqual(selected.skippedFiles, []);
});

test("reports every file past the file budget instead of dropping it silently", () => {
  const selected = selectReviewedDiff(addFilesPatch(45));

  assert.equal(selected.includedFiles.length, 40);
  assert.equal(selected.skippedFiles.length, 5);
  assert.deepEqual(
    selected.skippedFiles.map((file) => file.path),
    [
      "src/modules/item-41.ts",
      "src/modules/item-42.ts",
      "src/modules/item-43.ts",
      "src/modules/item-44.ts",
      "src/modules/item-45.ts",
    ],
  );
  assert.match(selected.skippedFiles[0]?.reason ?? "", /larger than the review budget/);
});

test("reports a diff block it cannot name", () => {
  const selected = selectReviewedDiff("diff --git a/x b/x\n@@ -1 +1 @@\n-a\n+b\n");

  assert.deepEqual(selected.includedFiles, []);
  assert.equal(selected.skippedFiles.length, 1);
  assert.equal(selected.skippedFiles[0]?.path, "unknown");
});
