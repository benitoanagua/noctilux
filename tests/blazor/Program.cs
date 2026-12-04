using System.Text.Json;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Noctilux.Tokens;

static void Check(bool condition, string message)
{
    if (!condition) throw new InvalidOperationException(message);
}

var fixturePath = Path.Combine("..", "..", "..", "..", "tests", "conformance", "experience-renderer.json");
using var fixture = JsonDocument.Parse(await File.ReadAllTextAsync(fixturePath));
var root = fixture.RootElement;
var artifact = root.GetProperty("artifact").Clone();
var collectionItems = root.GetProperty("collections").GetProperty("items").EnumerateArray().Select(item => item.Clone()).ToArray();
var collections = new Dictionary<string, IReadOnlyList<JsonElement>> { ["items"] = collectionItems };
var services = new ServiceCollection();
services.AddLogging();
await using var provider = services.BuildServiceProvider();
await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

var parameters = ParameterView.FromDictionary(new Dictionary<string, object?>
{
    [nameof(NoctiluxExperienceRenderer.Artifact)] = artifact,
    [nameof(NoctiluxExperienceRenderer.FlowId)] = "catalog-flow",
    [nameof(NoctiluxExperienceRenderer.CurrentStateId)] = "browsing",
    [nameof(NoctiluxExperienceRenderer.Collections)] = collections
});
var html = await renderer.Dispatcher.InvokeAsync(async () =>
{
    var component = await renderer.RenderComponentAsync<NoctiluxExperienceRenderer>(parameters);
    return component.ToHtmlString();
});
Check(html.Contains("Catalog", StringComparison.Ordinal), "Renderer must materialize the surface heading.");
Check(html.Contains("Desk lamp", StringComparison.Ordinal), "Renderer must materialize collection records.");
Check(html.Contains("data-nx-action=\"view-item\"", StringComparison.Ordinal), "Renderer must expose the declared action.");
Check(!html.Contains(root.GetProperty("expectations").GetProperty("unsafe_html_fragment").GetString()!, StringComparison.Ordinal),
    "Untrusted collection text must never become executable HTML.");
Check(html.Contains("&lt;script&gt;", StringComparison.Ordinal), "Untrusted collection text must be HTML-encoded.");

var invalidParameters = ParameterView.FromDictionary(new Dictionary<string, object?>
{
    [nameof(NoctiluxExperienceRenderer.Artifact)] = JsonDocument.Parse("{}").RootElement.Clone(),
    [nameof(NoctiluxExperienceRenderer.FlowId)] = "missing",
    [nameof(NoctiluxExperienceRenderer.CurrentStateId)] = "missing"
});
var invalidHtml = await renderer.Dispatcher.InvokeAsync(async () =>
{
    var component = await renderer.RenderComponentAsync<NoctiluxExperienceRenderer>(invalidParameters);
    return component.ToHtmlString();
});
Check(invalidHtml.Contains("role=\"alert\"", StringComparison.Ordinal), "Invalid artifacts must produce an accessible alert.");
Check(invalidHtml.Contains("EXPERIENCE_ARTIFACT_INVALID", StringComparison.Ordinal), "Invalid artifacts must expose a stable diagnostic.");

Console.WriteLine("✔ Blazor Experience renderer conformance: native rendering, declared actions, HTML escaping and invalid artifacts");
