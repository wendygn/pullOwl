# Review public pull requests without a GitHub App

## Context

The first version of pullOwl reviews a pull request from a URL that the user pastes. Reading a
private repository, or acting as an installed GitHub App, needs app registration, an install flow,
per-installation tokens, and webhooks. Pasting a link works today for public repositories with no
credentials at all: GitHub serves the diff at `/{owner}/{repo}/pull/{number}.diff`, and the pull
request head is fetchable as `refs/pull/{number}/head` from a public clone.

## Decision

Support public repositories only. Do not ask for GitHub credentials in this version. A URL for a
private or missing pull request fails with a message that says private repositories are not
supported yet.

## Consequences

- Anyone can use the product without an install step, and there is no token to leak or rotate.
- Users with private repositories cannot use it, and the failure has to be explained in the UI.
- Adding GitHub App support later changes how the worker obtains code, not how reviews are stored
  or displayed.
