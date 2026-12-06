# Decision record 0004: evaluate the reviewer with planted defects

- Status: Accepted
- Date: 2026-12-08

## Context

PullOwl's report is the only review a pull request gets, so the failure that matters is a
dangerous change reaching a repository while the report says it is safe. A model judge can grade
what the reviewer wrote; it cannot grade what the reviewer walked past, because it reads the same
diff with the same abilities. Any check that makes "missed the security hole" measurable has to
know the answer in advance.

## Decision

Grade the reviewer against fixtures whose defects we plant ourselves, one defect per case, and
keep the cases in the repository as code alongside the prompt they exercise.

- A fixture is a `base/` directory plus a `change.patch`. The eval builds a throwaway git
  repository from them and takes the diff from `git diff`, so the diff the reviewer reads and the
  checkout its file tools read can never disagree about a line number.
- The eval calls `reviewPullRequest`, the same entry point the worker calls. Fetching the diff and
  cloning the repository stay outside, because only those two steps need GitHub.
- Cases are split into three suites with different tolerance. `review-floor` holds the planted
  dangerous defects and must pass in every trial. `review-hygiene` holds noise and instruction
  injection and tolerates one bad trial in three. `review-contract` holds the promises the
  reviewer makes about its own report.
- Baselines are JSON files in `src/evals/baselines/`, compared on every run and on the same
  committed files in CI. Results also go to Lens through `lens.evalReporter()`, which is where
  they are watched rather than gated.
- An extra `nit` finding never counts as noise. The prompt calls `nit` optional, so a reviewer that
  mentions something is not a reviewer that cries wolf.
- A finding may name an unchanged file. The first fixture run produced a correct finding on a
  helper one directory away from the change, and that is a good review, not a contract violation.
  What must never happen is a finding on a path that does not exist.

## Consequences

- "It missed the authorization bug" is now a red case instead of an opinion.
- Every new case costs a fixture and an `expected` block, and an ambiguous fixture produces an
  ambiguous result. Cases are added from failures, not from imagination.
- Running the suite spends model tokens, which is why it is not yet a required check on every
  pull request.
- The plantable defects are the ones we can write down. A class of real review value that has no
  crisp expected answer is not covered.

## Open questions

- The product documents say a `blocker` forces `needs_changes` but say nothing about a `fix`. The
  suite asserts `needs_changes` for any `fix` finding. If the product decides otherwise, the
  `verdict` metric is the single place to change.
- Prose quality was meant to be graded by a judge model. It is graded by a deterministic predicate
  instead, because `packages/agents` exposes no model handle to a caller that is not running the
  reviewer. The judge stays unbuilt until a metric exists that a predicate cannot express.
- The suite is small on purpose. It is not a capability claim about review quality in general.
