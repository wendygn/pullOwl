# Package rules

These rules apply to libraries in `packages/`.

- Give each package one clear purpose.
- Use `src/index.ts` as the public entry point and export only what consumers need.
- Put reusable types in `src/types.ts`; keep implementation-local types beside their caller. Create the file only when needed.
- Import packages through their package name, not through relative paths into their source files.
- Keep implementation details private unless they are intentionally part of the public API.
- Do not create shared abstractions for hypothetical reuse. Extract code into a package when at least one real consumer needs it.
- Avoid package dependencies unless the dependency has a clear responsibility and direction.
- Run the package's `build` and `typecheck` scripts after changing its public API or implementation.
