# Repository structure

This document defines where current implementation and architectural guidance belong in Noctilux.

## Current ownership

- `packages/core/`: framework-agnostic tokens, CSS, JavaScript behaviors, recipes and executable composition contracts.
- `packages/react/`: React integration.
- `packages/phoenix/`: Phoenix/LiveView integration.
- `packages/django/`: Python/Django template integration.
- `packages/rails/`: Ruby on Rails view-helper integration.
- `packages/laravel/`: PHP/Laravel Blade integration.
- `docs/`: principles, Experience Artifact model, architecture, contracts, integration and contribution guidance.
- `examples/`: runnable/reference compositions.
- `packages/core/dist/`: generated files only.

## Architectural direction

The intended architecture introduces a technology-agnostic Experience Artifact and a Core that can be accessed through multiple interfaces:

- CLI / scaffold for command-line creation, inspection, validation and generation.
- MCP server for agent access through the Model Context Protocol.
- Translators for design tools, languages and application frameworks.

These are architectural targets, not claims that the CLI, MCP server or universal translators already exist. Their implementation locations and package boundaries will be decided when their contracts are designed.

## Source-of-truth rules

- Core source lives under `packages/core/src/`.
- Generated distribution files are rebuilt from source; do not edit them by hand.
- Framework adapters stay thin and delegate URL generation, rendering lifecycle and framework integration to the host framework.
- Experience intent belongs in the canonical artifact, not in target-specific adapters.
- Target-specific translation belongs outside the canonical model.
- Product workflows, domain models, validation, authorization and persistence remain in consuming applications.
- UI Recipes remain opt-in and do not become mandatory application architecture.
