# Noctilux

**A focused experience-composition platform with one coherent UX philosophy and one visual identity.**

Noctilux is a specific implementation of a deliberate philosophy of user experience and visual design. It is not a universal interface engine, a neutral design system builder, or a container for interchangeable design philosophies.

Noctilux makes a deliberate set of choices about how experiences are structured, how people interact with them, and how the interface looks and behaves. Its purpose is to make those choices coherent, reusable and exceptionally well implemented—not to support every possible approach.

The **Experience Artifact** is the portable representation of an experience within the Noctilux philosophy. People and AI agents can create, inspect, validate and evolve the same artifact. Target adapters materialize it only within their declared capabilities, using host-platform idioms without changing Noctilux's UX or visual identity.

A different UX philosophy or visual identity belongs in a different project, not in another Noctilux theme, mode or configuration.

## Product identity

Noctilux has one product identity:

- One UX philosophy and a consistent interaction model.
- One visual language, including its typography, color, composition, hierarchy, spacing and motion.
- One coherent set of experience patterns and conventions.
- Deliberate boundaries: capabilities that do not strengthen this identity do not belong in Noctilux.

This is a product constraint, not a limitation to be bypassed with configuration. See [Product Identity](docs/PRODUCT_IDENTITY.md) and [UX Philosophy](docs/UX_PHILOSOPHY.md).

## The model

```text
People · AI agents · Editors · Applications
                 ↓
      CLI / Scaffold · MCP stdio
                 ↓
           Noctilux Core
   Experience Artifact · Identity contract
       Validation · Composition rules
                 ↓
       Target materializers and helpers
       React renderer · Flutter scaffold · Blazor WebAssembly scaffold

     Token outputs: CSS · JSON · Tailwind · Compose · Flutter · Blazor
```

The Experience Artifact describes experience intent, structure, interactions, states, flows and permitted semantic visual constraints. It is portable across implementation technologies, but it is not visually or philosophically neutral. The core package and adapters expose the same source of truth; token targets materialize the canonical visual values in platform-native formats.

## Experience Artifact v0.2.0

The canonical interchange contract is JSON with JSON Schema Draft 2020-12. Experience state machines are scoped to task flows and connect user actions and application signals to surface presentation states.

- [Experience Artifact contract](docs/EXPERIENCE_ARTIFACT.md)
- [Experience Model decisions](docs/EXPERIENCE_MODEL.md)
- [JSON Schema](packages/core/src/contracts/experience.schema.json)
- [Core Experience API](packages/core/src/experience/README.md)
- [Project conventions schema](packages/core/src/contracts/project-conventions.schema.json)
- [Project conventions example](examples/project/noctilux.conventions.json)
- [CLI guide](docs/CLI.md)
- [MCP adapter](packages/mcp/README.md)
- [Translation and target support](docs/TRANSLATION.md)
- [React adapter](packages/react/README.md)
- [Reference artifact](examples/experience/product-management.json)
- [Design Source v1.0.0](docs/DESIGN_TO_ARTIFACT.md)
- [Integration code generation](docs/CODE_GENERATION.md)

## Principles

Noctilux follows its engineering principles and one additional product-level constraint: **Single UX, Single UI**. Its principles are decision criteria, not a feature checklist. See [Noctilux Principles](docs/PRINCIPLES.md).

## Current implementation

The repository contains a framework-agnostic visual and behavioral core, UI Recipes, executable composition rules, React integration and a React Experience Artifact renderer, plus native token targets for Jetpack Compose, Flutter and Blazor WebAssembly. The Experience Artifact v0.2.0 has a structural schema, reference artifact, reusable Core Experience API, state-machine transition resolver and cross-reference validation. Design tokens are generated for CSS, JSON, Tailwind, Jetpack Compose, Flutter and Blazor-compatible .NET; native token targets are compiled or analyzed in CI.

The canonical Noctilux visual identity is defined once in `packages/core/src/css/tokens.css`. The Red-Mini visual line is the reference; alternate theme stylesheets and runtime theme switching are not part of the product.

The CLI provides project scaffolding, artifact validation, deterministic normalization, visual convention resolution, normalized Design Source translation and framework integration scaffold generation. The Core translator converts a tool-agnostic Design Source v1.0.0 document into the canonical Experience Artifact v0.2.0; proprietary design-tool file importers remain separate connectors. The code generator produces React, Flutter and Blazor integration scaffolds without inventing host business logic. React currently has a state-aware Experience Artifact renderer; Flutter and Blazor are native integration scaffolds, not completed Experience renderers. the MCP adapter exposes Core operations as read-only MCP tools over stdio.

## Development

From `packages/core`:

```sh
npm install
npm run lint
npm test
npm run build
```

Generated files in `packages/core/dist/` are outputs, not sources of truth.
