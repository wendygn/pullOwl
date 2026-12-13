import type { AgentStream } from "@anvia/core";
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
  const { ref, prUrl, headSha, diff, repoDirectory, previousReview, signal } = input;
  const selected = selectReviewedDiff(diff);
  const captured: { review?: SubmittedReview } = {};

  const tools = createReviewTools({
    repoDirectory,
    previousFindingCount: previousReview?.findings.length ?? 0,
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
      previousReview,
    }),
    tools,
    maxTurns,
  });

  const outcome = await takeOutcome(stream, signal);

  if (!captured.review) {
    throw new Error("The reviewer finished without submitting a review.");
  }

  const findingVerifications = captured.review.findingVerifications.map((verification) => {
    const finding = previousReview?.findings[verification.findingIndex];

    if (!finding) {
      throw new Error(`The reviewer verified unknown finding ${verification.findingIndex}.`);
    }

    return {
      finding,
      status: verification.status,
      explanation: verification.explanation,
    };
  });

  return {
    review: captured.review,
    findingVerifications,
    includedFiles: selected.includedFiles,
    skippedFiles: mergeSkippedFiles(selected.skippedFiles, captured.review.skippedFiles),
    outcome,
  };
}

/**
 * Reads the run to its end, and stops it when the caller gives up on the review. The stream only
 * reacts to a cancelled run once it is consumed, so the abort listener is attached before the
 * first read.
 */
async function takeOutcome(stream: AgentStream, signal?: AbortSignal) {
  const cancel = () => stream.cancel("The review was cancelled.");

  if (signal?.aborted) {
    cancel();
  } else {
    signal?.addEventListener("abort", cancel, { once: true });
  }

  try {
    return await stream.result;
  } finally {
    signal?.removeEventListener("abort", cancel);
  }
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
