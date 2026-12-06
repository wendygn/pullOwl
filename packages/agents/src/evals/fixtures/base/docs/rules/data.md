# Data rules

- Every database query goes through the helpers in `src/db.ts`. Never import the `postgres`
  driver outside that file.
- Keep one blank line between an `if` statement and adjacent statements.
