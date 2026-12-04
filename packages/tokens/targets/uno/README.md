# Noctilux Uno Platform target

This target materializes Experience Artifact v0.2.0 with native Uno Platform / WinUI controls. It is a .NET library intended for Uno Platform applications targeting WebAssembly (net10.0-browserwasm). It does not use Blazor, Razor components, HTML templates or a DOM renderer.

```csharp
using System.Text.Json;
using Noctilux.Tokens;

using var document = JsonDocument.Parse(File.ReadAllText("experience.json"));
var view = NoctiluxExperienceRenderer.Render(
    document.RootElement,
    flowId: "inspect-product",
    currentStateId: "browsing",
    onAction: action => HandleHostAction(action));
```

The materializer creates native StackPanel, Border, TextBlock, TextBox, Button and ScrollViewer controls. It resolves only declared action transitions and reports unsupported or missing semantics through diagnostics. The consuming application owns state lifecycle, data, authorization, action execution, validation and persistence.

Generate the shared token sources first from packages/core, then build the library with .NET 10:

```sh
cd packages/core && npm ci && npm run generate-tokens\ncd ../..\ndotnet build packages/tokens/targets/uno/Noctilux.Uno.csproj --configuration Release
```

Reference the library from a Uno Platform WebAssembly application. Do not add Blazor or a separate Razor renderer.
