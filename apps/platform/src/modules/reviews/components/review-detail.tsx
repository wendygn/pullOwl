import { Alert, AlertDescription, AlertTitle, buttonVariants, Spinner } from "@pull-owl/ui";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { errorMessage } from "../format";
import { useReview } from "../hooks/use-review";
import type { Review } from "../types";
import { ReviewReport } from "./review-report";
import { ReviewsShell } from "./reviews-shell";

export function ReviewDetailPage({ reviewId }: { reviewId: string }) {
  return (
    <ReviewsShell>
      <ReviewDetail reviewId={reviewId} />
    </ReviewsShell>
  );
}

function ReviewDetail({ reviewId }: { reviewId: string }) {
  const navigate = useNavigate();
  const { review, loading, missing, canceling, cancel, reReviewing, reReview } =
    useReview(reviewId);
  const [error, setError] = useState<string | null>(null);
  const [reReviewError, setReReviewError] = useState<string | null>(null);
  const [reReviewMessage, setReReviewMessage] = useState<string | null>(null);

  async function handleCancel() {
    setError(null);

    try {
      await cancel();
    } catch (cancelError) {
      setError(errorMessage(cancelError));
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
          to: "/reviews/history/$reviewId",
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
      <Link
        className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        to="/reviews/history"
      >
        <span aria-hidden="true">←</span>
        Review history
      </Link>

      <div className="mt-5 max-w-[860px] space-y-4">
        {error ? (
          <Alert className="border-destructive/20 bg-destructive-tint" variant="destructive">
            <AlertTitle>Could not cancel the review</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        {reReviewError ? (
          <Alert className="border-destructive/20 bg-destructive-tint" variant="destructive">
            <AlertTitle>Could not re-review the pull request</AlertTitle>
            <AlertDescription>{reReviewError}</AlertDescription>
          </Alert>
        ) : null}

        {reReviewMessage ? (
          <Alert>
            <AlertTitle>Already up to date</AlertTitle>
            <AlertDescription>{reReviewMessage}</AlertDescription>
          </Alert>
        ) : null}

        <DetailBody
          canceling={canceling}
          loading={loading}
          missing={missing}
          onCancel={handleCancel}
          onReReview={handleReReview}
          reReviewing={reReviewing}
          review={review}
        />
      </div>
    </>
  );
}

type DetailBodyProps = {
  review: Review | null;
  loading: boolean;
  missing: boolean;
  canceling: boolean;
  onCancel: () => void;
  onReReview: () => void;
  reReviewing: boolean;
};

function DetailBody({
  review,
  loading,
  missing,
  canceling,
  onCancel,
  onReReview,
  reReviewing,
}: DetailBodyProps) {
  if (review) {
    return (
      <ReviewReport
        canceling={canceling}
        historyView
        onCancel={onCancel}
        onReReview={onReReview}
        reReviewing={reReviewing}
        review={review}
      />
    );
  }

  if (loading) {
    return (
      <section className="grid min-h-[360px] place-items-center app-card rounded-xl border border-border bg-card">
        <Spinner />
      </section>
    );
  }

  if (missing) {
    return (
      <section className="flex min-h-[360px] flex-col justify-center app-card rounded-xl border border-border bg-card px-6 py-10 sm:px-8">
        <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
          No report
        </p>
        <h1 className="mt-3 text-[18px] font-medium tracking-[-0.01em]">Review not found.</h1>
        <p className="mt-2 max-w-[62ch] text-[14px] leading-[1.6] text-body-muted">
          This review does not exist, or it belongs to another account.
        </p>
        <Link
          className={`${buttonVariants({ variant: "outline" })} mt-5 h-11 w-fit px-4 text-sm sm:h-10`}
          to="/reviews/history"
        >
          Back to the history
        </Link>
      </section>
    );
  }

  return null;
}
