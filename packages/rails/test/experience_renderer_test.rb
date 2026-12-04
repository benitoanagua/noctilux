require "minitest/autorun"
require "json"
require "noctilux/rails"

class NoctiluxRailsExperienceRendererTest < Minitest::Test
  def artifact
    JSON.parse(File.read(File.expand_path("../../../examples/experience/product-management.json", __dir__)))
  end

  def conventions
    JSON.parse(File.read(File.expand_path("../../../examples/project/noctilux.conventions.json", __dir__)))
  end

  def render(state = "browsing", **options)
    Noctilux::Rails::ExperienceRenderer.render(
      artifact, "inspect-product", state,
      project_conventions: conventions, **options
    )
  end

  def test_renders_only_surfaces_presented_by_current_state
    result = render(collections: { "product-results" => [{ "product-name" => "Desk lamp" }] })
    assert result[:valid], result[:errors].inspect
    assert_includes result[:html], 'data-nx-experience="product-management"'
    assert_includes result[:html], 'data-nx-surface="product-list"'
    refute_includes result[:html], 'data-nx-surface="product-detail"'
    assert_includes result[:html], "Desk lamp"
  end

  def test_only_actions_with_declared_outgoing_transitions_are_rendered
    result = render(collections: { "product-results" => [{ "product-name" => "Desk lamp" }] })
    assert_includes result[:html], 'data-nx-action="open-product"'
    refute_includes result[:html], 'data-nx-action="retry-products"'
    assert_includes result[:html], 'data-nx-next-state="viewing-product"'
    assert_includes result[:html], "data-nx-item="
  end

  def test_error_state_exposes_retry_action
    result = render("load-failed")
    assert result[:valid], result[:errors].inspect
    assert_includes result[:html], 'data-nx-action="retry-products"'
    refute_includes result[:html], 'data-nx-action="open-product"'
    assert_includes result[:html], 'role="alert"'
  end

  def test_host_values_are_escaped
    result = render(field_values: { "product-search" => '" onfocus="alert(1)' })
    assert_includes result[:html], '&quot; onfocus=&quot;alert(1)'
    refute_includes result[:html], 'value="" onfocus='
  end

  def test_missing_media_and_invalid_collection_rows_are_diagnosed
    source = artifact
    source["surfaces"][0]["regions"][1]["elements"] << {
      "id" => "product-preview", "kind" => "media",
      "media" => { "purpose" => "preview", "alternative_text" => "Product preview" }
    }
    result = Noctilux::Rails::ExperienceRenderer.render(
      source, "inspect-product", "browsing",
      collections: { "product-results" => [nil] }
    )
    assert result[:valid], result[:errors].inspect
    codes = result[:diagnostics].map { |item| item[:code] }
    assert_includes codes, "MEDIA_SOURCE_MISSING"
    assert_includes codes, "COLLECTION_ITEM_INVALID"
  end

  def test_invalid_state_is_rejected
    result = render("missing-state")
    refute result[:valid]
    assert_equal "STATE_NOT_FOUND", result[:errors].first[:code]
  end

  def test_unsupported_schema_version_is_rejected
    source = artifact
    source["schema_version"] = "9.9.9"
    result = Noctilux::Rails::ExperienceRenderer.render(source, "inspect-product", "browsing")
    refute result[:valid]
    assert_includes result[:errors].map { |item| item[:code] }, "SCHEMA_VERSION_UNSUPPORTED"
  end
end

  def test_shared_conformance_contract
    contract = JSON.parse(File.read(File.expand_path("../../../tests/conformance/adapter-contract.json", __dir__)))["experience"]
    browsing = contract["browsing"]
    result = render(browsing["state_id"], collections: { "product-results" => [{ "product-name" => "Desk lamp" }] })
    assert_includes result[:html], %Q(data-nx-surface="#{browsing["visible_surface"]}")
    refute_includes result[:html], %Q(data-nx-surface="#{browsing["hidden_surface"]}")
    assert_includes result[:html], %Q(data-nx-action="#{browsing["available_action"]}")
    refute_includes result[:html], %Q(data-nx-action="#{browsing["unavailable_action"]}")
    assert_includes result[:html], %Q(data-nx-next-state="#{browsing["next_state"]}")
    error = contract["error"]
    error_result = render(error["state_id"])
    assert_includes error_result[:html], %Q(data-nx-action="#{error["available_action"]}")
    refute_includes error_result[:html], %Q(data-nx-action="#{error["unavailable_action"]}")
    assert_includes error_result[:html], %Q(role="#{error["alert_role"]}")
    escaped = contract["escaped_field"]
    escaped_result = render(field_values: { escaped["field_id"] => escaped["input"] })
    assert_includes escaped_result[:html], escaped["escaped_fragment"]
    refute_includes escaped_result[:html], escaped["unsafe_fragment"]
    invalid = contract["invalid_state"]
    invalid_result = render(invalid["state_id"])
    refute invalid_result[:valid]
    assert_equal invalid["error_code"], invalid_result[:errors].first[:code]
  end
