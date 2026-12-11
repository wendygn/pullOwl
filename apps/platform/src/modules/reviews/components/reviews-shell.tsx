import { buttonVariants, Spinner } from "@pull-owl/ui";
import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { authClient } from "../../auth/client";
import { Wordmark } from "../../marketing/components/wordmark";

/** Session gate, header, and page frame shared by the workspace and the history page. */
export function ReviewsShell({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const navigate = useNavigate();

  if (isPending) {
    return (
      <main className="grid min-h-svh place-items-center">
        <Spinner />
      </main>
    );
  }

  if (!session) {
    return (
      <div className="min-h-svh bg-background">
        <AppHeader />
        <main className="mx-auto w-full max-w-6xl px-6">
          <div
            className="mx-auto flex min-h-[70svh] max-w-[460px] flex-col justify-center"
            data-enter
          >
            <div className="rounded-2xl border border-foreground/10 bg-card p-6 sm:p-8">
              <h1 className="text-[24px] leading-[1.15] font-medium tracking-[-0.03em]">
                Sign in to review pull requests
              </h1>
              <p className="mt-3 text-[14px] leading-[1.6] text-muted-foreground">
                Reviews belong to an account, so you can come back to a report later.
              </p>
              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  className={`${buttonVariants()} h-11 flex-1 px-5 text-sm transition-transform hover:-translate-y-px active:translate-y-px`}
                  to="/signin"
                >
                  Sign in
                </Link>
                <Link
                  className={`${buttonVariants({ variant: "outline" })} h-11 flex-1 px-5 text-sm transition-transform hover:-translate-y-px active:translate-y-px`}
                  to="/signup"
                >
                  Create an account
                </Link>
              </div>
            </div>
            <p className="mt-6 text-center text-[12px] text-muted-foreground">
              Public repositories only. No GitHub app.
            </p>
          </div>
        </main>
      </div>
    );
  }

  async function handleSignOut() {
    await authClient.signOut();
    await navigate({ to: "/" });
  }

  return (
    <div className="min-h-svh bg-background">
      <AppHeader email={session.user.email} onSignOut={handleSignOut} />
      <main className="mx-auto w-full max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}

function AppHeader({ email, onSignOut }: { email?: string | undefined; onSignOut?: () => void }) {
  return (
    <header className="border-b border-foreground/10 bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-6">
        <Link aria-label="pullOwl home" to="/">
          <Wordmark />
        </Link>
        <div className="flex items-center gap-3">
          {email ? (
            <span className="hidden max-w-[220px] truncate font-mono text-[12px] text-muted-foreground sm:block">
              {email}
            </span>
          ) : (
            <Link
              className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
              to="/signin"
            >
              Sign in
            </Link>
          )}
          {onSignOut ? (
            <button
              className="rounded-lg px-2.5 py-1.5 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={onSignOut}
              type="button"
            >
              Sign out
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
