import { getReview, listReviews } from "./store.js";

export async function readReview(input: { reviewId: string; userId: string }) {
  const review = await getReview(input.reviewId, input.userId);

  return review;
}

export async function readReviews(userId: string) {
  return listReviews(userId);
}
