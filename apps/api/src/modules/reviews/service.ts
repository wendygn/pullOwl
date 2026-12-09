import { db, reviews } from "@pull-owl/db";
import { and, desc, eq, inArray } from "drizzle-orm";
import { cancelReviewJob, enqueueReview } from "./queue.js";
import { parsePullRequestUrl } from "./schema.js";

export async function createReview(input: { userId: string; prUrl: string }) {
  const location = parsePullRequestUrl(input.prUrl);

  if (!location) {
    throw new Error(
      "Use a GitHub pull request URL such as https://github.com/owner/repo/pull/123.",
    );
  }

  const [review] = await db
    .insert(reviews)
    .values({
      userId: input.userId,
      prUrl: input.prUrl,
      owner: location.owner,
      repo: location.repo,
      pullNumber: location.pullNumber,
    })
    .returning();

  if (!review) {
    throw new Error("The review could not be stored.");
  }

  try {
    await enqueueReview(review.id);
  } catch (error) {
    await db
      .update(reviews)
      .set({
        status: "failed",
        error: `The review could not be queued: ${error instanceof Error ? error.message : String(error)}`,
        completedAt: new Date(),
      })
      .where(eq(reviews.id, review.id));

    throw error;
  }

  return review;
}

export function listReviews(userId: string) {
  return db
    .select()
    .from(reviews)
    .where(eq(reviews.userId, userId))
    .orderBy(desc(reviews.createdAt))
    .limit(50);
}

export async function getReview(userId: string, reviewId: string) {
  const [review] = await db
    .select()
    .from(reviews)
    .where(and(eq(reviews.id, reviewId), eq(reviews.userId, userId)));

  return review ?? null;
}

/** Returns null for a review the user does not own, so a missing review and a foreign one look alike. */
export async function cancelReview(userId: string, reviewId: string) {
  const review = await getReview(userId, reviewId);

  if (!review) return null;

  if (review.status !== "queued" && review.status !== "running") return review;

  // The worker can finish the review between the read above and this write. Then the finished
  // report stays, and the caller reads the status the worker wrote instead of a stale one.
  const [canceled] = await db
    .update(reviews)
    .set({ status: "canceled", completedAt: new Date() })
    .where(
      and(
        eq(reviews.id, review.id),
        eq(reviews.userId, userId),
        inArray(reviews.status, ["queued", "running"]),
      ),
    )
    .returning();

  if (!canceled) return getReview(userId, review.id);

  // A running job is locked and removal is a no-op, but a Redis error here must not fail a
  // cancel the database already recorded: the worker returns early on its own.
  if (review.status === "queued") {
    await cancelReviewJob(review.id).catch(() => undefined);
  }

  return canceled;
}
