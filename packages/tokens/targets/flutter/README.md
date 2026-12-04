# Noctilux Flutter Desktop target

This target provides generated design tokens and a native Flutter Experience Artifact renderer for desktop applications only: Windows, macOS and Linux.

```dart
import 'package:noctilux_tokens/noctilux_experience.dart';

NoctiluxExperience(
  artifact: experienceJson,
  flowId: 'inspect-product',
  currentStateId: 'browsing',
  collections: {'product-results': productRecords},
  onAction: (event) => handleHostAction(event),
);
```

The renderer materializes text, groups, fields, collections, actions, media and separators using Flutter Material widgets. It resolves only declared action transitions and reports unsupported semantics through diagnostics. Dialog/overlay focus behavior and the collapse-secondary responsive rule remain host-specific.

This package is not a Flutter mobile or web target. Validate artifacts against the canonical Experience Artifact JSON Schema before rendering. The consuming app owns state lifecycle, data loading, authorization, action execution, validation and persistence. Token source is packages/tokens/tokens.json; generated token output must not be edited by hand.
