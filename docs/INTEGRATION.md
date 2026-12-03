# Integración del motor de composición

Noctilux aporta una identidad visual única, comportamiento reutilizable y recipes opcionales. La aplicación consumidora conserva la composición final y toda la lógica de dominio.

Base de integración: (1) cargar `noctilux.css`, (2) poner `class="nx-root"` en `<body>` o contenedor y (3) opcionalmente llamar `Noctilux.observe()` para activar comportamientos. La hoja base incluye la identidad visual canónica; no se selecciona un tema. Las recipes son opt-in: cargar `patterns/ui-recipes.css` solo cuando la aplicación adopte una composición correspondiente.

## HTML estático / SSR (Jinja, Astro) / htmx
Usa `dist/noctilux.css` y `dist/noctilux.iife.js` por `<link>`/`<script>`. `observe()` re-monta tras cada swap de htmx o render parcial. Ver `examples/html/index.html`.

## Django (Python)
Noctilux incluye un adaptador Django delgado en `packages/django`. Instálalo con `python -m pip install ./packages/django`, agrega `noctilux_django` a `INSTALLED_APPS` y copia el contenido generado de `packages/core/dist/` a `static/noctilux/` del proyecto (o configura rutas equivalentes).

En la plantilla base:

```django
{% load noctilux %}
<head>
  {% noctilux_assets %}
</head>
<body class="nx-root">
  {% block content %}{% endblock %}
</body>
```

El tag carga el CSS base y el bundle IIFE con las rutas de Django static. Las rutas se pueden cambiar mediante `NOCTILUX_CSS_PATH`, `NOCTILUX_JS_PATH` y `NOCTILUX_INCLUDE_JS`. Las recipes nunca se cargan implícitamente; usar `{% noctilux_recipe_assets %}` solo en páginas que las adopten. Ver `packages/django/README.md` para instalación, configuración y pruebas.

## Ruby on Rails
Noctilux incluye un gem Rails delgado en `packages/rails`. Agrégalo al Gemfile con una referencia `path:`, ejecuta `bundle install` y copia los assets generados desde `packages/core/dist/` a los directorios convencionales de `app/assets` (stylesheets y javascripts) de la aplicación.

En el layout ERB:

```erb
<head>
  <%= noctilux_assets %>
</head>
<body class="nx-root">
  <%= yield %>
</body>
```

El engine registra helpers de Action View. `noctilux_assets` carga CSS y runtime diferido; `noctilux_recipe_assets` carga la hoja de recipes solo cuando se solicita. Ambos aceptan rutas personalizadas. Rails mantiene el control del asset pipeline. Ver `packages/rails/README.md` para instalación, rutas y pruebas.

## Laravel (PHP)
Noctilux incluye un paquete Laravel delgado en `packages/laravel`. Instálalo mediante Composer y copia los assets generados desde `packages/core/dist/` a `public/vendor/noctilux/` de la aplicación.

En el layout Blade:

```blade
<head>
    @noctiluxAssets
</head>
<body class="nx-root">
    @yield('content')
</body>
```

La directiva `@noctiluxAssets` carga el CSS compartido y el runtime IIFE diferido. La directiva `@noctiluxRecipeAssets` carga la hoja de UI Recipes solo cuando la página adopta una de ellas. Las rutas y la inclusión del runtime se configuran en `config/noctilux.php`; Laravel conserva el control de la generación de URLs mediante `asset()`. Ver `packages/laravel/README.md`.

## Bundlers (Vite, esbuild, webpack)
```js
import "noctilux/css";
import Noctilux from "noctilux";
Noctilux.observe();
```

## React
`npm i noctilux @noctilux/react` → `import { Button, Badge, Modal, Progress, Toggle } from "@noctilux/react"`. Para limitador/sortable usa los atributos `data-nx-*` y llama `useNoctilux()` una vez en el layout.

## Vue / Svelte / Solid / Angular
No necesitan adaptador: son clases CSS. `<button class="nx-btn nx-btn-primary">`. Para eventos: `@nx:reorder="…"` (Vue), `on:nx:reorder` (Svelte), `(nx:reorder)` (Angular). Los componentes de `@noctilux/react` son una referencia de integración, no una plantilla de composición obligatoria.

## Tailwind
`presets: [require("noctilux/tailwind")]` expone `bg-nx-surface`, `text-nx-accent`, `rounded-nx`, `shadow-nx-glow-md`, etc., apuntando a las mismas variables. Se puede mezclar con las clases `nx-*`; el lint de «zero-utility» aplica solo a proyectos que adopten el contrato completo.

## Phoenix LiveView
`{:noctilux, path: "../noctilux/packages/phoenix"}` + `import Noctilux.Components`. En `app.js`:
```js
import Noctilux from "noctilux"; import {NoctiluxHooks} from "../../deps/noctilux/assets/js/hooks"
new LiveSocket("/live", Socket, {hooks: {...NoctiluxHooks(Noctilux)}})
```
Pon `phx-hook="Noctilux"` en el contenedor raíz de cada vista que use `data-nx-*`.

## UI Recipes
Importar `dist/patterns/ui-recipes.css` además de `noctilux.css` cuando se adopten las composiciones descritas en `docs/UI_RECIPES.md`. No forma parte del bundle base: cada aplicación decide si una recipe es adecuada y puede adaptarla o componer otra solución.

## Iconos
Noctilux no impone librería. Los componentes aceptan cualquier SVG/elemento en el slot de icono (Lucide, Heroicons, Phosphor, SVG propio).

## Identidad visual
La hoja `noctilux.css` incorpora los tokens canónicos definidos en `packages/core/src/css/tokens.css`. Todos los adaptadores cargan esta misma identidad; no hay hojas de tema alternativas ni selector de tema.
