# Noctilux Experience Artifact

## Purpose

The Experience Artifact is the technology-agnostic, inspectable definition of a product experience. It describes both **UI** (what is presented and how it is organized) and **UX** (what users can do, how the experience responds, and how flows progress).

It is the central source representation that Noctilux can validate, transform and materialize into different design and implementation environments. It is not a Figma file, a framework component tree, generated source code or a product's domain model.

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
- **Visual hints:** optional semantic references for theme, density, emphasis and tokens; never a CSS property bag.
- **Extensions:** namespaced tool- or target-specific metadata. Not portable unless a translator declares support.

Collections describe item templates, not data sources. Fields describe input intent, not validation or persistence. Actions describe user intent and broad outcomes, not executable business logic.

## Core API

The reusable Core Experience API parses JSON artifacts, validates them against the canonical schema and cross-reference rules, and produces a deterministic non-mutating normalization. See [Core Experience API](../packages/core/src/experience/README.md).

## Conventions and resolution

An artifact contains only experience-specific decisions. Shared conventions and project defaults are inherited rather than repeated. Resolution follows:

1. Noctilux core conventions and sensible defaults.
2. Project-level configuration and conventions.
3. Experience-specific declarations.
4. Explicit target-specific overrides.

More specific declarations override inherited defaults within their scope. Defaults must not invent consequential product intent. Ambiguity affecting goals, actions, permissions, data or destructive behavior remains explicit.

## Boundaries

The model is serializable, versionable, technology-independent, inspectable and structured for deterministic validation and transformation. It does not attempt to encode every feature of every target.

Application-owned data, domain rules, authorization, persistence, integrations and business validation remain in the consuming product. Translators report unsupported concepts and lossy mappings rather than silently changing meaning.

## Translation lifecycle

Read and normalize the artifact; resolve conventions; validate structure and references; inspect target capabilities; translate portable concepts; report unsupported assumptions or losses; produce inspectable output. Generated output is a materialization, not automatically a replacement for the artifact.

CLI/scaffold, MCP, libraries/APIs and design/code translators are interfaces over the same core model, not separate sources of truth.

## Out of scope for v0.1.0

Pixel-perfect coordinates, arbitrary CSS, framework props, routes, data fetching, persistence, authorization, business validation, executable backend workflows, full design-tool document models, universal visual editing, lossless round-tripping and mandatory AI providers.
