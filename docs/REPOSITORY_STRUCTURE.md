# Repository structure

## Current ownership

- `packages/core/`: framework-agnostic contracts, CSS, JavaScript behaviors, token generation and composition rules.
- `packages/react/`: React components and the current Experience Artifact renderer.
- `packages/tokens/targets/compose/`: Jetpack Compose native token output and Android compilation module.
- `packages/tokens/targets/flutter/`: Flutter/Dart native token output.
- `packages/tokens/targets/blazor/`: .NET token library consumable by Blazor WebAssembly applications.
- `packages/mcp/`: read-only MCP tools for Core operations.
- `docs/`: principles, Experience Artifact model, architecture and integration guidance.
- `examples/`: runnable/reference compositions.
- `packages/core/dist/`: generated files only.

## Architectural direction

Noctilux has one canonical Experience Artifact and platform-specific materializers. Current renderer coverage is React; Jetpack Compose, Flutter and Blazor WebAssembly have native token targets, with Flutter and Blazor Experience materializers still to be implemented.

## Source-of-truth rules

- Core source lives under `packages/core/src/`.
- Generated distribution files are rebuilt from source; do not edit them by hand.
- Native targets must use platform-native primitives rather than wrapping the web renderer.
- Experience intent belongs in the canonical artifact, not in target-specific adapters.
- Target-specific translation belongs outside the canonical model.
- Product workflows, domain models, validation, authorization and persistence remain in consuming applications.
- UI Recipes remain opt-in and do not become mandatory application architecture.
