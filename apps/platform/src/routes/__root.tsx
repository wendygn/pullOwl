import { createRootRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

const titles: Record<string, string> = {
  "/": "pullOwl — pull request review",
  "/reviews": "Reviews · pullOwl",
  "/reviews/history": "Review history · pullOwl",
  "/signin": "Sign in · pullOwl",
  "/signup": "Create an account · pullOwl",
};

function titleFor(pathname: string) {
  const title = titles[pathname];

  if (title) return title;

  if (pathname.startsWith("/reviews/")) return "Review · pullOwl";

  return "pullOwl";
}

function Root() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    document.title = titleFor(pathname);
  }, [pathname]);

  return <Outlet />;
}

export const Route = createRootRoute({
  component: Root,
});
