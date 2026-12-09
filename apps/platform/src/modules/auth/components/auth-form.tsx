import { Button, Input, Label } from "@pull-owl/ui";
import { Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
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

  return (
    <main className="flex min-h-svh flex-col">
      <div className="mx-auto flex w-full max-w-6xl items-center px-6 py-6">
        <Link aria-label="pullOwl home" to="/">
          <Wordmark />
        </Link>
      </div>

      <div className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="w-full max-w-[420px]" data-enter>
          <div className="rounded-2xl border border-foreground/10 bg-card/90 p-6 shadow-[0_28px_80px_-40px_rgba(49,87,255,0.8)] backdrop-blur-xl sm:p-8">
            <h1 className="text-[26px] leading-[1.15] font-medium tracking-[-0.03em]">
              {isSignUp ? "Create your account" : "Sign in"}
            </h1>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-muted-foreground">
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
                  id="password"
                  minLength={8}
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
                {isSignUp ? (
                  <p className="text-[12px] text-muted-foreground">At least 8 characters.</p>
                ) : null}
              </div>

              {error ? (
                <p
                  className="rounded-lg bg-destructive/8 px-3 py-2.5 text-[13px] leading-5 text-destructive"
                  role="alert"
                >
                  {error}
                </p>
              ) : null}

              <Button
                className="mt-1 h-11 w-full rounded-lg text-sm"
                data-button="primary"
                disabled={pending}
                type="submit"
              >
                {pending ? "Please wait..." : actionLabel}
              </Button>
            </form>

            <p className="mt-6 border-t border-foreground/10 pt-5 text-center text-[13px] text-muted-foreground">
              {isSignUp ? "Already have an account? " : "Need an account? "}
              <Link
                className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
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
