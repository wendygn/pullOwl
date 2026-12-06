import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "../modules/auth/components/auth-form";

export const Route = createFileRoute("/signup")({
  component: () => <AuthForm mode="signup" />,
});
