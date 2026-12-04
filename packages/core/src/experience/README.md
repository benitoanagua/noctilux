# Core Experience API

The Core Experience API operates on the canonical Experience Artifact. It is deliberately independent of CLI, MCP, design tools and application frameworks.

## Public functions

- `readExperienceArtifact(source)`: parses a JSON string or safely copies an already parsed JSON object. It throws `ExperienceArtifactParseError` when the input is not a JSON object.
- `validateExperienceArtifact(artifact, schema)`: validates against the supplied JSON Schema and checks globally unique IDs, experience-state reachability and cross-references. It returns `{ valid, errors }`; each error has a stable `code`, JSON Pointer `path` and human-readable `message`.
- `resolveTransition({ flow, currentStateId, trigger })`: resolves one action or signal trigger against the current experience state. It returns `matched` with a transition and next-state ID, or an explicit `unhandled`, `ambiguous` or `invalid_state` status.
- `getAvailableActions(flow, currentStateId)`: returns action IDs that have outgoing transitions from the given state.
- `normalizeExperienceArtifact(artifact)`: returns a non-mutating representation with object keys sorted recursively. Array order is preserved because it may carry authoring or presentation meaning.

## Usage

```js
import schema from "noctilux/experience.schema" with { type: "json" };
import {
  readExperienceArtifact,
  validateExperienceArtifact,
  normalizeExperienceArtifact,
  resolveTransition,
  getAvailableActions
} from "noctilux/experience";

const artifact = readExperienceArtifact(jsonText);
const validation = validateExperienceArtifact(artifact, schema);

if (!validation.valid) {
  console.error(validation.errors);
} else {
  const normalized = normalizeExperienceArtifact(artifact);
  const flow = normalized.flows[0];
  const availableActions = getAvailableActions(flow, "browsing");
  const result = resolveTransition({
    flow,
    currentStateId: "browsing",
    trigger: { type: "action", action_id: "open-product" }
  });
}
```


- `validateProjectConventions(conventions, schema)`: validates the optional, versioned project conventions document.
- `resolveSurfaceVisual({ surface, projectConventions })`: resolves supported visual values with fixed precedence: Noctilux defaults, then project conventions, then surface-level experience declarations. It returns both resolved values and their source.
- `resolveExperienceVisuals({ artifact, projectConventions })`: resolves the visual conventions for every surface in an artifact.

## Project conventions v1.0.0

The project conventions document is separate from an experience artifact and may be shared by multiple experiences. Its schema is published as `noctilux/project-conventions.schema` and defined in `src/contracts/project-conventions.schema.json`.

Only the existing visual vocabulary is supported in v1.0.0: `density`, `emphasis` and `token_refs`. Scalar values use nearest-layer-wins precedence. Arrays replace the previous array; they are never concatenated. The Core baseline supplies `density: "comfortable"`; project values refine it, and a surface's explicit `visual` values take final precedence.

The resolver does not accept alternate themes, arbitrary token values, runtime target overrides or UX behavior settings. Target adapters may translate resolved values into native implementation details, but may not redefine Noctilux identity. The resolver is pure and does not mutate the artifact or project conventions.

Example project document: `examples/project/noctilux.conventions.json`.

## Transition semantics

The resolver is a pure decision function. It does not execute action handlers, emit signals, mutate the artifact, own current state, access networks or implement application business rules.

A missing transition returns `{ status: "unhandled", current_state_id, trigger }`. It never chooses a fallback. The application/adapter owns current-state lifecycle, operation execution and the timing of resolver calls.

## Boundaries

The API does not read files, access networks, mutate inputs, fetch product data, execute actions or implement application business rules. File and transport access belong to the calling interface.

Convention resolution is intentionally not exposed yet: the artifact documents precedence, but does not define a serializable project-conventions contract. The Core must not invent merge semantics or defaults before that contract is explicit. This is a separate design decision, not hidden behavior in normalization.
