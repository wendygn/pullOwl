import { Alert, AlertDescription, AlertTitle, Button, buttonVariants, Spinner } from "@pull-owl/ui";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { fetchReviews, type ReviewCursor } from "../client";
import { errorMessage, formatReviewDate } from "../format";
import type { Review } from "../types";
import { ReviewStatusLabel } from "./review-status";
import { ReviewsShell } from "./reviews-shell";

const historyPageSize = 10;

export function ReviewHistoryPage() {
  return (
    <ReviewsShell>
      <ReviewHistory />
    </ReviewsShell>
  );
}

function ReviewHistory() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [cursor, setCursor] = useState<ReviewCursor | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void fetchReviews({ limit: historyPageSize })
      .then((page) => {
        if (cancelled) return;

        setReviews(page.items);
        setCursor(page.nextCursor);
      })
      .catch((fetchError: unknown) => {
        if (cancelled) return;

        setError(errorMessage(fetchError));
      })
      .finally(() => {
        if (cancelled) return;

        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLoadMore() {
    if (!cursor || loadingMore) return;

    setLoadingMore(true);
    setError(null);

    try {
      const page = await fetchReviews({ limit: historyPageSize, cursor });

      setReviews((current) => [...current, ...page.items]);
      setCursor(page.nextCursor);
    } catch (fetchError) {
      setError(errorMessage(fetchError));
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <>
      <Link
        className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        to="/reviews"
      >
        <span aria-hidden="true">←</span>
        Workspace
      </Link>

      <header className="mt-5">
        <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
          History
        </p>
        <h1 className="mt-3 text-[28px] leading-[1.12] font-medium tracking-[-0.03em] sm:text-[32px]">
          Review history
        </h1>
        <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-body-muted">
          Every review you have run, newest first.
        </p>
      </header>

      {error ? (
        <Alert className="mt-6 border-destructive/20 bg-destructive-tint" variant="destructive">
          <AlertTitle>Could not load the history</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {error && reviews.length === 0 ? null : <HistoryList loading={loading} reviews={reviews} />}

      {cursor ? (
        <div className="mt-6 flex justify-center">
          <Button
            className="h-11 px-5 text-sm sm:h-10"
            disabled={loadingMore}
            onClick={handleLoadMore}
            type="button"
            variant="outline"
          >
            {loadingMore ? "Loading" : "Load more"}
          </Button>
        </div>
      ) : null}
    </>
  );
}

function HistoryList({ loading, reviews }: { loading: boolean; reviews: Review[] }) {
  if (loading) {
    return (
      <div className="mt-8 grid min-h-[200px] place-items-center">
        <Spinner />
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <section className="mt-8 rounded-xl border border-border bg-card px-6 py-10">
        <h2 className="text-[18px] font-medium tracking-[-0.01em]">No reviews yet.</h2>
        <p className="mt-2 max-w-[62ch] text-[14px] leading-[1.6] text-body-muted">
          Paste a pull request URL in the workspace to run the first one.
        </p>
        <Link
          className={`${buttonVariants({ variant: "outline" })} mt-5 h-11 px-4 text-[13px] sm:h-10`}
          to="/reviews"
        >
          Go to the workspace
        </Link>
      </section>
    );
  }

  return (
    <div className="mt-8 overflow-hidden rounded-xl border border-border bg-card">
      <div className="hidden border-b border-border px-4 py-2.5 font-mono text-[11px] tracking-wide text-muted-foreground uppercase sm:grid sm:grid-cols-[minmax(0,1fr)_140px_120px]">
        <span>Pull request</span>
        <span>Verdict</span>
        <span className="text-right">Date</span>
      </div>
      <ul>
        {reviews.map((item) => (
          <li className="border-b border-border last:border-b-0" key={item.id}>
            <Link
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 transition-colors hover:bg-muted/60 sm:grid-cols-[minmax(0,1fr)_140px_120px]"
              params={{ reviewId: item.id }}
              to="/reviews/history/$reviewId"
            >
              <span className="min-w-0">
                <span className="block truncate text-[13.5px]">
                  <span className="font-mono text-[12px] text-muted-foreground">
                    {item.owner}/{item.repo}
                  </span>{" "}
                  #{item.pullNumber}
                </span>
                <span className="mt-1 block font-mono text-[11px] text-muted-foreground sm:hidden">
                  {formatReviewDate(item.createdAt)}
                </span>
              </span>
              <ReviewStatusLabel review={item} />
              <span className="hidden text-right font-mono text-[11.5px] text-muted-foreground sm:block">
                {formatReviewDate(item.createdAt)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
