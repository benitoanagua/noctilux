# Noctilux

**A universal engine for defining and materializing product experiences.**

Noctilux provides a technology-agnostic way to describe both user interfaces (UI) and user experiences (UX), then translate that definition into design tools, programming languages and application frameworks.

Its central concept is the **Experience Artifact**: an inspectable, versionable definition of an experience that is independent of any one implementation. People and AI agents can create and evolve the same artifact; Noctilux validates it and materializes it through target-specific translators.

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

- **Experience Artifact:** describes intent, information architecture, composition, interactions, states, visual constraints and accessibility.
- **Core:** resolves conventions and defaults, validates meaning and structure, and coordinates transformations.
- **CLI / Scaffold:** provides a command-line way to create, inspect, validate and materialize experiences.
- **MCP:** exposes the same core capabilities to AI agents through the Model Context Protocol.
- **Translators:** map the technology-agnostic model to target-native design and implementation formats.

The CLI and MCP are interfaces to the same model, not separate implementations of its rules.

## Principles

Noctilux follows twelve principles: Convention over Configuration, DRY, Sensible Defaults, Explicit over Magic, One Obvious Way, Loose Coupling, Progressive Disclosure, Extensibility without Core Modification, Escape Hatches, Technology Independence, AI-Native not AI-Dependent, and KISS.

See [Noctilux Principles](docs/PRINCIPLES.md).

## Start here

1. [Experience Artifact](docs/EXPERIENCE_ARTIFACT.md) — purpose, boundaries, conventions and translation model.
2. [Composition model](docs/COMPOSITION_MODEL.md) — current composition capabilities and architectural boundaries.
3. [Composition rules for AI and developers](docs/AI_COMPOSITION_RULES.md) — executable guidance and validation contract ([JSON](packages/core/src/contracts/composition-rules.json), [JSON Schema](packages/core/src/contracts/composition-rules.schema.json)).
4. [Visual contract](docs/DESIGN_BRIEF.md) — tokens, visual coherence and accessibility baseline.
5. [UI Recipes](docs/UI_RECIPES.md) — reusable solutions for recurring tasks.
6. [Integration](docs/INTEGRATION.md) — consume current assets and recipes from an application.
7. [Repository structure](docs/REPOSITORY_STRUCTURE.md) — source ownership.
8. [Contributing](docs/CONTRIBUTING.md) — change and validation workflow.

## Current implementation

The repository already contains a framework-agnostic visual and behavioral core, opt-in UI Recipes, executable composition rules, and thin integrations for React, Phoenix, Django, Rails and Laravel. These are existing capabilities and remain useful as the implementation foundation.

The universal Experience Artifact, CLI/scaffold, MCP server and design/code translators are the next architectural capabilities. They are not represented as implemented until their contracts and implementations exist.

## Development

From `packages/core`:

```sh
npm install
npm run lint
npm test
npm run build
```

Generated files in `packages/core/dist/` are outputs, not sources of truth. Do not edit them manually.

## Contribution principles

- Start from the user's goal and required experience, not from a request to add a component.
- Prefer conventions and sensible defaults over repetitive configuration.
- Keep experience intent separate from target-specific implementation.
- Keep domain workflows, data, permissions and business rules in the consuming application.
- Add abstractions only when they solve a demonstrated problem.
- Preserve accessibility, responsive behavior and meaningful failure states.
- Prefer the simplest solution that preserves clarity and correctness.
