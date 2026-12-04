# Renderer conformance contract

`tests/conformance/adapter-contract.json` retains the shared web semantics used by the React renderer.

## Coverage

| Target | Shared contract exercised | Platform behavior |
| --- | --- | --- |
| React | Component class names and accessibility semantics | Interactive state, modal focus management, package exports |

Native targets have token compilation/analyzer checks. When Flutter and Blazor Experience renderers are implemented, add native conformance fixtures for element mapping, accessibility, state transitions and unsupported capabilities.

## Running

Run the repository CI workflow. React behavior tests and native token-target checks run independently.
