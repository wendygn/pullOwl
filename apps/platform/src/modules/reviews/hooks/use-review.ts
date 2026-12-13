import { useEffect, useState } from "react";
import { cancelReview, fetchReview, requestReReview } from "../client";
import type { Review } from "../types";

const pollIntervalMs = 2000;

/**
 * Reads one review and keeps it current while it runs. The id is the source of truth: a review
 * fetched for one id is never returned for another, so a slow response cannot overwrite the panel.
 */
export function useReview(reviewId: string | undefined) {
  const [review, setReview] = useState<Review | null>(null);
  const [missingReviewId, setMissingReviewId] = useState<string | null>(null);
  const [canceling, setCanceling] = useState(false);
  const [reReviewing, setReReviewing] = useState(false);
  const openReview = review?.id === reviewId ? review : null;
  const missing = reviewId !== undefined && missingReviewId === reviewId;
  const loading = reviewId !== undefined && openReview === null && !missing;
  const running =
    openReview !== null && (openReview.status === "queued" || openReview.status === "running");

  useEffect(() => {
    if (!reviewId) return;

    let cancelled = false;

    setMissingReviewId(null);

    void fetchReview(reviewId)
      .then((fetched) => {
        if (cancelled) return;

        setReview(fetched);
      })
      .catch(() => {
        if (cancelled) return;

        setMissingReviewId(reviewId);
      });

    return () => {
      cancelled = true;
    };
  }, [reviewId]);

  useEffect(() => {
    if (!reviewId || !running) return;

    const timer = setInterval(() => {
      void fetchReview(reviewId)
        .then((updated) => setReview(updated))
        .catch(() => undefined);
    }, pollIntervalMs);

    return () => clearInterval(timer);
  }, [reviewId, running]);

  async function cancel() {
    if (!reviewId) return;

    setCanceling(true);

    try {
      setReview(await cancelReview(reviewId));
    } finally {
      setCanceling(false);
    }
  }

  async function reReview() {
    if (!reviewId) return;

    setReReviewing(true);

    try {
      const result = await requestReReview(reviewId);

      if (!result.created) setReview(result.review);

      return result;
    } finally {
      setReReviewing(false);
    }
  }

  return {
    review: openReview,
    loading,
    missing,
    running,
    canceling,
    cancel,
    reReviewing,
    reReview,
  };
}
