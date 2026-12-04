# Noctilux Design Tokens

`tokens.json` is the single DTCG source of truth. Each group may contain
`primitive`, `semantic`, and `component` levels.

## Generated targets

- CSS variables, flat JSON and Tailwind preset for web.
- Jetpack Compose: native Kotlin `Color`, `Dp`, `TextUnit`, easing and shadow values.
- Flutter: Dart `Color`, numeric dimensions, `Duration`, `Cubic`, `BoxShadow` and ordered font-family fallbacks. The native Experience renderer is `targets/flutter/lib/noctilux_experience.dart`.
- Blazor WebAssembly: .NET color strings, numeric dimensions, `TimeSpan`, typed `EasingToken`/`ShadowToken` values and font-family fallbacks. The native Experience component is `targets/blazor/NoctiluxExperienceRenderer.cs`.

The React, Flutter and Blazor targets materialize the same Experience Artifact contract using platform-native components. Jetpack Compose currently provides native token compilation; its Experience renderer remains a separate future gap.

The generator preserves DTCG group and level names. It resolves token references before emitting platform values and reports values that cannot be represented.

## Regenerate and verify

From `packages/core`:

```sh
npm run generate-tokens
npm run build
npm run verify-exports
npm test
```

CI compiles Jetpack Compose, analyzes and tests the Flutter renderer, builds the Blazor token library and runs its shared Experience renderer conformance smoke test. Generated platform files are ignored by Git and must not be edited by hand. The consuming application retains state lifecycle, data loading, authorization, business validation, action execution and persistence.
