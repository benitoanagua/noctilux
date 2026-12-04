defmodule Noctilux.ComponentsTest do
  use ExUnit.Case, async: true

  import Phoenix.LiveViewTest, only: [render_component: 2]
  alias Noctilux.Components

  @contract_path Path.expand("../../../../tests/conformance/adapter-contract.json", __DIR__)
  @contract @contract_path |> File.read!() |> Jason.decode!()

  test "shared component contract is represented in the common fixture" do
    components = @contract["components"]
    assert components["button"]["base_class"] == "nx-btn"
    assert components["button"]["primary_class"] == "nx-btn-primary"
    assert components["badge"]["neutral_class"] == "nx-badge-muted"
    assert components["progress"]["role"] == "progressbar"
    assert components["modal"]["role"] == "dialog"
    assert components["modal"]["aria_modal"] == "true"
  end

  test "progress exposes an accessible value and clamps above the total" do
    html = render_component(&Components.progress/1, %{value: 150, total: 100})
    progress = @contract["components"]["progress"]
    assert html =~ ~s(role="#{progress["role"]}")
    assert html =~ ~s(aria-valuenow="#{progress["maximum"]}")
    assert html =~ ~s(aria-valuemin="#{progress["minimum"]}")
    assert html =~ ~s(aria-valuemax="#{progress["maximum"]}")
    assert html =~ "nx-progress-fill"
  end

  test "progress clamps negative values and handles a zero total" do
    negative = render_component(&Components.progress/1, %{value: -10, total: 100})
    zero_total = render_component(&Components.progress/1, %{value: 10, total: 0})
    assert negative =~ ~s(aria-valuenow="0")
    assert zero_total =~ ~s(aria-valuenow="0")
  end

  test "avatar emits the requested size and status semantics" do
    html = render_component(&Components.avatar/1, %{icon: "user", status: "away", size: "sm"})
    assert html =~ "nx-avatar-sm"
    assert html =~ "nx-status-glow"
    assert html =~ "nx-away"
    assert html =~ ~s(data-lucide="user")
  end

  test "modal exposes its accessible name and description" do
    html =
      render_component(&Components.modal/1, %{
        id: "confirm",
        aria_labelledby: "confirm-title",
        aria_describedby: "confirm-description",
        show: true,
        inner_block: [%{inner_block: fn _, _ -> "Confirm this action" end}]
      })
    modal = @contract["components"]["modal"]
    assert html =~ ~s(role="#{modal["role"]}")
    assert html =~ ~s(aria-modal="#{modal["aria_modal"]}")
    assert html =~ ~s(aria-labelledby="confirm-title")
    assert html =~ ~s(aria-describedby="confirm-description")
    assert html =~ "Confirm this action"
    assert html =~ "confirm-container"
  end
end
