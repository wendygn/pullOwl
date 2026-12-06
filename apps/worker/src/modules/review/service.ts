import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runAgent } from "@pull-owl/agents";
import { db, reviews, type SkippedFile } from "@pull-owl/db";
import { eq } from "drizzle-orm";
import { checkoutPullRequest, fetchPullRequestDiff, selectReviewedDiff } from "./github.js";
import { buildReviewPrompt } from "./prompt.js";
import { createReviewTools, type SubmittedReview } from "./tools.js";

const maxTurns = 16;

export async function processReview(reviewId: string) {
  const [review] = await db.select().from(reviews).where(eq(reviews.id, reviewId));

  if (!review) {
    throw new Error(`Review ${reviewId} does not exist.`);
  }

  await db.update(reviews).set({ status: "running" }).where(eq(reviews.id, review.id));

  const ref = { owner: review.owner, repo: review.repo, pullNumber: review.pullNumber };
  const repoDirectory = join(tmpdir(), `pullowl-review-${review.id}`);
  const captured: { review?: SubmittedReview } = {};

  try {
    await rm(repoDirectory, { recursive: true, force: true });

    const diff = await fetchPullRequestDiff(ref);
    const headSha = await checkoutPullRequest(ref, repoDirectory);
    const selected = selectReviewedDiff(diff);
    const tools = createReviewTools({
      repoDirectory,
      capture: (submitted) => {
        captured.review = submitted;
      },
    });

    const stream = await runAgent({
      prompt: buildReviewPrompt({
        ref,
        prUrl: review.prUrl,
        headSha,
        includedFiles: selected.includedFiles,
        skippedFiles: selected.skippedFiles,
        diff: selected.diff,
      }),
      tools,
      maxTurns,
    });

    await stream.result;

    if (!captured.review) {
      throw new Error("The reviewer finished without submitting a review.");
    }

    await db
      .update(reviews)
      .set({
        status: "succeeded",
        headSha,
        verdict: captured.review.verdict,
        summary: captured.review.summary,
        findings: captured.review.findings,
        skippedFiles: mergeSkippedFiles(selected.skippedFiles, captured.review.skippedFiles),
        completedAt: new Date(),
      })
      .where(eq(reviews.id, review.id));
  } catch (error) {
    await db
      .update(reviews)
      .set({ status: "failed", error: errorMessage(error), completedAt: new Date() })
      .where(eq(reviews.id, review.id));

    throw error;
  } finally {
    await rm(repoDirectory, { recursive: true, force: true });
  }
}

/** Files the checkout reported as skipped stay skipped even when the reviewer forgets them. */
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

function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  return String(error);
}
