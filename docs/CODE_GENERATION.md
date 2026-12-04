# Experience integration code generation

The Core generator creates target-native integration scaffolds from a validated Experience Artifact. It does not generate a complete application or invent business behavior.

## Accepted target names

The public target identifiers are:

| Identifier | Target | Scope |
|---|---|---|
| `flutter-desktop` | Flutter / Dart | Desktop only |
| `compose-android` | Kotlin / Jetpack Compose | Android only |
| `uno-wasm` | Uno Platform / .NET / C# | WebAssembly |

These identifiers are the accepted architecture. They must not be treated as implemented until each target has a renderer, generated scaffold, target-specific tests and shared conformance coverage.

## API direction

The Core API will expose `generateExperienceScaffold({ artifact, target, flowId, currentStateId })` for the three identifiers above. The generator validates target identifiers and emits a target-specific entry point plus the canonical artifact and a manifest of host responsibilities.

## Deliberately unsupported targets

React is legacy during migration. Phoenix, Django, Laravel, Rails and standalone Blazor are not supported targets. Do not add new scaffolds or compatibility aliases for these targets.

## Deliberate boundary

Renderers materialize supported Experience Artifact elements and declared presentation states. They do not execute business operations or change the current state. Unsupported target semantics are reported explicitly. The consuming application validates the canonical artifact, owns data and permissions, handles callbacks and decides when to advance state.
