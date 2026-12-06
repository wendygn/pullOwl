import { readReview, readReviews } from "./service.js";

export async function handleReadReview(input: { reviewId: string; userId: string }) {
  return readReview(input);
}

export async function handleListReviews(userId: string) {
  return readReviews(userId);
}
