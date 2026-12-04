# Adapter conformance contract

`tests/conformance/adapter-contract.json` is the shared, machine-readable contract consumed by the integration tests for all five adapters.

## Coverage

| Adapter | Shared contract exercised | Adapter-specific behavior |
| --- | --- | --- |
| React | Component class names and accessibility semantics | Interactive state, modal focus management, package exports |
| Phoenix | Component class names and accessibility semantics | HEEx rendering and LiveView semantics |
| Django | Base asset URLs, deferred runtime, opt-in recipe stylesheet | Django static URL resolution and settings |
| Laravel | Base asset URLs, deferred runtime, opt-in recipe stylesheet | URL escaping and runtime omission |
| Rails | Base asset URLs, deferred runtime, opt-in recipe stylesheet | Asset-pipeline helpers and path overrides |

The fixture defines shared expectations for component primitives and Experience rendering. Its `experience` scenarios standardize visible surfaces, state-gated actions, next-state metadata, HTML escaping, and invalid-state diagnostics across React, Django, Laravel, Phoenix, and Rails. Each adapter retains native APIs and implementation details; tests must not force an adapter to expose capabilities it does not provide.

## Running

Run the normal repository CI matrix. Each adapter's existing integration-test command loads the shared fixture directly, so changes to the contract are checked alongside the adapter behavior tests.
