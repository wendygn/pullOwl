import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Spinner } from "@pull-owl/ui";
import { Link } from "@tanstack/react-router";
import { type FormEvent, useEffect, useState } from "react";
import { authClient } from "../../auth/client";
import { fetchReview, fetchReviews, requestReview } from "../client";
import type { Review } from "../types";
import { ReviewReport } from "./review-report";

const pollIntervalMs = 2000;

export function ReviewsPage() {
  const { data: session, isPending } = authClient.useSession();
  const [prUrl, setPrUrl] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [history, setHistory] = useState<Review[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const reviewIsRunning =
    review !== null && (review.status === "queued" || review.status === "running");

  useEffect(() => {
    if (!session) return;

    let cancelled = false;

    void fetchReviews()
      .then((reviews) => {
        if (cancelled) return;

        setHistory(reviews);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [session]);

  useEffect(() => {
    if (!review || !reviewIsRunning) return;

    const reviewId = review.id;
    const timer = setInterval(() => {
      void fetchReview(reviewId)
        .then((updated) => {
          setReview(updated);
          setHistory((current) => [updated, ...current.filter((item) => item.id !== updated.id)]);
        })
        .catch(() => undefined);
    }, pollIntervalMs);

    return () => clearInterval(timer);
  }, [review, reviewIsRunning]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      const created = await requestReview(prUrl);
      setReview(created);
      setHistory((current) => [created, ...current]);
      setPrUrl("");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : String(submitError));
    } finally {
      setPending(false);
    }
  }

  if (isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Spinner />
      </main>
    );
  }

  if (!session) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-4">
        <p className="text-sm text-muted-foreground">Sign in to review pull requests.</p>
        <Link className="text-sm underline" to="/signin">
          Sign in
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-4 py-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Pull request reviews</h1>
        <p className="text-sm text-muted-foreground">
          Paste a public GitHub pull request URL and PullOwl will report what is dangerous, what
          needs fixing, and what is optional.
        </p>
      </header>

      <Card>
        <CardContent className="pt-6">
          <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
            <Input
              onChange={(event) => setPrUrl(event.target.value)}
              placeholder="https://github.com/owner/repo/pull/123"
              value={prUrl}
            />
            <Button disabled={pending || reviewIsRunning || prUrl.trim().length === 0} type="submit">
              Review
            </Button>
          </form>
          {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
        </CardContent>
      </Card>

      {review ? <ReviewReport review={review} /> : null}

      {history.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Earlier reviews</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {history.map((item) => (
                <li key={item.id}>
                  <button
                    className="flex w-full items-center justify-between gap-3 py-2 text-left text-sm hover:underline"
                    onClick={() => setReview(item)}
                    type="button"
                  >
                    <span>{`${item.owner}/${item.repo}#${item.pullNumber}`}</span>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      {item.verdict ? <Badge variant="outline">{item.verdict}</Badge> : null}
                      {item.status}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </main>
  );
}
