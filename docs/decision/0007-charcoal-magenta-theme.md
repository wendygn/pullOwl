# Decision record 0007: charcoal ground with a magenta glow

- Status: Accepted
- Date: 2026-12-17

## Context

Decision 0006 fixed a light theme for the workspace and auth pages so their text stayed readable.
The landing page later adopted the same warm neutral ground and magenta accent. The owner asked
for the theme to move to a charcoal background with a magenta glow, which means a dark product
theme instead of the light-only rule in 0006.

## Decision

Use one dark charcoal palette across the landing page, auth pages and workspace, with magenta as
the accent and a static glow behind the content.

- The page ground is `#141217`; cards and raised surfaces use `#1C1A21` and `#252229`; borders
  use `#322F3A`; text is `#F7F4FA` with muted text at `#B8B1C2` (labels) and `#A79FB3` (secondary).
- `#FF2E9A` is the accent, action and glow colour. Filled magenta controls use dark text
  (`#1B0913`) for contrast; hover is `#FF4FAE` and pressed is `#F01887`.
- The inverse ground is `#0D0C10`, used by the closing footer and statement band, so they stay
  darker than the page.
- A fixed, non-interactive radial magenta glow sits behind the page content (`body::before`),
  with matching glow accents on primary buttons, the header backgrounds, cards, panels, the
  hero media and the closing sections. Route wrappers that paint their own ground carry the same glow through
  `.page-glow`. The glow is static, so reduced-motion users see the same palette.
- Status colours stay separate from the accent and brighter for dark grounds: blocker `#FF6B6B`,
  fix `#F5B544`, nit `#A79FB3`, approve `#45D68A`. Statuses keep a text label so colour is never
  the only signal.
- `public/landing/home.css` and `src/styles.css` keep the same palette, and `index.html` declares
  `color-scheme: dark` and the charcoal `theme-color`.

## Consequences

- The product ships a dark theme only; the light tokens from 0006 are retired.
- The landing page mockups use dark surfaces so they still picture the app as it renders.
- Any future light theme needs its own decision and token block, not an inversion of these values.
