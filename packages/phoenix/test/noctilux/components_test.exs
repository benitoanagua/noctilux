defmodule Noctilux.ComponentsTest do
  use ExUnit.Case, async: true

  import Phoenix.LiveViewTest, only: [render_component: 2]
  alias Noctilux.Components

  test "progress exposes an accessible value and clamps above the total" do
    html = render_component(&Components.progress/1, %{value: 150, total: 100})

    assert html =~ ~s(role="progressbar")
    assert html =~ ~s(aria-valuenow="100")
    assert html =~ ~s(aria-valuemin="0")
    assert html =~ ~s(aria-valuemax="100")
    assert html =~ ~s(style="--nx-progress: 100%")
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

    assert html =~ ~s(role="dialog")
    assert html =~ ~s(aria-modal="true")
    assert html =~ ~s(aria-labelledby="confirm-title")
    assert html =~ ~s(aria-describedby="confirm-description")
    assert html =~ "Confirm this action"
    assert html =~ "confirm-container"
  end
end
