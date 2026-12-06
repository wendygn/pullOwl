import { Queue } from "bullmq";
import { redisConnection } from "../../redis.js";

export type ReviewJob = {
  reviewId: string;
};

const reviewQueue = new Queue<ReviewJob>("reviews", { connection: redisConnection() });

export function enqueueReview(reviewId: string) {
  return reviewQueue.add("review", { reviewId });
}
