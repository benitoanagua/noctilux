# Experience translation and target support

Noctilux separates the portable Experience Artifact from target-specific materialization. A translator must preserve the artifact's intent and state-machine contract, declare its supported mappings, and report unsupported semantics rather than silently inventing behavior.

## React target v0.1

The first runtime materializer is `@noctilux/react`:

- API: `translateExperienceToReact(options)` and `ExperienceRenderer(options)`.
- Inputs: a valid Experience Artifact, an explicit flow and current state, optional project conventions, application-owned collection/field/media data and event callbacks.
- Surfaces: only those mapped by the selected experience state's `presentation` are rendered.
- Actions: only action IDs with an outgoing transition from the current state are rendered. The callback receives the resolved transition; the application remains responsible for executing the operation and updating current state.
- Visual values: resolved through the Core project → experience precedence and exposed as `data-nx-*` attributes.
- Collections: application records are keyed by collection element ID; row values are keyed by item-template element IDs.
- Fields and media: application supplies values, changes and media sources explicitly.

## React element mapping

| Artifact element | React materialization |
|---|---|
| `group` | `div.nx-experience-group` |
| `text` | `span` |
| `field` | labelled `input` |
| `collection` | `ul/li` using application-provided records |
| `action` | `button.nx-btn`, only when a current-state transition exists |
| `media` | `img` when a source is supplied; otherwise an accessible unresolved placeholder and diagnostic |
| `separator` | `hr` |

Region layout modes `stack`, `split`, `grid` and `flow` have CSS mappings. Responsive modes `reflow`, `stack` and `scroll` have CSS mappings. `overlay` layout, `collapse-secondary`, and surface roles `dialog`/ `overlay` require additional host-specific behavior and are reported as diagnostics.

## Explicit boundaries

The React renderer does not fetch data, infer data bindings, execute actions, authorize operations, navigate routes, persist state, or infer missing transitions. It does not automatically migrate older artifact versions. Missing media sources and unsupported target semantics remain visible through diagnostics.

The Django, Laravel, Phoenix and Rails packages currently provide framework integration primitives and asset/component helpers; they are not yet full Experience Artifact materializers. Design-to-artifact translators and code generators for those targets remain future work.

## Conformance expectations for future targets

Every target translator should:

1. Validate the canonical artifact before materialization.
2. Declare a capability map for every element, layout, responsive rule and surface role.
3. Preserve state presentation mappings and render only the selected state's surfaces.
4. Expose only actions with declared outgoing transitions.
5. Delegate data, permissions, action execution and state lifecycle to the host application.
6. Return diagnostics for unsupported or partially supported semantics.
7. Reuse the Core conformance suite and add target-specific rendering tests.
