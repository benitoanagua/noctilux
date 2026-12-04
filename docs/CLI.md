# Noctilux CLI

The `noctilux` CLI provides deterministic local operations over the canonical Experience Artifact. It does not require an AI provider, network access or a framework.

## Install

From a consuming project:

```sh
npm install noctilux
```

## Start a project

```sh
npx noctilux init
```

The command creates:

- `experience.json`: a minimal, valid Experience Artifact v0.2.0.
- `noctilux.conventions.json`: a project conventions document v1.0.0.

Use `npx noctilux init ./path/to/project` to select a destination. Existing files are never overwritten unless `--force` is passed.

## Validate

```sh
npx noctilux validate experience.json
npx noctilux validate experience.json --project-conventions noctilux.conventions.json
```

The CLI validates structural constraints, references, IDs, transition uniqueness and reachability. When supplied, project conventions are validated against the published v1.0.0 schema. Errors include a stable code and JSON Pointer path and return exit code 1.

## Normalize

```sh
npx noctilux normalize experience.json
npx noctilux normalize experience.json --output experience.normalized.json
```

Normalization sorts object keys recursively, preserves array order and never mutates the source file. The artifact must pass validation first.

## Resolve visual conventions

```sh
npx noctilux resolve-visual experience.json --project-conventions noctilux.conventions.json
```

The command prints resolved visual values for each surface and the source of each value. Precedence is Noctilux baseline, project conventions, then surface-level experience declarations.

## Scope

The CLI is a thin interface over the Core Experience API. It does not execute actions, connect to application data, generate framework code, perform migrations or invoke AI. Those capabilities require separate explicit contracts and interfaces.
