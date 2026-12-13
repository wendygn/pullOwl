import { authClient } from "../client";

/**
 * Session state for the marketing chrome.
 *
 * Callers render no account control while `isPending`, so a signed-in visitor never
 * sees a "Sign in" link flash before the session resolves.
 */
export function useSession() {
  const { data: session, isPending } = authClient.useSession();

  return { session, isPending };
}
