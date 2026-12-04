# Noctilux Blazor WebAssembly target

This .NET library exposes generated design tokens and `NoctiluxExperienceRenderer`, a Blazor component for Experience Artifact v0.2.0.

```razor
<NoctiluxExperienceRenderer
    Artifact="@Experience"
    FlowId="inspect-product"
    CurrentStateId="@CurrentStateId"
    Collections="@Collections"
    OnAction="@HandleAction" />
```

The component materializes text, groups, fields, collections, actions, media and separators, and dispatches only declared action transitions. It reports unsupported semantics in its `Diagnostics` collection. Dialog/overlay focus behavior and `collapse-secondary` remain host-specific.

Validate artifacts against the canonical Experience Artifact JSON Schema before rendering. The consuming app owns state lifecycle, data loading, authorization, action execution, validation and persistence. Token source is `packages/tokens/tokens.json`; generated token output must not be edited by hand.
