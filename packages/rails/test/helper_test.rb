require "minitest/autorun"
require "action_view"
require "json"
require "noctilux/rails"

class NoctiluxRailsHelperTest < Minitest::Test
  def setup
    @view = ActionView::Base.empty
    @view.extend(Noctilux::Rails::Helper)
  end

  def conformance
    JSON.parse(File.read(File.expand_path("../../../tests/conformance/adapter-contract.json", __dir__)))
  end

  def test_shared_asset_conformance_contract
    assets = conformance.fetch("assets")
    html = @view.noctilux_assets(
      css_path: assets.fetch("css").delete_suffix(".css"),
      js_path: assets.fetch("javascript").delete_suffix(".js"),
      include_js: assets.fetch("javascript_deferred")
    )
    assert_includes html, assets.fetch("css")
    assert_includes html, assets.fetch("javascript")
    assert_match(/defer/, html)

    recipes = @view.noctilux_recipe_assets(path: assets.fetch("recipes").delete_suffix(".css"))
    assert_includes recipes, assets.fetch("recipes")
    assert assets.fetch("recipes_opt_in")
  end

  def test_base_assets_include_shared_stylesheet_and_deferred_runtime
    html = @view.noctilux_assets
    assert_includes html, "noctilux/noctilux.css"
    assert_includes html, "noctilux/noctilux.iife.js"
    assert_match(/defer/, html)
  end

  def test_javascript_can_be_omitted
    html = @view.noctilux_assets(include_js: false)
    assert_includes html, "noctilux/noctilux.css"
    refute_includes html, "<script"
  end

  def test_asset_paths_can_be_overridden
    html = @view.noctilux_assets(
      css_path: "vendor/noctilux/base",
      js_path: "vendor/noctilux/runtime"
    )
    assert_includes html, "vendor/noctilux/base.css"
    assert_includes html, "vendor/noctilux/runtime.js"
  end

  def test_recipe_stylesheet_is_separate_and_opt_in
    base = @view.noctilux_assets
    recipes = @view.noctilux_recipe_assets
    refute_includes base, "ui-recipes.css"
    assert_includes recipes, "noctilux/patterns/ui-recipes.css"
  end

  def test_recipe_path_can_be_overridden
    html = @view.noctilux_recipe_assets(path: "vendor/noctilux/recipes")
    assert_includes html, "vendor/noctilux/recipes.css"
  end
end
