# Repository structure

This document defines where implementation and guidance belong in the Noctilux composition engine.

## Ownership

- `packages/core/`: framework-agnostic tokens, CSS, JavaScript behaviors, recipes and executable contracts.
- `packages/react/`: React integration.
- `packages/phoenix/`: Phoenix/LiveView integration.
- `packages/django/`: Python/Django template integration.
- `packages/rails/`: Ruby on Rails view-helper integration.
- `packages/laravel/`: PHP/Laravel Blade integration.
- `docs/`: composition model, contracts, integration and contribution guidance.
- `examples/`: runnable/reference compositions.
- `packages/core/dist/`: generated files only.

## Source-of-truth rules

- Core source lives under `packages/core/src/`.
- Generated distribution files are rebuilt from source; do not edit them by hand.
- Framework adapters stay thin and delegate URL generation, rendering lifecycle and framework integration to the host framework.
- Product workflows, domain models, validation, authorization and persistence remain in consuming applications.
- UI Recipes remain opt-in and do not become mandatory application architecture.

## Ownership map

| Concern | Location |
|---|---|
| Tokens, themes and shared behavior | `packages/core/src/` |
| React integration | `packages/react/` |
| Phoenix/LiveView integration | `packages/phoenix/` |
| Python/Django integration | `packages/django/` |
| Ruby on Rails integration | `packages/rails/` |
| PHP/Laravel integration | `packages/laravel/` |
| AI/developer composition rule | `docs/AI_COMPOSITION_RULES.md` |
| Generated CSS or JS | `core/dist/` through build only |
