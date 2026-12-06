# Documentation rules

Use each documentation directory for one purpose:

- `docs/decision/` records engineering decisions and their rationale.
- `docs/product/` records product scope, behavior, and prioritization decisions.
- `docs/rules/` contains current constraints and guidance for working in the codebase.

## File names

Use sequential numbers and descriptive kebab-case names, for example `0002-use-postgres-for-persistence.md`. Reserve `0000` for templates.

## Keeping docs current

- Record why a decision was made, not implementation details already visible in the code.
- Keep decision documents short: context, decision, and consequences when useful.
- When a decision changes, add a new decision that supersedes the old one.
- Rules describe the present. Update the relevant rule directly when conventions change.
- Do not document speculative architecture or product behavior as if it already exists.
