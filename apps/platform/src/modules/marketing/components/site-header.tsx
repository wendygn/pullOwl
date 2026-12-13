import { buttonVariants } from "@pull-owl/ui";
import { Link } from "@tanstack/react-router";
import { useSession } from "../../auth/hooks/use-session";
import { Wordmark } from "./wordmark";

export function SiteHeader() {
  const { session, isPending } = useSession();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-6 px-6">
        <Link aria-label="pullOwl home" className="inline-flex min-h-11 items-center" to="/">
          <Wordmark />
        </Link>

        <nav aria-label="Page" className="hidden items-center gap-8 text-sm md:flex">
          <a
            className="relative text-muted-foreground transition-colors after:absolute after:inset-x-0 after:-bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-200 hover:text-foreground hover:after:scale-x-100"
            href="#reports"
          >
            What it reports
          </a>
          <a
            className="relative text-muted-foreground transition-colors after:absolute after:inset-x-0 after:-bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-200 hover:text-foreground hover:after:scale-x-100"
            href="#how"
          >
            How it works
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden sm:block">
            {isPending ? null : <AccountLink signedIn={Boolean(session)} />}
          </span>
          <Link
            className={`${buttonVariants()} h-11 px-3.5 text-[13px] whitespace-nowrap sm:h-10 sm:text-sm`}
            to="/reviews"
          >
            Review a pull request
          </Link>
        </div>
      </div>
    </header>
  );
}

/** The only account affordance on the marketing header: sign-in for guests, the review list once signed in. */
function AccountLink({ signedIn }: { signedIn: boolean }) {
  return (
    <Link
      className={`${buttonVariants({ variant: "ghost" })} h-10 px-3 text-sm`}
      to={signedIn ? "/reviews/history" : "/signin"}
    >
      {signedIn ? "Review history" : "Sign in"}
    </Link>
  );
}
