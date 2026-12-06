# Backend rules

These rules apply to `apps/api`.

## Module layout

Put each feature in `src/modules/:module-name/`, using kebab-case for the module name:

```text
src/modules/example/
├── router.ts
├── schema.ts
└── service.ts
```

- `router.ts` defines Hono routes and connects requests to the service.
- `schema.ts` contains the module's Zod schemas and inferred schema types.
- `service.ts` contains business logic.
- Validate request input with the module's schemas and `@hono/zod-validator`.
- Compose module routers from the application entry point.
- Add files only when a module needs them. Do not create empty boilerplate files.

Keep route handlers thin, but do not force trivial logic into a service just to satisfy a layering rule.
