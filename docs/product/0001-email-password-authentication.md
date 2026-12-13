# Start with email and password authentication

- Status: Accepted
- Date: 2026-12-06

Users can register with a name, email address, and password, then sign in with their email address and password. Registration and sign-in have separate `/signup` and `/signin` pages. Email verification and password recovery are not part of the current scope.

A visitor who already has a session is treated as signed in everywhere: the marketing page drops its sign-in and sign-up calls to action in favour of the workspace, review history, and sign-out, and both auth pages send the visitor to `/reviews` rather than asking for credentials again.
