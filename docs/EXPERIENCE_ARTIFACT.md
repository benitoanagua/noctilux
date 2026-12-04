# Noctilux Experience Artifact

## Purpose

The Experience Artifact is the portable, inspectable definition of a product experience **within the Noctilux philosophy**. It describes both **UI** (what is presented and how it is organized) and **UX** (what users can do, how the experience responds, and how task flows progress).

It is the central source representation that Noctilux can validate, transform and materialize into different implementation environments. It is not a Figma file, a framework component tree, generated source code or a product's domain model.

Technology independence does not make the artifact design-neutral: it represents Noctilux's one UX philosophy and one visual identity. It is not a generic container for arbitrary design systems or interaction models.

## Canonical contract — v0.2.0

The canonical interchange representation is JSON, with JSON Schema Draft 2020-12 for structural validation. The v0.2.0 contract makes the task-oriented experience state machine explicit and connects it to surface presentation states.

- Schema: `packages/core/src/contracts/experience.schema.json`
- Reference artifact: `examples/experience/product-management.json`
- Core API: `packages/core/src/experience/index.js`
- Cross-reference validator: `packages/core/src/experience/index.js`

Version 0.2.0 is a breaking evolution from v0.1.0. It separates experience states from presentation states and replaces surface-to-surface flow transitions with state-to-state transitions. A v0.1.0 artifact must be deliberately migrated; the Core does not silently reinterpret or auto-migrate it.

## Core concepts

- **Experience:** root identity, name, intent, surfaces and flows. Intent starts from a user goal, not a screen title.
- **Surface:** a coherent presentation context such as page, workspace, dialog, panel or overlay. It is not a route, framework component or Figma frame.
- **Region:** a semantic area such as header, navigation, main, aside, footer, toolbar, content, contextual or auxiliary.
- **Element:** a small semantic vocabulary: group, text, field, collection, action, media and separator. These are not framework components.
- **Presentation state:** a condition in which a surface is rendered, such as loading, empty, error, ready, success, disabled or selected.
- **Experience state:** the user's interaction situation within one task flow. Each state maps to one or more surface/presentation-state pairs.
- **Flow:** a goal-oriented task with one initial experience state, experience states, declared application signals and explicit transitions.
- **Action trigger:** references a user action declared on a surface presented by the transition's source experience state.
- **Signal trigger:** references a signal declared by the flow. The application reports the signal; Noctilux resolves the corresponding transition.
- **Visual hints:** optional semantic references for expression within the Noctilux visual language; never a CSS property bag or a way to select a competing identity.
- **Extensions:** namespaced tool- or target-specific metadata. Not portable unless a translator declares support; extensions cannot redefine the product's UX or UI identity.

Collections describe item templates, not data sources. Fields describe input intent, not validation or persistence. Actions describe user intent, not executable business logic. Signals describe an application-to-experience notification, not a domain event schema or command.

## State-machine contract

Every flow owns one experience state machine. The contract requires:

- One declared initial state.
- At least one experience state, each with one or more presentation mappings.
- Explicit transitions with one source state, one trigger and one destination state.
- Action and signal triggers only.
- Signals declared in the same flow that consumes them.
- At most one transition for a given source state and trigger.
- Every declared state reachable from the initial state.
- No implicit transition or inferred fallback.

A state without outgoing transitions is terminal by implication. Actions available through the state-machine API are derived from outgoing action transitions rather than duplicated in a per-state allowlist.

If a trigger has no transition in the current state, the resolver returns `unhandled`. It does not change state or choose an alternative. The resolver is pure and does not execute actions, emit signals, mutate the artifact or own the current-state lifecycle.

## Core API

The Core Experience API parses JSON artifacts, validates them against the canonical schema and cross-reference rules, and produces a deterministic non-mutating normalization.

It also exposes:

- `resolveTransition({ flow, currentStateId, trigger })`: returns `matched`, `unhandled`, `ambiguous` or `invalid_state` without executing anything.
- `getAvailableActions(flow, currentStateId)`: derives action IDs from outgoing action transitions.

The consuming application/adapter owns current-state lifecycle, action handlers, business operations and the timing of resolver calls. See [Core Experience API](../packages/core/src/experience/README.md) and [UX Philosophy](UX_PHILOSOPHY.md).

## Conventions and resolution

An artifact contains only experience-specific decisions. Shared Noctilux conventions and defaults are inherited rather than repeated. Visual convention resolution is implemented in Core with the following precedence:

1. Noctilux baseline defaults.
2. Project-level conventions from a separate `noctilux.conventions.json` document.
3. Experience-specific surface declarations.
4. Target-specific materialization details, outside Core resolution, that do not change experience meaning or identity.

Project conventions v1.0.0 deliberately supports only the existing visual vocabulary: `density`, `emphasis` and `token_refs`. Scalar values use nearest-layer-wins precedence; arrays replace rather than concatenate. The Core baseline supplies comfortable density. The resolver returns the resolved values and provenance for each value. Target adapters may map these values to native implementation details but cannot override the resolved identity.

The schema is `packages/core/src/contracts/project-conventions.schema.json`, exported as `noctilux/project-conventions.schema`. The reference document is `examples/project/noctilux.conventions.json`. See [Core Experience API](../packages/core/src/experience/README.md) for the API and validation behavior.

This first contract does not add theme selection, arbitrary token values, runtime target overrides or behavioral conventions. More-specific declarations may refine inherited defaults only within the supported vocabulary; they must not replace Noctilux's UX philosophy or visual identity. Defaults must not invent consequential product intent. Ambiguity affecting goals, actions, permissions, data or destructive behavior remains explicit.

## Boundaries

The model is serializable, versionable, technology-independent, inspectable and structured for deterministic validation and transformation. It does not attempt to encode every feature of every target or every possible UX philosophy.

Application-owned data, domain rules, authorization, persistence, integrations, business validation and operation execution remain in the consuming product. Translators report unsupported concepts and lossy mappings rather than silently changing meaning.

## Translation lifecycle

Read and normalize the artifact; resolve Noctilux conventions; validate structure and references; inspect target capabilities; translate the Noctilux experience into target-native implementation; report unsupported assumptions or losses; produce inspectable output. Generated output is a materialization, not automatically a replacement for the artifact.

The CLI, starter scaffold and stdio MCP adapter are thin interfaces over the same Core model; broader libraries/APIs and design/code translators remain future interfaces, not separate sources of truth.

## Out of scope for v0.2.0

Pixel-perfect coordinates, arbitrary CSS, framework props, routes, data fetching, persistence, authorization, business validation, executable backend workflows, full design-tool document models, universal visual editing, lossless round-tripping, guards, expressions, executable effects, timers, parallel or hierarchical machines, payload schemas, automatic retries, cancellation, optimistic updates, business orchestration, alternative Noctilux identities and mandatory AI providers.

## Target materialization status

The React adapter provides the first runtime materializer for Experience Artifact v0.2.0. It renders the surfaces declared by the selected flow state, delegates application data and events to the host, and reports unsupported target semantics. See [Translation and target support](TRANSLATION.md) and the [React adapter guide](../packages/react/README.md).

Django, Laravel, Phoenix and Rails currently provide framework integration primitives, not full Experience Artifact renderers. Their materialization support must be implemented and tested against the same target capability expectations before claiming parity.
