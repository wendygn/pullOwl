import { Badge, Card, CardContent, CardHeader, CardTitle } from "@pull-owl/ui";
import { useEffect, useState } from "react";
import type { Review, ReviewFinding, ReviewSeverity } from "../types";

const severityOrder: ReviewSeverity[] = ["blocker", "fix", "nit"];

const severityLabel: Record<ReviewSeverity, string> = {
  blocker: "Blocker",
  fix: "Needs a fix",
  nit: "Nit",
};

type ReviewReportProps = {
  review: Review;
};

export function ReviewReport({ review }: ReviewReportProps) {
  const statusLabel = review.status === "succeeded" ? null : review.status;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-base">
          <span>{`${review.owner}/${review.repo}#${review.pullNumber}`}</span>
          {review.verdict ? (
            <Badge variant={review.verdict === "approve" ? "secondary" : "destructive"}>
              {review.verdict === "approve" ? "Approve" : "Needs changes"}
            </Badge>
          ) : null}
          {statusLabel ? <Badge variant="outline">{statusLabel}</Badge> : null}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {review.status === "queued" || review.status === "running" ? (
          <p className="text-sm text-muted-foreground">
            The reviewer is reading the pull request, <Elapsed since={review.createdAt} /> so far.
            Most reviews finish in under a minute; a slow connection to GitHub makes them take
            longer.
          </p>
        ) : null}

        {review.error ? <p className="text-sm text-destructive">{review.error}</p> : null}

        {review.summary ? <p className="text-sm">{review.summary}</p> : null}

        {review.status === "succeeded" && review.findings.length === 0 ? (
          <p className="text-sm text-muted-foreground">No problems found in the reviewed files.</p>
        ) : null}

        {severityOrder.map((severity) => {
          const findings = review.findings.filter((finding) => finding.severity === severity);

          if (findings.length === 0) return null;

          return (
            <section className="space-y-3" key={severity}>
              <h3 className="text-sm font-semibold">
                {severityLabel[severity]} ({findings.length})
              </h3>
              <ul className="space-y-3">
                {findings.map((finding) => (
                  <FindingItem finding={finding} key={`${finding.file}:${finding.line}:${finding.title}`} />
                ))}
              </ul>
            </section>
          );
        })}

        {review.skippedFiles.length > 0 ? (
          <section className="space-y-2">
            <h3 className="text-sm font-semibold">Not reviewed ({review.skippedFiles.length})</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              {review.skippedFiles.map((file) => (
                <li key={file.path}>
                  <code>{file.path}</code> - {file.reason}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </CardContent>
    </Card>
  );
}

function FindingItem({ finding }: { finding: ReviewFinding }) {
  return (
    <li className="rounded-md border p-3">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <code>{finding.line === null ? finding.file : `${finding.file}:${finding.line}`}</code>
        <Badge variant="outline">{finding.category}</Badge>
      </div>
      <p className="mt-2 text-sm font-medium">{finding.title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{finding.body}</p>
      {finding.suggestion ? (
        <pre className="mt-2 overflow-x-auto rounded bg-muted p-2 text-xs">
          <code>{finding.suggestion}</code>
        </pre>
      ) : null}
    </li>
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
