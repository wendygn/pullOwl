import type { Review } from "./types";

const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export function requestReview(prUrl: string) {
  return send<Review>("/api/reviews", {
    method: "POST",
    body: JSON.stringify({ prUrl }),
  });
}

export function fetchReviews() {
  return send<Review[]>("/api/reviews");
}

export function fetchReview(reviewId: string) {
  return send<Review>(`/api/reviews/${reviewId}`);
}

export function cancelReview(reviewId: string) {
  return send<Review>(`/api/reviews/${reviewId}/cancel`, { method: "POST" });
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
