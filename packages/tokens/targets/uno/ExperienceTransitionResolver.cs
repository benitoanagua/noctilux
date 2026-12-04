using System.Text.Json;

namespace Noctilux.Tokens;

/// <summary>A host-dispatched action that corresponds to one declared artifact transition.</summary>
public sealed record ExperienceActionEvent(string ActionId, string TransitionId, string NextStateId, JsonElement? Item = null);
public sealed record ExperienceDiagnostic(string Code, string ElementId, string Message);
public sealed record ExperienceFieldChangeEvent(string FieldId, string Value, JsonElement? Item = null);

/// <summary>Pure Experience Artifact transition resolution shared by the Uno renderer and conformance tests.</summary>
public static class ExperienceTransitionResolver
{
    public static bool TryResolveAction(JsonElement flow, string stateId, string actionId, out ExperienceActionEvent? result)
    {
        if (flow.ValueKind != JsonValueKind.Object || !flow.TryGetProperty("transitions", out var transitions) ||
            transitions.ValueKind != JsonValueKind.Array)
        {
            result = null;
            return false;
        }

        var matches = transitions.EnumerateArray().Where(transition =>
            ReadString(transition, "from_state_id") == stateId &&
            TryProperty(transition, "trigger", out var trigger) &&
            ReadString(trigger, "type") == "action" &&
            ReadString(trigger, "action_id") == actionId).ToArray();

        if (matches.Length != 1)
        {
            result = null;
            return false;
        }

        var match = matches[0];
        result = new ExperienceActionEvent(actionId, ReadString(match, "id"), ReadString(match, "to_state_id"));
        return true;
    }

    private static bool TryProperty(JsonElement value, string name, out JsonElement result)
    {
        if (value.ValueKind == JsonValueKind.Object && value.TryGetProperty(name, out result)) return true;
        result = default;
        return false;
    }

    private static string ReadString(JsonElement value, string name) =>
        TryProperty(value, name, out var property) ? property.ToString() : "";
}
