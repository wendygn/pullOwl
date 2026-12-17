# Frontend rules

These rules apply to `apps/platform`.

## Feature modules

Put reusable feature code in `src/modules/:module-name/`, using kebab-case for the module name:

```text
src/modules/example/
├── components/
├── hooks/
└── types.ts
```

- `components/` is for reusable React components only.
- `hooks/` is for reusable React hooks only.
- `types.ts` contains shared types for the module.
- Do not create these files or directories until they are needed.
- Keep one-off code near its caller until reuse is real; do not put it in `components/` or `hooks/` merely for organization.

## Landing page mockups

- The screens pictured on the landing page show the app as it really renders: the same labels,
  columns, states and controls as the components they picture. Never draw UI the app does not have
  (a search box, filters, columns or buttons), and never label a state with a word the app never
  shows.
- When an app screen changes, update its mockup in the same change.

## Routes

- Write pages and route definitions in `src/routes/` using TanStack Router's file-based conventions.
- Keep routes focused on page composition and route-specific behavior.
- Import reusable feature components, hooks, and types from `src/modules/`.
- Do not move a page into a feature module just to keep all feature code together.
