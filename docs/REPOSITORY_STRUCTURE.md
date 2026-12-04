# Repository structure

## Current ownership

- `packages/core/`: framework-agnostic contracts, CSS, JavaScript behaviors, token generation and composition rules.
- `packages/react/`: React components and the current Experience Artifact renderer.
- `packages/tokens/targets/compose/`: Jetpack Compose native token output and Android compilation module.
- `packages/tokens/targets/flutter/`: Flutter/Dart native token output and Experience renderer.
- `packages/tokens/targets/blazor/`: .NET token library and Blazor WebAssembly Experience component.
- `packages/mcp/`: read-only MCP tools for Core operations.
- `docs/`: principles, Experience Artifact model, architecture and integration guidance.
- `examples/`: runnable/reference compositions.
- `packages/core/dist/`: generated files only.

## Architectural direction

Noctilux has one canonical Experience Artifact and platform-specific materializers. Current Experience renderers are React, Flutter and Blazor WebAssembly. Jetpack Compose has native token compilation; its Experience renderer remains a future target.

## Source-of-truth rules

- Core source lives under `packages/core/src/`.
- Generated distribution files are rebuilt from source; do not edit them by hand.
- Native targets must use platform-native primitives rather than wrapping the web renderer.
- Experience intent belongs in the canonical artifact, not in target-specific adapters.
- Target-specific translation belongs outside the canonical model.
- Product workflows, domain models, validation, authorization and persistence remain in consuming applications.
- UI Recipes remain opt-in and do not become mandatory application architecture.
