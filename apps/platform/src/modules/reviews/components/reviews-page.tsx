import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  buttonVariants,
  Input,
  Spinner,
} from "@pull-owl/ui";
import { Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useEffect, useState } from "react";
import { fetchReviews, requestReview } from "../client";
import { errorMessage, formatReviewDate } from "../format";
import { useReview } from "../hooks/use-review";
import type { Review } from "../types";
import { ReviewReport } from "./review-report";
import { ReviewsShell } from "./reviews-shell";
import { ReviewStatusLabel } from "./review-status";

const sidebarReviewCount = 6;

export function ReviewsPage({ reviewId }: { reviewId?: string | undefined }) {
  return (
    <ReviewsShell>
      <ReviewsWorkspace reviewId={reviewId} />
    </ReviewsShell>
  );
}

function ReviewsWorkspace({ reviewId }: { reviewId?: string | undefined }) {
  const navigate = useNavigate();
  const [prUrl, setPrUrl] = useState("");
  const [history, setHistory] = useState<Review[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [reReviewError, setReReviewError] = useState<string | null>(null);
  const [reReviewMessage, setReReviewMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const {
    review,
    loading: reviewLoading,
    missing: reviewMissing,
    running: reviewIsRunning,
    canceling,
    cancel,
    reReviewing,
    reReview,
  } = useReview(reviewId);
  const sidebarReviews = withOpenReview(history, review);

  useEffect(() => {
    let cancelled = false;

    void fetchReviews({ limit: sidebarReviewCount })
      .then((page) => {
        if (cancelled) return;

        setHistory(page.items);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      const created = await requestReview(prUrl);
      setPrUrl("");
      await navigate({ to: "/reviews/$reviewId", params: { reviewId: created.id } });
    } catch (submitError) {
      setError(errorMessage(submitError));
    } finally {
      setPending(false);
    }
  }

  async function handleCancel() {
    setCancelError(null);

    try {
      await cancel();
    } catch (cancelFailure) {
      setCancelError(errorMessage(cancelFailure));
    }
  }

  async function handleReReview() {
    setReReviewError(null);
    setReReviewMessage(null);

    try {
      const result = await reReview();

      if (!result) return;

      if (result.created) {
        await navigate({
          to: "/reviews/$reviewId",
          params: { reviewId: result.review.id },
        });
      } else {
        setReReviewMessage(
          `This pull request is still at commit ${result.review.headSha?.slice(0, 12) ?? "the reviewed commit"}. There is nothing new to review.`,
        );
      }
    } catch (reReviewFailure) {
      setReReviewError(errorMessage(reReviewFailure));
    }
  }

  return (
    <>
      <header>
        <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
          Workspace
        </p>
        <h1 className="mt-3 text-[28px] leading-[1.12] font-medium tracking-[-0.03em] sm:text-[32px]">
          Pull request reviews
        </h1>
        <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-body-muted">
          Paste a public GitHub pull request URL. pullOwl reports what is dangerous, what needs a
          fix, and what is optional.
        </p>
      </header>

      <form
        className="mt-6 app-card rounded-xl border border-border bg-card p-4 sm:p-5"
        onSubmit={handleSubmit}
      >
        <label className="text-[13px] font-medium" htmlFor="pr-url">
          Pull request URL
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <Input
            aria-describedby={error ? "pr-url-error" : undefined}
            aria-invalid={error ? true : undefined}
            autoComplete="off"
            className="h-11 rounded-lg font-mono text-[13px] sm:flex-1"
            id="pr-url"
            onChange={(event) => setPrUrl(event.target.value)}
            placeholder="https://github.com/owner/repo/pull/123"
            required
            type="url"
            value={prUrl}
          />
          <Button
            className="h-11 px-5 text-sm transition-transform hover:-translate-y-px active:translate-y-px"
            disabled={pending || reviewIsRunning || prUrl.trim().length === 0}
            type="submit"
          >
            {reviewIsRunning ? "Reviewing" : "Review pull request"}
          </Button>
        </div>
        {error ? (
          <p
            className="mt-2 flex items-start gap-2 text-[13px] leading-5 text-destructive"
            id="pr-url-error"
            role="alert"
          >
            <span
              aria-hidden="true"
              className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border border-current text-[10px] leading-none font-semibold"
            >
              !
            </span>
            {error}
          </p>
        ) : null}
        <p className="mt-2.5 text-[12px] text-muted-foreground">
          Public repositories only. A private or missing pull request fails with a message that says
          so.
        </p>
      </form>

      {cancelError ? (
        <Alert className="mt-6 border-destructive/20 bg-destructive-tint" variant="destructive">
          <AlertTitle>Could not cancel the review</AlertTitle>
          <AlertDescription>{cancelError}</AlertDescription>
        </Alert>
      ) : null}

      {reReviewError ? (
        <Alert className="mt-6 border-destructive/20 bg-destructive-tint" variant="destructive">
          <AlertTitle>Could not re-review the pull request</AlertTitle>
          <AlertDescription>{reReviewError}</AlertDescription>
        </Alert>
      ) : null}

      {reReviewMessage ? (
        <Alert className="mt-6">
          <AlertTitle>Already up to date</AlertTitle>
          <AlertDescription>{reReviewMessage}</AlertDescription>
        </Alert>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_308px]">
        <div className="min-w-0">
          <ReportArea
            canceling={canceling}
            onCancel={handleCancel}
            onReReview={handleReReview}
            reReviewing={reReviewing}
            review={review}
            reviewLoading={reviewLoading}
            reviewMissing={reviewMissing}
          />
        </div>

        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <h2 className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
            Earlier reviews
          </h2>
          {sidebarReviews.length === 0 ? (
            <p className="mt-3 text-[13px] leading-[1.6] text-muted-foreground">
              Reviews you run appear here, newest first.
            </p>
          ) : (
            <>
              <ul className="mt-3 overflow-hidden app-card rounded-xl border border-border bg-card">
                {sidebarReviews.map((item) => {
                  const active = item.id === review?.id;

                  return (
                    <li
                      className={`border-b border-border last:border-b-0 ${active ? "bg-primary-tint/70" : ""}`}
                      key={item.id}
                    >
                      <Link
                        aria-current={active ? "page" : undefined}
                        className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60"
                        params={{ reviewId: item.id }}
                        resetScroll={false}
                        to="/reviews/$reviewId"
                      >
                        <span className="min-w-0">
                          <span
                            className={`block truncate text-[13px] ${active ? "font-medium" : ""}`}
                          >
                            <span className="font-mono text-[12px] text-muted-foreground">
                              {item.owner}/{item.repo}
                            </span>{" "}
                            #{item.pullNumber}
                          </span>
                          <span className="mt-1 block font-mono text-[11px] text-muted-foreground">
                            {formatReviewDate(item.createdAt)}
                          </span>
                        </span>
                        <ReviewStatusLabel review={item} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Link
                className={`${buttonVariants({ variant: "outline" })} mt-2 h-11 w-full gap-1.5 text-[13px] text-muted-foreground hover:text-foreground sm:h-10`}
                to="/reviews/history"
              >
                All reviews
                <span aria-hidden="true">→</span>
              </Link>
            </>
          )}
        </aside>
      </div>
    </>
  );
}

/** Keeps the open review in the sidebar when it is older than the six most recent ones. */
function withOpenReview(reviews: Review[], open: Review | null) {
  if (!open) return reviews;

  if (!reviews.some((item) => item.id === open.id)) {
    return [open, ...reviews.slice(0, sidebarReviewCount - 1)];
  }

  return reviews.map((item) => (item.id === open.id ? open : item));
}

type ReportAreaProps = {
  review: Review | null;
  reviewLoading: boolean;
  reviewMissing: boolean;
  canceling: boolean;
  onCancel: () => void;
  onReReview: () => void;
  reReviewing: boolean;
};

function ReportArea({
  review,
  reviewLoading,
  reviewMissing,
  canceling,
  onCancel,
  onReReview,
  reReviewing,
}: ReportAreaProps) {
  if (review) {
    return (
      <ReviewReport
        canceling={canceling}
        onCancel={onCancel}
        onReReview={onReReview}
        reReviewing={reReviewing}
        review={review}
      />
    );
  }

  if (reviewLoading) {
    return (
      <section className="grid min-h-[360px] place-items-center app-card rounded-xl border border-border bg-card">
        <Spinner />
      </section>
    );
  }

  if (reviewMissing) {
    return (
      <section className="flex min-h-[360px] flex-col justify-center app-card rounded-xl border border-border bg-card px-6 py-10 sm:px-8">
        <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
          No report
        </p>
        <h2 className="mt-3 text-[18px] font-medium tracking-[-0.01em]">Review not found.</h2>
        <p className="mt-2 max-w-[62ch] text-[14px] leading-[1.6] text-body-muted">
          This review does not exist, or it belongs to another account.
        </p>
        <Link
          className={`${buttonVariants({ variant: "outline" })} mt-5 h-11 w-fit px-4 text-sm sm:h-10`}
          to="/reviews"
        >
          Back to the workspace
        </Link>
      </section>
    );
  }

  return <EmptyReport />;
}

const emptyFacts = [
  "A finding names its file, its line, and what to change.",
  "Files left out of the review are listed with the reason.",
  "The verdict is approve or needs changes.",
];

function EmptyReport() {
  return (
    <section className="flex min-h-[360px] flex-col justify-center app-card rounded-xl border border-border bg-card px-6 py-10 sm:px-8">
      <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
        No report open
      </p>
      <h2 className="mt-3 text-[18px] font-medium tracking-[-0.01em]">
        Paste a pull request URL to start a review.
      </h2>
      <ul className="mt-5 space-y-2.5">
        {emptyFacts.map((fact) => (
          <li className="flex gap-3 text-[14px] leading-[1.6] text-body-muted" key={fact}>
            <span
              className="mt-2 size-1 shrink-0 rounded-full bg-foreground/25"
              aria-hidden="true"
            />
            {fact}
          </li>
        ))}
      </ul>
    </section>
  );
}
