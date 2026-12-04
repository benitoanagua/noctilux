# Repository structure

This document describes the intended ownership boundaries for the accepted Noctilux platform architecture. During migration, legacy implementation folders may remain temporarily; their presence does not make them supported targets.

## Target ownership

- `packages/core/`: framework-neutral Experience Artifact contracts, schemas, validation, normalization, state/flow semantics, token source and composition rules.
- `packages/tokens/targets/flutter/`: Flutter/Dart native tokens and Flutter Desktop materializer.
- `packages/tokens/targets/compose/`: Kotlin/Jetpack Compose native tokens and Android Experience materializer.
- `packages/tokens/targets/uno/`: Uno Platform/.NET native tokens and WebAssembly Experience materializer.
- `packages/mcp/`: read-only MCP tools for Core operations.
- `docs/`: product principles, Experience Artifact model, platform decisions, migration and integration guidance.
- `examples/`: canonical Experience Artifacts and target-specific examples.
- `packages/core/dist/`: generated distribution files only.

## Legacy during migration

- `packages/react/` is legacy and is not a first-class target.
- HTML/CSS adapters for Phoenix, Django, Laravel and Rails are retired.
- Blazor is not a target; the Uno WASM implementation must use Uno Platform APIs.
- Existing CSS/HTML/Tailwind outputs may remain temporarily for compatibility but must not be used as the native target architecture.

## Source-of-truth rules

- Core source lives under `packages/core/src/`.
- Generated distribution files are rebuilt from source; do not edit them by hand.
- Native targets consume the canonical artifact and token source.
- Target-specific translation belongs outside the canonical model.
- Platform renderers must use native controls and platform idioms.
- Product workflows, domain models, validation, authorization and persistence remain in consuming applications.
- UI Recipes remain opt-in and do not become mandatory application architecture.
