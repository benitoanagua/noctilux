# Noctilux Product Identity

## Status

This document records a product-level architectural constraint: Noctilux has one UX philosophy and one UI identity. It is normative for the product, its Experience Artifact, core, documentation and technology adapters.

## Product definition

Noctilux is a specific implementation of a philosophy of user experience and visual design. It is not a generic engine intended to host arbitrary design philosophies, interchangeable visual systems or unlimited interaction models.

Its value comes from making a deliberate set of experience and visual decisions, expressing them consistently, and implementing them exceptionally well.

Noctilux is comparable in its commitment to a recognizable identity to established design-led systems, but its scope includes an experience model and a path to materialize that experience in application technologies.

## One UX

Noctilux defines one coherent philosophy of interaction and experience. That philosophy governs, among other things:

- How users understand the current context and available actions.
- How information and tasks are organized.
- How interaction flows and transitions are represented through task-oriented experience state machines.
- How experience states connect to the presentation states of the UI.
- How feedback, errors, loading, empty and success conditions are communicated.
- How accessibility and predictable behavior are built into the experience.

The normative UX baseline is defined in [UX Philosophy](UX_PHILOSOPHY.md). The Experience Artifact v0.2.0 makes its state-machine foundation explicit while keeping application state and business behavior in the consuming product.

## One UI

Noctilux defines one recognizable visual identity. Its visual language includes typography, color, spacing, geometry, hierarchy, composition, density rules, motion and visual patterns.

These are not interchangeable themes or brand presets. An implementation may adapt to context and platform constraints, but it must remain recognizably Noctilux. Contextual adaptation is not permission to replace its identity.

Accessibility is a quality constraint of the same experience, not an optional visual theme or adapter-specific afterthought.

The Red-Mini visual line is the reference for Noctilux's single UI identity. Its canonical implementation lives in `packages/core/src/css/tokens.css`; that token set is the one visual source of truth. Noctilux does not ship alternate theme stylesheets or a runtime theme selector.

## A different philosophy means a different project

Noctilux will not grow into a meta-system for selecting or combining unrelated UX philosophies and UI identities.

If a use case requires a fundamentally different interaction philosophy or visual language, it should be developed as a separate project with its own identity and rules. It should not be introduced as a Noctilux theme, mode, profile or plugin.

## Portable artifact, fixed identity

The Experience Artifact is technology-independent so that the same experience can be inspected, validated and materialized across different implementation targets.

Technology independence does not mean design neutrality:

- The artifact describes an experience within Noctilux's philosophy.
- Visual hints may select or reference permitted expressions within the Noctilux visual language; they do not define a competing visual identity.
- The artifact must not become a generic canvas for arbitrary CSS, framework props or unrelated design systems.
- Adapters preserve the meaning and identity of the artifact when translating it to a host technology.

## Native platform targets

Flutter Desktop, Jetpack Compose Android and Uno Platform WebAssembly require different APIs, components, platform primitives and asset conventions.

Those differences are implementation details. Native materializers must:

- Materialize the same Noctilux UX and UI.
- Use host-framework idioms and capabilities.
- Avoid introducing alternate design or interaction philosophies.
- Remain thin and avoid application domain logic, persistence, authorization or business rules.
- Report unsupported mappings instead of silently changing experience meaning.

## Scope and simplicity test

A proposed feature belongs in Noctilux only when it strengthens the defined experience, visual identity, portability or quality of its implementation.

Reject or defer a feature when it primarily exists to:

- Support a different design philosophy.
- Add a competing visual identity or theme.
- Expose configuration for decisions Noctilux should make consistently.
- Generalize for hypothetical use cases without demonstrated need.
- Duplicate an existing concept or create unnecessary exceptions.

The guiding principle is:

> Noctilux does few things, defines how they should be done, and does them exceptionally well.

## Consequences for the existing repository

The alternate ember and paper theme stylesheets, theme export, build copying and playground switcher have been removed. The base token set remains the canonical UI identity. Technology adapters continue loading the same shared stylesheet and require no theme selection.

The normative UX baseline is defined in [UX Philosophy](UX_PHILOSOPHY.md). The task-oriented experience state machine is now part of the canonical Experience Artifact contract; runtime policies not established by that contract remain explicitly open.
