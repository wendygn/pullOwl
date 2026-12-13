import { buttonVariants } from "@pull-owl/ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSession } from "../modules/auth/hooks/use-session";
import { ReviewWindow } from "../modules/marketing/components/review-window";
import { SiteFooter } from "../modules/marketing/components/site-footer";
import { SiteHeader } from "../modules/marketing/components/site-header";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <div className="min-h-svh bg-background">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border focus:border-border focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-sm"
        href="#main"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Reports />
        <HowItWorks />
        <Close />
      </main>
    </div>
  );
}

function Hero() {
  return (
    <section className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-7xl flex-col justify-center px-6 py-12 lg:py-14">
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
        <div className="lg:pt-2" data-enter>
          <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
            Public GitHub pull requests
          </p>
          <h1 className="mt-5 text-[40px] leading-[1.05] font-medium tracking-[-0.035em] text-balance sm:text-[50px] lg:text-[56px]">
            Pull request review for code that ships.
          </h1>
          <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.55] text-body-muted">
            Paste a public GitHub pull request URL. pullOwl reads the diff and reports what is
            dangerous, what needs a fix, and what is optional.
          </p>
          <div className="mt-8 flex gap-2.5" data-enter="2">
            <Link
              className={`${buttonVariants()} h-11 flex-1 px-3 text-[13px] whitespace-nowrap transition-transform hover:-translate-y-px active:translate-y-px sm:flex-none sm:px-5 sm:text-sm`}
              to="/reviews"
            >
              Review a pull request
            </Link>
            <a
              className={`${buttonVariants({ variant: "outline" })} h-11 flex-1 px-3 text-[13px] whitespace-nowrap transition-transform hover:-translate-y-px active:translate-y-px sm:flex-none sm:px-5 sm:text-sm`}
              href="#how"
            >
              How it works
            </a>
          </div>
          <p className="mt-6 text-[13px] text-muted-foreground" data-enter="3">
            Most reviews finish in under a minute.
          </p>
        </div>

        <div data-enter="2">
          <ReviewWindow />
        </div>
      </div>
    </section>
  );
}

const severities = [
  {
    tone: "blocker",
    name: "Blocker",
    line: "The change breaks something or exposes data. A blocker holds the review at needs changes.",
    example: "Session token is written to the logs",
  },
  {
    tone: "fix",
    name: "Needs a fix",
    line: "The change works, but it will cost someone later: a silent failure, a missing rule, a slow path.",
    example: "A timeout can charge the card twice",
  },
  {
    tone: "nit",
    name: "Nit",
    line: "Optional. Naming, style, or a shorter way to write the same thing.",
    example: "This helper is only used once",
  },
] as const;

const severityBar = {
  blocker: "bg-blocker",
  fix: "bg-fix",
  nit: "bg-nit",
} as const;

const reportRules = [
  { label: "file and line", value: "Every finding points at the code it is about." },
  { label: "not reviewed", value: "Files left out are listed with the reason." },
  { label: "verdict", value: "One blocker means needs changes." },
];

function Reports() {
  return (
    <section
      className="mx-auto flex min-h-svh w-full max-w-7xl scroll-mt-16 flex-col justify-center px-6 py-20"
      id="reports"
    >
      <div className="max-w-[52ch]">
        <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
          The report
        </p>
        <h2 className="mt-4 text-[32px] leading-[1.12] font-medium tracking-[-0.03em] sm:text-[40px]">
          Three severities, one verdict.
        </h2>
        <p className="mt-4 text-[16px] leading-[1.6] text-body-muted">
          The report is written for the developer who has to act on it, not for the person who reads
          diffs for a living.
        </p>
      </div>

      <ul className="mt-12 grid gap-4 sm:grid-cols-3">
        {severities.map((severity) => (
          <li
            key={severity.tone}
            className="flex flex-col rounded-xl border border-border bg-card p-6 transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span
              className={`h-0.5 w-10 rounded-full ${severityBar[severity.tone]}`}
              aria-hidden="true"
            />
            <h3 className="mt-5 text-[17px] font-medium">{severity.name}</h3>
            <p className="mt-2 text-[14px] leading-[1.6] text-body-muted">{severity.line}</p>
            <p className="mt-auto pt-6 font-mono text-[11.5px] leading-5 text-muted-foreground">
              {severity.example}
            </p>
          </li>
        ))}
      </ul>

      <dl className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
        {reportRules.map((rule) => (
          <div className="bg-background px-6 py-5" key={rule.label}>
            <dt className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
              {rule.label}
            </dt>
            <dd className="mt-2 text-[14px] leading-[1.55]">{rule.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const reviewStates = [
  { name: "Queued", line: "The job waits for a worker to pick it up." },
  { name: "Running", line: "The page polls every two seconds and counts the time." },
  { name: "Done", line: "The report is stored, and the list keeps it." },
];

const steps = [
  {
    number: "01",
    name: "Paste the URL",
    line: "Public repositories only. There is no GitHub app to install, authorise, or keep a token for.",
  },
  {
    number: "02",
    name: "The agent reads the code",
    line: "It checks out the pull request head into a fresh clone and reads the repository's own AGENTS.md and rules beside the diff.",
  },
  {
    number: "03",
    name: "The report arrives",
    line: "The page polls until the review finishes, then keeps it: earlier reports stay in your list.",
  },
];

function HowItWorks() {
  return (
    <section
      className="mx-auto flex min-h-svh w-full max-w-7xl scroll-mt-16 flex-col justify-center px-6 py-20"
      id="how"
    >
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
            How it works
          </p>
          <h2 className="mt-4 text-[32px] leading-[1.12] font-medium tracking-[-0.03em] text-balance sm:text-[40px]">
            From a link to a verdict, in three steps.
          </h2>
          <p className="mt-4 text-[16px] leading-[1.6] text-body-muted">
            A review runs in the background. You stay on the page while it works.
          </p>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <ol>
            {steps.map((step, index) => (
              <li
                className={`grid gap-4 py-8 sm:grid-cols-[56px_1fr] ${index === 0 ? "pt-0" : "border-t border-border"}`}
                key={step.number}
              >
                <span className="font-mono text-[12px] text-muted-foreground">{step.number}</span>
                <div>
                  <h3 className="text-[19px] font-medium tracking-[-0.01em]">{step.name}</h3>
                  <p className="mt-2 max-w-[58ch] text-[15px] leading-[1.6] text-body-muted">
                    {step.line}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <dl className="mt-4 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
            {reviewStates.map((state) => (
              <div className="bg-background px-5 py-4" key={state.name}>
                <dt className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
                  {state.name}
                </dt>
                <dd className="mt-2 text-[13px] leading-[1.55]">{state.line}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Close() {
  const { session, isPending } = useSession();
  const signedIn = !isPending && Boolean(session);

  return (
    <section className="flex min-h-svh flex-col bg-ink text-on-ink">
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center gap-8 px-6 py-24 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-[560px]">
          <p className="font-mono text-[11px] tracking-[0.14em] text-on-ink-muted uppercase">
            Start
          </p>
          <h2 className="mt-4 text-[36px] leading-[1.08] font-medium tracking-[-0.035em] text-balance sm:text-[48px]">
            Review your next pull request.
          </h2>
        </div>
        <div className="space-y-4">
          <p className="max-w-[34ch] text-[15px] leading-[1.6] text-on-ink-muted">
            {signedIn
              ? "Paste a URL and read the report. Your earlier reviews are still in the list."
              : "Create an account, paste a URL, and read the report. Nothing to install."}
          </p>
          <Link
            className={`${buttonVariants()} h-11 w-full px-5 text-sm transition-transform hover:-translate-y-px active:translate-y-px sm:w-auto`}
            to={signedIn ? "/reviews" : "/signup"}
          >
            {signedIn ? "Review a pull request" : "Create an account"}
          </Link>
        </div>
      </div>
      <SiteFooter />
    </section>
  );
}
