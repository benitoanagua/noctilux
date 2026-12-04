defmodule Noctilux.ExperienceTest do
  use ExUnit.Case, async: true

  alias Noctilux.Experience

  @artifact_path Path.expand("../../../../examples/experience/product-management.json", __DIR__)
  @conventions_path Path.expand("../../../../examples/project/noctilux.conventions.json", __DIR__)
  @artifact @artifact_path |> File.read!() |> Jason.decode!()
  @conventions @conventions_path |> File.read!() |> Jason.decode!()

  defp render(state \\ "browsing", opts \\ []) do
    Experience.render(@artifact, "inspect-product", state, Keyword.put(opts, :project_conventions, @conventions))
  end

  test "renders only surfaces presented by the selected state" do
    result = render("browsing", collections: %{"product-results" => [%{"product-name" => "Desk lamp"}]})
    assert result.valid, inspect(result.errors)
    assert result.html =~ ~s(data-nx-experience="product-management")
    assert result.html =~ ~s(data-nx-surface="product-list")
    refute result.html =~ ~s(data-nx-surface="product-detail")
    assert result.html =~ "Desk lamp"
  end

  test "renders only actions with outgoing transitions" do
    result = render("browsing", collections: %{"product-results" => [%{"product-name" => "Desk lamp"}]})
    assert result.html =~ ~s(data-nx-action="open-product")
    refute result.html =~ ~s(data-nx-action="retry-products")
    assert result.html =~ ~s(data-nx-next-state="viewing-product")
    assert result.html =~ "data-nx-item="
  end

  test "error state exposes retry action" do
    result = render("load-failed")
    assert result.valid, inspect(result.errors)
    assert result.html =~ ~s(data-nx-action="retry-products")
    refute result.html =~ ~s(data-nx-action="open-product")
    assert result.html =~ ~s(role="alert")
  end

  test "host-provided values are escaped" do
    result = render("browsing", field_values: %{"product-search" => ~s|" onfocus="alert(1)|})
    assert result.html =~ "&quot; onfocus=&quot;alert(1)"
    refute result.html =~ ~s(value="" onfocus=)
  end

  test "missing media and invalid collection rows are diagnosed" do
    surface = Enum.at(@artifact["surfaces"], 0)
    region = Enum.at(surface["regions"], 1)
    elements = region["elements"] ++ [%{"id" => "product-preview", "kind" => "media", "media" => %{"purpose" => "preview", "alternative_text" => "Product preview"}}]
    artifact = put_in(@artifact, ["surfaces", Access.at(0), "regions", Access.at(1), "elements"], elements)
    result = Experience.render(artifact, "inspect-product", "browsing", collections: %{"product-results" => [nil]})
    assert result.valid, inspect(result.errors)
    codes = Enum.map(result.diagnostics, & &1.code)
    assert "MEDIA_SOURCE_MISSING" in codes
    assert "COLLECTION_ITEM_INVALID" in codes
  end

  test "invalid state and schema version are rejected" do
    refute render("missing-state").valid
    invalid = Map.put(@artifact, "schema_version", "9.9.9")
    result = Experience.render(invalid, "inspect-product", "browsing")
    refute result.valid
    assert Enum.any?(result.errors, &(&1.code == "SCHEMA_VERSION_UNSUPPORTED"))
  end
  test "shared conformance contract" do
    contract = Path.expand("../../../../tests/conformance/adapter-contract.json", __DIR__) |> File.read!() |> Jason.decode!() |> Map.fetch!("experience")
    browsing = contract["browsing"]
    result = render(browsing["state_id"], collections: %{"product-results" => [%{"product-name" => "Desk lamp"}]})
    assert result.html =~ ~s(data-nx-surface="#{browsing["visible_surface"]}")
    refute result.html =~ ~s(data-nx-surface="#{browsing["hidden_surface"]}")
    assert result.html =~ ~s(data-nx-action="#{browsing["available_action"]}")
    refute result.html =~ ~s(data-nx-action="#{browsing["unavailable_action"]}")
    assert result.html =~ ~s(data-nx-next-state="#{browsing["next_state"]}")
    error = contract["error"]
    error_result = render(error["state_id"])
    assert error_result.html =~ ~s(data-nx-action="#{error["available_action"]}")
    refute error_result.html =~ ~s(data-nx-action="#{error["unavailable_action"]}")
    assert error_result.html =~ ~s(role="#{error["alert_role"]}")
    escaped = contract["escaped_field"]
    escaped_result = render("browsing", field_values: %{escaped["field_id"] => escaped["input"]})
    assert escaped_result.html =~ escaped["escaped_fragment"]
    refute escaped_result.html =~ escaped["unsafe_fragment"]
    invalid = contract["invalid_state"]
    invalid_result = render(invalid["state_id"])
    refute invalid_result.valid
    assert hd(invalid_result.errors).code == invalid["error_code"]
  end
end
