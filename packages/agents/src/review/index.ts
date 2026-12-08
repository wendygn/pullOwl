import type { SkippedFile } from "@pull-owl/db";
import { runAgent } from "../core.js";
import type { ReviewPullRequestInput, ReviewRun, SubmittedReview } from "../types.js";
import { selectReviewedDiff } from "./diff.js";
import { buildReviewPrompt } from "./prompt.js";
import { createReviewTools } from "./tools.js";

const maxTurns = 75;

/**
 * Reviews one pull request from a diff and a checkout of that pull request.
 *
 * The worker and the eval suite both call this, so the code under evaluation is the code
 * that serves users. Fetching the diff and cloning the repository stay with the caller
 * because both need network access to GitHub.
 */
export async function reviewPullRequest(input: ReviewPullRequestInput): Promise<ReviewRun> {
  const { ref, prUrl, headSha, diff, repoDirectory } = input;
  const selected = selectReviewedDiff(diff);
  const captured: { review?: SubmittedReview } = {};

  const tools = createReviewTools({
    repoDirectory,
    capture: (submitted) => {
      captured.review = submitted;
    },
  });

  const stream = await runAgent({
    prompt: buildReviewPrompt({
      ref,
      prUrl,
      headSha,
      includedFiles: selected.includedFiles,
      skippedFiles: selected.skippedFiles,
      diff: selected.diff,
    }),
    tools,
    maxTurns,
  });

  const outcome = await stream.result;

  if (!captured.review) {
    throw new Error("The reviewer finished without submitting a review.");
  }

  return {
    review: captured.review,
    includedFiles: selected.includedFiles,
    skippedFiles: mergeSkippedFiles(selected.skippedFiles, captured.review.skippedFiles),
    outcome,
  };
}

/** Files the diff budget dropped stay skipped even when the reviewer forgets them. */
function mergeSkippedFiles(mechanical: SkippedFile[], reported: SkippedFile[]) {
  const merged = [...mechanical];
  const knownPaths = new Set(mechanical.map((file) => file.path));

  for (const file of reported) {
    if (knownPaths.has(file.path)) continue;

    merged.push(file);
    knownPaths.add(file.path);
  }

  return merged;
}
