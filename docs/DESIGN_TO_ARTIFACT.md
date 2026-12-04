# Design Source → Experience Artifact

Noctilux accepts a normalized, tool-agnostic **Design Source v1.0.0** document and translates it into the canonical **Experience Artifact v0.2.0**. The normalized source is an interchange contract for an editor, a design-tool connector or a human-authored JSON file; it is not a proprietary Figma, Sketch or Penpot file importer.

- [Design Source JSON Schema](../packages/core/src/contracts/design-source.schema.json)
- [Reference Design Source](../examples/design/product-management.json)
- [Canonical Experience Artifact Schema](../packages/core/src/contracts/experience.schema.json)

## Translation

```js
import designSchema from "noctilux/design-source.schema" with { type: "json" };
import experienceSchema from "noctilux/experience.schema" with { type: "json" };
import { translateDesignToExperience } from "noctilux/design";

const result = translateDesignToExperience(designSource, {
  designSchema,
  experienceSchema
});

if (!result.valid) {
  console.error(result.errors, result.diagnostics);
} else {
  // result.artifact is the only canonical runtime contract.
}
```

## Mapping

| Design Source | Experience Artifact |
|---|---|
| screen | surface |
| region | region |
| text | text |
| input / search / select | field |
| button | action |
| image | media |
| divider | separator |
| group | group |
| list | collection |
| screen state | presentation state |
| screen presentation | surface presentation |

Screen and region order, IDs, layout modes, visual constraints and declared flow transitions are preserved. Button IDs remain action IDs, so flow transitions continue to refer to the same action. Fields and collection data remain host-owned at runtime.

## Loss and safety policy

- Unknown design element types produce an error diagnostic; the translator does not silently drop them and claim success.
- Output is validated against the canonical Experience Artifact schema and cross-reference rules.
- The translator does not infer missing user journeys, transitions, permissions, data sources, validation rules or business operations.
- Design Source cannot define alternate themes or replace Noctilux's UX philosophy or visual identity.
- Source provenance is retained in the namespaced `noctilux.design-source` extension.

## CLI

```sh
noctilux translate-design examples/design/product-management.json --output experience.json
noctilux validate experience.json
```

The CLI uses the same Core translator as programmatic callers.
