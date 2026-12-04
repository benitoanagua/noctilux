# Experience integration code generation

The Core code generator creates **framework integration scaffolding** from a validated Experience Artifact. It does not generate a complete application or invent business behavior.

Supported targets:

- React
- Django
- Laravel
- Rails
- Phoenix LiveView

## API

```js
import { generateExperienceScaffold } from "noctilux/codegen";

const result = generateExperienceScaffold({
  artifact,
  target: "django",
  flowId: "inspect-product"
});

if (result.valid) {
  for (const file of result.files) {
    // Write file.path and file.content in the host tool or application.
  }
}
```

Each scaffold includes the artifact JSON, a framework-specific integration entry, a generation manifest and a README describing the remaining host responsibilities. The API returns diagnostics, including `HOST_BEHAVIOR_REQUIRED`.

## CLI

```sh
noctilux generate experience.json --target react --output generated/react
noctilux generate experience.json --target django --output generated/django
noctilux generate experience.json --target laravel --output generated/laravel
noctilux generate experience.json --target rails --output generated/rails
noctilux generate experience.json --target phoenix --output generated/phoenix
```

Existing output files are protected. Use `--force` only when intentionally replacing them.

## Deliberate boundary

Generated code wires the artifact to the target materializer. The consuming application must still implement current-state lifecycle, event handling, data fetching, authorization, domain validation and persistence. The generator never creates fake handlers, mock persistence or fallback transitions. Unsupported semantics must remain diagnosable and must not be silently reinterpreted.
