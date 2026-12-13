import { db, reviews } from "@pull-owl/db";
import { and, desc, eq, inArray, lt, or } from "drizzle-orm";
import { fetchLatestPullRequestHead } from "./github.js";
import { cancelReviewJob, enqueueReview } from "./queue.js";
import { parsePullRequestUrl } from "./schema.js";

export async function createReview(input: { userId: string; prUrl: string }) {
  const location = parsePullRequestUrl(input.prUrl);

  if (!location) {
    throw new Error(
      "Use a GitHub pull request URL such as https://github.com/owner/repo/pull/123.",
    );
  }

  return startReview({
    userId: input.userId,
    prUrl: input.prUrl,
    owner: location.owner,
    repo: location.repo,
    pullNumber: location.pullNumber,
  });
}

export async function reReview(userId: string, reviewId: string) {
  const previous = await getReview(userId, reviewId);

  if (!previous) return null;

  if (previous.status !== "succeeded" || !previous.headSha) {
    return { error: "Only a finished review with a reviewed commit can be re-reviewed." };
  }

  const latestHeadSha = await fetchLatestPullRequestHead(previous);

  if (latestHeadSha === previous.headSha) {
    return { review: previous, created: false as const };
  }

  const review = await startReview({
    userId,
    prUrl: previous.prUrl,
    owner: previous.owner,
    repo: previous.repo,
    pullNumber: previous.pullNumber,
    previousReviewId: previous.id,
  });

  return { review, created: true as const };
}

async function startReview(values: typeof reviews.$inferInsert) {
  const [review] = await db.insert(reviews).values(values).returning();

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

export type ReviewCursor = { createdAt: Date; id: string };

export async function listReviews(
  userId: string,
  options: { limit: number; cursor: ReviewCursor | null },
) {
  const { limit, cursor } = options;
  const olderThan = cursor
    ? or(
        lt(reviews.createdAt, cursor.createdAt),
        and(eq(reviews.createdAt, cursor.createdAt), lt(reviews.id, cursor.id)),
      )
    : undefined;
  const scope = eq(reviews.userId, userId);

  // One row past the page tells us whether a next page exists without counting.
  const rows = await db
    .select()
    .from(reviews)
    .where(olderThan ? and(scope, olderThan) : scope)
    .orderBy(desc(reviews.createdAt), desc(reviews.id))
    .limit(limit + 1);

  const items = rows.slice(0, limit);
  const last = items.at(-1);

  return {
    items,
    nextCursor: rows.length > limit && last ? { createdAt: last.createdAt, id: last.id } : null,
  };
}

/**
 * Deletes the reviews the user owns and returns the ids that went away. An id the user does not
 * own removes no row, so a foreign review looks the same as a missing one.
 */
export async function deleteReviews(userId: string, reviewIds: string[]) {
  const removed = await db
    .delete(reviews)
    .where(and(eq(reviews.userId, userId), inArray(reviews.id, reviewIds)))
    .returning({ id: reviews.id, status: reviews.status });

  // A queued job still waits in Redis; dropping it keeps the worker from opening a review that
  // no longer exists. A running job is locked, and the worker stops when its next poll finds no row.
  await Promise.all(
    removed
      .filter((review) => review.status === "queued")
      .map((review) => cancelReviewJob(review.id).catch(() => undefined)),
  );

  return removed.map((review) => review.id);
}

export async function getReview(userId: string, reviewId: string) {
  const [review] = await db
    .select()
    .from(reviews)
    .where(and(eq(reviews.id, reviewId), eq(reviews.userId, userId)));

  if (!review) return null;

  const [nextReview] = await db
    .select({ id: reviews.id })
    .from(reviews)
    .where(and(eq(reviews.previousReviewId, review.id), eq(reviews.userId, userId)))
    .orderBy(desc(reviews.createdAt), desc(reviews.id))
    .limit(1);

  return { ...review, nextReviewId: nextReview?.id ?? null };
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
