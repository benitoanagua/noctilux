# Integración por stack

Siempre: (1) cargar `noctilux.css`, (2) poner `class="nx-root"` en `<body>` o contenedor, (3) opcional `Noctilux.observe()` para comportamientos, (4) tema con `data-nx-theme="ember|paper"` en `<html>`. Las UI Recipes son opt-in: cargar `patterns/ui-recipes.css` solo cuando la aplicación use esos flujos.

## HTML estático / SSR (Rails, Django, Laravel, Jinja, Astro) / htmx
Usa `dist/noctilux.css` y `dist/noctilux.iife.js` por `<link>`/`<script>`. `observe()` re-monta tras cada swap de htmx o render parcial. Ver `examples/html/index.html`.

## Bundlers (Vite, esbuild, webpack)
```js
import "noctilux/css";
import Noctilux from "noctilux";
Noctilux.observe();
```

## React
`npm i noctilux @noctilux/react` → `import { Button, Badge, Modal, Progress, Toggle } from "@noctilux/react"`. Para limitador/sortable usa los atributos `data-nx-*` y llama `useNoctilux()` una vez en el layout.

## Vue / Svelte / Solid / Angular
No necesitan adaptador: son clases CSS. `<button class="nx-btn nx-btn-primary">`. Para eventos: `@nx:reorder="…"` (Vue), `on:nx:reorder` (Svelte), `(nx:reorder)` (Angular). Los componentes de `@noctilux/react` son la plantilla de 1:1 si se desea portar.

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
Importar `dist/patterns/ui-recipes.css` además de `noctilux.css` cuando se utilicen los patrones de `docs/UI_RECIPES.md`. No forma parte del bundle base: cada aplicación elige las recipes que necesita.

## Iconos
Noctilux no impone librería. Los componentes aceptan cualquier SVG/elemento en el slot de icono (Lucide, Heroicons, Phosphor, SVG propio).

## Temas
`<html data-nx-theme="ember">`. Crear uno: copiar `themes/ember.css`, cambiar los canales `*-rgb` y superficies. `data-nx-noise="off"` en `.nx-root` desactiva la textura.
