# Agent constraints

## Before changing code

- Read `docs/rules/git-workflow.md` for every change. Work on a branch off an up-to-date `main`, keep commits local, and publish nothing until the owner explicitly approves the push.
- Read `docs/rules/architecture.md` for every code change.
- Read `docs/rules/backend.md` before changing `apps/api`.
- Read `docs/rules/frontend.md` before changing `apps/platform`.
- Read `docs/rules/packages.md` before changing `packages` or cross-package boundaries.
- Treat these rules as binding. When a requested change intentionally changes a convention, update the corresponding rule in the same change.
- Make the smallest complete change that satisfies the request. Follow existing patterns and introduce dependencies or abstractions only for a demonstrated need.

## Working with documentation

- Read `docs/rules/documentation.md` before creating or changing documentation.
- Use `docs/decision/` for the rationale behind actual engineering decisions. Record one only when the choice has meaningful trade-offs or context that the code cannot explain.
- Use `docs/product/` for agreed product behavior, scope, and prioritization. Keep unresolved product questions unresolved and ask rather than inventing requirements.
- Use `docs/rules/` for current, enforceable constraints. Keep rules synchronized with the code they govern.
- Update documentation as part of the change that creates the decision or convention, not as follow-up work.
- Keep documentation durable. Put implementation details in code and temporary notes elsewhere.
- Preserve one source of truth: reference an existing rule instead of copying it into another document.

## Before finishing

- Run `pnpm lint` after code changes.
- Run the `build` and `typecheck` scripts for every affected workspace project.
- Check every modified area against its applicable rules.
- For documentation changes, verify that each new decision records something actually decided and that no rule contradicts the current code or another rule.
- Ask for permission to push before publishing the branch, then push and report the pull request URL as described in `docs/rules/git-workflow.md`. Do not merge.
