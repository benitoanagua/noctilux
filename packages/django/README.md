# Noctilux Django

A thin Django integration for the Noctilux composition engine. It exposes Django template tags for loading the framework-agnostic CSS/JavaScript assets and optional UI Recipes.

The adapter does not introduce Django widgets, models, forms, views, business rules or a parallel component API. Django applications keep ownership of markup composition, data, validation, permissions and domain behavior.

## Install

From the Noctilux repository:

\`\`\`sh
python -m pip install ./packages/django
\`\`\`

Build the shared assets from \`packages/core\`:

\`\`\`sh
npm install
npm run build
\`\`\`

Copy the generated distribution into the Django project's static files directory (or expose the same files through your asset pipeline):

\`\`\`sh
mkdir -p /path/to/project/static/noctilux
cp -R ../core/dist/. /path/to/project/static/noctilux/
\`\`\`

The default expected paths are:

- \`noctilux/noctilux.css\`
- \`noctilux/noctilux.iife.js\`
- \`noctilux/patterns/ui-recipes.css\` (optional)

Add the app to \`INSTALLED_APPS\`:

\`\`\`python
INSTALLED_APPS = [
    # ...
    "noctilux_django",
]
\`\`\`

Load the base assets in the shared layout:

\`\`\`django
{% load noctilux %}
<!doctype html>
<html lang="en">
  <head>
    {% noctilux_assets %}
  </head>
  <body class="nx-root">
    {% block content %}{% endblock %}
  </body>
</html>
\`\`\`

Recipes remain opt-in. Load their stylesheet only on layouts or pages that use one:

\`\`\`django
{% load noctilux %}
<head>
  {% noctilux_assets %}
  {% noctilux_recipe_assets %}
</head>
\`\`\`

## Configuration

Override the static paths in Django settings when your asset pipeline uses different locations:

\`\`\`python
NOCTILUX_CSS_PATH = "vendor/noctilux/noctilux.css"
NOCTILUX_JS_PATH = "vendor/noctilux/noctilux.iife.js"
NOCTILUX_RECIPES_CSS_PATH = "vendor/noctilux/patterns/ui-recipes.css"
NOCTILUX_INCLUDE_JS = True
\`\`\`

Set \`NOCTILUX_INCLUDE_JS = False\` when the application only needs the CSS or manages the behavior bundle itself.

The template tags use Django's \`static()\` helper, so \`STATIC_URL\`, storage backends and manifest-based static files remain under Django's control.

## Boundaries

- Noctilux supplies tokens, shared behavior and optional composition recipes.
- Django templates and application code own the final composition.
- Application code owns domain validation, authorization, fetching, persistence and events.
- Add \`nx-root\` to the body or a chosen root container to activate the shared baseline.
- Recipes are optional; the base tag never loads them implicitly.

## Tests

\`\`\`sh
python -m pip install -e .
python -m unittest discover -s tests -v
\`\`\`
