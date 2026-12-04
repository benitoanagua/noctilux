# Noctilux Design Tokens

`tokens.json` is the single DTCG source of truth. Each group may contain
`primitive`, `semantic`, and `component` levels.

## Generated naming

- Unique token names retain the existing public `--nx-{group}-{name}` form.
- When the same normalized name occurs in multiple DTCG levels, the semantic
  name keeps the existing public form and other levels receive an explicit
  level prefix, such as `--nx-color-primitive-accent`.
- JSON and Tailwind outputs use the same collision-free names as CSS.
- Compose output separates levels into nested objects, for example
  `NoctiluxTokens.Color.Semantic.accent` and
  `NoctiluxTokens.Color.Primitive.accent`.

This policy preserves existing names where they are unambiguous and prevents
silent overwrites or duplicate Kotlin declarations.

## Regenerate and verify

From `packages/core`:

```sh
npm run generate-tokens
npm run build
npm run verify-exports
npm test
```

The generator reports platform-specific tokens that require a manual mapping.
Compose shadows, font families, and CSS cubic-bezier easings are documented as
explicit translation cases rather than silently omitted.
