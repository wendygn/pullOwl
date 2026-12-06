import type { SkippedFile } from "@pull-owl/db";
import type { ReviewedDiff } from "../types.js";

/** Pull requests with more changes than this are reviewed partially, never silently. */
const reviewFileLimit = 40;
const reviewDiffLineLimit = 1500;

/** Keeps the diff that fits the review budget and reports the rest as skipped. */
export function selectReviewedDiff(diff: string): ReviewedDiff {
  const blocks = diff.split(/^(?=diff --git )/m).filter((block) => block.trim().length > 0);
  const included: string[] = [];
  const includedFiles: string[] = [];
  const skippedFiles: SkippedFile[] = [];
  let diffLines = 0;

  for (const block of blocks) {
    const path = changedPath(block);

    if (!path) {
      skippedFiles.push({
        path: "unknown",
        reason: "Not included: the diff block has no file name.",
      });
      continue;
    }

    const blockLines = block.split("\n").length;
    const overFileLimit = includedFiles.length >= reviewFileLimit;
    const overLineLimit = diffLines + blockLines > reviewDiffLineLimit;

    if (overFileLimit || overLineLimit) {
      skippedFiles.push({
        path,
        reason: "Not included: the pull request is larger than the review budget for one review.",
      });
      continue;
    }

    included.push(block);
    includedFiles.push(path);
    diffLines += blockLines;
  }

  return { diff: included.join(""), includedFiles, skippedFiles };
}

function changedPath(block: string) {
  return /^\+\+\+ b\/(.+)$/m.exec(block)?.[1];
}
