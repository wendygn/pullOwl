import type { ReactNode } from "react";

/**
 * The hero's window: a review report drawn as the page the product actually shows. The findings
 * run out of the window under a fade so the cut reads as "more below", and the verdict sits
 * pinned to the window's foot. Its three lines cycle once every 3.6 s.
 */
export function ReviewWindow() {
  return (
    <div className="review-window relative h-[272px] overflow-hidden rounded-[26px] ring-1 ring-white/15 sm:h-[440px] lg:h-[min(680px,calc(100svh-190px))]">
      <div
        className="review-window-lines pointer-events-none absolute inset-0 opacity-70"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-24 -top-24 size-[420px] rounded-full bg-white/5 blur-3xl"
        aria-hidden="true"
      />

      <div className="absolute inset-3 flex flex-col overflow-hidden rounded-xl bg-card shadow-[var(--shadow-2)] ring-1 ring-white/12 sm:inset-6 lg:inset-8">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-foreground/10 px-4 py-3 sm:px-5 sm:py-3.5">
          <p className="flex min-w-0 items-baseline gap-2 text-[13px]">
            <span className="truncate font-mono text-[12px] text-muted-foreground">
              acme/checkout
            </span>
            <span className="font-medium">#482</span>
          </p>
          <div className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium">
            <SeverityChip tone="blocker" label="1 blocker" />
            <span className="hidden sm:contents">
              <SeverityChip tone="fix" label="2 fixes" />
              <SeverityChip tone="nit" label="1 nit" />
            </span>
          </div>
        </div>

        <p className="shrink-0 px-4 pt-3 text-[12.5px] leading-5 text-muted-foreground sm:px-5 sm:pt-4">
          Refunds are retried and an idempotency key is stored before the retry fires.
        </p>

        <div className="review-window-fade min-h-0 flex-1 space-y-3 px-4 pt-3 sm:space-y-3.5 sm:px-5">
          <Finding
            body="The whole session object is written to the log when a refund fails. The cookie alone is enough to sign in as the customer."
            file="apps/api/refunds.ts"
            line={118}
            category="security"
            title="Session token is written to the logs"
            tone="blocker"
          >
            <pre className="mt-3 overflow-x-auto rounded-md bg-muted/70 p-3 font-mono text-[11px] leading-5">
              <code>
                <span className="text-blocker">- logger.error("refund failed", session)</span>
                {"\n"}
                <span className="text-approve">
                  + logger.error("refund failed", {"{ userId }"})
                </span>
              </code>
            </pre>
          </Finding>

          <Finding
            body="The retry runs before the idempotency key is stored, so a timed-out first attempt is charged a second time."
            file="apps/platform/checkout.ts"
            line={64}
            category="correctness"
            title="A timeout can charge the card twice"
            tone="fix"
          />

          <Finding
            body="The helper is used once. Inline it, or move it beside the only caller."
            file="apps/platform/format.ts"
            line={12}
            category="maintainability"
            title="This helper only wraps toFixed"
            tone="nit"
          />
        </div>

        <div className="shrink-0 border-t border-foreground/10 px-4 py-3 sm:px-5 sm:py-4">
          <p className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
            <span>acme/checkout#482</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-foreground/40" aria-hidden="true" />
              review
            </span>
          </p>
          <div className="relative mt-1.5 h-6 sm:h-7" data-loop>
            <p className="absolute inset-0 text-[14px] leading-6 font-medium sm:text-[15px] sm:leading-7">
              Reading the diff
            </p>
            <p className="absolute inset-0 text-[14px] leading-6 font-medium sm:text-[15px] sm:leading-7">
              3 findings · 1 blocker
            </p>
            <p className="absolute inset-0 text-[14px] leading-6 font-medium text-blocker sm:text-[15px] sm:leading-7">
              Needs changes
            </p>
          </div>
          <p className="mt-1 hidden text-[12px] leading-5 text-muted-foreground sm:block">
            Every finding names a file, a line, and what to change.
          </p>
        </div>
      </div>
    </div>
  );
}

const toneClass = {
  blocker: "border-l-blocker",
  fix: "border-l-fix",
  nit: "border-l-nit",
} as const;

const chipClass = {
  blocker: "bg-blocker/10 text-blocker",
  fix: "bg-fix/10 text-fix",
  nit: "bg-nit/10 text-nit",
} as const;

function SeverityChip({ tone, label }: { tone: keyof typeof chipClass; label: string }) {
  return <span className={`rounded-full px-2 py-1 ${chipClass[tone]}`}>{label}</span>;
}

type FindingProps = {
  body: string;
  category: string;
  children?: ReactNode;
  file: string;
  line: number;
  title: string;
  tone: keyof typeof toneClass;
};

function Finding({ body, category, children, file, line, title, tone }: FindingProps) {
  return (
    <article className={`rounded-md border-l-[3px] bg-muted/40 px-4 py-3.5 ${toneClass[tone]}`}>
      <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
        <span>
          {file}:{line}
        </span>
        <span aria-hidden="true">·</span>
        <span>{category}</span>
      </p>
      <p className="mt-1.5 text-[13.5px] leading-5 font-medium">{title}</p>
      <p className="mt-1 text-[12.5px] leading-5 text-muted-foreground">{body}</p>
      {children}
    </article>
  );
}
