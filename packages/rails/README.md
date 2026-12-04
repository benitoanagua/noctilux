# Noctilux Rails

A thin Ruby on Rails integration for the Noctilux composition engine. It provides Rails view helpers for loading the shared CSS/JavaScript assets and optional UI Recipes.

The adapter does not introduce Rails components, view components, models, controllers, routes, business rules or a parallel composition API. Rails applications keep ownership of markup, workflows, data, validation, permissions and domain behavior.

## Requirements

- Ruby 3.1+
- Rails 7.1 through 8.x

## Install

Add the gem to your application's Gemfile:

```ruby
gem "noctilux-rails", path: "/path/to/noctilux/packages/rails"
```

Then install it:

```sh
bundle install
```

Build Noctilux's shared assets from the repository root:

```sh
cd packages/core
npm install
npm run build
cd ../..
```

Copy the generated assets into the Rails application's asset paths. The following layout works with the conventional Rails asset pipeline / Propshaft paths:

```sh
mkdir -p /path/to/rails-app/app/assets/stylesheets/noctilux
mkdir -p /path/to/rails-app/app/assets/javascripts/noctilux
cp packages/core/dist/noctilux.css /path/to/rails-app/app/assets/stylesheets/noctilux/
cp packages/core/dist/noctilux.iife.js /path/to/rails-app/app/assets/javascripts/noctilux/
```

Recipes are optional. Copy them only when the application uses one:

```sh
mkdir -p /path/to/rails-app/app/assets/stylesheets/noctilux/patterns
cp packages/core/dist/patterns/ui-recipes.css /path/to/rails-app/app/assets/stylesheets/noctilux/patterns/
```

## Use in a layout

The engine automatically makes its view helpers available to Action View:

```erb
<!doctype html>
<html lang="en">
  <head>
    <%= noctilux_assets %>
  </head>
  <body class="nx-root">
    <%= yield %>
  </body>
</html>
```

The helper emits the shared stylesheet and deferred IIFE runtime. UI Recipes are never loaded implicitly:

```erb
<head>
  <%= noctilux_assets %>
  <%= noctilux_recipe_assets %>
</head>
```

## Render an Experience Artifact

Render one flow state from a parsed artifact or JSON string:

```erb
<%= noctilux_experience(
  @experience,
  flow_id: "inspect-product",
  current_state_id: @current_state_id,
  project_conventions: @project_conventions,
  collections: { "product-results" => @products },
  field_values: { "product-search" => params[:q] }
) %>
```

The helper delegates to `Noctilux::Rails::ExperienceRenderer.render`, which returns `valid`, `html`, `errors` and `diagnostics`. Only surfaces presented by the selected state and actions with declared outgoing transitions are rendered. Collection-item actions include their host record in escaped `data-nx-item` JSON. Missing media, invalid rows and unsupported overlay semantics are diagnostics.

Rails applications own action execution, state lifecycle, data loading, validation, authorization and persistence. The renderer does not execute actions or invent fallback transitions.

## Configuration

Override asset paths or omit the runtime per layout:

```erb
<%= noctilux_assets(
  css_path: "vendor/noctilux/base",
  js_path: "vendor/noctilux/runtime",
  include_js: false
) %>
<%= noctilux_recipe_assets(path: "vendor/noctilux/recipes") %>
```

Paths are resolved by Rails' own `stylesheet_link_tag` and `javascript_include_tag`, leaving the application's asset pipeline, digesting and deployment configuration in control.

## Boundaries

- Noctilux supplies shared visual constraints, behavior and optional composition recipes.
- Rails views and application code own final markup composition.
- Application code owns routes, models, validation, authorization, fetching, persistence and events.
- Add `nx-root` to the body or a chosen root container to activate the shared baseline.
- Recipes remain opt-in and can be adapted or replaced by the consuming application.

## Tests

```sh
bundle install
bundle exec rake test
```
