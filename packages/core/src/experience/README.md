# Core Experience API

The Core Experience API operates on the canonical Experience Artifact. It is deliberately independent of CLI, MCP, design tools and application frameworks.

## Public functions

- `readExperienceArtifact(source)`: parses a JSON string or safely copies an already parsed JSON object. It throws `ExperienceArtifactParseError` when the input is not a JSON object.
- `validateExperienceArtifact(artifact, schema)`: validates against the supplied JSON Schema and checks globally unique IDs and cross-references. It returns `{ valid, errors }`; each error has a stable `code`, JSON Pointer `path` and human-readable `message`.
- `normalizeExperienceArtifact(artifact)`: returns a non-mutating representation with object keys sorted recursively. Array order is preserved because it may carry authoring or presentation meaning.

## Usage

```js
import schema from "noctilux/experience.schema" with { type: "json" };
import {
  readExperienceArtifact,
  validateExperienceArtifact,
  normalizeExperienceArtifact
} from "noctilux/experience";

const artifact = readExperienceArtifact(jsonText);
const validation = validateExperienceArtifact(artifact, schema);

if (!validation.valid) {
  console.error(validation.errors);
} else {
  const normalized = normalizeExperienceArtifact(artifact);
}
```

## Boundaries

The API does not read files, access networks, mutate inputs, fetch product data, execute actions or implement application business rules. File and transport access belong to the calling interface.

Convention resolution is intentionally not exposed yet: v0.1.0 documents precedence, but does not define a serializable project-conventions contract. The core must not invent merge semantics or defaults before that contract is explicit. This is a separate design decision, not hidden behavior in normalization.
