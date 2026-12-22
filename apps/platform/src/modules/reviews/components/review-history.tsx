import {
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertTitle,
  Button,
  buttonVariants,
  Checkbox,
  Spinner,
} from "@pull-owl/ui";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { deleteReviews, fetchReviews, type ReviewCursor } from "../client";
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
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  // Selection covers the rows that are loaded, never the ones still behind "Load more".
  const allLoadedSelected =
    reviews.length > 0 && reviews.every((review) => selected.has(review.id));
  const runningSelected = reviews.filter(
    (review) =>
      selected.has(review.id) && (review.status === "queued" || review.status === "running"),
  ).length;
  const description = runningNote(runningSelected);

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

  function toggleSelected(reviewId: string) {
    setSelected((current) => {
      const next = new Set(current);

      if (next.has(reviewId)) {
        next.delete(reviewId);
      } else {
        next.add(reviewId);
      }

      return next;
    });
  }

  function toggleAllLoaded() {
    setSelected(() =>
      allLoadedSelected ? new Set() : new Set(reviews.map((review) => review.id)),
    );
  }

  function handleConfirmOpenChange(open: boolean) {
    // A request in flight keeps the dialog open, so its outcome lands in one place.
    if (deleting) return;

    setConfirming(open);
  }

  async function handleDelete() {
    const ids = [...selected];

    if (ids.length === 0 || deleting) return;

    setDeleting(true);
    setDeleteError(null);

    try {
      const { deleted } = await deleteReviews(ids);
      const removed = new Set(deleted);

      setReviews((current) => current.filter((review) => !removed.has(review.id)));
      setSelected((current) => new Set([...current].filter((id) => !removed.has(id))));
      setConfirming(false);
    } catch (deleteFailure) {
      setDeleteError(errorMessage(deleteFailure));
      setConfirming(false);
    } finally {
      setDeleting(false);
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
          Every review you have run, newest first. Select the ones you no longer need and delete
          them together.
        </p>
      </header>

      {error ? (
        <Alert className="mt-6 border-destructive/20 bg-destructive-tint" variant="destructive">
          <AlertTitle>Could not load the history</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {deleteError ? (
        <Alert className="mt-6 border-destructive/20 bg-destructive-tint" variant="destructive">
          <AlertTitle>Could not delete the reviews</AlertTitle>
          <AlertDescription>{deleteError}</AlertDescription>
        </Alert>
      ) : null}

      {error && reviews.length === 0 ? null : (
        <HistoryList
          allLoadedSelected={allLoadedSelected}
          deleting={deleting}
          hasOlder={cursor !== null}
          loading={loading}
          onToggleAll={toggleAllLoaded}
          onToggleOne={toggleSelected}
          reviews={reviews}
          selected={selected}
        />
      )}

      {selected.size > 0 ? (
        <div className="sticky bottom-4 z-10 mt-4 flex flex-wrap items-center justify-between gap-3 app-card rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
          <p aria-live="polite" className="text-[13px] text-muted-foreground">
            {reviewCountLabel(selected.size)} selected
          </p>
          <div className="flex gap-2">
            <Button
              className="h-9 px-3 text-[13px]"
              disabled={deleting}
              onClick={() => setSelected(new Set())}
              type="button"
              variant="ghost"
            >
              Clear
            </Button>
            <Button
              className="h-9 px-3 text-[13px]"
              disabled={deleting}
              onClick={() => setConfirming(true)}
              type="button"
              variant="destructive"
            >
              Delete
            </Button>
          </div>
        </div>
      ) : null}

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

      <AlertDialog onOpenChange={handleConfirmOpenChange} open={confirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {reviewCountLabel(selected.size)}?</AlertDialogTitle>
            <AlertDialogDescription>
              {`The reports and their findings are removed for good.${description ? ` ${description}` : ""}`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Keep</AlertDialogCancel>
            <Button disabled={deleting} onClick={handleDelete} variant="destructive">
              {deleting ? "Deleting" : "Delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/** One review and a batch read the same way, so the count is spelled out instead of a bare number. */
function reviewCountLabel(count: number) {
  return count === 1 ? "1 review" : `${count} reviews`;
}

/**
 * Deleting a review that still runs stops it as well. Saying so keeps the outcome expected
 * instead of letting a running review look like a finished one that simply disappeared.
 */
function runningNote(count: number) {
  if (count === 0) return null;

  if (count === 1) return "It is still running, so deleting it stops the review.";

  return `${count} of them are still running, so deleting them stops the reviews.`;
}

type HistoryListProps = {
  reviews: Review[];
  selected: ReadonlySet<string>;
  loading: boolean;
  deleting: boolean;
  allLoadedSelected: boolean;
  hasOlder: boolean;
  onToggleOne: (reviewId: string) => void;
  onToggleAll: () => void;
};

function HistoryList({
  reviews,
  selected,
  loading,
  deleting,
  allLoadedSelected,
  hasOlder,
  onToggleOne,
  onToggleAll,
}: HistoryListProps) {
  if (loading) {
    return (
      <div className="mt-8 grid min-h-[200px] place-items-center">
        <Spinner />
      </div>
    );
  }

  if (reviews.length === 0) {
    return <EmptyHistory hasOlder={hasOlder} />;
  }

  return (
    <div className="mt-8 overflow-hidden app-card rounded-xl border border-border bg-card">
      <div className="hidden grid-cols-[16px_minmax(0,1fr)_140px_120px] items-center gap-3 border-b border-border px-4 py-2.5 font-mono text-[11px] tracking-wide text-muted-foreground uppercase sm:grid">
        <Checkbox
          aria-label="Select every loaded review"
          checked={allLoadedSelected}
          disabled={deleting}
          onCheckedChange={onToggleAll}
        />
        <span>Pull request</span>
        <span>Verdict</span>
        <span className="text-right">Date</span>
      </div>
      <ul>
        {reviews.map((item) => {
          const isSelected = selected.has(item.id);

          return (
            <li
              className={`grid grid-cols-[16px_minmax(0,1fr)] items-center gap-3 border-b border-border px-4 transition-colors last:border-b-0 hover:bg-muted/60 sm:grid-cols-[16px_minmax(0,1fr)_140px_120px] ${
                isSelected ? "bg-primary-tint" : ""
              }`}
              key={item.id}
            >
              <Checkbox
                aria-label={`Select ${item.owner}/${item.repo} #${item.pullNumber}`}
                checked={isSelected}
                disabled={deleting}
                onCheckedChange={() => onToggleOne(item.id)}
              />
              <Link
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3.5 sm:col-span-3 sm:grid-cols-[minmax(0,1fr)_140px_120px]"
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
          );
        })}
      </ul>
    </div>
  );
}

/**
 * A page can empty out through deletes while older reviews remain, so the empty state says
 * which one it is instead of claiming the history is gone.
 */
function EmptyHistory({ hasOlder }: { hasOlder: boolean }) {
  if (hasOlder) {
    return (
      <section className="mt-8 app-card rounded-xl border border-border bg-card px-6 py-10">
        <h2 className="text-[18px] font-medium tracking-[-0.01em]">
          Every loaded review was deleted.
        </h2>
        <p className="mt-2 max-w-[62ch] text-[14px] leading-[1.6] text-body-muted">
          Load more to reach the older reviews that were not on this page.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-8 app-card rounded-xl border border-border bg-card px-6 py-10">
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
