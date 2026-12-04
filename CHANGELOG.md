# Changelog de Noctilux

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/), y este proyecto adhiere a [Versionado Semántico](https://semver.org/es/spec/v2.0.0.html) para el paquete core.

Noctilux maneja tres esquemas de versión independientes (paquete, contrato de reglas, schema del artefacto). Véase `docs/VERSIONING.md`.

## [Unreleased]

### Higiene (FASE 1)
- Añadir `LICENSE` (MIT, titular "Noctilux contributors", año 2026) en la raíz y en `packages/rails/` (el gemspec lo referencia en `spec.files`).
- Añadir `LICENSE` a `files` de `packages/core/package.json`.
- Dejar de versionar `dist/`: añadido `packages/core/dist/` y `.tmp/` a `.gitignore` y `git rm -r --cached packages/core/dist`.
- CI: `npm install` → `npm ci`; generado `package-lock.json`; añadido job que verifica que los `exports` de `package.json` existen tras el build.
- Corregir `exports["."]`: `import` → `dist/noctilux.esm.js`, `require`/`default` → `dist/noctilux.cjs.js` (build CJS real añadido a `scripts/build.mjs`). Anteriormente `default` apuntaba al IIFE, inútil con `require`.
- Unificar versionado: añadir `docs/VERSIONING.md` (qué versiona cada esquema: paquete 0.1.0, reglas 1.0.0, artefacto 0.2.0) y este `CHANGELOG.md`.

## [0.1.0] — Línea base

Versión inicial pública del paquete core, del contrato de composición (1.0.0) y del Experience Artifact (0.2.0). Incluye tokens CSS, comportamientos vanilla (`data-nx-*`), adapters React/Phoenix/Django/Rails/Laravel, recipes de UI y artefacto de ejemplo `product-management`.
