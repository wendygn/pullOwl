import { Alert, AlertDescription, AlertTitle, Button, Input, Label, Spinner } from "@pull-owl/ui";
import { Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useEffect, useState } from "react";
import { Wordmark } from "../../marketing/components/wordmark";
import { authClient } from "../client";

type AuthFormProps = {
  mode: "signin" | "signup";
};

export function AuthForm({ mode }: AuthFormProps) {
  const isSignUp = mode === "signup";
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const actionLabel = isSignUp ? "Create account" : "Sign in";
  const { data: session, isPending: sessionPending } = authClient.useSession();

  // A signed-in visitor can still land here from a stale link, so the form is replaced
  // by the workspace instead of asking for credentials a second time.
  useEffect(() => {
    if (!session) return;

    void navigate({ to: "/reviews", replace: true });
  }, [navigate, session]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      const { error } = isSignUp
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password });

      if (error) {
        setError(error.message ?? "Authentication failed. Please try again.");

        return;
      }

      await navigate({ to: "/reviews" });
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (sessionPending || session) {
    return (
      <main className="grid min-h-svh place-items-center" id="main">
        <Spinner />
      </main>
    );
  }

  return (
    <main className="page-glow flex min-h-svh flex-col bg-background" id="main">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border focus:border-border focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-sm"
        href="#main"
      >
        Skip to content
      </a>
      <header className="app-header">
        <div className="app-shell flex h-14 items-center sm:h-[72px]">
          <Link aria-label="pullOwl home" className="inline-flex min-h-11 items-center" to="/">
            <Wordmark />
          </Link>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="w-full max-w-[420px]" data-enter>
          <div className="app-card rounded-lg border border-border bg-card p-6 sm:p-8">
            <h1 className="text-[26px] leading-[1.15] font-normal tracking-[-0.03em]">
              {isSignUp ? "Create your account" : "Sign in"}
            </h1>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-body-muted">
              {isSignUp
                ? "One email and a password. Your reviews are kept in the workspace."
                : "Pick up the pull request reviews you started."}
            </p>

            <form className="mt-7 grid gap-5" onSubmit={handleSubmit}>
              {isSignUp && (
                <div className="grid gap-2">
                  <Label className="text-[13px]" htmlFor="name">
                    Name
                  </Label>
                  <Input
                    autoComplete="name"
                    className="h-11 rounded-lg"
                    id="name"
                    name="name"
                    onChange={(event) => setName(event.target.value)}
                    required
                    value={name}
                  />
                </div>
              )}

              <div className="grid gap-2">
                <Label className="text-[13px]" htmlFor="email">
                  Email
                </Label>
                <Input
                  autoComplete="email"
                  className="h-11 rounded-lg"
                  id="email"
                  name="email"
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </div>

              <div className="grid gap-2">
                <Label className="text-[13px]" htmlFor="password">
                  Password
                </Label>
                <Input
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  className="h-11 rounded-lg"
                  aria-describedby={isSignUp ? "password-hint" : undefined}
                  id="password"
                  minLength={8}
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
                {isSignUp ? (
                  <p className="text-[12px] text-muted-foreground" id="password-hint">
                    At least 8 characters.
                  </p>
                ) : null}
              </div>

              {error ? (
                <Alert className="border-destructive/20 bg-destructive-tint" variant="destructive">
                  <AlertTitle>
                    Could not {isSignUp ? "create the account" : "sign you in"}
                  </AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : null}

              <Button
                className="mt-1 h-11 w-full rounded-lg text-sm transition-transform hover:-translate-y-px active:translate-y-px"
                disabled={pending}
                type="submit"
              >
                {pending ? "Please wait..." : actionLabel}
              </Button>
            </form>

            <p className="mt-6 border-t border-border pt-5 text-center text-[13px] text-muted-foreground">
              {isSignUp ? "Already have an account? " : "Need an account? "}
              <Link
                className="font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:text-primary-hover hover:decoration-primary"
                to={isSignUp ? "/signin" : "/signup"}
              >
                {isSignUp ? "Sign in" : "Create an account"}
              </Link>
            </p>
          </div>

          <p className="mt-6 text-center text-[12px] text-muted-foreground">
            Public repositories only. No GitHub app.
          </p>
        </div>
      </div>
    </main>
  );
}
