import { buttonVariants, Spinner } from "@pull-owl/ui";
import { Link } from "@tanstack/react-router";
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
  const { review, loading, missing, canceling, cancel } = useReview(reviewId);
  const [error, setError] = useState<string | null>(null);

  async function handleCancel() {
    setError(null);

    try {
      await cancel();
    } catch (cancelError) {
      setError(errorMessage(cancelError));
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
          <p
            className="rounded-lg bg-destructive/8 px-3 py-2.5 text-[13px] leading-5 text-destructive"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        <DetailBody
          canceling={canceling}
          loading={loading}
          missing={missing}
          onCancel={handleCancel}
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
};

function DetailBody({ review, loading, missing, canceling, onCancel }: DetailBodyProps) {
  if (review) {
    return <ReviewReport canceling={canceling} onCancel={onCancel} review={review} />;
  }

  if (loading) {
    return (
      <section className="grid min-h-[360px] place-items-center rounded-xl border border-foreground/10 bg-card">
        <Spinner />
      </section>
    );
  }

  if (missing) {
    return (
      <section className="flex min-h-[360px] flex-col justify-center rounded-xl border border-foreground/10 bg-card px-6 py-10 sm:px-8">
        <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
          No report
        </p>
        <h1 className="mt-3 text-[18px] font-medium tracking-[-0.01em]">Review not found.</h1>
        <p className="mt-2 max-w-[62ch] text-[14px] leading-[1.6] text-muted-foreground">
          This review does not exist, or it belongs to another account.
        </p>
        <Link
          className={`${buttonVariants({ variant: "outline" })} mt-5 h-10 w-fit px-4 text-sm`}
          to="/reviews/history"
        >
          Back to the history
        </Link>
      </section>
    );
  }

  return null;
}
