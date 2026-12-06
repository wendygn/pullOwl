# Use module-driven application code

Application features are grouped by module instead of by technical type. API modules use `router.ts`, `schema.ts`, and `service.ts`; frontend feature code lives in modules while pages and routes stay in `src/routes/`. This keeps related code together without adding unnecessary architectural layers.
