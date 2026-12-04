# Experience translation and target support

Noctilux separates the portable Experience Artifact v0.2.0 from target-specific materialization. Translators preserve artifact intent and state-machine contracts; renderers materialize a selected flow state. Neither layer executes application business logic.

The accepted platform architecture is defined in [Platform Architecture Decision](PLATFORM_ARCHITECTURE.md).

## First-class targets

| Target | Technology | Scope | Migration status |
|---|---|---|---|
| Desktop | Flutter / Dart | Windows, macOS, Linux | Existing renderer work must be constrained and verified for desktop |
| Android | Kotlin / Jetpack Compose | Android only | Native token target exists; Experience renderer is required |
| WebAssembly | Uno Platform / .NET / C# | Uno WASM | New native Uno renderer is required |

React is legacy during migration, not a first-class target. Phoenix LiveView, Django, Laravel, Rails and standalone Blazor are not supported targets. Do not add new features or scaffolds for them.

## Core contract

The canonical Experience Artifact remains platform-neutral. Shared behavior includes schema validation, flow and transition semantics, presentation-state resolution, token references and structured diagnostics.

Each renderer must:
- Consume the canonical Experience Artifact, not a target-specific fork.
- Render only declared surfaces, regions, elements and states.
- Expose declared actions to the host without executing business operations.
- Report unsupported semantics explicitly.
- Pass the shared target conformance fixtures.

## Native implementation boundaries

- **Flutter Desktop:** Flutter widgets and desktop-native keyboard, focus, window, navigation and accessibility behavior. Do not advertise Android, iOS or web support.
- **Compose Android:** Jetpack Compose and Android-native lifecycle, navigation, system back, touch and accessibility behavior. Do not advertise desktop or iOS support.
- **Uno Platform WASM:** Uno controls and XAML-oriented native composition compiled to WebAssembly. This is not Blazor and must not use a Razor component renderer as its UI implementation.

## Token generation

`packages/tokens/tokens.json` remains the canonical DTCG source of truth during migration. Native outputs are required for Flutter/Dart, Kotlin/Compose and .NET/Uno. CSS, Tailwind and React outputs are legacy compatibility outputs and must not define the future runtime architecture. Retire them only after their public exports and consumers have been inventoried and a migration plan is documented.

## Application boundaries

Every target leaves data loading and binding, input validation, authorization, action execution, state lifecycle, routing decisions, persistence and domain behavior to the consuming application. No renderer may invent a fallback transition or silently discard unsupported semantics.
