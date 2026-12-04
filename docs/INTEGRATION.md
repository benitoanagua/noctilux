# Integración de Noctilux

Noctilux aporta una identidad visual única, comportamiento reutilizable y recipes opcionales. La aplicación consumidora conserva la composición final y toda la lógica de dominio.

## Web: HTML estático, SSR y bundlers

El target web utiliza los assets compartidos del Core. Para HTML estático o SSR, carga `dist/noctilux.css`, añade `class="nx-root"` al `body` o contenedor y, cuando se necesiten comportamientos, carga `dist/noctilux.iife.js` y llama `Noctilux.observe()`. Tras un render parcial o swap de htmx, vuelve a invocar `observe()`. Ver `examples/html/index.html`.

Con Vite, esbuild o webpack:

```js
import "noctilux/css";
import Noctilux from "noctilux";
Noctilux.observe();
```

## React

Instala `noctilux` y `@noctilux/react`. Los componentes `Button`, `Badge`, `Modal`, `Progress`, `Toggle` y `ExperienceRenderer` utilizan las clases y contratos canónicos. Para limitador y sortable usa los atributos `data-nx-*` y llama `useNoctilux()` una vez en el layout. La aplicación conserva datos, estado, eventos y operaciones.

## Kotlin Jetpack Compose

Los tokens canónicos se generan como valores Kotlin nativos en `packages/tokens/targets/compose`. Desde `packages/core`, ejecuta `npm run generate-tokens`; el módulo Android se compila con Gradle y Jetpack Compose. No se envuelve el renderer HTML.

## Flutter

Los tokens se generan como valores Dart/Flutter nativos en `packages/tokens/targets/flutter`, incluyendo `Color`, dimensiones, `Duration` y `BoxShadow`. Ejecuta `npm run generate-tokens` desde `packages/core`, luego `flutter pub get` y `flutter analyze` dentro del target.

El CLI genera un componente que usa `NoctiluxExperience`, el renderer Flutter nativo. Materializa texto, grupos, campos, colecciones, acciones, media y separadores. Valida el artefacto con el schema canónico antes de renderizar. La aplicación conserva el ciclo de vida del estado, datos, permisos y ejecución de acciones.

## Blazor WebAssembly

Los tokens se generan como una biblioteca .NET compatible con Blazor WebAssembly en `packages/tokens/targets/blazor`. Ejecuta `npm run generate-tokens` desde `packages/core` y luego `dotnet build` dentro del target.

El scaffold Razor usa `NoctiluxExperienceRenderer`, un componente Blazor que materializa texto, grupos, campos, colecciones, acciones, media y separadores. Valida el artefacto con el schema canónico antes de renderizar. La aplicación conserva el ciclo de vida del estado, datos, permisos y ejecución de acciones.

## Vue, Svelte, Solid y Angular

No necesitan adaptador de framework para utilizar los assets web: las clases CSS `nx-*` y los comportamientos `data-nx-*` pueden integrarse directamente. Los componentes de `@noctilux/react` son una referencia de integración, no una plantilla obligatoria.

## Tailwind

`presets: [require("noctilux/tailwind")]` expone colores, radios, espaciado y sombras que apuntan a las mismas variables CSS. Se puede mezclar con clases `nx-*`; el lint de zero-utility aplica solo a proyectos que adopten el contrato completo.

## UI Recipes, iconos e identidad visual

Importa `dist/patterns/ui-recipes.css` además de `noctilux.css` cuando se adopten las composiciones descritas en `docs/UI_RECIPES.md`. Las recipes no forman parte del bundle base.

Noctilux no impone una librería de iconos. Los componentes aceptan SVG propio o elementos de librerías como Lucide, Heroicons o Phosphor.

Los tokens canónicos viven en `packages/tokens/tokens.json` y se materializan por target. No hay hojas de tema alternativas ni selector de tema.
