defmodule Noctilux.Experience do
  @moduledoc """
  Server-side materializer for Noctilux Experience Artifact v0.2.0.

  Rendering is deliberately separate from application behavior. The host owns
  current state, event handling, data loading, authorization and persistence.
  """

  @region_tags %{
    "header" => "header", "navigation" => "nav", "main" => "main",
    "aside" => "aside", "footer" => "footer", "toolbar" => "div",
    "content" => "section", "contextual" => "aside", "auxiliary" => "section"
  }
  @visual_keys ~w(density emphasis token_refs)

  defp escape(value) do
    value
    |> stringify()
    |> Phoenix.HTML.html_escape()
    |> Phoenix.HTML.safe_to_string()
  end

  defp stringify(nil), do: ""
  defp stringify(value) when is_binary(value), do: value
  defp stringify(value) when is_number(value) or is_boolean(value), do: to_string(value)
  defp stringify(value), do: Jason.encode!(value)

  defp object?(value), do: is_map(value) and not is_struct(value)

  defp parse(source) when is_binary(source) do
    case Jason.decode(source) do
      {:ok, value} when is_map(value) -> {:ok, value}
      {:ok, _} -> {:error, "Experience Artifact root must be an object."}
      {:error, _} -> {:error, "Experience Artifact must be valid JSON."}
    end
  end

  defp parse(source) when is_map(source) do
    case source |> Jason.encode() |> then(fn {:ok, json} -> Jason.decode(json) end) do
      {:ok, value} -> {:ok, value}
      _ -> {:error, "Experience Artifact must be a JSON object."}
    end
  end

  defp parse(_), do: {:error, "Experience Artifact must be a JSON object."}

  defp ids_in_elements(elements) when is_list(elements) do
    Enum.flat_map(elements, fn
      element when is_map(element) ->
        [element["id"]] ++ ids_in_elements(element["children"] || []) ++
          ids_in_elements(element["item_template"] || [])
      _ -> []
    end)
  end
  defp ids_in_elements(_), do: []

  defp actions_in_elements(elements, surface_id) when is_list(elements) do
    Enum.flat_map(elements, fn
      %{"kind" => "action", "id" => id} -> [{id, surface_id}]
      element when is_map(element) ->
        actions_in_elements(element["children"] || [], surface_id) ++
          actions_in_elements(element["item_template"] || [], surface_id)
      _ -> []
    end)
  end
  defp actions_in_elements(_, _), do: []

  defp validate(artifact) do
    errors = []
    errors = if artifact["schema_version"] == "0.2.0", do: errors, else: [%{code: "SCHEMA_VERSION_UNSUPPORTED", path: "/schema_version", message: "Expected Experience Artifact schema version 0.2.0."} | errors]
    errors = Enum.reduce(~w(id name intent surfaces flows), errors, fn key, acc ->
      if Map.has_key?(artifact, key), do: acc, else: [%{code: "REQUIRED_PROPERTY_MISSING", path: "/#{key}", message: "Required property is missing: #{key}."} | acc]
    end)
    errors = if object?(artifact["intent"]) and is_binary(artifact["intent"]["goal"]), do: errors, else: [%{code: "INTENT_INVALID", path: "/intent", message: "Intent must declare a goal."} | errors]
    surfaces = artifact["surfaces"]
    flows = artifact["flows"]
    errors = if is_list(surfaces) and surfaces != [], do: errors, else: [%{code: "SURFACES_INVALID", path: "/surfaces", message: "At least one surface is required."} | errors]
    errors = if is_list(flows), do: errors, else: [%{code: "FLOWS_INVALID", path: "/flows", message: "Flows must be an array."} | errors]

    surfaces = if is_list(surfaces), do: surfaces, else: []
    flows = if is_list(flows), do: flows, else: []
    surface_ids = Enum.map(surfaces, & &1["id"])
    surface_map = Map.new(Enum.filter(surfaces, &object?/1), fn surface -> {surface["id"], surface} end)
    actions = Enum.flat_map(surfaces, fn surface ->
      Enum.flat_map(surface["regions"] || [], fn region ->
        actions_in_elements(region["elements"] || [], surface["id"])
      end)
    end) |> Map.new()

    all_ids =
      Enum.flat_map(surfaces, fn surface ->
        [surface["id"]] ++ Enum.map(surface["states"] || [], & &1["id"]) ++
          Enum.flat_map(surface["regions"] || [], fn region ->
            [region["id"]] ++ ids_in_elements(region["elements"] || [])
          end)
      end) ++
      Enum.flat_map(flows, fn flow ->
        [flow["id"]] ++ Enum.map(flow["states"] || [], & &1["id"]) ++
          Enum.map(flow["signals"] || [], & &1["id"]) ++ Enum.map(flow["transitions"] || [], & &1["id"])
      end)

    valid_ids = Enum.filter(all_ids, &is_binary/1)
    duplicates = valid_ids -- Enum.uniq(valid_ids)
    errors = Enum.reduce(duplicates, errors, fn id, acc ->
      [%{code: "DUPLICATE_ID", path: "", message: "ID is already used elsewhere in this artifact: #{id}."} | acc]
    end)
    errors = Enum.reduce(all_ids, errors, fn id, acc ->
      if is_binary(id) and Regex.match?(~r/^[a-z][a-z0-9-]*$/, id), do: acc,
        else: [%{code: "INVALID_ID", path: "", message: "IDs must be kebab-case and start with a lowercase letter."} | acc]
    end)

    surface_errors = Enum.flat_map(surfaces, fn surface ->
      surface_id = surface["id"]
      states = surface["states"] || []
      state_ids = Enum.map(states, & &1["id"])
      regions = surface["regions"] || []
      invalid_regions = Enum.filter(regions, fn region -> not Map.has_key?(@region_tags, region["role"]) end)
      missing_states = Enum.filter(states, &(not is_binary(&1["id"]) or not is_binary(&1["kind"])))
      Enum.map(invalid_regions, fn region -> %{code: "REGION_ROLE_INVALID", path: "/surfaces/#{surface_id}/regions/#{region["id"]}", message: "Unsupported region role."} end) ++
        Enum.map(missing_states, fn _ -> %{code: "PRESENTATION_STATE_INVALID", path: "/surfaces/#{surface_id}/states", message: "Presentation states require id and kind."} end) ++
        Enum.flat_map(regions, fn region ->
          if is_list(region["elements"] || []), do: [], else: [%{code: "ELEMENTS_INVALID", path: "/surfaces/#{surface_id}/regions/#{region["id"]}/elements", message: "Elements must be an array."}]
        end) ++
        Enum.flat_map(regions, fn region ->
          Enum.flat_map(region["elements"] || [], fn element ->
            kind = element["kind"]
            cond do
              kind == "field" and (not object?(element["field"]) or not is_binary(element["label"])) ->
                [%{code: "FIELD_INVALID", path: "", message: "Field elements require a label and field definition."}]
              kind == "action" and (not object?(element["action"]) or not is_binary(element["label"])) ->
                [%{code: "ACTION_INVALID", path: "", message: "Action elements require a label and action definition."}]
              kind == "media" and not object?(element["media"]) ->
                [%{code: "MEDIA_INVALID", path: "", message: "Media elements require a media definition."}]
              true -> []
            end
          end)
        end)
    end)

    flow_errors = Enum.flat_map(flows, fn flow ->
      states = flow["states"] || []
      state_ids = Enum.map(states, & &1["id"])
      initial = flow["initial_state_id"]
      initial_error = if initial in state_ids, do: [], else: [%{code: "UNKNOWN_INITIAL_EXPERIENCE_STATE", path: "/flows/#{flow["id"]}/initial_state_id", message: "Initial state is not declared."}]
      Enum.flat_map(flow["transitions"] || [], fn transition ->
        source = transition["from_state_id"]
        target = transition["to_state_id"]
        trigger = transition["trigger"] || %{}
        source_error = if source in state_ids, do: [], else: [%{code: "UNKNOWN_SOURCE_EXPERIENCE_STATE", path: "", message: "Transition source state is unknown."}]
        target_error = if target in state_ids, do: [], else: [%{code: "UNKNOWN_TARGET_EXPERIENCE_STATE", path: "", message: "Transition target state is unknown."}]
        action_id = trigger["action_id"]
        action_error = if trigger["type"] == "action" and not Map.has_key?(actions, action_id), do: [%{code: "UNKNOWN_ACTION", path: "", message: "Transition references an unknown action."}], else: []
        source_presentation_error =
          if trigger["type"] == "action" and Map.has_key?(actions, action_id) and source in state_ids do
            state = Enum.find(states, &(&1["id"] == source))
            surface_id = actions[action_id]
            presented = Enum.any?(state["presentation"] || [], &(&1["surface_id"] == surface_id))
            if presented, do: [], else: [%{code: "ACTION_NOT_PRESENTED_IN_SOURCE_STATE", path: "", message: "Action is not presented in the source state."}]
          else
            []
          end
        source_error ++ target_error ++ action_error ++ source_presentation_error
      end) ++ initial_error
    end)

    surface_errors ++ flow_errors ++ errors
  end

  defp resolve_visual(surface, conventions) do
    layers =
      if conventions == nil do
        [surface["visual"] || %{}]
      else
        if not object?(conventions) or conventions["schema_version"] != "1.0.0",
          do: raise(ArgumentError, "Project conventions must be a v1.0.0 object.")
        [conventions["visual"] || %{}, surface["visual"] || %{}]
      end

    Enum.reduce(layers, %{"density" => "comfortable"}, fn layer, visual ->
      if not object?(layer) or Enum.any?(Map.keys(layer), &(&1 not in @visual_keys)),
        do: raise(ArgumentError, "Visual conventions contain unsupported keys.")
      Enum.reduce(layer, visual, fn {key, value}, acc ->
        allowed = %{"density" => ~w(comfortable compact spacious), "emphasis" => ~w(primary secondary subtle)}
        if Map.has_key?(allowed, key) and value not in allowed[key],
          do: raise(ArgumentError, "Unsupported visual #{key}.")
        if key == "token_refs" and (not is_list(value) or Enum.any?(value, &(not is_binary(&1) or &1 == "")) or length(value) != length(Enum.uniq(value))),
          do: raise(ArgumentError, "token_refs must contain unique non-empty strings.")
        Map.put(acc, key, value)
      end)
    end)
  end

  defp render_elements(elements, flow, state_id, collections, field_values, media_sources, diagnostics, item \\ nil) do
    available =
      (flow["transitions"] || [])
      |> Enum.filter(&(&1["from_state_id"] == state_id and get_in(&1, ["trigger", "type"]) == "action"))
      |> Enum.map(&get_in(&1, ["trigger", "action_id"]))

    Enum.reduce(elements, {"", diagnostics}, fn element, {output, current_diagnostics} ->
      id = element["id"]
      kind = element["kind"]
      label = element["label"] || element["description"] || ""
      item_value = if is_map(item), do: item[id], else: nil

      {markup, next_diagnostics} =
        case kind do
          "text" ->
            {~s(<span data-nx-element="#{escape(id)}">#{escape(if item_value == nil, do: label, else: item_value)}</span>), current_diagnostics}

          "group" ->
            {children, child_diagnostics} = render_elements(element["children"] || [], flow, state_id, collections, field_values, media_sources, current_diagnostics, item)
            {~s(<div class="nx-experience-group" data-nx-element="#{escape(id)}">#{children}</div>), child_diagnostics}

          "field" ->
            field = element["field"] || %{}
            type = if field["purpose"] == "search", do: "search", else: "text"
            required = if field["required"], do: " required", else: ""
            value = if item_value == nil, do: Map.get(field_values, id, ""), else: item_value
            {~s(<label class="nx-experience-field" data-nx-element="#{escape(id)}"><span>#{escape(label)}</span><input type="#{type}" name="#{escape(id)}" data-nx-field="#{escape(id)}" value="#{escape(value)}" placeholder="#{escape(field["placeholder"])}"#{required}></label>), current_diagnostics}

          "action" ->
            if id in available do
              matches = Enum.filter(flow["transitions"] || [], fn transition ->
                transition["from_state_id"] == state_id and get_in(transition, ["trigger", "type"]) == "action" and get_in(transition, ["trigger", "action_id"]) == id
              end)
              case matches do
                [transition] ->
                  item_attr = if is_map(item), do: ~s( data-nx-item="#{escape(item)}"), else: ""
                  {~s(<button type="button" class="nx-btn nx-btn-primary" data-nx-action="#{escape(id)}" data-nx-transition="#{escape(transition["id"])}" data-nx-next-state="#{escape(transition["to_state_id"])}"#{item_attr}>#{escape(label)}</button>), current_diagnostics}
                _ ->
                  diagnostic = %{code: "ACTION_TRANSITION_UNRESOLVED", element_id: id, message: "Action does not resolve to exactly one outgoing transition."}
                  {"", current_diagnostics ++ [diagnostic]}
              end
            else
              {"", current_diagnostics}
            end

          "collection" ->
            rows = Map.get(collections, id, [])
            if not is_list(rows) do
              diagnostic = %{code: "COLLECTION_DATA_INVALID", element_id: id, message: "Collection data must be an array of records."}
              {"", current_diagnostics ++ [diagnostic]}
            else
              {items, item_diagnostics} = Enum.reduce(Enum.with_index(rows), {"", current_diagnostics}, fn {record, index}, {items_html, diagnostics_acc} ->
                if object?(record) do
                  {content, diagnostics_next} = render_elements(element["item_template"] || [], flow, state_id, collections, field_values, media_sources, diagnostics_acc, record)
                  {items_html <> ~s(<li data-nx-collection-item="#{escape(id)}">#{content}</li>), diagnostics_next}
                else
                  diagnostic = %{code: "COLLECTION_ITEM_INVALID", element_id: id, message: "Collection item at index #{index} must be an object."}
                  {items_html, diagnostics_acc ++ [diagnostic]}
                end
              end)
              {~s(<ul class="nx-experience-collection" data-nx-collection="#{escape(id)}" aria-label="#{escape(label)}">#{items}</ul>), item_diagnostics}
            end

          "media" ->
            media = element["media"] || %{}
            source = if is_binary(item_value), do: item_value, else: Map.get(media_sources, id, "")
            alt = media["alternative_text"] || label
            if source == "" do
              diagnostic = %{code: "MEDIA_SOURCE_MISSING", element_id: id, message: "No media source was supplied for this media element."}
              {~s(<span role="img" aria-label="#{escape(alt)}" data-nx-element="#{escape(id)}" data-nx-unresolved="media-source">#{escape(alt)}</span>), current_diagnostics ++ [diagnostic]}
            else
              {~s(<img src="#{escape(source)}" alt="#{escape(alt)}" data-nx-element="#{escape(id)}">), current_diagnostics}
            end

          "separator" ->
            {~s(<hr data-nx-element="#{escape(id)}">), current_diagnostics}

          _ ->
            diagnostic = %{code: "UNSUPPORTED_ELEMENT_KIND", element_id: id, message: "Unsupported element kind: #{kind}."}
            {"", current_diagnostics ++ [diagnostic]}
        end

      {output <> markup, next_diagnostics}
    end)
  end

  def render(source, flow_id, current_state_id, opts \\ []) do
    diagnostics = []
    with {:ok, artifact} <- parse(source),
         [] <- validate(artifact),
         true <- is_map(Keyword.get(opts, :collections, %{})) and is_map(Keyword.get(opts, :field_values, %{})) and is_map(Keyword.get(opts, :media_sources, %{})) do
      flow = Enum.find(artifact["flows"], &(&1["id"] == flow_id))
      state = if flow, do: Enum.find(flow["states"], &(&1["id"] == current_state_id)), else: nil

      cond do
        flow == nil ->
          {:error, [%{code: "FLOW_NOT_FOUND", path: "/flows", message: "Unknown flow: #{flow_id}."}], diagnostics}

        state == nil ->
          {:error, [%{code: "STATE_NOT_FOUND", path: "/flows", message: "Unknown state: #{current_state_id}."}], diagnostics}

        true ->
          surfaces = Map.new(artifact["surfaces"], &{&1["id"], &1})

          {rendered, final_diagnostics} =
            Enum.reduce(state["presentation"], {"", diagnostics}, fn presentation, {surface_html, diagnostics_acc} ->
              surface = surfaces[presentation["surface_id"]]
              presentation_state = Enum.find(surface["states"], &(&1["id"] == presentation["presentation_state_id"]))
              visual = resolve_visual(surface, Keyword.get(opts, :project_conventions))
              diagnostics_acc =
                if surface["role"] in ["dialog", "overlay"] do
                  diagnostics_acc ++ [%{code: "SURFACE_INTERACTION_UNSUPPORTED", element_id: surface["id"], message: "Dialog and overlay behavior must be supplied by the host framework."}]
                else
                  diagnostics_acc
                end

              {regions, region_diagnostics} =
                Enum.reduce(surface["regions"], {"", diagnostics_acc}, fn region, {region_html, region_diagnostics_acc} ->
                  layout = region["layout"] || %{}
                  region_diagnostics_acc =
                    if layout["mode"] == "overlay" do
                      region_diagnostics_acc ++ [%{code: "LAYOUT_MODE_UNSUPPORTED", element_id: region["id"], message: "Overlay layout requires host-specific positioning behavior."}]
                    else
                      region_diagnostics_acc
                    end
                  region_diagnostics_acc =
                    if layout["responsive"] == "collapse-secondary" do
                      region_diagnostics_acc ++ [%{code: "RESPONSIVE_RULE_UNSUPPORTED", element_id: region["id"], message: "collapse-secondary requires an explicit secondary-region contract."}]
                    else
                      region_diagnostics_acc
                    end
                  {content, content_diagnostics} = render_elements(
                    region["elements"], flow, current_state_id,
                    Keyword.get(opts, :collections, %{}),
                    Keyword.get(opts, :field_values, %{}),
                    Keyword.get(opts, :media_sources, %{}),
                    region_diagnostics_acc
                  )
                  tag = @region_tags[region["role"]]
                  toolbar = if region["role"] == "toolbar", do: ~s( role="toolbar"), else: ""
                  html = ~s(<#{tag} class="nx-experience-region" data-nx-region="#{escape(region["id"])}" data-nx-region-role="#{escape(region["role"])}" data-nx-layout="#{escape(layout["mode"])}" data-nx-responsive="#{escape(layout["responsive"])}"#{toolbar}>#{content}</#{tag}>)
                  {region_html <> html, content_diagnostics}
                end)

              kind = presentation_state["kind"]
              notice =
                if is_binary(presentation_state["description"]) and kind != "ready" do
                  role = if kind == "error", do: "alert", else: "status"
                  ~s(<p class="nx-experience-state-description" role="#{role}">#{escape(presentation_state["description"])}</p>)
                else
                  ""
                end
              density = if visual["density"], do: ~s( data-nx-density="#{escape(visual["density"])}"), else: ""
              emphasis = if visual["emphasis"], do: ~s( data-nx-emphasis="#{escape(visual["emphasis"])}"), else: ""
              tokens = if is_list(visual["token_refs"]) and visual["token_refs"] != [], do: ~s( data-nx-token-refs="#{escape(Enum.join(visual["token_refs"], " "))}"), else: ""
              busy = if kind == "loading", do: ~s( aria-busy="true"), else: ""
              surface_markup = ~s(<section class="nx-experience-surface" aria-label="#{escape(surface["name"])}" data-nx-surface="#{escape(surface["id"])}" data-nx-surface-role="#{escape(surface["role"])}" data-nx-presentation-state="#{escape(presentation_state["id"])}" data-nx-state-kind="#{escape(kind)}"#{density}#{emphasis}#{tokens}#{busy}>#{notice}#{regions}</section>)
              {surface_html <> surface_markup, region_diagnostics}
            end)

          html = ~s(<div class="nx-experience" data-nx-experience="#{escape(artifact["id"])}" data-nx-flow="#{escape(flow_id)}" data-nx-state="#{escape(current_state_id)}">#{rendered}</div>)
          {:ok, html, final_diagnostics}
      end
    else
      {:error, message} ->
        {:error, [%{code: "EXPERIENCE_ARTIFACT_PARSE_ERROR", path: "", message: message}], diagnostics}

      errors when is_list(errors) ->
        {:error, errors, diagnostics}

      false ->
        {:error, [%{code: "RENDER_OPTIONS_INVALID", path: "", message: "Collections, field values and media sources must be maps."}], diagnostics}
    end
    |> case do
      {:ok, html, diagnostics} -> %{valid: true, html: html, errors: [], diagnostics: diagnostics}
      {:error, errors, diagnostics} -> %{valid: false, html: "", errors: errors, diagnostics: diagnostics}
    end
  rescue
    error in ArgumentError ->
      %{valid: false, html: "", errors: [%{code: "VISUAL_CONVENTIONS_INVALID", path: "/visual", message: error.message}], diagnostics: diagnostics}
  end

  def to_html(source, flow_id, current_state_id, opts \\ []) do
    result = render(source, flow_id, current_state_id, opts)
    if result.valid do
      Phoenix.HTML.raw(result.html)
    else
      message = result.errors |> Enum.map(& &1.message) |> Enum.join("; ")
      Phoenix.HTML.raw(~s(<div class="nx-experience-error" role="alert">#{escape(message)}</div>))
    end
  end
end
