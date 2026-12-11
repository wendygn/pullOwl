import { Link } from "@tanstack/react-router";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
  return (
    <footer className="border-t border-on-ink/15">
      <div className="mx-auto w-full max-w-7xl px-6 py-10">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <Wordmark />
            <p className="max-w-xs text-[13px] leading-6 text-on-ink-muted">
              Pull request review for public GitHub repositories.
            </p>
          </div>

          <nav
            aria-label="Account"
            className="flex w-full justify-between gap-10 text-[13px] sm:w-auto sm:justify-start"
          >
            <div className="space-y-2">
              <p className="font-mono text-[11px] tracking-wide text-on-ink-muted">workspace</p>
              <ul className="space-y-2 sm:space-y-1.5">
                <li>
                  <Link
                    className="inline-flex min-h-11 items-center text-on-ink transition-colors hover:text-white focus-visible:outline-on-ink sm:min-h-0"
                    to="/reviews"
                  >
                    Reviews
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-11 items-center text-on-ink transition-colors hover:text-white focus-visible:outline-on-ink sm:min-h-0"
                    to="/signin"
                  >
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-11 items-center text-on-ink transition-colors hover:text-white focus-visible:outline-on-ink sm:min-h-0"
                    to="/signup"
                  >
                    Create an account
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="font-mono text-[11px] tracking-wide text-on-ink-muted">limits</p>
              <ul className="space-y-1.5 text-on-ink-muted">
                <li>Public repositories</li>
                <li>No GitHub app</li>
                <li>Reviews are kept</li>
              </ul>
            </div>
          </nav>
        </div>

        <p className="mt-10 border-t border-on-ink/15 pt-6 font-mono text-[11px] text-on-ink-muted">
          © 2026 pullOwl
        </p>
      </div>
    </footer>
  );
}
