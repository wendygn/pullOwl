# Decision record 0006: one accent colour and role-named colour tokens

- Status: Superseded by 0007
- Date: 2026-12-11

## Context

The platform mixed a near-black ink with a cobalt accent close to violet, a blue-tinted page
ground, and several ad-hoc grey values. Secondary text sat at `#6B7280`, which clears 4.5:1 on
the page ground and on white but not on every surface. Filled buttons dimmed to 80% opacity on
hover, losing text contrast, and disabled buttons kept the same dimming.

The UI package's utility classes were also missing from the built stylesheet: the Tailwind
`@source` path resolved to a directory that did not exist, so component classes such as
`text-primary-foreground` were never generated. The page fell back to inherited text colours.

## Decision

Use one accent, a tinted neutral scale, and tokens named by their job.

- The grounds are `#FAFAFA` (page), `#FFFFFF` (card) and `#F4F4F5` (muted surface); borders are
  `#E4E4E7`; text is `#111827`; labels use `#6B7280`; running paragraphs use one scale step
  darker, `#4B5563`, so they clear 7:1; the closing band uses `#0F172A`.
- `#2563EB` is the only accent. Primary buttons, links, focus rings and the selected state use it.
  Status colours (blocker, fix, nit, approve) are the only other hues, and they always appear with
  a text label so colour is never the only signal.
- Every state is a step on the blue scale: hover is `#1D4ED8`, pressed is `#1E40AF`, focus is a
  solid 2px `#2563EB` ring, and disabled is a muted fill with muted text.
- Greys and shadows are tinted toward the accent. No component adds a raw hex value; it picks a
  role token or a scale step.
- The product ships a light theme only. `color-scheme: light` keeps native controls in the same
  palette until a real dark theme exists.

## Consequences

- Secondary text is readable on every ground the product uses, including the muted surface.
- Button hover and focus no longer rely on opacity, so the label keeps its contrast in every
  state.
- The accent stays meaningful: a second decorative use of blue would weaken the signal that blue
  means interactive.
- Adding a dark theme requires a new decision and a dark token block, not an inversion of these
  light values.
