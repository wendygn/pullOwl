# Delete reviews from the history

- Status: Accepted
- Date: 2026-12-12

The history grows without limit and every entry holds a full report, so a user needs a way to
throw away reviews they no longer want. Deleting is a permanent cleanup of the user's own data,
not a way to hide a bad result from anyone else.

## Behavior

- The review history is the only place that deletes. The workspace and a report page stay
  read-only, so a delete is never one stray click away from reading a report.
- A user picks the reviews to remove with a checkbox per row, or selects every loaded row at
  once. One review and a batch take the same path: the selection is deleted in one request and
  the result is reported once.
- Selection covers the rows on screen, including those added by "Load more". Rows behind the
  next page are not selected by the header checkbox, and the count never claims otherwise.
- Deleting asks for confirmation and names how many reviews it removes. It cannot be undone, and
  nothing is archived.
- A queued review is dropped from the queue and a running review stops, then both disappear from
  the history. Deleting a review the user still needs a report from is not a way to cancel it;
  cancelling keeps the review in the history with a cancelled status.
- A user can only delete their own reviews. An id that belongs to another account is treated like
  an id that does not exist: nothing is removed and nothing about that review is revealed.
- When a delete fails, the selection stays so the user can retry without picking the rows again.

## Out of scope

- Archiving, undo, or a trash that keeps deleted reports recoverable.
- Deleting the whole history in one action, or a retention policy that removes old reviews.
- Deleting another account's reviews, or deleting reviews as an administrator.
- Deleting a single pull request instead of a review: the same pull request reviewed twice is two
  entries and both are listed.
