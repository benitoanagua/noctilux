# Contributing to Noctilux

## Before changing code

1. Read `DESIGN_BRIEF.md` and `REPOSITORY_STRUCTURE.md`.
2. Identify whether the change belongs to tokens, a primitive, a recipe, or an application adapter.
3. Check existing APIs and CSS contracts before adding another variant.

## Development workflow

From `packages/core`:

```sh
npm install
npm run lint
npm test
npm run build
```

Do not update generated `dist/` files manually. Rebuild them from source.

## Component and CSS rules

- Prefer composition over component-specific boolean prop growth.
- Use `--nx-*` tokens; avoid raw color, spacing and radius values when a token exists.
- Keep recipes opt-in and declare expected UI states.
- Preserve keyboard interaction, visible focus, semantic HTML and reduced-motion behavior.
- Use accessible names and associate validation messages with their fields.
- Do not encode application permissions, data rules or persistence in CSS or core JS.

## Tests and evidence

For visual changes include normal, hover, focus and disabled states; loading, empty and error states for data-backed patterns; a narrow viewport check; and a note describing which consuming surfaces were inspected.

## Pull requests

A PR should explain the layer changed, API impact, migration implications and commands executed. Clearly list tests that could not be run.
