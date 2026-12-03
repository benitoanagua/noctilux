# Noctilux Experience Artifact

## Purpose

The Experience Artifact is the portable, inspectable definition of a product experience **within the Noctilux philosophy**. It describes both **UI** (what is presented and how it is organized) and **UX** (what users can do, how the experience responds, and how flows progress).

It is the central source representation that Noctilux can validate, transform and materialize into different implementation environments. It is not a Figma file, a framework component tree, generated source code or a product's domain model.

Technology independence does not make the artifact design-neutral: it represents Noctilux's one UX philosophy and one visual identity. It is not a generic container for arbitrary design systems or interaction models.

## Canonical contract — v0.1.0

The first contract uses JSON as its canonical interchange representation and JSON Schema Draft 2020-12 for structural validation. This gives people, CLIs, APIs and agents one portable representation without introducing competing canonical syntaxes. Alternative authoring formats may be added later, but must compile to the same artifact.

- Schema: `packages/core/src/contracts/experience.schema.json`
- Reference artifact: `examples/experience/product-management.json`
- Core API: `packages/core/src/experience/index.js` (read, validate and normalize)
- Cross-reference validator: `packages/core/scripts/validate-experience-artifact.mjs`
- Published schema: `noctilux/experience.schema`

Version 0.1.0 is deliberately small and intended to gather implementation feedback; it is not a claim that every possible experience is already representable.

## Core concepts

- **Experience:** root identity, name, intent, surfaces and flows. Intent starts from a user goal, not a screen title.
- **Surface:** a coherent presentation context such as page, workspace, dialog, panel or overlay. It is not a route, framework component or Figma frame.
- **Region:** a semantic area such as header, navigation, main, aside, footer, toolbar, content, contextual or auxiliary.
- **Element:** a small semantic vocabulary: group, text, field, collection, action, media and separator. These are not framework components.
- **State:** a meaningful presentation or interaction condition such as initial, loading, empty, error, ready, success, disabled or selected.
- **Flow:** a user journey connecting surfaces through actions. Transitions reference stable IDs instead of repeating action definitions.
- **Visual hints:** optional semantic references for expression within the Noctilux visual language; never a CSS property bag or a way to select a competing identity.
- **Extensions:** namespaced tool- or target-specific metadata. Not portable unless a translator declares support; extensions cannot redefine the product's UX or UI identity.

Collections describe item templates, not data sources. Fields describe input intent, not validation or persistence. Actions describe user intent and broad outcomes, not executable business logic.

## Core API

The reusable Core Experience API parses JSON artifacts, validates them against the canonical schema and cross-reference rules, and produces a deterministic non-mutating normalization. See [Core Experience API](../packages/core/src/experience/README.md). The normative interaction baseline and the limits of the current state/flow model are described in [UX Philosophy](UX_PHILOSOPHY.md).

## Conventions and resolution

An artifact contains only experience-specific decisions. Shared Noctilux conventions and defaults are inherited rather than repeated. Resolution follows:

1. Noctilux identity contract, core conventions and sensible defaults.
2. Project-level configuration and conventions, within the Noctilux identity.
3. Experience-specific declarations, within the Noctilux identity.
4. Explicit target-specific implementation details that do not change experience meaning or identity.

More specific declarations may refine inherited defaults within their permitted scope; they must not replace Noctilux's UX philosophy or visual identity. Defaults must not invent consequential product intent. Ambiguity affecting goals, actions, permissions, data or destructive behavior remains explicit.

## Boundaries

The model is serializable, versionable, technology-independent, inspectable and structured for deterministic validation and transformation. It does not attempt to encode every feature of every target or every possible UX philosophy.

Application-owned data, domain rules, authorization, persistence, integrations and business validation remain in the consuming product. Translators report unsupported concepts and lossy mappings rather than silently changing meaning.

## Translation lifecycle

Read and normalize the artifact; resolve Noctilux conventions; validate structure and references; inspect target capabilities; translate the Noctilux experience into target-native implementation; report unsupported assumptions or losses; produce inspectable output. Generated output is a materialization, not automatically a replacement for the artifact.

CLI/scaffold, MCP, libraries/APIs and framework adapters are interfaces over the same core model, not separate sources of truth.

## Out of scope for v0.1.0

Pixel-perfect coordinates, arbitrary CSS, framework props, routes, data fetching, persistence, authorization, business validation, executable backend workflows, full design-tool document models, universal visual editing, lossless round-tripping, alternative Noctilux identities and mandatory AI providers.
