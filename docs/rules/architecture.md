# Architecture rules

- Keep the codebase pragmatic and dead simple.
- Use the existing pnpm workspace: applications live in `apps/`, shared libraries live in `packages/`, and development tooling lives in `tooling/`.
- Organize application features by module, not by technical layer.
- Keep feature-specific code inside its module. Move code into a shared package only when there is a real shared need.
- Prefer direct function calls and plain data flow. Do not add controllers, repositories, dependency injection, or other layers without a concrete need.
- Let the current code and these rules agree. Update the relevant rule in the same change when a convention intentionally changes.
- Write comments to explain why code behaves as it does. Remove comments that merely restate the implementation.
- Keep one blank line between an `if` statement and adjacent statements.
- Do not nest ternaries or use conditional expressions directly as spread arguments.
