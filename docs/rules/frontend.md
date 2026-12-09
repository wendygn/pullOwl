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

## Routes

- Write pages and route definitions in `src/routes/` using TanStack Router's file-based conventions.
- Keep routes focused on page composition and route-specific behavior.
- Import reusable feature components, hooks, and types from `src/modules/`.
- Do not move a page into a feature module just to keep all feature code together.

## Colour

`src/styles.css` owns the palette. Rules for changing it:

- Use one brand hue. Add or pick a step on the documented `--brand-50…900` scale instead of writing a new hex, and take surfaces from `--neutral-0…4`.
- Keep the brand hue for actions: buttons, links and the focus ring. Do not paint grounds, cards, glows or status dots with it.
- Build each interactive state as a scale step (`brand-600` rest, `brand-500` hover, `brand-700` pressed) in the unlayered `[data-button]` block, which exists because `buttonVariants` utilities otherwise win the cascade.
- Keep red, amber and green for review findings only.
- Check text contrast before shipping: body text at least 4.5:1 on the surface it sits on.
