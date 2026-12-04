# Experience translation and target support

Noctilux separates the portable Experience Artifact v0.2.0 from target-specific materialization. Translators preserve artifact intent and state-machine contracts; renderers materialize one selected flow state. Neither layer executes application business logic.

See the accepted [Platform Architecture Decision](PLATFORM_ARCHITECTURE.md).

## First-class targets

| Target identifier | Technology | Scope |
|---|---|---|
| `flutter-desktop` | Flutter / Dart | Windows, macOS, Linux |
| `compose-android` | Kotlin / Jetpack Compose | Android only |
| `uno-wasm` | Uno Platform / .NET / C# | WebAssembly |

React is legacy during migration, not a first-class target. Phoenix LiveView, Django, Laravel, Rails and standalone Blazor are not supported targets. Do not add new features or scaffolds for them.

## Core contract

The canonical Experience Artifact remains platform-neutral. Shared behavior includes schema validation, flow and transition semantics, presentation-state resolution, token references and structured diagnostics.

Every renderer must consume the canonical artifact, render only declared surfaces/regions/elements/states, expose declared actions to the host without executing business operations, report unsupported semantics explicitly and pass shared conformance fixtures.

## Native implementation boundaries

- **Flutter Desktop:** Flutter widgets and desktop-native keyboard, focus, window, navigation and accessibility behavior. No Android, iOS or web support.
- **Compose Android:** Jetpack Compose and Android-native lifecycle, navigation, system back, touch and accessibility behavior. No desktop or iOS support.
- **Uno Platform WASM:** Uno/WinUI controls and XAML-oriented native composition compiled to WebAssembly. Not a Blazor or Razor component renderer.

## Token generation

`packages/tokens/tokens.json` remains the canonical DTCG source of truth. Native outputs are generated for Flutter/Dart, Kotlin/Compose and .NET/Uno. CSS, Tailwind and React outputs are legacy compatibility surfaces and must not define the future runtime architecture. Their removal requires a separate dependency/export inventory and migration plan.

## Application boundaries

Data loading and binding, input validation, authorization, action execution, state lifecycle, routing decisions, persistence and domain behavior remain with the consuming application. No renderer may invent a fallback transition or silently discard unsupported semantics.
