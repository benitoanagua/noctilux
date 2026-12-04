# Versionado de Noctilux

Noctilux mantiene **cuatro líneas de versión independientes**: el paquete Core, el contrato de reglas de composición, el Experience Artifact y las convenciones de proyecto. Cada una tiene su propio alcance y ciclo. Los adaptadores también versionan sus paquetes de forma independiente. No se migra automáticamente entre versiones; cada cambio incompatible del Experience Artifact requiere una migración deliberada y documentada.

## 1. Paquete npm Core (`noctilux`)

- Archivo: `packages/core/package.json` (`version`).
- Versión actual: `0.1.0`.
- Qué versiona: la API JavaScript del Core, los estilos CSS generados, los bundles de comportamiento, los tokens, el preset Tailwind y los puntos de entrada de `exports`.
- Política: [SemVer](https://semver.org/). Eliminar o renombrar exports, clases `nx-*`, tokens `--nx-*` o comportamientos públicos requiere al menos una versión `minor`, o `major` si rompe consumidores existentes.

## 2. Contrato de reglas de composición

- Archivo: `packages/core/src/contracts/composition-rules.json` (`contract_version`).
- Versión actual: `1.0.0`.
- Qué versiona: reglas de composición, orden de decisión, principios, límites de dominio y requisitos de accesibilidad ejecutables por el linter y por agentes.
- Publicado en `dist/contracts/composition-rules.json` y expuesto como `noctilux/composition-rules`.

## 3. Schema del Experience Artifact

- Archivo: `packages/core/src/contracts/experience.schema.json` (`$id` y `schema_version` del artefacto).
- Versión actual del contrato: `0.2.0` (`urn:noctilux:experience:0.2.0`).
- Versión del schema: Draft 2020-12 de JSON Schema.
- Qué versiona: la estructura del Experience Artifact (surfaces, regiones, elementos, flujos, estados, transiciones y señales).
- Política: no hay auto-migración implícita. Un artefacto `0.1.0` debe migrarse deliberadamente a `0.2.0`; un `0.2.0` a `0.3.0` también requiere migración explícita del autor. Véase `docs/EXPERIENCE_MODEL.md` y `docs/EXPERIENCE_ARTIFACT.md`.

## 4. Contrato de convenciones de proyecto

- Archivo: `packages/core/src/contracts/project-conventions.schema.json` (`$id`).
- Versión actual: `1.0.0` (`urn:noctilux:project-conventions:1.0.0`).
- Qué versiona: el vocabulario visual permitido para refinar convenciones Noctilux a nivel de proyecto (`density`, `emphasis`, `token_refs`) y su resolución determinista con declaraciones de cada superficie.
- Política: cambios incompatibles en el vocabulario o en la precedencia requieren una versión mayor del contrato. El resolver no permite identidades alternativas ni overrides de destino.

## Paquetes adaptadores

Los adaptadores tienen versiones independientes del Core y de los contratos:

- React: `packages/react/package.json`, versión `0.1.0`.
- MCP: `packages/mcp/package.json`, versión `0.1.0`.
- Rails: `packages/rails/noctilux-rails.gemspec`, versión `0.1.0`.
- Django, Phoenix y Laravel mantienen sus propios metadatos de paquete.

## Cómo se publica cada uno

Cada contrato se publica desde su propio archivo fuente; `npm run build` copia los contratos a `dist/contracts/` pero no cambia versiones automáticamente. Antes de publicar, actualizar manualmente la versión correspondiente y registrar el cambio en `CHANGELOG.md`.

## Matriz de versiones actual (línea base)

| Componente | Archivo | Versión |
|---|---|---|
| Paquete Core npm | `packages/core/package.json` | `0.1.0` |
| React adapter | `packages/react/package.json` | `0.1.0` |
| MCP adapter | `packages/mcp/package.json` | `0.1.0` |
| Contrato de reglas | `src/contracts/composition-rules.json` | `1.0.0` |
| Experience Artifact schema | `src/contracts/experience.schema.json` | `0.2.0` |
| Project conventions schema | `src/contracts/project-conventions.schema.json` | `1.0.0` |
| Rails gem | `packages/rails/noctilux-rails.gemspec` | `0.1.0` |
