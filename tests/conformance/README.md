# Renderer conformance contract

The repository keeps one shared Experience Artifact fixture at
`tests/conformance/experience-renderer.json`. React, Flutter and Blazor consume
the same artifact and collection data so their native materializers preserve
the portable contract without forcing identical widget trees.

## Coverage

| Target | Shared contract exercised | Platform behavior |
| --- | --- | --- |
| React | Surface identity, presentation state, elements, declared actions and accessibility | React state integration, modal focus management and package exports |
| Flutter | Text, collection records, native fields/actions, transition callbacks and invalid-artifact handling | Flutter widgets, semantics and safe text rendering |
| Blazor WebAssembly | Text, collection records, declared action markup, HTML escaping and invalid-artifact alerts | Blazor component rendering and encoded output |

The fixture deliberately includes untrusted markup-like text. Renderers must
treat it as text and never materialize it as executable markup. Each target may
report unsupported platform-specific semantics through diagnostics; it must not
silently invent behavior.

## Running

Run the repository CI workflow. The Core job runs React behavior tests, the
Flutter job runs analyzer and widget tests, and the Blazor job builds the native
library and executes the shared renderer conformance smoke test. Jetpack Compose
currently has a separate native token compilation check; its Experience renderer
is not part of this contract yet.
