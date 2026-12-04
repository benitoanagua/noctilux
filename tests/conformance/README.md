# Renderer conformance contract

The repository keeps one canonical Experience Artifact fixture at `tests/conformance/experience-renderer.json`. Native materializers consume the same artifact and collection data so they preserve portable intent without forcing identical widget trees.

## Coverage

| Target | Shared contract exercised | Platform behavior |
|---|---|---|
| Flutter Desktop | Surface identity, collection records, declared actions, safe text, invalid artifacts and unresolved presentation diagnostics | Flutter widgets and semantics; Windows/macOS/Linux build |
| Compose Android | Native text, groups, fields, collections, declared action callbacks and unique transition resolution | Jetpack Compose controls and Android compilation |
| Uno Platform WASM | Native Uno control materialization and unique declared action transition resolution | Uno/WinUI controls compiled into a generated WebAssembly consumer |

The fixture deliberately includes untrusted markup-like text. Renderers must treat it as text and never materialize it as executable markup. Each target may report unsupported platform-specific semantics through diagnostics; it must not silently invent behavior.

## Running

Run the repository CI workflow. The Flutter job tests the renderer and builds a desktop host on Windows, macOS and Linux. The Compose job compiles the Android library and runs transition contract tests. The Uno job builds the native Uno library, creates a Uno Platform WebAssembly host and compiles that host against the renderer.
