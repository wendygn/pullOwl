import { Queue } from "bullmq";
import { redisConnection } from "../../redis.js";

export type ReviewJob = {
  reviewId: string;
};

const reviewQueue = new Queue<ReviewJob>("reviews", { connection: redisConnection() });

export function enqueueReview(reviewId: string) {
  return reviewQueue.add("review", { reviewId }, { jobId: reviewId });
}

/**
 * A job that a worker already locked returns 0 instead of being removed, so the removal only
 * reaches the jobs that are still waiting. A running review stops because the worker watches its
 * status instead.
 */
export function cancelReviewJob(reviewId: string) {
  return reviewQueue.remove(reviewId);
}
