# Noctilux Design Tokens

`tokens.json` is the single DTCG source of truth. Each group may contain
`primitive`, `semantic`, and `component` levels.

## Generated targets

- CSS variables, flat JSON and Tailwind preset for web.
- Jetpack Compose: native Kotlin `Color`, `Dp`, `TextUnit`, easing and shadow values.
- Flutter: Dart `Color`, numeric dimensions, `Duration`, `Cubic`, `BoxShadow` and ordered font-family fallbacks. A native Experience renderer is provided in `targets/flutter/lib/noctilux_experience.dart`.
- Blazor WebAssembly: .NET color strings, numeric dimensions, `TimeSpan`, typed `EasingToken`/`ShadowToken` values and font-family fallbacks. `targets/blazor/NoctiluxExperienceRenderer.cs` provides the Blazor Experience component.

The generator preserves DTCG group and level names. It resolves token references before emitting platform values and reports values that cannot be represented.

## Regenerate and verify

From `packages/core`:

```sh
npm run generate-tokens
npm run build
npm run verify-exports
npm test
```

The Compose Android library compiles in CI. The Flutter token package is analyzed with the Flutter SDK, and the .NET token library is built with the .NET SDK. These token packages are platform-native foundations; they do not imply that a complete Experience renderer exists for every target.
