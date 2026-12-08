import { buttonVariants } from "@pull-owl/ui";
import { Link } from "@tanstack/react-router";
import { Wordmark } from "./wordmark";

export function SiteHeader() {
  return (
    <header className="border-b border-foreground/10 bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-6">
        <Link aria-label="pullOwl home" to="/">
          <Wordmark />
        </Link>

        <nav aria-label="Page" className="hidden items-center gap-8 text-sm md:flex">
          <a
            className="text-muted-foreground transition-colors hover:text-foreground"
            href="#reports"
          >
            What it reports
          </a>
          <a className="text-muted-foreground transition-colors hover:text-foreground" href="#how">
            How it works
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden sm:block">
            <Link
              className={`${buttonVariants({ variant: "ghost" })} h-9 px-3 text-sm transition-transform hover:-translate-y-px active:translate-y-px`}
              to="/signin"
            >
              Sign in
            </Link>
          </span>
          <Link
            className={`${buttonVariants()} h-9 px-3 text-[13px] whitespace-nowrap transition-transform hover:-translate-y-px active:translate-y-px sm:px-3.5 sm:text-sm`}
            to="/reviews"
          >
            Review a pull request
          </Link>
        </div>
      </div>
    </header>
  );
}
