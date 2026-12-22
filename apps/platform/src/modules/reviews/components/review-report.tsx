import { Alert, AlertDescription, AlertTitle, Button } from "@pull-owl/ui";
import { Link } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";
import { reviewPrompt } from "../prompt";
import type {
  FindingVerification,
  FindingVerificationStatus,
  Review,
  ReviewFinding,
  ReviewSeverity,
  ReviewStatus,
} from "../types";

const severityOrder: ReviewSeverity[] = ["blocker", "fix", "nit"];

const severityLabel: Record<ReviewSeverity, string> = {
  blocker: "Blocker",
  fix: "Needs a fix",
  nit: "Nit",
};

const severityRail: Record<ReviewSeverity, string> = {
  blocker: "border-l-blocker",
  fix: "border-l-fix",
  nit: "border-l-nit",
};

type ReviewReportProps = {
  review: Review;
  onCancel?: () => void;
  canceling?: boolean;
  onReReview?: () => void;
  reReviewing?: boolean;
  historyView?: boolean;
};

export function ReviewReport({
  review,
  onCancel,
  canceling = false,
  onReReview,
  reReviewing = false,
  historyView = false,
}: ReviewReportProps) {
  const reviewIsRunning = review.status === "queued" || review.status === "running";
  const hasReviewContext =
    review.headSha !== null || review.previousReviewId !== null || Boolean(review.nextReviewId);

  return (
    <article className="overflow-hidden app-card rounded-xl border border-border bg-card">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
        <div>
          <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
            Pull request
          </p>
          <h2 className="mt-1.5 text-[16px] font-medium tracking-[-0.01em]">
            <span className="font-mono text-[13px] text-muted-foreground">
              {review.owner}/{review.repo}
            </span>{" "}
            #{review.pullNumber}
          </h2>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {review.verdict ? <VerdictChip verdict={review.verdict} /> : null}
          {review.status === "succeeded" ? null : <StatusChip status={review.status} />}
          {review.status === "succeeded" ? <CopyPromptButton review={review} /> : null}
          {review.status === "succeeded" && onReReview ? (
            <Button
              className="h-11 px-3 sm:h-8"
              disabled={reReviewing}
              onClick={onReReview}
              type="button"
              variant="outline"
            >
              {reReviewing ? "Checking" : "Review latest changes"}
            </Button>
          ) : null}
          {reviewIsRunning && onCancel ? (
            <Button
              className="h-11 px-3 sm:h-7"
              disabled={canceling}
              onClick={onCancel}
              size="sm"
              type="button"
              variant="outline"
            >
              {canceling ? "Canceling" : "Cancel"}
            </Button>
          ) : null}
        </div>
      </header>

      <div className="space-y-7 px-5 py-5 sm:px-6 sm:py-6">
        {reviewIsRunning ? (
          <p className="flex items-center gap-2.5 text-[14px] text-body-muted">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-2 animate-ping rounded-full bg-primary/60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            Reading the pull request, <Elapsed since={review.createdAt} /> so far. Most reviews
            finish in under a minute.
          </p>
        ) : null}

        {hasReviewContext ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-muted-foreground">
            {review.headSha ? (
              <span>
                Reviewed commit{" "}
                <code className="font-mono text-foreground" title={review.headSha}>
                  {review.headSha.slice(0, 12)}
                </code>
              </span>
            ) : null}
            {review.previousReviewId ? (
              <ReviewLink historyView={historyView} reviewId={review.previousReviewId}>
                ← Previous review
              </ReviewLink>
            ) : null}
            {review.nextReviewId ? (
              <ReviewLink historyView={historyView} reviewId={review.nextReviewId}>
                Newer review →
              </ReviewLink>
            ) : null}
          </div>
        ) : null}

        {review.status === "canceled" ? (
          <p className="text-[14px] text-body-muted">
            You canceled this review. Paste the pull request URL again to start a new one.
          </p>
        ) : null}

        {review.error ? (
          <Alert className="border-destructive/20 bg-destructive-tint" variant="destructive">
            <AlertTitle>The review failed</AlertTitle>
            <AlertDescription>{review.error}</AlertDescription>
          </Alert>
        ) : null}

        {review.summary ? (
          <p className="max-w-[68ch] text-[15px] leading-[1.65]">{review.summary}</p>
        ) : null}

        {review.findingVerifications.length > 0 ? (
          <section>
            <h3 className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
              Previous findings · {review.findingVerifications.length}
            </h3>
            <ul className="mt-3 space-y-3">
              {review.findingVerifications.map((verification, index) => (
                <FindingVerificationItem
                  key={`${verification.finding.file}:${verification.finding.line}:${verification.finding.title}:${index}`}
                  verification={verification}
                />
              ))}
            </ul>
          </section>
        ) : null}

        {review.status === "succeeded" && review.findings.length === 0 ? (
          <p className="text-[14px] text-body-muted">No problems found in the reviewed files.</p>
        ) : null}

        {severityOrder.map((severity) => {
          const findings = review.findings.filter((finding) => finding.severity === severity);

          if (findings.length === 0) return null;

          return (
            <section key={severity}>
              <h3 className="flex items-center gap-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
                {severityLabel[severity]}
                <span aria-hidden="true">·</span>
                <span>{findings.length}</span>
              </h3>
              <ul className="mt-3 space-y-3">
                {findings.map((finding) => (
                  <FindingItem
                    finding={finding}
                    key={`${finding.file}:${finding.line}:${finding.title}`}
                  />
                ))}
              </ul>
            </section>
          );
        })}

        {review.skippedFiles.length > 0 ? (
          <section>
            <h3 className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
              Not reviewed · {review.skippedFiles.length}
            </h3>
            <ul className="mt-3 space-y-1.5 text-[13px] text-muted-foreground">
              {review.skippedFiles.map((file) => (
                <li className="flex flex-wrap items-baseline gap-2" key={file.path}>
                  <code className="font-mono text-[12px] text-foreground">{file.path}</code>
                  <span aria-hidden="true">·</span>
                  <span>{file.reason}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {review.status === "succeeded" ? (
          <p className="max-w-[68ch] text-[13px] leading-[1.6] text-muted-foreground">
            Copy for coding agent turns this report into a prompt for Claude Code, Codex, or any
            other agent working in the repository. pullOwl never runs that agent.
          </p>
        ) : null}
      </div>
    </article>
  );
}

function ReviewLink({
  reviewId,
  historyView,
  children,
}: {
  reviewId: string;
  historyView: boolean;
  children: ReactNode;
}) {
  const className = "font-medium text-foreground underline-offset-4 hover:underline";

  if (historyView) {
    return (
      <Link className={className} params={{ reviewId }} to="/reviews/history/$reviewId">
        {children}
      </Link>
    );
  }

  return (
    <Link className={className} params={{ reviewId }} to="/reviews/$reviewId">
      {children}
    </Link>
  );
}

const verificationLabel: Record<FindingVerificationStatus, string> = {
  fixed: "Fixed",
  still_present: "Still present",
  uncertain: "Uncertain",
};

const verificationColor: Record<FindingVerificationStatus, string> = {
  fixed: "bg-approve/10 text-approve",
  still_present: "bg-blocker/10 text-blocker",
  uncertain: "bg-muted text-muted-foreground",
};

function FindingVerificationItem({ verification }: { verification: FindingVerification }) {
  const { finding } = verification;

  return (
    <li className="rounded-lg bg-background px-4 py-3.5 ring-1 ring-border">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${verificationColor[verification.status]}`}
        >
          {verificationLabel[verification.status]}
        </span>
        <span className="font-mono text-[11px] text-muted-foreground">
          {finding.line === null ? finding.file : `${finding.file}:${finding.line}`}
        </span>
      </div>
      <p className="mt-2 text-[14px] font-medium tracking-[-0.005em]">{finding.title}</p>
      <p className="mt-1.5 max-w-[72ch] text-[13.5px] leading-[1.6] text-muted-foreground">
        {verification.explanation}
      </p>
    </li>
  );
}

function CopyPromptButton({ review }: { review: Review }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;

    const timer = setTimeout(() => setCopied(false), 2000);

    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(reviewPrompt(review));
      setError(null);
      setCopied(true);
    } catch {
      setError("The browser blocked the clipboard. Allow clipboard access and try again.");
    }
  }

  return (
    <span className="flex flex-wrap items-center justify-end gap-2">
      <Button className="h-11 px-3 sm:h-8" onClick={copy} type="button" variant="outline">
        {copied ? "Prompt copied" : "Copy for coding agent"}
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Prompt copied to the clipboard." : ""}
      </span>
      {error ? (
        <span
          className="flex max-w-[34ch] items-start gap-1.5 text-[12px] leading-4 text-destructive"
          role="alert"
        >
          <span
            aria-hidden="true"
            className="mt-px grid size-3.5 shrink-0 place-items-center rounded-full border border-current text-[9px] leading-none font-semibold"
          >
            !
          </span>
          {error}
        </span>
      ) : null}
    </span>
  );
}

function FindingItem({ finding }: { finding: ReviewFinding }) {
  return (
    <li
      className={`rounded-r-lg border-l-[3px] bg-background px-4 py-3.5 ${severityRail[finding.severity]}`}
    >
      <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
        <span>{finding.line === null ? finding.file : `${finding.file}:${finding.line}`}</span>
        <span aria-hidden="true">·</span>
        <span>{finding.category}</span>
      </p>
      <p className="mt-1.5 text-[14px] font-medium tracking-[-0.005em]">{finding.title}</p>
      <p className="mt-1.5 max-w-[72ch] text-[13.5px] leading-[1.6] text-muted-foreground">
        {finding.body}
      </p>
      {finding.suggestion ? (
        <pre className="mt-3 overflow-x-auto rounded-md bg-card p-3 font-mono text-[11.5px] leading-5 ring-1 ring-border">
          <code>{finding.suggestion}</code>
        </pre>
      ) : null}
    </li>
  );
}

function VerdictChip({ verdict }: { verdict: Review["verdict"] }) {
  const approve = verdict === "approve";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${
        approve ? "bg-approve/10 text-approve" : "bg-blocker/10 text-blocker"
      }`}
    >
      <span
        className={`size-1.5 rounded-full ${approve ? "bg-approve" : "bg-blocker"}`}
        aria-hidden="true"
      />
      {approve ? "Approve" : "Needs changes"}
    </span>
  );
}

const statusLabel: Record<ReviewStatus, string> = {
  queued: "Queued",
  running: "Running",
  succeeded: "Done",
  failed: "Failed",
  canceled: "Canceled",
};

function StatusChip({ status }: { status: ReviewStatus }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
      {statusLabel[status]}
    </span>
  );
}

/** Ticks on its own because the page only polls the review every two seconds. */
function Elapsed({ since }: { since: string }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);

    return () => clearInterval(timer);
  }, []);

  return <>{formatDuration(now - new Date(since).getTime())}</>;
}

function formatDuration(milliseconds: number) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));

  if (seconds < 60) return `${seconds}s`;

  const minutes = Math.floor(seconds / 60);

  return `${minutes}m ${String(seconds % 60).padStart(2, "0")}s`;
}
