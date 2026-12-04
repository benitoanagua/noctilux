# Experience translation and target support

Noctilux separates the portable Experience Artifact v0.2.0 from target-specific materialization. Translators preserve artifact intent and state-machine contracts; renderers materialize a selected flow state. Neither layer executes application business logic.

## Implemented translation pipeline

### Design Source → Experience Artifact

The Core package accepts normalized Design Source v1.0.0 and translates it into the canonical Experience Artifact v0.2.0:

- API: `translateDesignToExperience(options)`
- Contract: `packages/core/src/contracts/design-source.schema.json`
- Reference input: `examples/design/product-management.json`
- Guide: [Design Source → Experience Artifact](DESIGN_TO_ARTIFACT.md)

This is a normalized, tool-agnostic interchange contract, not a native Figma, Sketch or Penpot importer. Unsupported design elements produce diagnostics; the translator does not infer missing journeys, operations, permissions or data bindings.

## Supported implementation targets

| Target | Current capability | Status |
|---|---|---|
| React | Experience Artifact renderer and integration scaffold | Implemented |
| Jetpack Compose | Native Kotlin token generation and Android compilation | Implemented |
| Flutter | Native Dart token generation and integration scaffold | Scaffold; Experience renderer pending |
| Blazor WebAssembly | .NET token library compatible with Blazor WASM and Razor integration scaffold | Scaffold; Experience renderer pending |

The retired Django, Laravel, Phoenix LiveView and Rails adapters have been removed. They all materialized HTML/CSS and duplicated the web target rather than providing distinct native rendering platforms.

## Token generation

`packages/tokens/tokens.json` is the DTCG source of truth. The generator emits CSS variables, flat JSON and Tailwind for web; native Kotlin Compose values; Flutter `Color`, `Duration`, `BoxShadow` and numeric layout values; and Blazor-compatible .NET color strings, dimensions, `TimeSpan` durations and typed shadow records.

Regenerate from `packages/core` with `npm run generate-tokens`. CI compiles Compose output, analyzes Flutter output and builds the .NET token library.

## Experience scaffolding

The Core package exposes `generateExperienceScaffold({ artifact, target, flowId, currentStateId })` for `react`, `flutter` and `blazor`. Flutter and Blazor outputs are integration placeholders: they intentionally do not pretend that a complete native Experience renderer exists. A future renderer must map supported artifact elements and state transitions to native platform controls and report unsupported semantics explicitly.

## Application boundaries

Every target leaves these responsibilities to the consuming application: data loading and binding, input validation, authorization, action execution, state lifecycle, routing, persistence and domain behavior. No renderer may invent a fallback transition or silently discard unsupported semantics.
