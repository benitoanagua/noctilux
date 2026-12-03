defmodule Noctilux.Components do
  @moduledoc """
  Primitivas HEEx para componer interfaces con el motor Noctilux. Sin
  dependencias del proyecto anfitrión (ni gettext, ni rutas, ni scopes).

  Las funciones emiten semántica HTML y clases `nx-*`; la aplicación conserva
  la composición final, los datos y las decisiones de dominio. Los atributos
  tipados solo exponen variaciones con soporte en el contrato visual.
  """
  use Phoenix.Component
  alias Phoenix.LiveView.JS

  # ── Átomos ─────────────────────────────────────────────

  @doc "Botón o enlace (si recibe href/navigate/patch)."
  attr :variant, :string, values: ~w(primary secondary ghost danger success warning), default: "primary"
  attr :size, :string, values: ~w(xs sm md lg), default: "md"
  attr :full, :boolean, default: false
  attr :class, :any, default: nil
  attr :rest, :global, include: ~w(href navigate patch method download name value disabled type form)
  slot :inner_block, required: true

  def button(assigns) do
    assigns = assign(assigns, :classes, [
      "nx-btn",
      "nx-btn-#{assigns.variant}",
      assigns.size != "md" && "nx-btn-#{assigns.size}",
      assigns.full && "nx-btn-full",
      assigns.class
    ])

    ~H"""
    <.link :if={@rest[:href] || @rest[:navigate] || @rest[:patch]} class={@classes} {@rest}>
      {render_slot(@inner_block)}
    </.link>
    <button :if={!(@rest[:href] || @rest[:navigate] || @rest[:patch])} class={@classes} {@rest}>
      {render_slot(@inner_block)}
    </button>
    """
  end

  @doc "Etiqueta de estado."
  attr :variant, :string,
    values: ~w(success info error warning muted neutral primary pending),
    default: "neutral"

  attr :size, :string, values: ~w(md sm xs micro stat), default: "md"
  attr :class, :any, default: nil
  slot :inner_block, required: true

  def badge(assigns) do
    assigns =
      assigns
      |> assign(:variant_class, badge_variant(assigns.variant))
      |> assign(:size_class, badge_size(assigns.size))

    ~H"""
    <span class={["nx-badge", @variant_class, @size_class, @class]}>{render_slot(@inner_block)}</span>
    """
  end

  defp badge_variant("neutral"), do: "nx-badge-muted"
  defp badge_variant(v), do: "nx-badge-#{v}"
  defp badge_size("md"), do: nil
  defp badge_size("stat"), do: "nx-badge-stat"
  defp badge_size(s), do: "nx-badge-#{s}"

  @doc "Icono Lucide (requiere el hook `LucideIcons` en un ancestro)."
  attr :name, :string, required: true
  attr :class, :any, default: "nx-icon-standard"

  def icon(assigns) do
    ~H"""
    <span class="nx-icon-wrapper" phx-no-format><i data-lucide={@name} class={@class}></i></span>
    """
  end

  @doc "Avatar con icono y punto de estado opcional."
  attr :icon, :string, default: "user"
  attr :status, :string, values: [nil, "online", "busy", "away"], default: nil
  attr :size, :string, values: ~w(sm md), default: "md"

  def avatar(assigns) do
    ~H"""
    <div class={if(@size == "sm", do: "nx-avatar-sm", else: "nx-avatar")}>
      <i data-lucide={@icon}></i>
      <div :if={@status} class={["nx-status-glow", "nx-#{@status}"]}></div>
    </div>
    """
  end

  @doc "Interruptor ON/OFF compacto."
  attr :id, :string, required: true
  attr :value, :boolean, required: true
  attr :on_click, :string, required: true
  attr :variant, :string, values: ~w(accent error), default: "accent"
  attr :on_label, :string, default: "ON"
  attr :off_label, :string, default: "OFF"

  def status_toggle(assigns) do
    ~H"""
    <button
      type="button"
      phx-click={@on_click}
      phx-value-id={@id}
      aria-pressed={to_string(@value)}
      class={["nx-toggle", @variant == "error" && "nx-toggle-error", @value && "nx-active"]}
    >
      <div class="nx-toggle-dot"></div>
      <span class="nx-toggle-label">{if @value, do: @on_label, else: @off_label}</span>
    </button>
    """
  end

  @doc "Barra de progreso. El ancho viaja como variable CSS, no como estilo."
  attr :value, :integer, required: true
  attr :total, :integer, default: 100
  attr :variant, :string, values: ~w(default done success sending info failed danger warning), default: "default"
  attr :glow, :boolean, default: false
  attr :class, :any, default: nil

  def progress(assigns) do
    percent =
      case assigns.total || 0 do
        0 -> 0
        total when total > 0 -> max(0, min(100, round((assigns.value || 0) / total * 100)))
        _ -> 0
      end

    assigns = assign(assigns, :percent, percent)

    ~H"""
    <div class={["nx-progress-bg", @class]} role="progressbar" aria-valuenow={@percent} aria-valuemin="0" aria-valuemax="100">
      <div class={["nx-progress-fill", "nx-#{@variant}", @glow && "nx-glow"]} style={"--nx-progress: #{@percent}%"}></div>
    </div>
    """
  end

  # ── Moléculas ──────────────────────────────────────────

  @doc "Encabezado de sección con acciones."
  attr :title, :string, default: nil
  attr :subtitle, :string, default: nil
  attr :class, :any, default: nil
  slot :actions
  slot :inner_block

  def page_header(assigns) do
    ~H"""
    <header class={["nx-section-header", @class]}>
      <div class="nx-section-title">
        <span :if={@subtitle} class="nx-section-subtitle">{@subtitle}</span>
        <h2>{if @inner_block != [], do: render_slot(@inner_block), else: @title}</h2>
      </div>
      <div :if={@actions != []} class="nx-header-actions">{render_slot(@actions)}</div>
    </header>
    """
  end

  @doc "Tarjeta de métrica (bento)."
  attr :label, :string, required: true
  attr :value, :any, required: true
  attr :icon, :string, required: true
  attr :tone, :string, values: ~w(teal error blue purple sky yellow cyan pink indigo), default: "teal"

  def stat_card(assigns) do
    ~H"""
    <div class={["nx-bc-stat-card", "nx-bento-#{@tone}"]}>
      <div class="nx-bento-icon"><.icon name={@icon} /></div>
      <div class="nx-bento-content">
        <span class="nx-bento-label">{@label}</span>
        <span class="nx-bento-value">{@value}</span>
      </div>
      <div class="nx-bento-glow-blob"></div>
    </div>
    """
  end

  @doc "Estado vacío con icono decorativo."
  attr :title, :string, required: true
  attr :description, :string, default: nil
  attr :icon, :string, default: "inbox"
  attr :class, :any, default: nil
  slot :inner_block
  slot :action

  def empty_state(assigns) do
    ~H"""
    <div class={["nx-empty-state", @class]}>
      <div class="nx-empty-state-content">
        <h3>{@title}</h3>
        <p :if={@description}>{@description}</p>
        <div :if={@inner_block != []}>{render_slot(@inner_block)}</div>
        <div :if={@action != []} class="nx-empty-state-actions">{render_slot(@action)}</div>
      </div>
      <div class="nx-empty-state-icon-decorative"><i data-lucide={@icon}></i></div>
    </div>
    """
  end

  # ── Organismos ─────────────────────────────────────────

  @doc """
  Modal accesible (focus trap, ESC, click-away). Requiere un nombre accesible
  mediante `aria_labelledby`.

      <h2 id="confirm-title">Confirmar</h2>
      <.modal id="confirm" aria_labelledby="confirm-title" show on_cancel={JS.patch(~p"/items")}>…</.modal>
  """
  attr :id, :string, required: true
  attr :aria_labelledby, :string, required: true
  attr :aria_describedby, :string, default: nil
  attr :show, :boolean, default: false
  attr :size, :string, values: ~w(xs sm md lg xl), default: "md"
  attr :on_cancel, JS, default: %JS{}
  slot :inner_block, required: true

  def modal(assigns) do
    ~H"""
    <div
      id={@id}
      phx-mounted={@show && show_modal(@id)}
      phx-remove={hide_modal(@id)}
      data-cancel={JS.exec(@on_cancel, "phx-remove")}
      class="nx-modal-root nx-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby={@aria_labelledby}
      aria-describedby={@aria_describedby}
    >
      <div id={"#{@id}-bg"} class="nx-modal-backdrop" aria-hidden="true" />
      <div class="nx-modal-wrapper">
        <div class={["nx-modal-container", "nx-modal-#{@size}"]}>
          <.focus_wrap
            id={"#{@id}-container"}
            phx-window-keydown={JS.exec("data-cancel", to: "##{@id}")}
            phx-key="escape"
            phx-click-away={JS.exec("data-cancel", to: "##{@id}")}
            class="nx-modal-content-wrapper"
          >
            <div id={"#{@id}-content"} class="nx-modal-inner-content">{render_slot(@inner_block)}</div>
          </.focus_wrap>
        </div>
      </div>
    </div>
    """
  end

  def show_modal(js \\ %JS{}, id) when is_binary(id) do
    js
    |> JS.remove_class("nx-hidden", to: "##{id}")
    |> JS.show(to: "##{id}-bg")
    |> JS.focus_first(to: "##{id}-content")
  end

  def hide_modal(js \\ %JS{}, id) do
    js
    |> JS.hide(to: "##{id}-bg")
    |> JS.add_class("nx-hidden", to: "##{id}")
    |> JS.pop_focus()
  end
end
