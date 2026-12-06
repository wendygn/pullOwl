# Git workflow rules

These rules apply to every change made in this repository, including changes produced by agents.

## Before starting work

Start from an up-to-date `main` before the first edit:

```sh
git fetch origin
git switch main
git pull --ff-only
```

- Never start work on a stale branch or on a dirty working tree. Commit, stash, or move existing changes off `main` first.
- Create a branch off `main` for each feature or fix: `git switch -c <type>/<slug>`.
- Do not bundle unrelated work into one branch.

## Branch names

Use `<type>/<kebab-case-slug>`, where `<type>` is one of `feat`, `fix`, `refactor`, `docs`, or `chore`. For example `feat/email-password-auth`.

## While working

- Commit only to the feature branch.
- Never commit directly to `main`, never push to `main`, and never force-push a branch that is already pushed.
- Keep the branch checked out until the pull request is merged.

## Permission to push

- Keep work local until the owner explicitly approves publishing it. A commit on a local branch is finished work; a push is not.
- Ask for approval once the branch is ready, then wait. Only an explicit instruction to push, or an explicit approval of the proposed push, grants it. Silence, a general "looks good", or an earlier approval for a different branch does not.
- Without approval, do not run `git push`, open a pull request, or otherwise publish the branch or any of its commits.

## Before finishing

- Run the checks listed in `AGENTS.md`.
- Ask the owner for permission to push, following "Permission to push" above. Stop there when approval is not given.
- Push the branch: `git push -u origin <branch>`.
- Open a pull request targeting `main` and report its URL in the final message. The GitHub CLI is not installed here, so push the branch and give the owner this link with `<branch>` filled in:

  ```text
  https://github.com/wendygn/pullOwl/compare/main...<branch>?expand=1
  ```

- The pull request body states what changed, why, and how it was verified.
- Stop after opening the pull request. Never merge it, enable auto-merge, or delete the branch: the owner reviews and merges manually.
