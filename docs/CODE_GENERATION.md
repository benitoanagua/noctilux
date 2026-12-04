# Experience integration code generation

The Core generator creates target-native integration scaffolds from a validated Experience Artifact. It does not generate a complete application or invent business behavior.

## Supported targets

- React — state-aware Experience renderer.
- Flutter — native Dart/Flutter Experience renderer.
- Blazor WebAssembly — native Blazor component renderer.

## API

```js
import { generateExperienceScaffold } from "noctilux/codegen";

const result = generateExperienceScaffold({
  artifact,
  target: "flutter",
  flowId: "inspect-product"
});
```

Each scaffold includes the artifact JSON, a target-specific entry file, a generation manifest and a README describing host responsibilities. All targets report `HOST_BEHAVIOR_REQUIRED`: state lifecycle, events, data fetching, validation, authorization and persistence remain application-owned.

## CLI

```sh
noctilux generate experience.json --target react --output generated/react
noctilux generate experience.json --target flutter --output generated/flutter
noctilux generate experience.json --target blazor --output generated/blazor
```

Existing output files are protected. Use `--force` only when intentionally replacing them.

## Deliberate boundary

Renderers materialize supported Experience Artifact elements and declared state transitions; they do not execute business operations or change the current state. Unsupported target semantics are reported explicitly. The consuming application validates the canonical artifact, owns data and permissions, handles callbacks and decides when to advance state.
