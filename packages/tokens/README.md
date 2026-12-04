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

The Compose target emits native `Color`, `Dp`, `TextUnit`, `FontFamily`,
`CubicBezierEasing`, and typed `ShadowSpec` values. Font families currently map
to Compose generic sans-serif/monospace families because the repository does
not bundle Geist font resources; applications can replace those values when
they add the font assets.

The Android library module under `targets/compose` compiles the generated file at `targets/compose/src/main/kotlin/noctilux/tokens/NoctiluxTokens.kt`
against Jetpack Compose in CI. From that directory, run `gradle assembleDebug`
to verify the Kotlin output locally with an Android SDK installed.
