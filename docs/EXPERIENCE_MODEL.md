# Experience Model — v0.1.0

The normative structural contract is [experience.schema.json](../packages/core/src/contracts/experience.schema.json). The runnable reference is [product-management.json](../examples/experience/product-management.json).

## Model

```text
Experience
├── intent
├── surfaces[]
│   ├── regions[]
│   │   └── elements[]
│   ├── states[]
│   └── visual hints?
├── flows[]
│   └── transitions[] → action IDs and surface IDs
└── extensions?
```

## Design decisions

1. Experience is the root: start from a user goal, not a screen or component.
2. A surface is a presentation context, not a route.
3. Regions express semantic hierarchy without pixel geometry.
4. Elements express meaning and do not mirror a framework API.
5. Actions express user intent; they do not execute domain operations.
6. States describe experience presentation, not application/server state management.
7. Flows reference IDs rather than duplicating action definitions.
8. Visual hints remain semantic: no raw CSS, coordinates or framework props.
9. Extensions are namespaced and non-portable by default.
10. JSON is the canonical interchange form for v0.1.0; alternative authoring tools compile to it.

## Validation guarantees

JSON Schema defines structural constraints. The repository validator additionally checks:

- Globally unique kebab-case IDs.
- Existing initial, source and target surfaces.
- Existing action references located on the transition's source surface.
- Result states belonging to the transition target.
- Required semantic metadata for fields, actions, collections and media.

This is a first contract, not a universal UX ontology. Extend its vocabulary only when real experiences and multiple targets demonstrate a genuine gap.
