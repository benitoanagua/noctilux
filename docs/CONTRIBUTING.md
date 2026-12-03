# Contributing to Noctilux

## Before changing code

1. Read `COMPOSITION_MODEL.md`, `AI_COMPOSITION_RULES.md` and `REPOSITORY_STRUCTURE.md`.
2. Identify the user task, its states and the application-owned behavior.
3. Inspect existing tokens, semantics, recipes and contracts before adding an abstraction.
4. Prefer local composition unless cross-application evidence justifies promotion.

## Development workflow

From `packages/core`:

```sh
npm install
npm run lint
npm test
npm run build
```

Do not update generated `dist/` files manually. Rebuild them from source.

## Composition and CSS rules

- Prefer composition over component-specific boolean prop growth.
- Use `--nx-*` constraints when they fit; do not force every local detail into a shared token.
- Keep recipes opt-in and document their JTBD, states and accessibility contract.
- Preserve keyboard interaction, visible focus, semantic HTML and reduced-motion behavior.
- Associate validation messages with their fields.
- Keep permissions, data rules, fetching, persistence and domain validation in the consuming application.
- Do not add a shared abstraction without evidence that it reduces complexity across consumers.

## Tests and evidence

For behavior changes, test keyboard and pointer interaction, focus management and relevant states. For visual changes, inspect normal, hover, focus and disabled states; loading, empty and error states for data-backed compositions; and a narrow viewport. Describe which consuming surfaces were inspected.

## Pull requests

A PR should explain:
- The user task or constraint being addressed.
- Why the change belongs in Noctilux rather than the application.
- The composition and state impact.
- Accessibility and responsive implications.
- Migration and compatibility impact.
- Commands executed and tests that could not be run.
