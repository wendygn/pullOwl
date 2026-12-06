import { Worker } from "bullmq";
import { processReview } from "./modules/review/service.js";
import { redisConnection } from "./redis.js";

const worker = new Worker<{ reviewId: string }>(
  "reviews",
  async (job) => processReview(job.data.reviewId),
  { connection: redisConnection(), concurrency: 2 },
);

worker.on("completed", (job) => {
  console.log(`Review ${job.data.reviewId} finished.`);
});

worker.on("failed", (job, error) => {
  console.error(`Review ${job?.data.reviewId ?? "unknown"} failed:`, error);
});

console.log("Review worker running.");
