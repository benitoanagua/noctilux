# Noctilux Django

Django integration for the Noctilux composition engine. It provides template tags for shared assets and a server-side renderer for Experience Artifact v0.2.0.

The renderer materializes the declared presentation for one flow state. It does not execute actions, change the current state, fetch data, persist values, enforce permissions or apply domain validation. Those responsibilities remain with the Django application.

## Install

From the Noctilux repository:

```sh
python -m pip install ./packages/django
```

Build the shared assets from `packages/core`:

```sh
cd packages/core
npm install
npm run build
cd ../..
```

Copy the generated distribution into the Django project's static files directory:

```sh
mkdir -p /path/to/project/static/noctilux
cp -R packages/core/dist/. /path/to/project/static/noctilux/
```

Add `noctilux_django` to `INSTALLED_APPS` and load assets in the shared layout:

```django
{% load noctilux %}
<head>{% noctilux_assets %}</head>
<body class="nx-root">{% block content %}{% endblock %}</body>
```

Recipes remain opt-in with `{% noctilux_recipe_assets %}`.

## Render an Experience Artifact

Load an artifact and host-owned data in the view, then pass them to the template. The artifact may be a parsed Python dictionary or a JSON string.

```python
# views.py
import json
from pathlib import Path
from django.shortcuts import render

def products(request):
    artifact = json.loads(Path("experiences/product-management.json").read_text())
    return render(request, "products.html", {
        "experience": artifact,
        "flow_id": "inspect-product",
        "current_state_id": "browsing",
        "collections": {"product-results": [{"product-name": "Desk lamp"}]},
        "field_values": {"product-search": request.GET.get("q", "")},
        "project_conventions": json.loads(Path("noctilux.conventions.json").read_text()),
    })
```

```django
{% load noctilux %}
{% noctilux_experience experience flow_id current_state_id project_conventions collections field_values %}
```

The tag accepts these positional values:

1. `artifact`: parsed artifact object or JSON string
2. `flow_id` and `current_state_id`: the state owned by the application
3. `project_conventions` (optional): validated v1.0.0 project conventions document
4. `collections` (optional): mapping of collection element IDs to lists of records
5. `field_values` (optional): mapping of field element IDs to current values
6. `media_sources` (optional): mapping of media element IDs to trusted source URLs

The optional arguments may be omitted when the page does not need project conventions or host-provided field, collection or media data. The renderer escapes authored text, host-provided values and URLs before returning HTML.

For programmatic rendering, use `from noctilux_django import render_experience`. It returns `{valid, html, errors, diagnostics}`; invalid artifacts or state references return errors and no rendered HTML.

## Materialization semantics

- Only surfaces presented by the selected flow state are rendered.
- Only actions with one declared outgoing transition from that state are rendered. Action buttons expose `data-nx-action`, `data-nx-transition` and `data-nx-next-state`; the host must handle the event and update state.
- Field values, collection records and media URLs are supplied by the host application.
- Collection item actions include their record as escaped JSON in `data-nx-item`.
- Missing media and invalid collection rows produce diagnostics rather than being silently ignored.
- Visual precedence is Noctilux defaults, then project conventions, then surface-level values.
- Dialog/overlay interaction, overlay layout and `collapse-secondary` are reported as unsupported diagnostics; the host owns focus management, positioning and custom responsive behavior.

## Configuration

```python
NOCTILUX_CSS_PATH = "vendor/noctilux/noctilux.css"
NOCTILUX_JS_PATH = "vendor/noctilux/noctilux.iife.js"
NOCTILUX_RECIPES_CSS_PATH = "vendor/noctilux/patterns/ui-recipes.css"
NOCTILUX_INCLUDE_JS = True
```

## Tests

```sh
python -m pip install -e .
python -m unittest discover -s tests -v
```
