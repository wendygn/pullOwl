import { Button, buttonVariants, Input, Spinner } from "@pull-owl/ui";
import { Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useEffect, useState } from "react";
import { authClient } from "../../auth/client";
import { Wordmark } from "../../marketing/components/wordmark";
import { cancelReview, fetchReview, fetchReviews, requestReview } from "../client";
import type { Review } from "../types";
import { ReviewReport } from "./review-report";

const pollIntervalMs = 2000;

export function ReviewsPage() {
  const { data: session, isPending } = authClient.useSession();
  const navigate = useNavigate();
  const [prUrl, setPrUrl] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [history, setHistory] = useState<Review[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [canceling, setCanceling] = useState(false);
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

  async function handleCancel() {
    if (!review) return;

    setCanceling(true);
    setError(null);

    try {
      const canceled = await cancelReview(review.id);
      setReview(canceled);
      setHistory((current) => current.map((item) => (item.id === canceled.id ? canceled : item)));
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : String(cancelError));
    } finally {
      setCanceling(false);
    }
  }

  async function handleSignOut() {
    await authClient.signOut();
    await navigate({ to: "/" });
  }

  if (isPending) {
    return (
      <main className="grid min-h-svh place-items-center">
        <Spinner />
      </main>
    );
  }

  if (!session) {
    return (
      <div className="min-h-svh">
        <AppHeader />
        <main className="mx-auto w-full max-w-6xl px-6">
          <div
            className="mx-auto flex min-h-[70svh] max-w-[460px] flex-col justify-center"
            data-enter
          >
            <div className="rounded-2xl border border-foreground/10 bg-card/90 p-6 shadow-[0_28px_80px_-40px_rgba(49,87,255,0.8)] backdrop-blur-xl sm:p-8">
              <h1 className="text-[24px] leading-[1.15] font-medium tracking-[-0.03em]">
                Sign in to review pull requests
              </h1>
              <p className="mt-3 text-[14px] leading-[1.6] text-muted-foreground">
                Reviews belong to an account, so you can come back to a report later.
              </p>
              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  className={`${buttonVariants()} h-11 flex-1 px-5 text-sm`}
                  data-button="primary"
                  to="/signin"
                >
                  Sign in
                </Link>
                <Link
                  className={`${buttonVariants({ variant: "outline" })} h-11 flex-1 px-5 text-sm`}
                  data-button="secondary"
                  to="/signup"
                >
                  Create an account
                </Link>
              </div>
            </div>
            <p className="mt-6 text-center text-[12px] text-muted-foreground">
              Public repositories only. No GitHub app.
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-svh">
      <AppHeader email={session.user.email} onSignOut={handleSignOut} />
      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <header>
          <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
            Workspace
          </p>
          <h1 className="mt-3 text-[28px] leading-[1.12] font-medium tracking-[-0.03em] sm:text-[32px]">
            Pull request reviews
          </h1>
          <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-muted-foreground">
            Paste a public GitHub pull request URL. pullOwl reports what is dangerous, what needs a
            fix, and what is optional.
          </p>
        </header>

        <form
          className="mt-6 rounded-xl border border-foreground/10 bg-card/90 p-4 shadow-[0_24px_70px_-45px_rgba(49,87,255,0.9)] backdrop-blur-xl sm:p-5"
          onSubmit={handleSubmit}
        >
          <label className="text-[13px] font-medium" htmlFor="pr-url">
            Pull request URL
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Input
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
              className="h-11 px-5 text-sm"
              data-button="primary"
              disabled={pending || reviewIsRunning || prUrl.trim().length === 0}
              type="submit"
            >
              {reviewIsRunning ? "Reviewing" : "Review pull request"}
            </Button>
          </div>
          <p className="mt-2.5 text-[12px] text-muted-foreground">
            Public repositories only. A private or missing pull request fails with a message that
            says so.
          </p>
          {error ? (
            <p
              className="mt-3 rounded-lg bg-destructive/8 px-3 py-2.5 text-[13px] leading-5 text-destructive"
              role="alert"
            >
              {error}
            </p>
          ) : null}
        </form>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_308px]">
          <div className="min-w-0">
            {review ? (
              <ReviewReport canceling={canceling} onCancel={handleCancel} review={review} />
            ) : (
              <EmptyReport />
            )}
          </div>

          <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
            <h2 className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
              Earlier reviews
            </h2>
            {history.length === 0 ? (
              <p className="mt-3 text-[13px] leading-[1.6] text-muted-foreground">
                Reviews you run appear here, newest first.
              </p>
            ) : (
              <ul className="mt-3 overflow-hidden rounded-xl border border-foreground/10 bg-card">
                {history.map((item) => {
                  const active = item.id === review?.id;

                  return (
                    <li className={active ? "bg-muted/60" : undefined} key={item.id}>
                      <button
                        className="flex w-full items-center justify-between gap-3 border-b border-foreground/10 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-muted/60"
                        onClick={() => setReview(item)}
                        type="button"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-[13px]">
                            <span className="font-mono text-[12px] text-muted-foreground">
                              {item.owner}/{item.repo}
                            </span>{" "}
                            #{item.pullNumber}
                          </span>
                          <span className="mt-1 block font-mono text-[11px] text-muted-foreground">
                            {formatDate(item.createdAt)}
                          </span>
                        </span>
                        <HistoryStatus review={item} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}

function AppHeader({ email, onSignOut }: { email?: string | undefined; onSignOut?: () => void }) {
  return (
    <header className="border-b border-foreground/10 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-6">
        <Link aria-label="pullOwl home" to="/">
          <Wordmark />
        </Link>
        <div className="flex items-center gap-3">
          {email ? (
            <span className="hidden max-w-[220px] truncate font-mono text-[12px] text-muted-foreground sm:block">
              {email}
            </span>
          ) : (
            <Link
              className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
              to="/signin"
            >
              Sign in
            </Link>
          )}
          {onSignOut ? (
            <button
              className="rounded-lg px-2.5 py-1.5 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={onSignOut}
              type="button"
            >
              Sign out
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}

function HistoryStatus({ review }: { review: Review }) {
  if (review.verdict === "approve") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 text-[11.5px] font-medium text-approve">
        <span className="size-1.5 rounded-full bg-approve" aria-hidden="true" />
        Approve
      </span>
    );
  }

  if (review.verdict === "needs_changes") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 text-[11.5px] font-medium text-blocker">
        <span className="size-1.5 rounded-full bg-blocker" aria-hidden="true" />
        Needs changes
      </span>
    );
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-[11.5px] text-muted-foreground">
      <span className="size-1.5 rounded-full bg-muted-foreground/60" aria-hidden="true" />
      {statusLabel[review.status]}
    </span>
  );
}

const emptyFacts = [
  "A finding names its file, its line, and what to change.",
  "Files left out of the review are listed with the reason.",
  "The verdict is approve or needs changes.",
];

function EmptyReport() {
  return (
    <section className="flex min-h-[360px] flex-col justify-center rounded-xl border border-foreground/10 bg-card/80 px-6 py-10 backdrop-blur-sm sm:px-8">
      <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
        No report open
      </p>
      <h2 className="mt-3 text-[18px] font-medium tracking-[-0.01em]">
        Paste a pull request URL to start a review.
      </h2>
      <ul className="mt-5 space-y-2.5">
        {emptyFacts.map((fact) => (
          <li className="flex gap-3 text-[14px] leading-[1.6] text-muted-foreground" key={fact}>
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

const statusLabel: Record<Review["status"], string> = {
  queued: "Queued",
  running: "Running",
  succeeded: "Done",
  failed: "Failed",
  canceled: "Canceled",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
