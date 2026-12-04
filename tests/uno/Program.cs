using System.Text.Json;
using Noctilux.Tokens;

static void Check(bool condition, string message)
{
    if (!condition) throw new InvalidOperationException(message);
}

var fixturePath = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "../../../../../tests/conformance/experience-renderer.json"));
using var fixture = JsonDocument.Parse(await File.ReadAllTextAsync(fixturePath));
var root = fixture.RootElement;
var artifact = root.GetProperty("artifact");
var flow = artifact.GetProperty("flows").EnumerateArray().Single(item => item.GetProperty("id").GetString() == "catalog-flow");
var expectations = root.GetProperty("expectations");
var actionId = expectations.GetProperty("action_id").GetString()!;
Check(ExperienceTransitionResolver.TryResolveAction(flow, "browsing", actionId, out var action), "Declared action must resolve.");
Check(action!.NextStateId == expectations.GetProperty("next_state_id").GetString(), "Resolved next state must match the shared fixture.");
Check(!ExperienceTransitionResolver.TryResolveAction(flow, "missing-state", actionId, out _), "An action must not resolve from an undeclared state.");
Console.WriteLine("Uno native Experience action conformance passed.");
