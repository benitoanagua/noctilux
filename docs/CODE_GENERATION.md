# Experience integration code generation

The Core generator creates integration scaffolding from a validated Experience Artifact. It does not generate a complete application or invent business behavior.

Supported targets:

- React — backed by the current Experience renderer.
- Flutter — native Dart integration scaffold; Experience renderer pending.
- Blazor WebAssembly — Razor integration scaffold; Experience renderer pending.

## API

```js
import { generateExperienceScaffold } from "noctilux/codegen";

const result = generateExperienceScaffold({
  artifact,
  target: "flutter",
  flowId: "inspect-product"
});
```

Each scaffold includes the artifact JSON, a target-specific entry file, a generation manifest and a README describing remaining host responsibilities. Flutter and Blazor placeholders are intentionally incomplete and report `NATIVE_RENDERER_REQUIRED`.

## CLI

```sh
noctilux generate experience.json --target react --output generated/react
noctilux generate experience.json --target flutter --output generated/flutter
noctilux generate experience.json --target blazor --output generated/blazor
```

Existing output files are protected. Use `--force` only when intentionally replacing them.

## Deliberate boundary

React currently has a state-aware Experience renderer. Flutter and Blazor have native token outputs and integration scaffolds, not complete Experience renderers. Implement native materialization for supported artifact elements and state transitions before production use. The consuming application remains responsible for state lifecycle, event handling, data fetching, authorization, domain validation and persistence.
