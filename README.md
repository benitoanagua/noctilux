# Noctilux

**A constraint-driven UI composition engine.**

Noctilux helps people and AI agents build interfaces by combining visual constraints, accessible behavior, reusable solution patterns and application-owned code. It does not prescribe complete screens or aim to become a catalog of ready-made components.

Its purpose is to make composition coherent without making product teams wait for a new component, variant or design handoff every time a workflow differs.

## The model

```text
Noctilux
├── Visual constraints   → tokens and themes
├── Proven paths         → opt-in UI recipes
├── Behavioral contracts → semantics, accessibility and headless behavior
└── Composition rules    → code-first guidance for people and AI agents
             ↓
     Product-owned interfaces and workflows
```

| Layer | What it provides | What remains outside |
|---|---|---|
| Tokens and themes | Visual boundaries: color, type, spacing, geometry and motion | Product-specific visual exceptions |
| Behavioral primitives | Small semantic building blocks and accessible interaction behavior | Prescribed screen layouts and business logic |
| UI Recipes | Tested starting points for recurring tasks, states and flows | Domain validation, permissions, persistence and product decisions |
| Composition rules | Constraints, decision criteria and guidance for humans/agents | Automatic authority to change application architecture |
| Applications | Their own workflows, data, permissions, events and interface composition | — |

## Repository map

```text
noctilux/
├── docs/                         # Architecture, contracts and adoption guidance
├── examples/                     # Runnable/reference integrations
│   └── html/
├── packages/
│   ├── core/                     # Framework-agnostic tokens, CSS, JS and recipes
│   │   ├── src/
│   │   │   ├── css/
│   │   │   │   ├── tokens.css
│   │   │   │   ├── base.css
│   │   │   │   ├── components/   # Low-level semantic building blocks
│   │   │   │   ├── patterns/     # Optional compositions and recipes
│   │   │   │   └── themes/
│   │   │   ├── js/
│   │   │   └── contracts/           # Structured contract for agents and validation
│   │   ├── scripts/
│   │   └── dist/                 # Generated output; never edit manually
│   ├── django/                   # Python / Django template integration
│   ├── phoenix/                  # Phoenix / LiveView integration
│   ├── rails/                    # Ruby on Rails view-helper integration
│   └── react/                    # React adapter
└── README.md
```

## Start here

1. [Composition model](docs/COMPOSITION_MODEL.md) — principles and boundaries.
2. [Composition rules for AI and developers](docs/AI_COMPOSITION_RULES.md) — actionable constraints and executable contract ([JSON](packages/core/src/contracts/composition-rules.json), [JSON Schema](packages/core/src/contracts/composition-rules.schema.json)).
3. [Visual contract](docs/DESIGN_BRIEF.md) — tokens, visual coherence and accessibility baseline.
4. [UI Recipes](docs/UI_RECIPES.md) — reusable solutions for recurring tasks.
5. [Integration](docs/INTEGRATION.md) — consume the engine from an application.
6. [Repository structure](docs/REPOSITORY_STRUCTURE.md) — source ownership.
7. [Contributing](docs/CONTRIBUTING.md) — change and validation workflow.

## Development

From `packages/core`:

```sh
npm install
npm run lint
npm test
npm run build
```

The base stylesheet is `src/css/noctilux.css`. Optional recipes and themes are emitted separately under `dist/patterns/` and `dist/themes/`. Generated files in `dist/` are outputs, not sources of truth.

For the Django adapter, see [packages/django/README.md](packages/django/README.md). For Rails, see [packages/rails/README.md](packages/rails/README.md). Both adapters are validated independently in CI with their native framework runtimes.

## Contribution principles

- Start from the user task and required behavior, not from a request to add a component.
- Prefer composing existing semantics and tokens over growing a variant API.
- Keep recipes opt-in, task-oriented and explicit about states.
- Keep domain workflows in the consuming application.
- Promote a recipe only after evidence of reuse across products.
- Treat accessibility, responsive behavior and failure states as part of the solution.
- Never edit generated output directly; rebuild it from source.
