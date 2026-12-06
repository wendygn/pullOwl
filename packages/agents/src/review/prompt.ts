import type { SkippedFile } from "@pull-owl/db";
import type { PullRequestRef } from "../types.js";

export function buildReviewPrompt(input: {
  ref: PullRequestRef;
  prUrl: string;
  headSha: string;
  includedFiles: string[];
  skippedFiles: SkippedFile[];
  diff: string;
}) {
  const { ref, prUrl, headSha, includedFiles, skippedFiles, diff } = input;
  const skippedSection =
    skippedFiles.length === 0
      ? "Every changed file is included below."
      : [
          "These changed files are NOT included in the diff below. You cannot review them:",
          ...skippedFiles.map((file) => `- ${file.path} (${file.reason})`),
          "Repeat them in `skippedFiles` when you submit the review.",
        ].join("\n");

  return [
    `Review pull request ${ref.owner}/${ref.repo}#${ref.pullNumber}: ${prUrl}`,
    `Reviewed commit: ${headSha}`,
    "",
    `Changed files included in the diff (${includedFiles.length}):`,
    ...includedFiles.map((file) => `- ${file}`),
    "",
    skippedSection,
    "",
    "The checkout is available to the file tools. Diff:",
    "",
    "```diff",
    diff,
    "```",
  ].join("\n");
}
