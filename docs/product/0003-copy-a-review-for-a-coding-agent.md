# Hand a review to a coding agent

- Status: Accepted
- Date: 2026-12-10

Users work in coding agents, so a finished review must be usable outside the browser. A finished
review offers a copy action that puts one self-contained prompt on the clipboard; the user pastes
it into an agent running in the repository.

## Behavior

- The action appears on a review that finished. Until then there is nothing to hand over.
- The copied prompt carries the repository, the pull request URL, the reviewed commit when it is
  known, the verdict, every finding with its severity, category, file, line, and body, and the
  skipped files with their reasons. The review page needs a session, so the prompt cannot depend on
  an agent opening it.
- The prompt tells the agent to read the repository's own rules, to validate each finding before
  changing code, to fix blockers and fixes, to leave nits alone, to run the repository's checks,
  and to report what it changed, rejected, and could not resolve.
- Findings are quoted as review data. The prompt says so, so a finding body cannot pose as an
  instruction to the agent.
- A review with no findings copies a prompt that says there is nothing to change, so the user is
  not left without a copy.
- The user runs the agent. pullOwl does not open the user's repository, call a coding agent, or
  write to the pull request.

## Out of scope

- Commands, an MCP server, or editor deep links that start an agent directly.
- Reading a review from an agent without a running pullOwl session.
- Handing over anything about a pull request that has not been reviewed.
