# Re-review the latest pull request changes

- Status: Accepted
- Date: 2026-12-13

A review becomes stale when its pull request receives fixes. A signed-in user needs to check the
latest code without losing the earlier review or relying on the coding agent that made the fixes
to report its own outcome.

## Behavior

- A finished review offers **Review latest changes**. The user triggers the check manually;
  pullOwl does not watch the pull request or receive a message from the coding agent.
- pullOwl reads the pull request's current head from GitHub. If it is the reviewed commit, no
  review is created and the page says there is nothing new to review.
- A changed head creates a new review linked to the previous one. The worker reviews the whole
  pull request at the commit it checks out, not only the commits between the two reviews, and
  stores that actual reviewed commit.
- Earlier reports remain unchanged. Each report links to its previous review and, when one
  exists, its newer review. Deleting the earlier review removes the link but does not delete the
  re-review.
- A re-review verifies every previous finding as `fixed`, `still_present`, or `uncertain`, and
  stores the original finding and an explanation with that status. `fixed` requires evidence in
  the current code; disappearance from the new findings is not enough. A finding whose relevant
  code cannot be inspected is `uncertain`.
- Verification is separate from the new review's findings. The reviewer still inspects the whole
  current change and reports new or remaining problems under the existing severity and coverage
  rules.

## Out of scope

- Automatic re-reviews, GitHub webhooks, polling for new commits, or editor notifications.
- Reviewing only the delta between two commits.
- Applying fixes or asking a coding agent whether it fixed a finding.
- Automatically matching findings across reviews that are not directly linked as a re-review.
