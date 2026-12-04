# Noctilux Design Tokens

`tokens.json` is the single DTCG source of truth. Each group may contain `primitive`, `semantic` and `component` levels.

## Accepted native targets

- **Flutter Desktop:** Dart token values for Flutter widgets and desktop layouts.
- **Jetpack Compose Android:** Kotlin values for Compose, compiled against the Android target.
- **Uno Platform WASM:** .NET token values consumed by Uno controls and XAML resources.

The same semantic token values are shared across targets. Each generator maps them to native types; a target must not create an independent visual identity.

## Legacy compatibility outputs

CSS variables, flat JSON for web, Tailwind and React outputs are legacy compatibility surfaces during migration. They are not first-class runtime targets and must not dictate the native renderer design. Removal requires a separate dependency/export inventory and migration plan.

## Regenerate and verify

From `packages/core`:

```sh
npm run generate-tokens
npm run build
npm run verify-exports
npm test
```

Generated platform files are outputs and must not be edited by hand. The consuming application retains state lifecycle, data loading, authorization, business validation, action execution and persistence.
