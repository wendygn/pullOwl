import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { reviewPullRequest } from "@pull-owl/agents";
import { db, reviews } from "@pull-owl/db";
import { and, eq, ne } from "drizzle-orm";
import { checkoutPullRequest, fetchPullRequestDiff } from "./github.js";

/** How often a running review checks whether the user cancelled it. */
const cancelPollMs = 2000;

export async function processReview(reviewId: string) {
  const [review] = await db.select().from(reviews).where(eq(reviews.id, reviewId));

  if (!review) {
    throw new Error(`Review ${reviewId} does not exist.`);
  }

  if (review.status === "canceled") return;

  // A cancel can land between the read above and this update, so the update refuses to
  // resurrect a review the user already stopped.
  await db
    .update(reviews)
    .set({ status: "running" })
    .where(and(eq(reviews.id, review.id), ne(reviews.status, "canceled")));

  const ref = { owner: review.owner, repo: review.repo, pullNumber: review.pullNumber };
  const repoDirectory = join(tmpdir(), `pullowl-review-${review.id}`);
  const cancellation = new AbortController();

  // BullMQ cannot stop a job that is already running, so the worker watches the status the
  // cancel request writes and aborts the agent run itself.
  const timer = setInterval(() => {
    void readStatus(review.id)
      .then((status) => {
        if (status === "canceled") cancellation.abort();
      })
      .catch(() => undefined);
  }, cancelPollMs);

  try {
    await rm(repoDirectory, { recursive: true, force: true });

    const diff = await fetchPullRequestDiff(ref);
    const headSha = await checkoutPullRequest(ref, repoDirectory, diff);

    if ((await readStatus(review.id)) === "canceled") return;

    const run = await reviewPullRequest({
      ref,
      prUrl: review.prUrl,
      headSha,
      diff,
      repoDirectory,
      signal: cancellation.signal,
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
      .where(and(eq(reviews.id, review.id), ne(reviews.status, "canceled")));
  } catch (error) {
    if ((await readStatus(review.id)) === "canceled") return;

    await db
      .update(reviews)
      .set({ status: "failed", error: errorMessage(error), completedAt: new Date() })
      .where(and(eq(reviews.id, review.id), ne(reviews.status, "canceled")));

    throw error;
  } finally {
    clearInterval(timer);
    await rm(repoDirectory, { recursive: true, force: true });
  }
}

async function readStatus(reviewId: string) {
  const [review] = await db
    .select({ status: reviews.status })
    .from(reviews)
    .where(eq(reviews.id, reviewId));

  return review?.status;
}

function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  return String(error);
}
