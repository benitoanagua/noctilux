# noctilux (Phoenix)
Componentes HEEx sobre Noctilux: `button`, `badge`, `icon`, `avatar`, `status_toggle`, `progress`, `page_header`, `stat_card`, `empty_state`, `modal`. Sin gettext ni rutas. El modal requiere `aria_labelledby` para asociar su título accesible. Instalación en `docs/INTEGRATION.md#phoenix-liveview`.


## Experience Artifact renderer

The `Noctilux.Experience` module materializes Experience Artifact v0.2.0 on the server:

```elixir
Noctilux.Experience.to_html(artifact, "inspect-product", socket.assigns.current_state_id,
  project_conventions: conventions,
  collections: %{"product-results" => products},
  field_values: %{"product-search" => query}
)
```

`render/4` returns `valid`, `html`, `errors` and `diagnostics`. It renders only surfaces presented by the selected state and actions with declared outgoing transitions. Collection records, field values and media URLs come from the host application.

Phoenix LiveView remains responsible for state lifecycle, event handling, data loading, authorization, domain validation and persistence. The renderer does not execute actions or invent fallback transitions. Unsupported overlay behavior and missing media are returned as diagnostics.
