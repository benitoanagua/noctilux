# Changelog de Noctilux

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/), y este proyecto adhiere a [Versionado Semántico](https://semver.org/es/spec/v2.0.0.html) para el paquete core.

Noctilux mantiene cuatro contratos versionados independientes (paquete Core, reglas de composición, Experience Artifact y convenciones de proyecto); React y MCP versionan sus paquetes publicados de forma independiente. Véase `docs/VERSIONING.md`.

## [Unreleased]

### Añadido
- Renderer nativo Flutter/Dart limitado a desktop (Windows, macOS y Linux).
- Renderer nativo Kotlin + Jetpack Compose limitado a Android.
- Renderer nativo Uno Platform/WinUI para aplicaciones WebAssembly.
- Generación nativa de tokens Flutter/Dart, Kotlin/Compose y .NET/Uno.
- Scaffolds CLI para `flutter-desktop`, `compose-android` y `uno-wasm`.
- CI para Flutter desktop en tres sistemas operativos, compilación Compose Android y un consumidor Uno WebAssembly.
- Suite de conformidad compartida para acciones y transiciones del Experience Artifact.
- Adaptador MCP `@noctilux/mcp` con servidor stdio y herramientas para validar, normalizar y resolver convenciones usando el Core Experience API.
- CLI `noctilux` con `init`, `validate`, `normalize`, `resolve-visual`, traducción de Design Source y generación de integraciones.
- Contrato versionado de convenciones de proyecto v1.0.0 y resolución visual determinista con precedencia Noctilux → proyecto → superficie.
- Prueba de instalación desde un proyecto npm externo que valida CommonJS, ESM, CSS, tokens JSON y el preset de Tailwind.

### Eliminado
- Renderer Blazor y sus pruebas; Uno Platform es el único target .NET/WASM.
- Scaffolds de React, Blazor y frameworks server-side como targets de primera clase.
- Adaptadores HTML/CSS redundantes de Django, Laravel, Phoenix LiveView y Rails, incluidos sus paquetes, pruebas y workflows dedicados.

### En migración
- React y las salidas CSS/HTML/Tailwind permanecen temporalmente como compatibilidad heredada. No son targets runtime de primera clase; su retirada requiere inventario de exports y consumidores.

### Corregido
- La entrada CommonJS se genera como `dist/noctilux.cjs`, compatible con `"type": "module"`; se actualizaron `main` y los exports `require`/`default`.
- La documentación de generación, integración, versionado y conformidad refleja los targets aprobados.
- Los artefactos generados, cachés, dependencias y salidas temporales de herramientas quedan fuera del control de versiones mediante `.gitignore`.

## [0.1.0] — Línea base

Versión inicial pública del paquete Core, del contrato de composición (1.0.0) y del Experience Artifact (0.2.0). Incluye tokens CSS, comportamientos vanilla (`data-nx-*`), UI Recipes y el artefacto de ejemplo `product-management`.
