import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { reviewPullRequest } from "@pull-owl/agents";
import { db, reviews } from "@pull-owl/db";
import { eq } from "drizzle-orm";
import { checkoutPullRequest, fetchPullRequestDiff } from "./github.js";

export async function processReview(reviewId: string) {
  const [review] = await db.select().from(reviews).where(eq(reviews.id, reviewId));

  if (!review) {
    throw new Error(`Review ${reviewId} does not exist.`);
  }

  await db.update(reviews).set({ status: "running" }).where(eq(reviews.id, review.id));

  const ref = { owner: review.owner, repo: review.repo, pullNumber: review.pullNumber };
  const repoDirectory = join(tmpdir(), `pullowl-review-${review.id}`);

  try {
    await rm(repoDirectory, { recursive: true, force: true });

    const diff = await fetchPullRequestDiff(ref);
    const headSha = await checkoutPullRequest(ref, repoDirectory, diff);
    const run = await reviewPullRequest({
      ref,
      prUrl: review.prUrl,
      headSha,
      diff,
      repoDirectory,
    });

    await db
      .update(reviews)
      .set({
        status: "succeeded",
        headSha,
        verdict: run.review.verdict,
        summary: run.review.summary,
        findings: run.review.findings,
        skippedFiles: run.skippedFiles,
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

function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  return String(error);
}
