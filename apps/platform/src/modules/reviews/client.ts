import type { Review } from "./types";

const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export type ReviewCursor = { createdAt: string; id: string };

export type ReviewPage = { items: Review[]; nextCursor: ReviewCursor | null };

export type ReReviewResponse = { review: Review; created: boolean };

export function requestReview(prUrl: string) {
  return send<Review>("/api/reviews", {
    method: "POST",
    body: JSON.stringify({ prUrl }),
  });
}

export function fetchReviews(
  options: { limit: number; cursor?: ReviewCursor | null } = { limit: 10 },
) {
  const params = new URLSearchParams({ limit: String(options.limit) });

  if (options.cursor) {
    params.set("before", options.cursor.createdAt);
    params.set("beforeId", options.cursor.id);
  }

  return send<ReviewPage>(`/api/reviews?${params.toString()}`);
}

export function fetchReview(reviewId: string) {
  return send<Review>(`/api/reviews/${reviewId}`);
}

export function cancelReview(reviewId: string) {
  return send<Review>(`/api/reviews/${reviewId}/cancel`, { method: "POST" });
}

export function requestReReview(reviewId: string) {
  return send<ReReviewResponse>(`/api/reviews/${reviewId}/re-review`, { method: "POST" });
}

/** Returns the ids the server removed; an id the user does not own comes back missing. */
export function deleteReviews(ids: string[]) {
  return send<{ deleted: string[] }>("/api/reviews", {
    method: "DELETE",
    body: JSON.stringify({ ids }),
  });
}

async function send<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    credentials: "include",
    headers: { "content-type": "application/json" },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;

    throw new Error(body?.error ?? `The request failed with status ${response.status}.`);
  }

  return (await response.json()) as T;
}
