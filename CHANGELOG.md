# Changelog de Noctilux

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/), y este proyecto adhiere a [Versionado Semántico](https://semver.org/es/spec/v2.0.0.html) para el paquete core.

Noctilux mantiene cuatro contratos versionados independientes (paquete Core, reglas de composición, Experience Artifact y convenciones de proyecto); React y MCP versionan sus paquetes publicados de forma independiente. Véase `docs/VERSIONING.md`.

## [Unreleased]

### Añadido
- Generación nativa de tokens Flutter/Dart (`Color`, `Cubic`, `Duration`, `BoxShadow`, familias tipográficas) y .NET (`TimeSpan`, `EasingToken`, `ShadowToken`, familias tipográficas).
- Renderers nativos de Experience Artifact v0.2.0 para Flutter/Dart y Blazor WebAssembly, con callbacks host-owned y diagnósticos explícitos.
- Scaffolding CLI para React, Flutter y Blazor conectado a los renderers disponibles.
- React Experience Artifact renderer para v0.2.0: materializa superficies por estado, colecciones/datos externos, campos, acciones con transiciones declaradas, medios y diagnósticos de capacidades no soportadas.
- Primitivas CSS para layout y estructura de Experience Artifact en React.
- Adaptador MCP `@noctilux/mcp` con servidor stdio y herramientas para validar, normalizar y resolver convenciones usando directamente el Core Experience API.
- CLI `noctilux` con `init`, `validate`, `normalize` y `resolve-visual`; incluye scaffold de Experience Artifact y convenciones de proyecto, protección contra sobrescritura y pruebas de instalación externa.
- Contrato versionado de convenciones de proyecto v1.0.0 y resolución visual determinista con precedencia Noctilux → proyecto → superficie, incluyendo procedencia de valores.
- Suite común de conformidad para validar el contrato compartido por el renderer React.
- Target de tokens Jetpack Compose con tipos nativos y compilación Android verificada en CI.
- Prueba de instalación desde un proyecto npm externo que valida CommonJS, ESM, CSS, tokens JSON y el preset de Tailwind.

### Eliminado
- Adaptadores HTML/CSS redundantes de Django, Laravel, Phoenix LiveView y Rails; sus paquetes, pruebas y workflows dedicados.

### Corregido
- La entrada CommonJS del paquete ahora se genera como `dist/noctilux.cjs`, extensión compatible con `"type": "module"`; se actualizaron `main` y los exports `require`/ `default`.
- Se corrigió la documentación del nombre real del artefacto CommonJS para evitar referencias obsoletas a `noctilux.cjs.js`.

### Higiene (FASE 1)
- Añadir `LICENSE` (MIT, titular "Noctilux contributors", año 2026) en la raíz y en `packages/rails/` (el gemspec lo referencia en `spec.files`).
- Añadir `LICENSE` a `files` de `packages/core/package.json`.
- Dejar de versionar `dist/`: añadido `packages/core/dist/` y `.tmp/` a `.gitignore` y `git rm -r --cached packages/core/dist`.
- CI: `npm install` → `npm ci`; generado `package-lock.json`; añadido job que verifica que los `exports` de `package.json` existen tras el build.
- Corregir `exports["."]`: `import` → `dist/noctilux.esm.js`, `require`/`default` → `dist/noctilux.cjs`. Anteriormente `default` apuntaba al IIFE, inútil con `require`.
- Unificar versionado: añadir `docs/VERSIONING.md` (qué versiona cada esquema: paquete 0.1.0, reglas 1.0.0, artefacto 0.2.0) y este `CHANGELOG.md`.

## [0.1.0] — Línea base

Versión inicial pública del paquete core, del contrato de composición (1.0.0) y del Experience Artifact (0.2.0). Incluye tokens CSS, comportamientos vanilla (`data-nx-*`), adapters React/Phoenix/Django/Rails/Laravel, recipes de UI y artefacto de ejemplo `product-management`.
