# Platform architecture decision

**Status:** Accepted and under implementation  
**Decision date:** 2026-12-04

## Accepted target matrix

| Target identifier | Implementation | Supported scope |
|---|---|---|
| `flutter-desktop` | Flutter / Dart | Windows, macOS and Linux desktop |
| `compose-android` | Kotlin / Jetpack Compose | Android only |
| `uno-wasm` | Uno Platform / .NET / C# | WebAssembly only |

These are the only first-class runtime targets.

## Explicitly out of scope

- Phoenix LiveView, Django, Laravel and Rails adapters.
- Blazor as a separate renderer or target.
- Flutter for Android, iOS or web.
- Compose Multiplatform for desktop or iOS.
- React as a first-class runtime target. The existing React package is legacy during migration and is not expanded.
- DOM/HTML/CSS renderers as a substitute for native platform materializers.

## Core boundary

The Core owns portable contracts and deterministic interpretation of experience intent: Experience Artifact schema, validation and normalization; surface, region, element and presentation-state semantics; flow, transition and declared-action contracts; design tokens and semantic token references; diagnostics; and a target-neutral conformance corpus.

The Core does not own application data, authentication, authorization, business operations, persistence, network calls or host lifecycle. A renderer may expose declared actions to its host, but must not execute business logic or invent transitions.

## Renderer responsibilities

- **Flutter Desktop:** Flutter widgets, desktop navigation, keyboard/focus behavior, window sizing and desktop accessibility semantics.
- **Compose Android:** Android-native Compose components, touch, system back behavior, Android lifecycle and accessibility semantics.
- **Uno Platform WASM:** Uno/WinUI controls and XAML-oriented composition compiled to WebAssembly. This is not a Blazor component renderer and must not depend on Razor or DOM composition.

Each renderer translates the same validated Experience Artifact into native controls and native interaction patterns. Unsupported semantics must be reported explicitly; a renderer must not silently approximate a dialog, overlay, responsive rule, focus behavior or transition in a way that changes artifact meaning.

## Shared versus native

**Shared:** schemas, semantic tokens, identity, state/flow semantics, transition resolution, diagnostics, capability declarations and conformance fixtures.

**Native per target:** controls, layout primitives, navigation, input behavior, gestures, focus, keyboard behavior, accessibility integration, animation implementation, lifecycle and platform services.

Visual consistency comes from shared semantic design decisions and tokens, not identical widget trees.

## Implementation sequence

1. Establish the target matrix and make CLI, token generation, documentation and CI agree.
2. Implement Flutter Desktop and compile it on Windows, macOS and Linux.
3. Implement Compose Android and compile/test the native Experience renderer.
4. Replace the Blazor direction with a genuine Uno/WinUI materializer and build a Uno WebAssembly consumer.
5. Expand the shared conformance fixture to all renderers and test invalid references, declared actions, unsafe text, fields, collections and diagnostics.
6. Retire remaining React and web-only CSS/HTML/Tailwind outputs only after inventorying exports, consumers and compatibility requirements.

## Current implementation notes

The target-specific implementations are in migration and are not yet a declaration of production certification. Flutter has widget tests and a three-OS build matrix. Compose has a native Composable and transition resolver tests. Uno has a native WinUI control materializer and shared transition contract check; CI builds a generated Uno WebAssembly host consuming the library.

## Acceptance criteria

- Public target matrix contains exactly the three target identifiers above.
- All three renderers consume the same Experience Artifact contract.
- CI compiles Flutter desktop on Windows, macOS and Linux, Compose Android, and a Uno WASM consumer.
- Declared actions resolve to exactly one transition from the current state.
- Unsupported semantics are surfaced as structured diagnostics.
- No renderer executes business operations or mutates application state.
- Documentation never describes Blazor or retired server adapters as supported runtime targets.

## Migration safety

Do not delete or rewrite Core contracts to fit one renderer. Do not remove public CSS exports or the React package in one unreviewed change. Retire legacy web materializers only after dependency and public-export inventories have been reviewed.
