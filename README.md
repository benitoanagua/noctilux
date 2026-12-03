# Noctilux

**A universal engine for defining and materializing product experiences.**

Noctilux provides a technology-agnostic way to describe both user interfaces (UI) and user experiences (UX), then translate that definition into design tools, programming languages and application frameworks.

Its central concept is the **Experience Artifact**: an inspectable, versionable definition of an experience independent of any one implementation. People and AI agents can create and evolve the same artifact; Noctilux validates it and materializes it through target-specific translators.

Noctilux is not a design tool, a framework-specific component library, or a replacement for application architecture. It connects experience intent to the tools that design and implement it.

## The model

```text
People · AI agents · Editors · Applications
                 ↓
       CLI / Scaffold · MCP · APIs
                 ↓
             Noctilux Core
     Artifact · Conventions · Validation
       Resolution · Composition rules
                 ↓
          Target translators
          ↙       ↓       ↘
       Design    Code    Other tools
       tools   frameworks
```

The Experience Artifact describes intent, structure, interactions, states, visual constraints and accessibility. The CLI, MCP and APIs are interfaces to the same Core, not separate sources of truth. Translators map the portable model to target-native formats.

## Experience Artifact v0.1.0

The first canonical interchange contract is JSON with JSON Schema Draft 2020-12. It intentionally starts with intent, surfaces, semantic regions and elements, presentation states, and flows that reference actions by ID.

- [Experience Artifact contract](docs/EXPERIENCE_ARTIFACT.md)
- [Experience Model decisions](docs/EXPERIENCE_MODEL.md)
- [JSON Schema](packages/core/src/contracts/experience.schema.json)
- [Core Experience API](packages/core/src/experience/README.md)
- [Reference artifact](examples/experience/product-management.json)

## Principles

Noctilux follows twelve principles: Convention over Configuration, DRY, Sensible Defaults, Explicit over Magic, One Obvious Way, Loose Coupling, Progressive Disclosure, Extensibility without Core Modification, Escape Hatches, Technology Independence, AI-Native not AI-Dependent, and KISS. See [Noctilux Principles](docs/PRINCIPLES.md).

## Current implementation

The repository contains a framework-agnostic visual and behavioral core, opt-in UI Recipes, executable composition rules, and thin integrations for React, Phoenix, Django, Rails and Laravel. The Experience Artifact v0.1.0 now has a structural schema, reference artifact, reusable Core Experience API and cross-reference validation.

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
