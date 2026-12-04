# Platform architecture decision

**Status:** Accepted  
**Date:** 2026-12-04  
**Decision:** Noctilux has three first-class runtime targets: Flutter Desktop, Jetpack Compose Android, and Uno Platform WebAssembly.

## Context

Noctilux is moving from a collection of HTML/CSS-oriented integrations toward native platform materializers. The Experience Artifact and Core remain portable; rendering must use each target's native UI system rather than wrapping a web renderer.

## Accepted target matrix

| Target | Implementation | Supported platform scope |
|---|---|---|
| Desktop | Flutter / Dart | Windows, macOS and Linux desktop |
| Android | Kotlin / Jetpack Compose | Android only |
| WebAssembly | Uno Platform / .NET / C# | Uno Platform WebAssembly target |

These are the only first-class runtime targets in this architecture.

## Explicitly out of scope

- Phoenix LiveView, Django, Laravel and Rails adapters.
- Blazor as a separate renderer or target.
- Flutter for Android, iOS or web.
- Compose Multiplatform for desktop or iOS.
- React as a first-class runtime target. The existing React package is legacy during migration and must not be expanded or presented as a supported target.
- DOM/HTML/CSS renderers as a substitute for native platform materializers.

## Core boundary

The Core owns the portable contracts and deterministic interpretation of experience intent:

- Experience Artifact schema, validation and normalization.
- Surface, region, element and presentation-state semantics.
- Flow, transition and declared-action contracts.
- Design tokens, semantic token references and theme identity.
- Shared diagnostics and target capability declarations.
- A target-neutral conformance corpus.

The Core does not own application data, authentication, authorization, business operations, persistence, network calls or host lifecycle. A renderer may expose declared actions to its host, but must not execute business logic or invent transitions.

## Renderer responsibilities

Each renderer translates the same validated Experience Artifact into native controls and native interaction patterns:

- Flutter Desktop uses Flutter widgets, desktop navigation, keyboard/focus behavior, window sizing and desktop accessibility semantics.
- Compose Android uses Android-native Compose components, touch, system back behavior, Android lifecycle and accessibility semantics.
- Uno Platform WASM uses Uno Platform controls and XAML-oriented composition, with WebAssembly as its delivery target. It is not a Blazor component renderer and must not depend on Razor/DOM composition as its UI abstraction.

A target must report unsupported semantics explicitly. It must never silently approximate a dialog, overlay, responsive rule, focus behavior or transition in a way that changes the artifact's meaning.

## Shared versus native

**Shared:** contracts, schemas, semantic tokens, identity, state/flow semantics, transition resolution, diagnostics, capability declarations and conformance fixtures.

**Native per target:** controls, layout primitives, navigation, input behavior, gestures, focus, keyboard behavior, accessibility integration, animation implementation, lifecycle and platform services.

Visual consistency is achieved through shared semantic design decisions and tokens, not by forcing identical widget trees or pretending the platforms have identical interaction models.

## Migration sequence

1. **Architecture baseline:** record this decision and make documentation/CLI target naming agree with it.
2. **Core and conformance:** define target capability metadata and a shared fixture suite before claiming renderer parity.
3. **Flutter Desktop:** constrain the Flutter target to desktop platforms and add desktop-focused analysis/widget tests.
4. **Compose Android:** generate native tokens and implement the Experience renderer; compile and test against Android SDK.
5. **Uno Platform WASM:** replace the Blazor direction with a genuine Uno Platform renderer and WASM build/test workflow.
6. **Retirement:** remove React and remaining web-only CSS/HTML/Tailwind outputs only after their consumers, exports, examples, tests and release notes have a deliberate migration path.

## Acceptance criteria

- The public target matrix contains exactly the three targets above.
- All three renderers consume the same Experience Artifact contract and conformance fixtures.
- No target runs business operations or mutates application state on its own.
- Unsupported semantics are surfaced as structured diagnostics.
- CI independently validates Core, Flutter Desktop, Compose Android and Uno WASM.
- Documentation never describes Blazor, React or the retired server adapters as supported runtime targets.

## Safety of migration

Do not delete or rewrite Core contracts to fit one renderer. Do not remove public CSS exports or the React package in a single unreviewed change. First inventory dependencies and establish compatibility/deprecation notes; then remove legacy web materializers in a separately reviewable change.
