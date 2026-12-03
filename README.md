# Noctilux

**A specific design and experience philosophy, materialized across technologies.**

Noctilux is a focused implementation of one visual identity and one user-experience philosophy. It is not a generic engine for interchangeable UI themes, UX models or design philosophies. Its strength comes from defining a coherent way to compose experiences and doing that well rather than trying to support every possible approach.

Its central interchange concept is the **Experience Artifact**: an inspectable, versionable representation of an experience that can be materialized by different technology-specific adapters. The artifact is portable; Noctilux's visual identity and UX philosophy are not user-selectable or replaceable.

People and AI agents can create and evolve the same artifact. Noctilux validates it and materializes it through target-specific integrations that preserve the same experience while following each host technology's idioms.

Noctilux is not a design tool, a generic component catalog, or a replacement for application architecture. It connects its own experience philosophy to the tools and frameworks that implement it.

## Product identity

Noctilux has one UX philosophy and one UI identity. It does not offer alternative design systems, themes or interaction philosophies as configuration. A project that requires a fundamentally different UX or UI belongs in a separate product.

- [Product Identity](docs/PRODUCT_IDENTITY.md)
- [Noctilux Principles](docs/PRINCIPLES.md)
- [Visual and Interaction Contract](docs/DESIGN_BRIEF.md)

## The model

```text
People · AI agents · Editors · Applications
                 ↓
       CLI / Scaffold · MCP · APIs
                 ↓
             Noctilux Core
    Product identity · Artifact · Validation
           Composition rules
                 ↓
       Technology-specific adapters
          ↙       ↓       ↘
       Rails    Django   Phoenix ...
```

The Experience Artifact describes an experience within Noctilux's philosophy. The CLI, MCP and APIs are interfaces to the same Core, not separate sources of truth. Adapters translate the same experience into host-native implementations without changing its identity.

## Experience Artifact v0.1.0

The first canonical interchange contract is JSON with JSON Schema Draft 2020-12. It intentionally starts with intent, surfaces, semantic regions and elements, presentation states, and flows that reference actions by ID.

- [Experience Artifact contract](docs/EXPERIENCE_ARTIFACT.md)
- [Experience Model decisions](docs/EXPERIENCE_MODEL.md)
- [JSON Schema](packages/core/src/contracts/experience.schema.json)
- [Core Experience API](packages/core/src/experience/README.md)
- [Reference artifact](examples/experience/product-management.json)

## Current implementation

The repository contains a visual and behavioral core, opt-in UI Recipes, executable composition rules, and thin integrations for React, Phoenix, Django, Rails and Laravel. The Experience Artifact v0.1.0 has a structural schema, reference artifact, reusable Core Experience API and cross-reference validation.

The CLI/scaffold, MCP server and design/code translators remain future capabilities; they are not represented as implemented.

## Development

From `packages/core`:

```sh
npm install
npm run lint
npm test
npm run build
```

Generated files in `packages/core/dist/` are outputs, not sources of truth.
