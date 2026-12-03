defmodule Noctilux.MixProject do
  use Mix.Project

  def project do
    [
      app: :noctilux,
      version: "0.1.0",
      elixir: "~> 1.15",
      description: "Thin Phoenix LiveView integration for the Noctilux composition engine.",
      deps: [{:phoenix_live_view, "~> 1.0"}, {:phoenix_html, "~> 4.1"}, {:jason, "~> 1.4"}],
      package: [files: ~w(lib assets mix.exs README.md), licenses: ["MIT"], links: %{}]
    ]
  end

  def application, do: [extra_applications: [:logger]]
end
