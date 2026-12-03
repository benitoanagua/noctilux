# Repository structure and ownership

This document defines where implementation and guidance belong in the Noctilux composition engine.

## Canonical source tree

- `packages/core/src/css/tokens.css`: source of shared visual constraints.
- `packages/core/src/css/base.css`: reset and shared baseline behavior.
- `packages/core/src/css/components/`: low-level semantic styling. These files are not a prescribed screen catalog.
- `packages/core/src/css/patterns/`: opt-in compositions and task-oriented recipes.
- `packages/core/src/css/themes/`: theme-level token overrides.
- `packages/core/src/js/`: framework-agnostic behavior.
- `packages/phoenix/`: Phoenix/LiveView integration.
- `packages/react/`: React adapter.
- `packages/django/`: Python/Django template integration.
- `packages/rails/`: Ruby on Rails view-helper integration.
- `docs/`: composition model, contracts, integration and contribution guidance.
- `examples/`: runnable/reference compositions.
- `packages/core/dist/`: generated files only.

## Ownership rules

1. Never edit `dist/` directly. Build from source.
2. Keep recipes and their CSS opt-in; do not expand the base output without a measured reason.
3. Use token aliases only for compatibility; new code should prefer canonical tokens.
4. Keep application workflows, data, permissions and domain behavior in the consumer.
5. Do not move Red-Mini modules into core because they share class names, colors or markup.
7. A selector mapping does not prove behavioral equivalence. Verify markup, state, keyboard behavior and accessibility.
8. An adapter translates integration mechanics; it must not create a separate visual or behavioral policy.
9. Treat lint as a mechanical guardrail, not as authority to reject all local composition.

## Classification

| Change | Destination |
|---|---|
| Shared visual constraint | `core/src/css/tokens.css` |
| Framework-agnostic interaction behavior | `core/src/js/` |
| Low-level semantic styling | `core/src/css/components/` |
| Repeated task solution with cross-app evidence | `core/src/css/patterns/` as an opt-in recipe |
| One-product composition | Consumer application |
| Phoenix/LiveView integration | `packages/phoenix/` |
| React integration | `packages/react/` |
| Python/Django integration | `packages/django/` |
| Ruby on Rails integration | `packages/rails/` |
| AI/developer composition rule | `docs/AI_COMPOSITION_RULES.md` |
| Generated CSS or JS | `core/dist/` through build only |

## Promotion threshold

A local solution is not automatically a shared asset. Promote it only when it solves a repeated task across at least two independent contexts, has explicit states and accessibility requirements, and reduces total complexity.
