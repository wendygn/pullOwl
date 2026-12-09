# Decision record 0005: stop a review with a cancel request

- Status: Accepted
- Date: 2026-12-09

## Context

A review reads a pull request for up to 75 agent turns, and a user who no longer wants the
report has no way to stop it. BullMQ can drop a job that has not started yet, but a job a worker
already picked up belongs to that worker: the queue cannot interrupt it, and the agent run only
ends when the model stops calling tools.

## Decision

Cancelling is cooperative. The cancel request records the intent and a worker watches for it.

- `POST /api/reviews/:id/cancel` moves a `queued` or `running` review to `canceled` and removes
  its job from the queue. A job that has already started is locked, so the removal only reaches
  jobs that are still waiting.
- The worker polls the review status every two seconds while it runs, and aborts the agent
  stream when the status becomes `canceled`. The abort signal travels to `reviewPullRequest`, so
  the reviewer stops mid-run instead of finishing a report nobody reads.
- Every status write in the worker is guarded against `canceled`, so a cancel that lands at the
  same moment as a success or a failure cannot be overwritten. A cancelled run finishes the job
  without recording an error, because nothing went wrong.
- The cancel request is guarded the other way: it only accepts a review that is still `queued` or
  `running`, so a review the worker just finished keeps its report instead of being hidden behind
  a late cancel.

## Consequences

- A cancelled review disappears from the worker's work within a couple of seconds, and the
  queue state never disagrees with the stored status.
- The status column is the single record of intent, so the page, the API, and the worker all read
  the same value instead of passing messages to each other.
- Cancelling is not instantaneous. Up to one poll interval of work still happens, and a tool call
  already in flight is allowed to return before the loop stops.

## Open questions

- The HTTP API and the worker talk through Postgres. If reviews ever run on a worker that does
  not share the database, cancellation needs a channel that reaches it.
