# Noctilux

**A focused experience-composition platform with one coherent UX philosophy and one visual identity.**

Noctilux defines experiences as portable, validated artifacts and materializes them through native platform targets. The product has one Experience Artifact contract, one design identity and three first-class runtime targets.

## First-class targets

| Platform | Technology | Scope |
|---|---|---|
| Desktop | Flutter / Dart | Windows, macOS and Linux |
| Android | Kotlin + Jetpack Compose | Android native only |
| WebAssembly | Uno Platform / .NET / C# | Browser WebAssembly |

Phoenix LiveView, Django, Laravel, Rails and standalone Blazor renderers are out of scope. Flutter is desktop-only; Compose is Android-only. React remains a legacy implementation during migration, not a first-class target.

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

The Core owns portable experience semantics. Each target owns native controls, layout, navigation, accessibility, focus, input and lifecycle integration. The host application retains data, authorization, business operations and persistence.

## Experience Artifact v0.2.0

- [Experience Artifact contract](docs/EXPERIENCE_ARTIFACT.md)
- [Experience Model decisions](docs/EXPERIENCE_MODEL.md)
- [JSON Schema](packages/core/src/contracts/experience.schema.json)
- [Core Experience API](packages/core/src/experience/README.md)
- [CLI guide](docs/CLI.md)
- [MCP adapter](packages/mcp/README.md)
- [Translation and target support](docs/TRANSLATION.md)
- [Integration code generation](docs/CODE_GENERATION.md)
- [Platform architecture decision](docs/PLATFORM_ARCHITECTURE.md)
- [Reference artifact](examples/experience/product-management.json)

## Renderer implementation status

- **Flutter Desktop:** native Flutter Experience renderer, shared fixture tests and desktop build matrix.
- **Compose Android:** native Jetpack Compose Experience renderer and token target; compile and transition contract tests.
- **Uno WASM:** native Uno/WinUI control materializer, .NET library build and shared action-transition contract. CI also builds a generated Uno WebAssembly host consuming the library.

Unsupported semantics must be reported as diagnostics; renderers must not invent business behavior or transitions. See [the migration and conformance contract](docs/PLATFORM_ARCHITECTURE.md).

## Development

From `packages/core`:

```sh
npm ci
npm run lint
npm test
npm run build
```

Generated files in `packages/core/dist/` are outputs, not sources of truth.
