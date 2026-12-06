# Use Better Auth for authentication

We use Better Auth with the shared Drizzle database instead of implementing password hashing, sessions, and authentication endpoints ourselves. Its Hono-compatible handler and React client keep the integration small while preserving standard authentication behavior.
