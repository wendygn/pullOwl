import { findReviewForUser, listReviewsForUser } from "../db.js";
import type { Review } from "../db.js";

export function getReview(reviewId: string, userId: string) {
  return findReviewForUser(reviewId, userId);
}

export function listReviews(userId: string) {
  return listReviewsForUser(userId);
}

export function toSummary(review: Review) {
  return { id: review.id, verdict: review.verdict };
}
