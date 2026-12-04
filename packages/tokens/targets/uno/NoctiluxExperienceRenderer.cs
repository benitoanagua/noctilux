using System.Text.Json;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Imaging;

namespace Noctilux.Tokens;

/// <summary>Native Uno Platform materializer. Creates WinUI/Uno controls, never DOM or Razor components.</summary>
public static class NoctiluxExperienceRenderer
{
    public static UIElement Render(
        JsonElement artifact,
        string flowId,
        string currentStateId,
        IReadOnlyDictionary<string, IReadOnlyList<JsonElement>>? collections = null,
        IReadOnlyDictionary<string, string>? fieldValues = null,
        IReadOnlyDictionary<string, string>? mediaSources = null,
        Action<ExperienceActionEvent>? onAction = null,
        Action<ExperienceFieldChangeEvent>? onFieldChange = null,
        Action<ExperienceDiagnostic>? onDiagnostic = null)
    {
        collections ??= new Dictionary<string, IReadOnlyList<JsonElement>>();
        fieldValues ??= new Dictionary<string, string>();
        mediaSources ??= new Dictionary<string, string>();

        if (artifact.ValueKind != JsonValueKind.Object || String(artifact, "schema_version") != "0.2.0" ||
            !Array(artifact, "surfaces").Any() || !Array(artifact, "flows").Any())
            return Error("EXPERIENCE_ARTIFACT_INVALID");

        var flow = ById(Array(artifact, "flows"), flowId);
        if (flow is null) return Error("FLOW_NOT_FOUND");
        var state = ById(Array(flow.Value, "states"), currentStateId);
        if (state is null) return Error("STATE_NOT_FOUND");

        var root = new StackPanel { Spacing = 12 };
        foreach (var presentation in Array(state.Value, "presentation"))
        {
            var surfaceId = String(presentation, "surface_id");
            var surface = ById(Array(artifact, "surfaces"), surfaceId);
            if (surface is null)
            {
                onDiagnostic?.Invoke(new("UNKNOWN_PRESENTATION_SURFACE", surfaceId, "Presentation references an unknown surface."));
                continue;
            }
            var presentationState = ById(Array(surface.Value, "states"), String(presentation, "presentation_state_id"));
            if (presentationState is null)
            {
                onDiagnostic?.Invoke(new("UNKNOWN_PRESENTATION_STATE", surfaceId, "Presentation state does not belong to this surface."));
                continue;
            }

            var content = new StackPanel { Spacing = 12 };
            var surfaceRole = String(surface.Value, "role");
            if (surfaceRole is "dialog" or "overlay")
                onDiagnostic?.Invoke(new("SURFACE_INTERACTION_UNSUPPORTED", surfaceId, "Dialog and overlay roles require host-managed focus and route behavior."));
            var surfaceName = String(surface.Value, "name");
            if (!string.IsNullOrWhiteSpace(surfaceName))
                content.Children.Add(new TextBlock { Text = surfaceName, FontSize = 20, Foreground = TokenBrush("text", Microsoft.UI.Colors.Black) });
            var kind = String(presentationState.Value, "kind");
            var description = String(presentationState.Value, "description");
            if (kind != "ready" && !string.IsNullOrWhiteSpace(description))
                content.Children.Add(new TextBlock { Text = description, TextWrapping = TextWrapping.Wrap });

            foreach (var region in Array(surface.Value, "regions"))
            {
                var regionId = String(region, "id");
                var layout = Property(region, "layout");
                var layoutMode = layout is { } layoutJson ? String(layoutJson, "mode") : "stack";
                var responsive = layout is { } responsiveJson ? String(responsiveJson, "responsive") : "";
                if (layoutMode is "overlay" or "grid" or "split")
                    onDiagnostic?.Invoke(new("LAYOUT_MODE_UNSUPPORTED", regionId, $"Layout mode '{layoutMode}' is not yet materialized by the Uno renderer."));
                if (responsive == "collapse-secondary")
                    onDiagnostic?.Invoke(new("RESPONSIVE_RULE_UNSUPPORTED", regionId, "collapse-secondary requires an explicit secondary-region contract."));
                var regionPanel = new StackPanel { Spacing = 8 };
                foreach (var element in Array(region, "elements"))
                    regionPanel.Children.Add(RenderElement(element, flow.Value, currentStateId, collections, fieldValues, mediaSources, onAction, onFieldChange, onDiagnostic));
                content.Children.Add(regionPanel);
            }

            root.Children.Add(new Border
            {
                Padding = new Thickness(16),
                CornerRadius = new CornerRadius(12),
                BorderThickness = new Thickness(1),
                BorderBrush = TokenBrush("borderSubtle", Microsoft.UI.Colors.LightGray),
                Child = content
            });
        }
        return new ScrollViewer { Content = root };
    }


    private static UIElement RenderElement(
        JsonElement element,
        JsonElement flow,
        string stateId,
        IReadOnlyDictionary<string, IReadOnlyList<JsonElement>> collections,
        IReadOnlyDictionary<string, string> fieldValues,
        IReadOnlyDictionary<string, string> mediaSources,
        Action<ExperienceActionEvent>? onAction,
        Action<ExperienceFieldChangeEvent>? onFieldChange,
        Action<ExperienceDiagnostic>? onDiagnostic,
        JsonElement? item = null)
    {
        var id = String(element, "id");
        var kind = String(element, "kind");
        var label = String(element, "label");
        if (string.IsNullOrEmpty(label)) label = String(element, "description");
        var itemValue = item is { } record ? Property(record, id)?.ToString() : null;

        switch (kind)
        {
            case "text":
                return new TextBlock { Text = itemValue ?? label, TextWrapping = TextWrapping.Wrap, Foreground = TokenBrush("text", Microsoft.UI.Colors.Black) };
            case "group":
                var group = new StackPanel { Spacing = 6 };
                foreach (var child in Array(element, "children"))
                    group.Children.Add(RenderElement(child, flow, stateId, collections, fieldValues, mediaSources, onAction, onFieldChange, onDiagnostic, item));
                return group;
            case "field":
                var field = Property(element, "field");
                var input = new TextBox
                {
                    Header = label,
                    Text = itemValue ?? fieldValues.GetValueOrDefault(id, ""),
                    PlaceholderText = field is { } fieldJson ? String(fieldJson, "placeholder") : "",
                    IsReadOnly = onFieldChange is null,
                    Foreground = TokenBrush("inputText", Microsoft.UI.Colors.Black),
                    Background = TokenBrush("inputBg", Microsoft.UI.Colors.White),
                    BorderBrush = TokenBrush("inputBorder", Microsoft.UI.Colors.LightGray)
                };
                if (onFieldChange is not null)
                    input.TextChanged += (_, _) => onFieldChange(new ExperienceFieldChangeEvent(id, input.Text, item));
                return input;
            case "action":
                if (!AvailableActions(flow, stateId).Contains(id)) return new Border();
                if (!ExperienceTransitionResolver.TryResolveAction(flow, stateId, id, out var resolved) || resolved is null)
                {
                    onDiagnostic?.Invoke(new("ACTION_TRANSITION_UNRESOLVED", id, "Action must resolve to exactly one declared transition."));
                    return new Border();
                }
                var button = new Button { Content = label, IsEnabled = onAction is not null, Background = TokenBrush("buttonPrimaryBg", Microsoft.UI.Colors.Black), Foreground = TokenBrush("buttonPrimaryText", Microsoft.UI.Colors.White) };
                button.Click += (_, _) => onAction?.Invoke(resolved);
                return button;
            case "collection":
                var list = new StackPanel { Spacing = 8 };
                if (collections.TryGetValue(id, out var rows))
                    foreach (var row in rows)
                    {
                        var itemPanel = new StackPanel { Spacing = 6 };
                        foreach (var template in Array(element, "item_template"))
                            itemPanel.Children.Add(RenderElement(template, flow, stateId, collections, fieldValues, mediaSources, onAction, onFieldChange, onDiagnostic, row));
                        list.Children.Add(new Border { Padding = new Thickness(10), Child = itemPanel });
                    }
                return list;
            case "media":
                var media = Property(element, "media");
                var alt = media is { } mediaJson ? String(mediaJson, "alternative_text") : label;
                if (!mediaSources.TryGetValue(id, out var source) || string.IsNullOrWhiteSpace(source))
                {
                    onDiagnostic?.Invoke(new("MEDIA_SOURCE_MISSING", id, "No media source was supplied."));
                    return new TextBlock { Text = alt, TextWrapping = TextWrapping.Wrap };
                }
                return new Image
                {
                    Source = new BitmapImage { UriSource = new Uri(source, UriKind.RelativeOrAbsolute) },
                    Stretch = Stretch.Uniform
                };
            case "separator":
                return new Border { Height = 1, Background = new SolidColorBrush(Windows.UI.Color.FromArgb(255, 220, 220, 220)) };
            default:
                onDiagnostic?.Invoke(new("UNSUPPORTED_ELEMENT_KIND", id, $"Unsupported Experience Artifact element kind: {kind}."));
                return new Border();
        }
    }

    private static HashSet<string> AvailableActions(JsonElement flow, string stateId) =>
        Array(flow, "transitions")
            .Where(t => String(t, "from_state_id") == stateId && Property(t, "trigger") is { } trigger && String(trigger, "type") == "action")
            .Select(t => Property(t, "trigger") is { } trigger ? String(trigger, "action_id") : "")
            .Where(value => value.Length > 0).ToHashSet(StringComparer.Ordinal);


    private static SolidColorBrush TokenBrush(string name, Windows.UI.Color fallback)
    {
        if (NoctiluxTokens.color_semantic.TryGetValue(name, out var token) && token is string hex && hex.Length == 7 && hex[0] == '#')
        {
            try
            {
                return new SolidColorBrush(Windows.UI.Color.FromArgb(255, Convert.ToByte(hex.Substring(1, 2), 16), Convert.ToByte(hex.Substring(3, 2), 16), Convert.ToByte(hex.Substring(5, 2), 16)));
            }
            catch (FormatException) { }
        }
        return new SolidColorBrush(fallback);
    }

    private static UIElement Error(string code) => new TextBlock { Text = code };
    private static IEnumerable<JsonElement> Array(JsonElement element, string name) =>
        Property(element, name) is { ValueKind: JsonValueKind.Array } value ? value.EnumerateArray() : [];
    private static JsonElement? Property(JsonElement element, string name) =>
        element.ValueKind == JsonValueKind.Object && element.TryGetProperty(name, out var value) ? value : null;
    private static string String(JsonElement element, string name) => Property(element, name)?.ToString() ?? "";
    private static JsonElement? ById(IEnumerable<JsonElement> values, string id)
    {
        foreach (var value in values)
            if (String(value, "id") == id) return value;
        return null;
    }
}
