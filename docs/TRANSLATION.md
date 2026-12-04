# Experience translation and target support

Noctilux separates the portable Experience Artifact v0.2.0 from target-specific materialization. Translators preserve the artifact's intent and state-machine contract; renderers materialize one selected flow state. Neither layer executes application business logic.

## Implemented translation pipeline

### Design Source → Experience Artifact

The Core package accepts normalized Design Source v1.0.0 and translates it into the canonical Experience Artifact v0.2.0:

- API: `translateDesignToExperience(options)`
- Contract: `packages/core/src/contracts/design-source.schema.json`
- Reference input: `examples/design/product-management.json`
- Guide: [Design Source → Experience Artifact](DESIGN_TO_ARTIFACT.md)

This is a normalized, tool-agnostic interchange contract, not a native Figma, Sketch or Penpot importer. Unsupported design elements produce diagnostics; the translator does not infer missing journeys, operations, permissions or data bindings.

### Experience → framework scaffold

The Core package also provides `generateExperienceScaffold({ artifact, target, flowId, currentStateId })` for `react`, `django`, `laravel`, `phoenix` and `rails`. It emits integration scaffolding, not generated business logic or a complete application. The selected artifact, flow and state remain the source of truth.

## Implemented renderers

All five targets have an Experience Artifact v0.2.0 materializer and target-specific tests.

| Target | Public API | Tests |
|---|---|---|
| React | `translateExperienceToReact(options)`, `ExperienceRenderer(options)` | `packages/react` |
| Django | `noctilux_django.render_experience(...)`, `{% noctilux_experience ... %}` | `packages/django/tests/test_experience.py` |
| Laravel | `ExperienceRenderer::render(...)`, `ExperienceRenderer::toHtml(...)`, Blade directive | `packages/laravel/tests/ExperienceRendererTest.php` |
| Phoenix LiveView | `Noctilux.Experience.render/4`, `Noctilux.Experience.to_html/4` | `packages/phoenix/test/noctilux/experience_test.exs` |
| Rails | `Noctilux::Rails::ExperienceRenderer.render(...)`, view helper | `packages/rails/test/experience_renderer_test.rb` |

## Shared materialization contract

The renderers implement these common behaviors:

- Validate the v0.2.0 artifact and cross-references before rendering.
- Render only surfaces declared by the selected experience state's `presentation`.
- Render only actions with a declared outgoing transition from the selected state.
- Preserve transition IDs and target state IDs as data attributes; the host handles the event and state update.
- Receive collection records, field values and media sources from the host application.
- Escape rendered content and host-provided values.
- Apply Noctilux defaults → project conventions → surface-level visual precedence.
- Return validation errors separately from non-fatal diagnostics.
- Report missing media, invalid collection rows and unsupported host-specific behavior instead of inventing fallbacks.

The element mapping is consistent across targets: `group` → group container, `text` → text span, `field` → labelled input, `collection` → list, `action` → state-aware button, `media` → image or unresolved placeholder, and `separator` → horizontal rule.

## Known capability boundaries

The current shared materialization contract does not make every host-specific interaction portable. Dialog/overlay focus management, overlay positioning and `collapse-secondary` responsive behavior require framework-owned behavior and are reported as diagnostics by the renderers. Region layout modes and responsive modes must be checked against each target's current mapping before relying on identical pixel-level output.

The framework renderers currently maintain target-local validation/materialization code. They have matching behavioral tests, but are not yet generated from one shared cross-language implementation. Future parity work should promote shared fixtures and assertions into a language-neutral conformance suite and prevent semantic drift between adapters.

## Application boundaries

Every target leaves these responsibilities to the consuming application:

- Loading and binding application data.
- Validating user input and enforcing authorization.
- Executing action operations and signals.
- Owning current state and transition timing.
- Routing, persistence, network access and domain behavior.

No renderer may invent a fallback transition, infer business rules or silently discard unsupported semantics.
