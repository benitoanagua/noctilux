using System.Text.Json;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;

namespace Noctilux.Tokens;

public sealed record ExperienceDiagnostic(string Code, string ElementId, string Message);
public sealed record ExperienceTransition(string Status, string TransitionId, string NextStateId);
public sealed record ExperienceActionEvent(string ActionId, ExperienceTransition Transition, JsonElement? Item);
public sealed record ExperienceFieldChangeEvent(string FieldId, string Value, JsonElement? Item);

/// <summary>
/// Materializes one Experience Artifact flow state as Blazor components.
/// The host application retains data, authorization, state lifecycle and operation execution.
/// </summary>
public sealed class NoctiluxExperienceRenderer : ComponentBase
{
    [Parameter, EditorRequired] public JsonElement Artifact { get; set; }
    [Parameter, EditorRequired] public string FlowId { get; set; } = "";
    [Parameter, EditorRequired] public string CurrentStateId { get; set; } = "";
    [Parameter] public JsonElement? ProjectConventions { get; set; }
    [Parameter] public IReadOnlyDictionary<string, IReadOnlyList<JsonElement>> Collections { get; set; } = new Dictionary<string, IReadOnlyList<JsonElement>>();
    [Parameter] public IReadOnlyDictionary<string, string> FieldValues { get; set; } = new Dictionary<string, string>();
    [Parameter] public IReadOnlyDictionary<string, string> MediaSources { get; set; } = new Dictionary<string, string>();
    [Parameter] public EventCallback<ExperienceActionEvent> OnAction { get; set; }
    [Parameter] public EventCallback<ExperienceFieldChangeEvent> OnFieldChange { get; set; }

    public IReadOnlyList<ExperienceDiagnostic> Diagnostics => _diagnostics;
    public IReadOnlyList<string> Errors => _errors;
    private readonly List<ExperienceDiagnostic> _diagnostics = [];
    private readonly List<string> _errors = [];

    protected override void BuildRenderTree(RenderTreeBuilder builder)
    {
        _diagnostics.Clear();
        _errors.Clear();
        if (Artifact.ValueKind != JsonValueKind.Object || ReadString(Artifact, "schema_version") != "0.2.0" ||
            !TryArray(Artifact, "surfaces", out _) || !TryArray(Artifact, "flows", out _))
        {
            RenderError(builder, "EXPERIENCE_ARTIFACT_INVALID");
            return;
        }
        if (ProjectConventions is { } conventions &&
            (conventions.ValueKind != JsonValueKind.Object || ReadString(conventions, "schema_version") != "1.0.0"))
        {
            RenderError(builder, "PROJECT_CONVENTIONS_INVALID");
            return;
        }
        var flow = FindById(GetArray(Artifact, "flows"), FlowId);
        if (flow is null) { RenderError(builder, "FLOW_NOT_FOUND"); return; }
        var state = FindById(GetArray(flow.Value, "states"), CurrentStateId);
        if (state is null) { RenderError(builder, "STATE_NOT_FOUND"); return; }

        builder.OpenElement(0, "div");
        builder.AddAttribute(1, "class", "nx-experience");
        builder.AddAttribute(2, "data-nx-experience", ReadString(Artifact, "id"));
        builder.AddAttribute(3, "data-nx-flow", FlowId);
        builder.AddAttribute(4, "data-nx-state", CurrentStateId);
        var sequence = 5;
        foreach (var presentation in GetArray(state.Value, "presentation"))
        {
            var surfaceId = ReadString(presentation, "surface_id");
            var surface = FindById(GetArray(Artifact, "surfaces"), surfaceId);
            if (surface is null)
            {
                _diagnostics.Add(new("UNKNOWN_PRESENTATION_SURFACE", surfaceId, "Presentation references an unknown surface."));
                continue;
            }
            var presentationStateId = ReadString(presentation, "presentation_state_id");
            var presentationState = FindById(GetArray(surface.Value, "states"), presentationStateId);
            if (presentationState is null)
            {
                _diagnostics.Add(new("UNKNOWN_PRESENTATION_STATE", surfaceId, "Presentation state does not belong to this surface."));
                continue;
            }
            builder.AddContent(sequence++, RenderSurface(surface.Value, presentationState.Value, flow.Value));
        }
        builder.CloseElement();
    }

    private RenderFragment RenderSurface(JsonElement surface, JsonElement presentationState, JsonElement flow) => builder =>
    {
        var surfaceId = ReadString(surface, "id");
        var role = ReadString(surface, "role");
        if (role is "dialog" or "overlay")
            _diagnostics.Add(new("SURFACE_INTERACTION_UNSUPPORTED", surfaceId, "Dialog and overlay roles require host-managed focus and route behavior."));
        var visual = ResolveVisual(surface);
        var stateKind = ReadString(presentationState, "kind");
        builder.OpenElement(0, "section");
        builder.AddAttribute(1, "class", "nx-experience-surface");
        builder.AddAttribute(2, "aria-label", ReadString(surface, "name"));
        builder.AddAttribute(3, "data-nx-surface", surfaceId);
        builder.AddAttribute(4, "data-nx-surface-role", role);
        builder.AddAttribute(5, "data-nx-state-kind", stateKind);
        builder.AddAttribute(6, "data-nx-presentation-state", ReadString(presentationState, "id"));
        if (stateKind == "loading") builder.AddAttribute(7, "aria-busy", "true");
        builder.AddAttribute(7, "data-nx-density", visual.GetValueOrDefault("density"));
        builder.AddAttribute(8, "data-nx-emphasis", visual.GetValueOrDefault("emphasis"));
        if (visual.TryGetValue("token_refs", out var refs)) builder.AddAttribute(9, "data-nx-token-refs", refs);
        var description = ReadString(presentationState, "description");
        if (!string.IsNullOrEmpty(description) && stateKind != "ready")
        {
            builder.OpenElement(10, "p");
            builder.AddAttribute(11, "class", "nx-experience-state-description");
            builder.AddAttribute(12, "role", stateKind == "error" ? "alert" : "status");
            builder.AddContent(13, description);
            builder.CloseElement();
        }
        var sequence = 14;
        foreach (var region in GetArray(surface, "regions"))
            builder.AddContent(sequence++, RenderRegion(region, flow));
        builder.CloseElement();
    };

    private RenderFragment RenderRegion(JsonElement region, JsonElement flow) => builder =>
    {
        var id = ReadString(region, "id");
        var role = ReadString(region, "role");
        var tag = role switch
        {
            "header" => "header", "navigation" => "nav", "main" => "main",
            "aside" or "contextual" => "aside", "footer" => "footer",
            "toolbar" => "div", "content" or "auxiliary" => "section", _ => "section"
        };
        var hasLayout = TryProperty(region, "layout", out var layoutValue);
        var layout = hasLayout ? ReadString(layoutValue, "mode") : "stack";
        var responsive = hasLayout ? ReadString(layoutValue, "responsive") : "";
        if (layout == "overlay") _diagnostics.Add(new("LAYOUT_MODE_UNSUPPORTED", id, "Overlay layout requires host-specific positioning."));
        if (responsive == "collapse-secondary") _diagnostics.Add(new("RESPONSIVE_RULE_UNSUPPORTED", id, "collapse-secondary requires an explicit secondary-region contract."));
        builder.OpenElement(0, tag);
        builder.AddAttribute(1, "class", "nx-experience-region nx-experience-layout-" + (layout == "overlay" ? "stack" : layout));
        builder.AddAttribute(2, "data-nx-region", id);
        builder.AddAttribute(3, "data-nx-region-role", role);
        if (role == "toolbar") builder.AddAttribute(4, "role", "toolbar");
        builder.AddAttribute(5, "data-nx-responsive", responsive);
        builder.AddAttribute(6, "data-nx-layout", layout);
        var sequence = 6;
        foreach (var element in GetArray(region, "elements"))
            builder.AddContent(sequence++, RenderElement(element, flow, null));
        builder.CloseElement();
    };

    private RenderFragment RenderElement(JsonElement element, JsonElement flow, JsonElement? item) => builder =>
    {
        var id = ReadString(element, "id");
        var kind = ReadString(element, "kind");
        var label = ReadString(element, "label");
        if (string.IsNullOrEmpty(label)) label = ReadString(element, "description");
        JsonElement? itemValue = item is { } itemRecord && TryProperty(itemRecord, id, out var property) ? property : null;
        switch (kind)
        {
            case "text":
                builder.OpenElement(0, "span");
                builder.AddAttribute(1, "data-nx-element", id);
                builder.AddContent(2, itemValue?.ToString() ?? label);
                builder.CloseElement();
                break;
            case "group":
                builder.OpenElement(0, "div");
                builder.AddAttribute(1, "class", "nx-experience-group");
                builder.AddAttribute(2, "data-nx-element", id);
                var groupSequence = 3;
                foreach (var child in GetArray(element, "children"))
                    builder.AddContent(groupSequence++, RenderElement(child, flow, item));
                builder.CloseElement();
                break;
            case "field":
                var field = TryProperty(element, "field", out var fieldValue) ? fieldValue : default;
                var purpose = ReadString(field, "purpose");
                var value = itemValue?.ToString();
                if (value is null && FieldValues.TryGetValue(id, out var supplied)) value = supplied;
                builder.OpenElement(0, "label");
                builder.AddAttribute(1, "class", "nx-experience-field");
                builder.AddAttribute(2, "data-nx-element", id);
                builder.OpenElement(3, "span");
                builder.AddContent(4, label);
                builder.CloseElement();
                builder.OpenElement(5, "input");
                builder.AddAttribute(6, "type", purpose == "search" ? "search" : "text");
                builder.AddAttribute(7, "name", id);
                builder.AddAttribute(8, "value", value ?? "");
                builder.AddAttribute(9, "placeholder", ReadString(field, "placeholder"));
                builder.AddAttribute(10, "required", ReadBool(field, "required"));
                builder.AddAttribute(11, "aria-label", label);
                builder.AddAttribute(12, "readonly", !OnFieldChange.HasDelegate);
                if (OnFieldChange.HasDelegate)
                    builder.AddAttribute(13, "oninput", EventCallback.Factory.Create<ChangeEventArgs>(this, args =>
                        OnFieldChange.InvokeAsync(new ExperienceFieldChangeEvent(id, args.Value?.ToString() ?? "", item))));
                builder.CloseElement();
                builder.CloseElement();
                break;
            case "action":
                if (!GetAvailableActions(flow, CurrentStateId).Contains(id)) break;
                var matches = GetArray(flow, "transitions").Where(t =>
                    ReadString(t, "from_state_id") == CurrentStateId &&
                    TryProperty(t, "trigger", out var trigger) &&
                    ReadString(trigger, "type") == "action" && ReadString(trigger, "action_id") == id).ToList();
                if (matches.Count != 1)
                {
                    _diagnostics.Add(new("ACTION_TRANSITION_UNRESOLVED", id, "Action must resolve to exactly one declared transition."));
                    break;
                }
                builder.OpenElement(0, "button");
                builder.AddAttribute(1, "type", "button");
                builder.AddAttribute(2, "class", "nx-btn nx-btn-primary");
                builder.AddAttribute(3, "data-nx-action", id);
                builder.AddAttribute(4, "disabled", !OnAction.HasDelegate);
                if (OnAction.HasDelegate)
                {
                    var transition = matches[0];
                    builder.AddAttribute(5, "onclick", EventCallback.Factory.Create(this,
                        () => OnAction.InvokeAsync(new ExperienceActionEvent(id, new ExperienceTransition("matched", ReadString(transition, "id"), ReadString(transition, "to_state_id")), item))));
                }
                builder.AddContent(6, label);
                builder.CloseElement();
                break;
            case "collection":
                builder.OpenElement(0, "ul");
                builder.AddAttribute(1, "class", "nx-experience-collection");
                builder.AddAttribute(2, "data-nx-collection", id);
                builder.AddAttribute(3, "aria-label", label);
                if (Collections.TryGetValue(id, out var records))
                {
                    var rowSequence = 4;
                    foreach (var row in records)
                    {
                        builder.OpenElement(rowSequence++, "li");
                        builder.AddAttribute(rowSequence++, "data-nx-collection-item", id);
                        foreach (var child in GetArray(element, "item_template"))
                            builder.AddContent(rowSequence++, RenderElement(child, flow, row));
                        builder.CloseElement();
                    }
                }
                builder.CloseElement();
                break;
            case "media":
                var media = TryProperty(element, "media", out var mediaValue) ? mediaValue : default;
                var source = itemValue?.ValueKind == JsonValueKind.String ? itemValue.Value.GetString() : null;
                if (string.IsNullOrEmpty(source) && MediaSources.TryGetValue(id, out var mediaSource)) source = mediaSource;
                var alt = ReadString(media, "alternative_text");
                if (string.IsNullOrEmpty(alt)) alt = label;
                if (string.IsNullOrEmpty(source))
                {
                    _diagnostics.Add(new("MEDIA_SOURCE_MISSING", id, "No media source was supplied."));
                    builder.OpenElement(0, "span");
                    builder.AddAttribute(1, "role", "img");
                    builder.AddAttribute(2, "aria-label", alt);
                    builder.AddAttribute(3, "data-nx-unresolved", "media-source");
                    builder.AddContent(4, alt);
                    builder.CloseElement();
                }
                else
                {
                    builder.OpenElement(0, "img");
                    builder.AddAttribute(1, "src", source);
                    builder.AddAttribute(2, "alt", alt);
                    builder.AddAttribute(3, "data-nx-element", id);
                    builder.CloseElement();
                }
                break;
            case "separator":
                builder.OpenElement(0, "hr");
                builder.AddAttribute(1, "data-nx-element", id);
                builder.CloseElement();
                break;
            default:
                _diagnostics.Add(new("UNSUPPORTED_ELEMENT_KIND", id, "Unsupported Experience Artifact element kind: " + kind + "."));
                break;
        }
    };

    private Dictionary<string, string> ResolveVisual(JsonElement surface)
    {
        var visual = new Dictionary<string, string> { ["density"] = "comfortable" };
        ApplyVisual(ProjectConventions is { } conventions && TryProperty(conventions, "visual", out var projectVisual) ? projectVisual : null, visual, "project");
        ApplyVisual(TryProperty(surface, "visual", out var surfaceVisual) ? surfaceVisual : null, visual, "experience");
        return visual;
    }

    private void ApplyVisual(JsonElement? layer, Dictionary<string, string> result, string source)
    {
        if (layer is not { ValueKind: JsonValueKind.Object } visual) return;
        foreach (var property in visual.EnumerateObject())
        {
            if (property.Name is not ("density" or "emphasis" or "token_refs"))
            {
                _diagnostics.Add(new("VISUAL_CONVENTION_UNSUPPORTED", "", source + " visual convention is not supported: " + property.Name));
                continue;
            }
            result[property.Name] = property.Value.ValueKind == JsonValueKind.Array
                ? string.Join(" ", property.Value.EnumerateArray().Select(x => x.ToString()))
                : property.Value.ToString();
        }
    }

    private static HashSet<string> GetAvailableActions(JsonElement flow, string stateId) =>
        GetArray(flow, "transitions")
            .Where(t => ReadString(t, "from_state_id") == stateId &&
                TryProperty(t, "trigger", out var trigger) && ReadString(trigger, "type") == "action")
            .Select(t => TryProperty(t, "trigger", out var trigger) ? ReadString(trigger, "action_id") : "")
            .Where(x => !string.IsNullOrEmpty(x)).ToHashSet();

    private void RenderError(RenderTreeBuilder builder, string code)
    {
        _errors.Add(code);
        builder.OpenElement(0, "div");
        builder.AddAttribute(1, "class", "nx-experience-error");
        builder.AddAttribute(2, "role", "alert");
        builder.AddContent(3, code);
        builder.CloseElement();
    }

    private static IEnumerable<JsonElement> GetArray(JsonElement element, string property) =>
        TryArray(element, property, out var array) ? array.EnumerateArray().ToArray() : [];

    private static bool TryArray(JsonElement element, string property, out JsonElement array)
    {
        if (TryProperty(element, property, out array) && array.ValueKind == JsonValueKind.Array) return true;
        array = default;
        return false;
    }

    private static JsonElement? FindById(IEnumerable<JsonElement> values, string id)
    {
        foreach (var value in values) if (ReadString(value, "id") == id) return value;
        return null;
    }

    private static bool TryProperty(JsonElement element, string property, out JsonElement value)
    {
        if (element.ValueKind == JsonValueKind.Object && element.TryGetProperty(property, out value)) return true;
        value = default;
        return false;
    }

    private static string ReadString(JsonElement element, string property) =>
        TryProperty(element, property, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() ?? "" : "";

    private static bool ReadBool(JsonElement element, string property) =>
        TryProperty(element, property, out var value) && value.ValueKind == JsonValueKind.True;
}
