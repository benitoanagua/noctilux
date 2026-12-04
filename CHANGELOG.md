# Changelog de Noctilux

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/), y este proyecto adhiere a [Versionado Semántico](https://semver.org/es/spec/v2.0.0.html) para el paquete core.

## [Unreleased]

### Decidido
- Adoptar Flutter/Dart exclusivamente para desktop (Windows, macOS y Linux).
- Adoptar Kotlin + Jetpack Compose exclusivamente para Android nativo.
- Adoptar Uno Platform + .NET/C# como único target WebAssembly.
- Mantener Experience Artifact y Core como contratos portables; los renderers materializan controles y comportamiento nativos.
- Retirar del alcance los adaptadores Phoenix, Django, Laravel y Rails, Blazor independiente y React como target de primera clase.

### Planificado
- Implementar renderer Experience Artifact para Compose Android.
- Sustituir la dirección Blazor por un renderer genuino de Uno Platform WASM.
- Restringir y validar Flutter para desktop.
- Crear una suite de conformidad compartida para los tres targets.
- Retirar gradualmente los outputs web heredados después de inventariar exports y consumidores.

## [0.1.0] — Línea base

Versión inicial pública del paquete Core, del contrato de composición (1.0.0) y del Experience Artifact (0.2.0).
