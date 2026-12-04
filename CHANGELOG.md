# Changelog de Noctilux

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/), y este proyecto adhiere a [Versionado Semántico](https://semver.org/es/spec/v2.0.0.html) para el paquete core.

Noctilux mantiene cuatro contratos versionados independientes (paquete Core, reglas de composición, Experience Artifact y convenciones de proyecto); React y MCP versionan sus paquetes publicados de forma independiente. Véase `docs/VERSIONING.md`.

## [Unreleased]

### Añadido
- Renderer nativo Flutter/Dart limitado a desktop (Windows, macOS y Linux).
- Renderer nativo Kotlin + Jetpack Compose limitado a Android.
- Renderer nativo Uno Platform/WinUI para aplicaciones WebAssembly.
- Generación de scaffolds para `flutter-desktop`, `compose-android` y `uno-wasm`.
- CI para compilación desktop Flutter en tres sistemas operativos, pruebas de Compose Android y un host Uno WebAssembly.
- Suite de conformidad compartida para los contratos de acciones y transiciones.

### Eliminado
- Renderer Blazor y sus pruebas; Uno Platform es el único target .NET/WASM.
- Scaffolds de React, Blazor y frameworks server-side como targets de primera clase.

### En migración
- React y las salidas CSS/HTML/Tailwind permanecen temporalmente como compatibilidad heredada; su retirada requiere inventario de exports y consumidores.



### Añadido
- Generación nativa de tokens Flutter/Dart y .NET para los targets Flutter y Blazor WebAssembly.
- Renderers nativos de Experience Artifact v0.2.0 para React, Flutter/Dart y Blazor WebAssembly.
- Scaffolding CLI para React, Flutter y Blazor conectado a los renderers disponibles.
- Pruebas de conformidad compartidas entre React, Flutter y Blazor, con cobertura de acciones declaradas, colecciones, renderizado seguro e invalidación de artefactos.
- Target de tokens Jetpack Compose con tipos nativos y compilación Android verificada en CI.
- Adaptador MCP `@noctilux/mcp` con servidor stdio y herramientas para validar, normalizar y resolver convenciones usando directamente el Core Experience API.
- CLI `noctilux` con `init`, `validate`, `normalize`, `resolve-visual`, traducción de Design Source y generación de integraciones.
- Contrato versionado de convenciones de proyecto v1.0.0 y resolución visual determinista con precedencia Noctilux → proyecto → superficie.
- Prueba de instalación desde un proyecto npm externo que valida CommonJS, ESM, CSS, tokens JSON y el preset de Tailwind.

### Eliminado
- Adaptadores HTML/CSS redundantes de Django, Laravel, Phoenix LiveView y Rails, incluidos sus paquetes, pruebas y workflows dedicados.

### Corregido
- La entrada CommonJS se genera como `dist/noctilux.cjs`, compatible con `"type": "module"`; se actualizaron `main` y los exports `require`/`default`.
- La documentación de generación, integración, versionado y conformidad refleja los targets realmente implementados.
- Los artefactos generados, cachés, dependencias y salidas temporales de herramientas quedan fuera del control de versiones mediante `.gitignore`.

## [0.1.0] — Línea base

Versión inicial pública del paquete Core, del contrato de composición (1.0.0) y del Experience Artifact (0.2.0). Incluye tokens CSS, comportamientos vanilla (`data-nx-*`), integración React, UI Recipes y el artefacto de ejemplo `product-management`.
