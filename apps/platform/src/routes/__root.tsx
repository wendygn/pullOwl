import { createRootRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

const titles: Record<string, string> = {
  "/": "pullOwl — pull request review",
  "/reviews": "Reviews · pullOwl",
  "/signin": "Sign in · pullOwl",
  "/signup": "Create an account · pullOwl",
};

function Root() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    document.title = titles[pathname] ?? "pullOwl";
  }, [pathname]);

  return <Outlet />;
}

export const Route = createRootRoute({
  component: Root,
});
