# Experience Model — v0.2.0

The normative structural contract is [experience.schema.json](../packages/core/src/contracts/experience.schema.json). The runnable reference is [product-management.json](../examples/experience/product-management.json).

## Model

```text
Experience
├── intent
├── surfaces[]
│   ├── regions[]
│   │   └── elements[]
│   ├── presentation states[]
│   └── visual hints?
├── flows[]
│   ├── initial_state_id
│   ├── experience states[]
│   │   └── presentation[] → surface and presentation-state IDs
│   ├── signals[] → application-to-experience notifications
│   └── transitions[] → action or signal triggers
└── extensions?
```

## Design decisions

1. Experience is the root: start from a user goal, not a screen or component.
2. A surface is a presentation context, not a route.
3. Regions express semantic hierarchy without pixel geometry.
4. Elements express meaning and do not mirror a framework API.
5. Actions express user intent; they do not execute domain operations.
6. Presentation states describe how a surface is rendered; experience states describe the user's interaction situation in a task.
7. Each flow owns one experience state machine. A product may have multiple flows, each with its own task lifecycle.
8. An experience state maps to one or more surface/presentation-state pairs. The same surface presentation state may be reused by different experience states when the task requires it.
9. A transition has exactly one source state, one trigger and one destination state.
10. Triggers are either user actions (action) or application signals (signal). Signals are declared by the flow and are not executable commands or domain events owned by Noctilux.
11. The application owns domain data, permissions, business rules, persistence and operation execution. It communicates relevant outcomes through declared signals.
12. JSON is the canonical interchange form for v0.2.0; alternative authoring tools compile to it.

## State-machine semantics

- Every flow declares one initial_state_id and at least one experience state.
- Every experience state declares at least one presentation mapping.
- A transition's source and destination must belong to the same flow.
- An action trigger references an action declared on a surface presented by the source experience state.
- A signal trigger references a signal declared in that flow.
- For a given source state and trigger, at most one transition may exist. Guards and conditional branching are not part of v0.2.0.
- Every declared state must be reachable from the initial state.
- A state with no outgoing transitions is terminal by implication; no separate terminal flag is needed.
- Actions available through the state-machine API are derived from outgoing action transitions. There is no duplicated per-state action allowlist.
- A trigger without a matching transition returns unhandled. The resolver does not search for a fallback, change state or infer intent.
- The Core resolver is pure: it reports the matching transition and destination state but does not execute actions, emit signals, mutate the artifact or manage current state.
- The application/adapter owns the current-state lifecycle and decides when to invoke the resolver and how to execute the corresponding application operation.

## Validation guarantees

JSON Schema defines structural constraints. The Core validator additionally checks:

- Globally unique kebab-case IDs.
- Existing initial, source and destination experience states.
- Existing surfaces and presentation states for every presentation mapping.
- Existing action references, located on a surface presented by the transition's source state.
- Signal references declared by the same flow.
- No duplicate/ambiguous transition for a source state and trigger.
- Reachability of every declared experience state from the initial state.

Validation establishes structural consistency, not usability or behavioral completeness for every product scenario.

## Versioning and migration

v0.2.0 is a breaking change from v0.1.0. A v0.1.0 artifact must be deliberately migrated: replace each flow's surface-based starting point and transitions with experience states, presentation mappings and action/signal transitions. Remove action-level target-surface hints; the state transition and its destination state's presentation mappings are now the authoritative progression contract.

The Core does not silently reinterpret or auto-migrate v0.1.0 artifacts. Authors and migration tools must preserve task intent and explicitly map old surface/result-state references into the new model.

## Deliberate exclusions

Noctilux v0.2.0 does not define guards, expressions, executable effects, callbacks, timers, parallel or hierarchical machines, persistence, payload schemas, automatic retries, cancellation, optimistic updates or business orchestration. Those responsibilities remain outside the Core unless a future, demonstrated experience need justifies a carefully scoped contract.

This is a specific Noctilux experience model, not a universal UX ontology or a generic workflow engine.
