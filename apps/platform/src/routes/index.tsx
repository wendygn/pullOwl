import { buttonVariants } from "@pull-owl/ui";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6">
      <h1 className="text-4xl font-bold">PullOwl Platform</h1>
      <div className="flex gap-3">
        <Link className={buttonVariants()} to="/signin">
          Sign in
        </Link>
        <Link className={buttonVariants({ variant: "outline" })} to="/signup">
          Sign up
        </Link>
        <Link className={buttonVariants({ variant: "ghost" })} to="/reviews">
          Reviews
        </Link>
      </div>
    </main>
  );
}
