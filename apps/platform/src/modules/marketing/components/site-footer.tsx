import { Link } from "@tanstack/react-router";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
  return (
    <footer className="site-footer border-t border-foreground/15">
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <Wordmark />
            <p className="max-w-xs text-[13px] leading-6 text-foreground/60">
              Pull request review for public GitHub repositories.
            </p>
          </div>

          <nav aria-label="Account" className="flex gap-10 text-[13px]">
            <div className="space-y-2">
              <p className="font-mono text-[11px] tracking-wide text-foreground/60">workspace</p>
              <ul className="space-y-1.5">
                <li>
                  <Link
                    className="footer-link relative text-foreground/75 transition-colors hover:text-foreground"
                    to="/reviews"
                  >
                    Reviews
                  </Link>
                </li>
                <li>
                  <Link
                    className="footer-link relative text-foreground/75 transition-colors hover:text-foreground"
                    to="/signin"
                  >
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link
                    className="footer-link relative text-foreground/75 transition-colors hover:text-foreground"
                    to="/signup"
                  >
                    Create an account
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="font-mono text-[11px] tracking-wide text-foreground/60">limits</p>
              <ul className="space-y-1.5 text-foreground/60">
                <li>Public repositories</li>
                <li>No GitHub app</li>
                <li>Reviews are kept</li>
              </ul>
            </div>
          </nav>
        </div>

        <p className="mt-10 border-t border-foreground/15 pt-6 font-mono text-[11px] text-foreground/55">
          © 2026 pullOwl
        </p>
      </div>
    </footer>
  );
}
