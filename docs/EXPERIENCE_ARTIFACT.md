# Noctilux Experience Artifact

## Purpose

The Experience Artifact is the technology-agnostic, inspectable definition of a product experience. It describes both **UI** (what is presented and how it is organized) and **UX** (what users can do, how the experience responds, and how flows progress).

It is the central source representation that Noctilux can validate, transform and materialize into different design and implementation environments.

The artifact is not a Figma file, a component tree for one framework, generated source code, or a product's domain model.

## What an artifact describes

An artifact may describe the following concerns when they are relevant:

- **Intent and context:** the user goal, audience, task and constraints.
- **Information architecture:** regions, hierarchy, content roles and relationships.
- **Composition:** layout intent, reusable patterns, slots and responsive behavior.
- **Interaction:** user actions, triggers, outcomes and navigation.
- **Experience states:** initial, loading, empty, error, success, selected, disabled and other meaningful states.
- **Behavioral transitions:** how actions and events move the experience between states.
- **Visual direction:** semantic tokens, themes, density, typography and visual constraints.
- **Accessibility:** semantics, names, keyboard expectations, focus behavior and relevant assistive-technology requirements.
- **Adaptation constraints:** requirements that a target must preserve and capabilities that may vary by target.

The artifact describes experience intent and presentation behavior. Application-owned data, domain rules, authorization, persistence, integrations and business validation remain in the consuming product.

## Model boundaries

The canonical model must be:

- Serializable and versionable.
- Independent of a specific programming language or design tool.
- Structured enough for deterministic validation and transformation.
- Readable and editable by people and usable by agents.
- Extensible without making every extension mandatory.
- Capable of distinguishing portable intent from target-specific extensions.

The model should not encode every possible feature of every target. A target translator maps portable concepts to target capabilities and reports unsupported or lossy mappings rather than silently changing meaning.

## Conventions and resolution

An artifact should contain only decisions that are specific to that experience. Shared conventions and project defaults should be inherited rather than repeated.

The intended resolution order is:

1. Noctilux core conventions and sensible defaults.
2. Project-level configuration and conventions.
3. Experience-specific declarations.
4. Explicit target-specific overrides.

More specific declarations override inherited defaults within their scope. A target adapter cannot silently redefine the meaning of the canonical artifact.

Defaults may fill structural or presentation gaps, but must not invent consequential product intent. Ambiguity affecting user goals, actions, permissions, data or destructive behavior must remain explicit and be resolved by a person or an authorized application rule.

## From artifact to output

A translation pipeline is expected to:

1. Read and normalize the artifact.
2. Resolve conventions and defaults.
3. Validate structure, references and required behavior.
4. Determine the capabilities of the requested target.
5. Translate the portable model into target-native structures.
6. Report unsupported concepts, assumptions and lossy transformations.
7. Produce an output that can be inspected and tested.

Potential targets include design tools such as Figma, web and native frameworks, programming languages, and other tools that can represent parts of an experience.

A generated output is a materialization of the artifact, not automatically a replacement for it.

## Interfaces to the same model

Different clients should operate on the same core capabilities and artifact:

- **CLI / scaffold:** create, inspect, validate and generate artifacts from commands and templates.
- **MCP server:** expose core operations, artifact resources and reusable prompts to AI agents through the Model Context Protocol.
- **Libraries and APIs:** allow editors, applications and other tools to create or transform artifacts programmatically.
- **Design and code translators:** materialize the artifact in target-native formats.

The CLI and MCP are interfaces, not separate sources of truth. They must not duplicate model semantics or validation rules.

## Interoperability and round-tripping

Noctilux should support importing or reconciling changes from target tools where their structure can be mapped back to the artifact.

Not every target operation is reversible. Translators must identify unsupported, ambiguous or lossy changes and offer explicit reconciliation rather than claiming perfect bidirectional synchronization.

## Status

This document establishes the architectural intent and boundaries. It does not freeze a serialization format, schema, command syntax, MCP tool names, Figma API strategy or generator implementation. Those decisions require focused design and executable tests before becoming public contracts.
