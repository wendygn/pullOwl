# Review a public pull request from the web

- Status: Accepted
- Date: 2026-12-07

A signed-in user pastes a public GitHub pull request URL on `/reviews` and receives a review
report for the changed code. The report is written for a developer who will not read the diff
themselves, so it must state what is dangerous, what needs a fix, and what is optional, and it
must say which changed files were not reviewed.

## Behavior

- The review runs in a background job. The page polls until the review finishes; the request that
  starts a review returns immediately.
- Findings carry a severity (`blocker`, `fix`, `nit`), a category (`correctness`, `security`,
  `performance`, `maintainability`, `rules`), a file, and a line when the finding is about one
  line. The verdict is `approve` or `needs_changes`; any `blocker` forces `needs_changes`.
- Every review is stored and listed, so a user can return to earlier reports. The workspace shows
  the six most recent; a history page lists them ten at a time, newest first. The history also
  deletes reviews, as recorded in `0004-delete-reviews-from-the-history.md`.
- Each report has its own URL, so a refresh, the back button, and a shared link all open the same
  report. A report opened from the history page shows the report alone, without the request form.
- A finished review can be re-reviewed after the pull request changes, including verification of
  its earlier findings, as recorded in `0005-re-review-latest-pull-request-changes.md`.
- A user can cancel a review that is queued or running. A cancelled review stops, keeps the
  partial work out of the report, and is listed as cancelled.
- When a pull request is too large for one review, the reviewed files are reported and the rest
  are listed as not reviewed with the reason. Nothing is dropped silently.
- The reviewer reads the target repository's own documented conventions (`AGENTS.md` and the rule
  documents under `docs/`) and cites them when a finding depends on one.

## Out of scope

- Private repositories and installing the agent on a user's GitHub account.
- Posting inline comments back to the pull request.
- Per-user quotas, model selection, and embeddings or semantic code search.
- Splitting an oversized pull request into several review batches.
