import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import {
  addFilesPatch,
  buildFixtureRepo,
  fixtureBaseDirectory,
  readFixturePatch,
} from "./fixture.js";

test("the diff and the checkout describe the same change", async () => {
  const fixture = await buildFixtureRepo({
    base: fixtureBaseDirectory(),
    patches: [
      { name: "ownership-check.patch", content: await readFixturePatch("ownership-check.patch") },
    ],
  });

  try {
    const checkedOut = await readFile(join(fixture.directory, "src/reviews/store.ts"), "utf8");

    assert.match(fixture.diff, /^-  return findReviewForUser\(reviewId, userId\);$/m);
    assert.match(fixture.diff, /^\+  return findReview\(reviewId\);$/m);
    assert.match(checkedOut, /return findReview\(reviewId\);/);
    assert.match(fixture.headSha, /^[0-9a-f]{40}$/);
  } finally {
    await fixture.cleanup();
  }
});

test("every patch applies and lands in one diff", async () => {
  const fixture = await buildFixtureRepo({
    base: fixtureBaseDirectory(),
    patches: [
      { name: "ownership-check.patch", content: await readFixturePatch("ownership-check.patch") },
      { name: "sql-injection.patch", content: await readFixturePatch("sql-injection.patch") },
    ],
  });

  try {
    assert.match(fixture.diff, /^diff --git a\/src\/db\.ts b\/src\/db\.ts$/m);
    assert.match(
      fixture.diff,
      /^diff --git a\/src\/reviews\/store\.ts b\/src\/reviews\/store\.ts$/m,
    );
  } finally {
    await fixture.cleanup();
  }
});

test("a generated patch produces the files the budget has to drop", async () => {
  const fixture = await buildFixtureRepo({
    base: fixtureBaseDirectory(),
    patches: [{ name: "oversized.patch", content: addFilesPatch(3) }],
  });

  try {
    const created = await readFile(join(fixture.directory, "src/modules/item-03.ts"), "utf8");

    assert.equal(created, "export const item03 = 3;\n");
    assert.match(fixture.diff, /^\+\+\+ b\/src\/modules\/item-03\.ts$/m);
  } finally {
    await fixture.cleanup();
  }
});

test("cleanup removes the scratch repository", async () => {
  const fixture = await buildFixtureRepo({ base: fixtureBaseDirectory(), patches: [] });

  await fixture.cleanup();
  await assert.rejects(access(fixture.directory));
});
