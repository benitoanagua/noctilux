# Experience integration code generation

The Core generator creates target-native integration scaffolds from a validated Experience Artifact. It does not generate a complete application or invent business behavior.

## Accepted targets

| CLI target | Technology | Generated entry |
|---|---|---|
| `flutter-desktop` | Flutter / Dart | `lib/generated_experience.dart` |
| `compose-android` | Kotlin / Jetpack Compose | `src/main/kotlin/generated/GeneratedExperience.kt` |
| `uno-wasm` | Uno Platform / .NET / C# | `GeneratedExperience.cs` |

These are the only supported target identifiers. React is legacy during migration. Phoenix, Django, Laravel, Rails and standalone Blazor are unsupported.

## API

```js
import { generateExperienceScaffold } from "noctilux/codegen";

const result = generateExperienceScaffold({
  artifact,
  target: "compose-android",
  flowId: "inspect-product"
});
```

Each scaffold includes the canonical artifact, a target-specific entry file, a generation manifest and a README describing host responsibilities. The generator reports `HOST_BEHAVIOR_REQUIRED`: state lifecycle, events, data fetching, validation, authorization and persistence remain application-owned.

## CLI

```sh
noctilux generate experience.json --target flutter-desktop --output generated/flutter
noctilux generate experience.json --target compose-android --output generated/android
noctilux generate experience.json --target uno-wasm --output generated/uno
```

The generator refuses to overwrite existing files unless `--force` is supplied.

## Deliberate boundary

Renderers materialize supported Experience Artifact elements and declared presentation states. They do not execute business operations or change the current state. Unsupported target semantics are reported explicitly. The consuming application validates the canonical artifact, owns data and permissions, handles callbacks and decides when to advance state.
