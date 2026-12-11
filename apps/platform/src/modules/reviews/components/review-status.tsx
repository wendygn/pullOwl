import type { Review } from "../types";

const statusLabel: Record<Review["status"], string> = {
  queued: "Queued",
  running: "Running",
  succeeded: "Done",
  failed: "Failed",
  canceled: "Canceled",
};

export function ReviewStatusLabel({ review }: { review: Review }) {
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
