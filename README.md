# Noctilux

**A focused experience-composition platform with one coherent UX philosophy and one visual identity.**

Noctilux defines experiences as portable, validated artifacts and materializes them through native platform targets. Its direction is deliberately focused: one Experience Artifact contract, one design identity and three first-class runtime targets.

## Product identity

Noctilux has one UX philosophy, one visual language and one coherent set of experience patterns. It is not a universal interface engine or a container for interchangeable design philosophies.

The **Experience Artifact** is the portable representation of an experience. People, AI agents, editors and applications can create, inspect, validate and evolve the same artifact. Target renderers materialize it within declared platform capabilities without changing its intent.

See [Product Identity](docs/PRODUCT_IDENTITY.md), [UX Philosophy](docs/UX_PHILOSOPHY.md) and the accepted [Platform Architecture Decision](docs/PLATFORM_ARCHITECTURE.md).

## First-class platform targets

| Platform | Technology | Scope |
|---|---|---|
| Desktop | Flutter / Dart | Windows, macOS and Linux |
| Android | Kotlin + Jetpack Compose | Android native only |
| WebAssembly | Uno Platform / .NET / C# | Uno Platform WASM |

Phoenix LiveView, Django, Laravel, Rails and standalone Blazor renderers are out of scope. React is a legacy implementation during migration, not a first-class target. Flutter is desktop-only; Compose is Android-only.

## Architecture

```text
People · AI agents · Editors · Applications
                 ↓
          CLI / MCP stdio
                 ↓
             Noctilux Core
 Experience Artifact · Schemas · Validation
 Design tokens · Flows · Transitions
                 ↓
       Shared conformance contract
          ↙          ↓          ↘
 Flutter Desktop  Compose Android  Uno Platform WASM
```

The Core owns portable experience semantics. Each target owns its native controls, layout, navigation, accessibility, focus, input and lifecycle integration. The host application retains data, authorization, business operations and persistence.

## Experience Artifact v0.2.0

- [Experience Artifact contract](docs/EXPERIENCE_ARTIFACT.md)
- [Experience Model decisions](docs/EXPERIENCE_MODEL.md)
- [JSON Schema](packages/core/src/contracts/experience.schema.json)
- [Core Experience API](packages/core/src/experience/README.md)
- [CLI guide](docs/CLI.md)
- [MCP adapter](packages/mcp/README.md)
- [Translation and target support](docs/TRANSLATION.md)
- [Integration code generation](docs/CODE_GENERATION.md)
- [Reference artifact](examples/experience/product-management.json)

## Migration status

This repository is in a staged transition. The accepted target architecture is Flutter Desktop, Jetpack Compose Android and Uno Platform WASM. Existing React, CSS and Blazor-oriented work is not evidence that those are supported targets. See the [migration sequence and acceptance criteria](docs/PLATFORM_ARCHITECTURE.md) before treating a target as production-ready.

## Development

From `packages/core`:

```sh
npm ci
npm run lint
npm test
npm run build
```

Generated files in `packages/core/dist/` are outputs, not sources of truth.
