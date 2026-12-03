# Noctilux

**A lightweight, token-first design system for product interfaces.**

Noctilux provides a shared visual foundation, reusable UI primitives and opt-in composition patterns across frameworks. It is intentionally not a monolithic component catalog: applications own their domain workflows, data, permissions and business rules.

## Architecture

```text
noctilux/
├── docs/                         # Architecture, decisions, design contract and migration guides
├── examples/                     # Runnable/reference integrations
│   └── html/
├── packages/
│   ├── core/                     # Framework-agnostic tokens, CSS, JS, themes and patterns
│   │   ├── src/
│   │   │   ├── css/
│   │   │   │   ├── tokens.css
│   │   │   │   ├── base.css
│   │   │   │   ├── components/
│   │   │   │   ├── patterns/
│   │   │   │   └── themes/
│   │   │   └── js/
│   │   ├── scripts/              # Build, lint, migration and tests
│   │   └── dist/                 # Generated distribution; never edit manually
│   ├── phoenix/                  # Phoenix / LiveView integration
│   └── react/                    # React adapter
├── README.md
└── package.json
```

## Architecture and ownership

| Layer | Owns | Does not own |
|---|---|---|
| Tokens / themes | Color, typography, spacing, geometry, motion | Product-specific exceptions |
| Core primitives | Buttons, badges, inputs, tables, dialogs, cards | Fetching, permissions, persistence |
| UI Recipes | Repeatable flows and UI states | Domain rules and business workflows |
| Framework adapters | Idiomatic integration for Phoenix / React | A separate design language |
| Application | Domain modules, data, authorization, events and workflows | Forked copies of shared UI |

## Getting started

Read [Integration](docs/INTEGRATION.md), [Design brief](docs/DESIGN_BRIEF.md), [Repository structure](docs/REPOSITORY_STRUCTURE.md), [Contributing](docs/CONTRIBUTING.md) and [UI Recipes](docs/UI_RECIPES.md).

From `packages/core`:

```sh
npm install
npm run lint
npm test
npm run build
```

The base stylesheet is `src/css/noctilux.css`. Optional patterns and themes are emitted separately under `dist/patterns/` and `dist/themes/`. Generated files in `dist/` are outputs, not sources of truth.

## Contribution rules

1. Change source files under `packages/*/src`; regenerate `dist/` with the build.
2. Shared tokens have one source: `packages/core/src/css/tokens.css`.
3. Put general controls in core; put repeatable cross-app workflows in recipes.
4. Keep application-specific modules in the consuming application.
5. Promote a recipe only after a pattern is validated in more than one product.
6. Preserve backwards compatibility or document the migration path.

## Red-Mini

Red-Mini is a consumer/reference application, not a subpackage of Noctilux. Its upstream is [xuxax/Red-Mini](https://github.com/xuxax/Red-Mini). The adoption plan lives in [MIGRATION_REDMINI.md](docs/MIGRATION_REDMINI.md). Do not copy its domain code into this repository.
