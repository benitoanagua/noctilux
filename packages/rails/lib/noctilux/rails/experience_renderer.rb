require "json"
require "erb"

module Noctilux
  module Rails
    # Pure server-side materializer for Experience Artifact v0.2.0.
    # The host Rails application owns state, actions, data and domain behavior.
    class ExperienceRenderer
      REGION_TAGS = {
        "header" => "header", "navigation" => "nav", "main" => "main",
        "aside" => "aside", "footer" => "footer", "toolbar" => "div",
        "content" => "section", "contextual" => "aside", "auxiliary" => "section"
      }.freeze
      VISUAL_KEYS = %w[density emphasis token_refs].freeze

      def self.escape(value)
        text = value.nil? ? "" : (value.is_a?(Hash) || value.is_a?(Array) ? JSON.generate(value) : value.to_s)
        ERB::Util.html_escape(text).to_s
      end

      def self.object?(value)
        value.is_a?(Hash)
      end

      def self.parse(source)
        artifact = source.is_a?(String) ? JSON.parse(source) : JSON.parse(JSON.generate(source))
        raise ArgumentError, "Experience Artifact root must be an object." unless object?(artifact)

        artifact
      rescue JSON::ParserError, TypeError
        raise ArgumentError, "Experience Artifact must be valid JSON."
      end

      def self.validate(artifact)
        errors = []
        add = ->(code, path, message) { errors << { code: code, path: path, message: message } }
        add.call("SCHEMA_VERSION_UNSUPPORTED", "/schema_version", "Expected Experience Artifact schema version 0.2.0.") unless artifact["schema_version"] == "0.2.0"
        %w[id name intent surfaces flows].each do |key|
          add.call("REQUIRED_PROPERTY_MISSING", "/#{key}", "Required property is missing: #{key}.") unless artifact.key?(key)
        end
        add.call("INTENT_INVALID", "/intent", "Intent must declare a goal.") unless object?(artifact["intent"]) && artifact["intent"]["goal"].is_a?(String)
        add.call("SURFACES_INVALID", "/surfaces", "At least one surface is required.") unless artifact["surfaces"].is_a?(Array) && !artifact["surfaces"].empty?
        add.call("FLOWS_INVALID", "/flows", "Flows must be an array.") unless artifact["flows"].is_a?(Array)

        ids = {}
        register = lambda do |id, path|
          unless id.is_a?(String) && id.match?(/\A[a-z][a-z0-9-]*\z/)
            add.call("INVALID_ID", path, "IDs must be kebab-case and start with a lowercase letter.")
          else
            add.call("DUPLICATE_ID", path, "ID is already used elsewhere in this artifact: #{id}.") if ids[id]
            ids[id] = true
          end
        end
        surfaces = {}
        actions = {}
        visit = lambda do |elements, surface_id, path|
          unless elements.is_a?(Array)
            add.call("ELEMENTS_INVALID", path, "Elements must be an array.")
            next
          end
          elements.each_with_index do |element, index|
            item_path = "#{path}/#{index}"
            unless object?(element)
              add.call("ELEMENT_INVALID", item_path, "Element must be an object.")
              next
            end
            register.call(element["id"], "#{item_path}/id")
            kind = element["kind"]
            unless %w[group text field collection action media separator].include?(kind)
              add.call("ELEMENT_KIND_INVALID", "#{item_path}/kind", "Unsupported element kind.")
            end
            if kind == "action"
              actions[element["id"]] = surface_id if element["id"].is_a?(String)
              add.call("ACTION_INVALID", item_path, "Action elements require a label and action definition.") unless element["label"].is_a?(String) && object?(element["action"])
            elsif kind == "field"
              field = element["field"]
              add.call("FIELD_INVALID", item_path, "Field elements require a label and supported field definition.") unless element["label"].is_a?(String) && object?(field) && %w[input search filter selection other].include?(field["purpose"])
            elsif kind == "media"
              media = element["media"]
              add.call("MEDIA_INVALID", item_path, "Media elements require a supported media definition.") unless object?(media) && %w[illustration thumbnail avatar preview other].include?(media["purpose"])
            end
            visit.call(element["children"] || [], surface_id, "#{item_path}/children") if kind == "group"
            visit.call(element["item_template"], surface_id, "#{item_path}/item_template") if kind == "collection"
          end
        end

        Array(artifact["surfaces"]).each_with_index do |surface, index|
          path = "/surfaces/#{index}"
          unless object?(surface)
            add.call("SURFACE_INVALID", path, "Surface must be an object.")
            next
          end
          register.call(surface["id"], "#{path}/id")
          states = {}
          Array(surface["states"]).each_with_index do |state, state_index|
            unless object?(state)
              add.call("PRESENTATION_STATE_INVALID", "#{path}/states/#{state_index}", "Presentation state must be an object.")
              next
            end
            register.call(state["id"], "#{path}/states/#{state_index}/id")
            states[state["id"]] = true if state["id"].is_a?(String)
          end
          Array(surface["regions"]).each_with_index do |region, region_index|
            region_path = "#{path}/regions/#{region_index}"
            unless object?(region)
              add.call("REGION_INVALID", region_path, "Region must be an object.")
              next
            end
            register.call(region["id"], "#{region_path}/id")
            add.call("REGION_ROLE_INVALID", "#{region_path}/role", "Unsupported region role.") unless REGION_TAGS.key?(region["role"])
            visit.call(region["elements"] || [], surface["id"].to_s, "#{region_path}/elements")
          end
          surfaces[surface["id"]] = { states: states, surface: surface } if surface["id"].is_a?(String)
        end

        Array(artifact["flows"]).each_with_index do |flow, index|
          path = "/flows/#{index}"
          unless object?(flow)
            add.call("FLOW_INVALID", path, "Flow must be an object.")
            next
          end
          register.call(flow["id"], "#{path}/id")
          states = {}
          state_surfaces = {}
          Array(flow["states"]).each_with_index do |state, state_index|
            state_path = "#{path}/states/#{state_index}"
            unless object?(state)
              add.call("EXPERIENCE_STATE_INVALID", state_path, "Experience state must be an object.")
              next
            end
            register.call(state["id"], "#{state_path}/id")
            state_id = state["id"]
            states[state_id] = true if state_id.is_a?(String)
            presented = {}
            Array(state["presentation"]).each_with_index do |presentation, presentation_index|
              p_path = "#{state_path}/presentation/#{presentation_index}"
              unless object?(presentation)
                add.call("PRESENTATION_INVALID", p_path, "Presentation must be an object.")
                next
              end
              surface_id = presentation["surface_id"]
              target = surfaces[surface_id] if surface_id.is_a?(String)
              if target.nil?
                add.call("UNKNOWN_PRESENTATION_SURFACE", "#{p_path}/surface_id", "Presentation references an unknown surface.")
              elsif !target[:states][presentation["presentation_state_id"]]
                add.call("UNKNOWN_PRESENTATION_STATE", "#{p_path}/presentation_state_id", "Presentation state does not belong to the referenced surface.")
              end
              presented[surface_id] = true if surface_id.is_a?(String)
            end
            state_surfaces[state_id] = presented if state_id.is_a?(String)
          end
          initial = flow["initial_state_id"]
          add.call("UNKNOWN_INITIAL_EXPERIENCE_STATE", "#{path}/initial_state_id", "Initial state is not declared.") unless initial.is_a?(String) && states[initial]
          adjacency = states.keys.to_h { |state_id| [state_id, []] }
          triggers = {}
          Array(flow["transitions"]).each_with_index do |transition, transition_index|
            t_path = "#{path}/transitions/#{transition_index}"
            unless object?(transition)
              add.call("TRANSITION_INVALID", t_path, "Transition must be an object.")
              next
            end
            register.call(transition["id"], "#{t_path}/id")
            source = transition["from_state_id"]
            target = transition["to_state_id"]
            add.call("UNKNOWN_SOURCE_EXPERIENCE_STATE", "#{t_path}/from_state_id", "Transition source state is unknown.") unless source.is_a?(String) && states[source]
            add.call("UNKNOWN_TARGET_EXPERIENCE_STATE", "#{t_path}/to_state_id", "Transition target state is unknown.") unless target.is_a?(String) && states[target]
            adjacency[source] << target if source.is_a?(String) && target.is_a?(String) && adjacency.key?(source) && adjacency.key?(target)
            trigger = transition["trigger"]
            unless object?(trigger) && %w[action signal].include?(trigger["type"])
              add.call("TRIGGER_INVALID", "#{t_path}/trigger", "Trigger must be an action or signal.")
              next
            end
            type = trigger["type"]
            reference = trigger[type == "action" ? "action_id" : "signal_id"]
            trigger_key = [source, type, reference]
            add.call("AMBIGUOUS_TRANSITION", "#{t_path}/trigger", "Only one transition may exist for a source state and trigger.") if triggers[trigger_key]
            triggers[trigger_key] = true
            if type == "action"
              action_surface = actions[reference] if reference.is_a?(String)
              if action_surface.nil?
                add.call("UNKNOWN_ACTION", "#{t_path}/trigger/action_id", "Transition references an unknown action.")
              elsif source.is_a?(String) && states[source] && !state_surfaces.fetch(source, {}).key?(action_surface)
                add.call("ACTION_NOT_PRESENTED_IN_SOURCE_STATE", "#{t_path}/trigger/action_id", "Action is not presented in the source state.")
              end
            end
          end
          if initial.is_a?(String) && states[initial]
            reachable = { initial => true }
            pending = [initial]
            until pending.empty?
              adjacency.fetch(pending.pop(), []).each do |target|
                unless reachable[target]
                  reachable[target] = true
                  pending << target
                end
              end
            end
            (states.keys - reachable.keys).each do |missing|
              add.call("UNREACHABLE_EXPERIENCE_STATE", "#{path}/states", "Experience state is unreachable: #{missing}.")
            end
          end
        end
        errors
      end

      def self.resolve_visual(surface, conventions)
        visual = { "density" => "comfortable" }
        layers = []
        unless conventions.nil?
          raise ArgumentError, "Project conventions must be a v1.0.0 object." unless object?(conventions) && conventions["schema_version"] == "1.0.0"
          layers << conventions.fetch("visual", {})
        end
        layers << surface.fetch("visual", {})
        layers.each do |layer|
          raise ArgumentError, "Visual conventions must be objects." unless object?(layer)
          raise ArgumentError, "Visual conventions contain unsupported keys." unless (layer.keys - VISUAL_KEYS).empty?
          layer.each do |key, value|
            allowed = { "density" => %w[comfortable compact spacious], "emphasis" => %w[primary secondary subtle] }
            raise ArgumentError, "Unsupported visual #{key}." if allowed.key?(key) && !allowed[key].include?(value)
            if key == "token_refs" && (!value.is_a?(Array) || value.any? { |item| !item.is_a?(String) || item.empty? } || value.uniq.length != value.length)
              raise ArgumentError, "token_refs must contain unique non-empty strings."
            end
            visual[key] = value
          end
        end
        visual
      end

      def self.render_elements(elements, flow, state_id, collections, field_values, media_sources, diagnostics, item = nil)
        available = Array(flow["transitions"]).select do |transition|
          transition["from_state_id"] == state_id && transition.dig("trigger", "type") == "action"
        end.map { |transition| transition.dig("trigger", "action_id") }
        elements.map do |element|
          id = element["id"]
          kind = element["kind"]
          label = element["label"] || element["description"] || ""
          item_value = item && item[id]
          case kind
          when "text"
            %(<span data-nx-element="#{escape(id)}">#{escape(item_value.nil? ? label : item_value)}</span>)
          when "group"
            children = render_elements(element.fetch("children", []), flow, state_id, collections, field_values, media_sources, diagnostics, item)
            %(<div class="nx-experience-group" data-nx-element="#{escape(id)}">#{children}</div>)
          when "field"
            field = element["field"]
            type = field["purpose"] == "search" ? "search" : "text"
            required = field["required"] ? " required" : ""
            value = item_value.nil? ? field_values.fetch(id, "") : item_value
            %(<label class="nx-experience-field" data-nx-element="#{escape(id)}"><span>#{escape(label)}</span><input type="#{type}" name="#{escape(id)}" data-nx-field="#{escape(id)}" value="#{escape(value)}" placeholder="#{escape(field["placeholder"])}"#{required}></label>)
          when "action"
            next unless available.include?(id)
            matches = Array(flow["transitions"]).select do |transition|
              transition["from_state_id"] == state_id && transition.dig("trigger", "type") == "action" && transition.dig("trigger", "action_id") == id
            end
            if matches.length != 1
              diagnostics << { code: "ACTION_TRANSITION_UNRESOLVED", element_id: id, message: "Action does not resolve to exactly one outgoing transition." }
              next
            end
            transition = matches.first
            item_attr = item.nil? ? "" : %( data-nx-item="#{escape(item)}")
            %(<button type="button" class="nx-btn nx-btn-primary" data-nx-action="#{escape(id)}" data-nx-transition="#{escape(transition["id"])}" data-nx-next-state="#{escape(transition["to_state_id"])}"#{item_attr}>#{escape(label)}</button>)
          when "collection"
            rows = collections.fetch(id, [])
            unless rows.is_a?(Array)
              diagnostics << { code: "COLLECTION_DATA_INVALID", element_id: id, message: "Collection data must be an array of records." }
              next ""
            end
            list = rows.each_with_index.map do |record, index|
              unless object?(record)
                diagnostics << { code: "COLLECTION_ITEM_INVALID", element_id: id, message: "Collection item at index #{index} must be an object." }
                next ""
              end
              rendered = render_elements(element.fetch("item_template", []), flow, state_id, collections, field_values, media_sources, diagnostics, record)
              %(<li data-nx-collection-item="#{escape(id)}">#{rendered}</li>)
            end.join
            %(<ul class="nx-experience-collection" data-nx-collection="#{escape(id)}" aria-label="#{escape(label)}">#{list}</ul>)
          when "media"
            media = element["media"] || {}
            source = item_value.is_a?(String) ? item_value : media_sources.fetch(id, "")
            alt = media["alternative_text"] || label
            if source.to_s.empty?
              diagnostics << { code: "MEDIA_SOURCE_MISSING", element_id: id, message: "No media source was supplied for this media element." }
              %(<span role="img" aria-label="#{escape(alt)}" data-nx-element="#{escape(id)}" data-nx-unresolved="media-source">#{escape(alt)}</span>)
            else
              %(<img src="#{escape(source)}" alt="#{escape(alt)}" data-nx-element="#{escape(id)}">)
            end
          when "separator"
            %(<hr data-nx-element="#{escape(id)}">)
          else
            diagnostics << { code: "UNSUPPORTED_ELEMENT_KIND", element_id: id, message: "Unsupported element kind: #{kind}." }
            ""
          end
        end.compact.join
      end

      def self.render(source, flow_id, current_state_id, project_conventions: nil, collections: {}, field_values: {}, media_sources: {})
        diagnostics = []
        begin
          artifact = parse(source)
        rescue ArgumentError => error
          return { valid: false, html: "", errors: [{ code: "EXPERIENCE_ARTIFACT_PARSE_ERROR", path: "", message: error.message }], diagnostics: diagnostics }
        end
        errors = validate(artifact)
        return { valid: false, html: "", errors: errors, diagnostics: diagnostics } unless errors.empty?
        unless [collections, field_values, media_sources].all? { |value| object?(value) }
          return { valid: false, html: "", errors: [{ code: "RENDER_OPTIONS_INVALID", path: "", message: "Collections, field values and media sources must be objects." }], diagnostics: diagnostics }
        end
        flow = artifact["flows"].find { |candidate| candidate["id"] == flow_id }
        return { valid: false, html: "", errors: [{ code: "FLOW_NOT_FOUND", path: "/flows", message: "Unknown flow: #{flow_id}." }], diagnostics: diagnostics } unless flow
        state = flow["states"].find { |candidate| candidate["id"] == current_state_id }
        return { valid: false, html: "", errors: [{ code: "STATE_NOT_FOUND", path: "/flows", message: "Unknown state: #{current_state_id}." }], diagnostics: diagnostics } unless state
        by_surface = artifact["surfaces"].to_h { |surface| [surface["id"], surface] }
        rendered = state["presentation"].map do |presentation|
          surface = by_surface.fetch(presentation["surface_id"])
          presentation_state = surface["states"].find { |candidate| candidate["id"] == presentation["presentation_state_id"] }
          visual = resolve_visual(surface, project_conventions)
          if %w[dialog overlay].include?(surface["role"])
            diagnostics << { code: "SURFACE_INTERACTION_UNSUPPORTED", element_id: surface["id"], message: "Dialog and overlay behavior must be supplied by the host framework." }
          end
          regions = surface["regions"].map do |region|
            layout = region["layout"] || {}
            if layout["mode"] == "overlay"
              diagnostics << { code: "LAYOUT_MODE_UNSUPPORTED", element_id: region["id"], message: "Overlay layout requires host-specific positioning behavior." }
            end
            if layout["responsive"] == "collapse-secondary"
              diagnostics << { code: "RESPONSIVE_RULE_UNSUPPORTED", element_id: region["id"], message: "collapse-secondary requires an explicit secondary-region contract." }
            end
            tag = REGION_TAGS.fetch(region["role"])
            toolbar = region["role"] == "toolbar" ? ' role="toolbar"' : ""
            content = render_elements(region["elements"], flow, current_state_id, collections, field_values, media_sources, diagnostics)
            %(<#{tag} class="nx-experience-region" data-nx-region="#{escape(region["id"])}" data-nx-region-role="#{escape(region["role"])}" data-nx-layout="#{escape(layout["mode"])}" data-nx-responsive="#{escape(layout["responsive"])}"#{toolbar}>#{content}</#{tag}>)
          end.join
          kind = presentation_state["kind"]
          description = presentation_state["description"]
          notice = description && kind != "ready" ? %(<p class="nx-experience-state-description" role="#{kind == "error" ? "alert" : "status"}">#{escape(description)}</p>) : ""
          density = visual["density"] ? %( data-nx-density="#{escape(visual["density"])}") : ""
          emphasis = visual["emphasis"] ? %( data-nx-emphasis="#{escape(visual["emphasis"])}") : ""
          tokens = visual["token_refs"] && !visual["token_refs"].empty? ? %( data-nx-token-refs="#{escape(visual["token_refs"].join(" "))}") : ""
          busy = kind == "loading" ? ' aria-busy="true"' : ""
          %(<section class="nx-experience-surface" aria-label="#{escape(surface["name"])}" data-nx-surface="#{escape(surface["id"])}" data-nx-surface-role="#{escape(surface["role"])}" data-nx-presentation-state="#{escape(presentation_state["id"])}" data-nx-state-kind="#{escape(kind)}"#{density}#{emphasis}#{tokens}#{busy}>#{notice}#{regions}</section>)
        end.join
        html = %(<div class="nx-experience" data-nx-experience="#{escape(artifact["id"])}" data-nx-flow="#{escape(flow_id)}" data-nx-state="#{escape(current_state_id)}">#{rendered}</div>)
        { valid: true, html: html, errors: [], diagnostics: diagnostics }
      rescue ArgumentError => error
        { valid: false, html: "", errors: [{ code: "VISUAL_CONVENTIONS_INVALID", path: "/visual", message: error.message }], diagnostics: diagnostics }
      end
    end
  end
end
