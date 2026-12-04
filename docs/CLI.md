# Noctilux CLI

The `noctilux` CLI provides deterministic local operations over the canonical Experience Artifact. It does not require an AI provider or network access.

## Install

```sh
npm install noctilux
```

## Start a project

```sh
npx noctilux init
```

The command creates an Experience Artifact v0.2.0 and a project conventions document v1.0.0. Existing files are never overwritten unless `--force` is passed.

## Validate and normalize

```sh
npx noctilux validate experience.json
npx noctilux validate experience.json --project-conventions noctilux.conventions.json
npx noctilux normalize experience.json --output experience.normalized.json
```

Validation checks structural constraints, references, IDs, transition uniqueness and reachability. Normalization sorts object keys recursively, preserves array order and never mutates the source.

## Resolve visual conventions

```sh
npx noctilux resolve-visual experience.json --project-conventions noctilux.conventions.json
```

Precedence is Noctilux baseline, project conventions, then surface-level experience declarations.

## Design translation

```sh
noctilux translate-design examples/design/product-management.json --output experience.json
noctilux validate experience.json
```

## Native target scaffolding

```sh
noctilux generate experience.json --target flutter-desktop --output generated/flutter
noctilux generate experience.json --target compose-android --output generated/android
noctilux generate experience.json --target uno-wasm --output generated/uno
```

Supported targets are Flutter Desktop, Jetpack Compose Android and Uno Platform WebAssembly. React is legacy during migration. Phoenix, Django, Laravel, Rails and standalone Blazor are unsupported. The generator leaves state lifecycle, event handling, data access, authorization, validation and persistence to the host application.
