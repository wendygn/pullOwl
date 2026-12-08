import type { ReactNode } from "react";

/**
 * The hero's window: a review report drawn as the page the product actually shows,
 * cut by the art frame on its right and bottom edges, with the verdict card dealt over
 * its lower-left corner. The three lines in the card cycle once every 3.6 s.
 */
export function ReviewWindow() {
  return (
    <div className="relative h-[236px] overflow-hidden rounded-[26px] bg-[linear-gradient(155deg,#eaeef7_0%,#e2e7f3_48%,#d8dff0_100%)] ring-1 ring-foreground/10 sm:h-[440px] lg:h-[min(680px,calc(100svh-190px))]">
      <div
        className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(11,12,14,0.14)_1px,transparent_1px)] [background-size:22px_22px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-24 -top-24 size-[420px] rounded-full bg-white/45 blur-3xl"
        aria-hidden="true"
      />

      {/* The window runs past the frame's right and bottom edges on purpose. */}
      <div className="absolute left-4 right-4 top-4 bottom-4 overflow-hidden rounded-xl bg-card shadow-[0_30px_70px_-32px_rgba(11,12,14,0.5)] ring-1 ring-foreground/10 sm:left-8 sm:right-[-32px] sm:top-8 sm:bottom-[-56px]">
        <div className="flex items-center justify-between gap-4 border-b border-foreground/10 px-5 py-3.5">
          <p className="flex min-w-0 items-baseline gap-2 text-[13px]">
            <span className="truncate font-mono text-[12px] text-muted-foreground">
              acme/checkout
            </span>
            <span className="font-medium">#482</span>
          </p>
          <div className="hidden shrink-0 items-center gap-1.5 text-[11px] font-medium sm:flex">
            <SeverityChip tone="blocker" label="1 blocker" />
            <SeverityChip tone="fix" label="2 fixes" />
            <SeverityChip tone="nit" label="1 nit" />
          </div>
        </div>

        <div className="px-5 py-4">
          <p className="max-w-[46ch] text-[12.5px] leading-5 text-muted-foreground">
            Refunds are retried and an idempotency key is stored before the retry fires.
          </p>
        </div>

        <div className="space-y-3.5 px-5 pb-5">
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
                <span className="text-muted-foreground">
                  - logger.error("refund failed", session)
                </span>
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

          <div className="mt-4 space-y-1.5 border-t border-foreground/10 pt-3.5">
            <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
              Not reviewed · 2
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">
              pnpm-lock.yaml · generated file
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">
              docs/api.md · too large for one review
            </p>
          </div>
        </div>
      </div>

      {/* Verdict card, dealt over the window's lower-left corner. */}
      <div className="absolute bottom-6 left-6 hidden w-[248px] rounded-xl lg:block bg-card p-4 shadow-[0_18px_40px_-20px_rgba(11,12,14,0.45)] ring-1 ring-foreground/10">
        <p className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
          <span>acme/checkout#482</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            review
          </span>
        </p>
        <div className="relative mt-2 h-7" data-loop>
          <p className="absolute inset-0 text-[15px] leading-7 font-medium">Reading the diff</p>
          <p className="absolute inset-0 text-[15px] leading-7 font-medium">
            3 findings · 1 blocker
          </p>
          <p className="absolute inset-0 text-[15px] leading-7 font-medium text-blocker">
            Needs changes
          </p>
        </div>
        <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
          Every finding names a file, a line, and what to change.
        </p>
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
