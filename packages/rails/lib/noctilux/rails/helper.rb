module Noctilux
  module Rails
    module Helper
      # Include the shared Noctilux assets in a Rails layout.
      #
      # Asset paths are relative to the application's configured asset pipeline.
      # UI Recipes are intentionally excluded and can be loaded separately.
      def noctilux_assets(css_path: "noctilux/noctilux",
                         js_path: "noctilux/noctilux.iife",
                         include_js: true)
        tags = [stylesheet_link_tag(css_path)]
        tags << javascript_include_tag(js_path, defer: true) if include_js

        safe_join(tags, "\n")
      end

      # Render one Experience Artifact state. The host app owns all behavior.
      def noctilux_experience(artifact, flow_id:, current_state_id:,
                              project_conventions: nil, collections: {},
                              field_values: {}, media_sources: {})
        result = ExperienceRenderer.render(
          artifact, flow_id, current_state_id,
          project_conventions: project_conventions,
          collections: collections,
          field_values: field_values,
          media_sources: media_sources
        )
        markup = if result[:valid]
                   result[:html]
                 else
                   message = result[:errors].map { |error| error[:message] }.join("; ")
                   %(<div class="nx-experience-error" role="alert">#{ERB::Util.html_escape(message)}</div>)
                 end
        markup.html_safe
      end

      # Load the optional UI Recipes stylesheet on pages that use a recipe.
      def noctilux_recipe_assets(path: "noctilux/patterns/ui-recipes")
        stylesheet_link_tag(path)
      end
    end
  end
end
