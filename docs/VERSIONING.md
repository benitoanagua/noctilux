# Versionado de Noctilux

Noctilux mantiene **cuatro contratos versionados independientes**, cada uno con su propio ciclo y alcance: paquete Core, reglas de composición, Experience Artifact y convenciones de proyecto. Los adaptadores también versionan sus paquetes de forma independiente. No se migra automáticamente entre versiones; cada cambio de versión mayor del artefacto requiere una migración deliberada documentada.

## 1. Paquete npm (`noctilux` / `@noctilux/*`)

- Archivo: `packages/core/package.json` (`version`).
- Versión actual: `0.1.0`.
- Qué versiona: la API de JavaScript del core, los estilos CSS generados (`noctilux.css`), los bundles de comportamientos (`noctilux.iife.js`, `noctilux.esm.js` y `noctilux.cjs`), los tokens (`dist/tokens.json`), el preset de Tailwind y los puntos de entrada de `exports`.
- Política: [SemVer](https://semver.org/). Un cambio que elimine o renomee exports, clases `nx-*`, tokens `--nx-*` o comportamientos del bundle es al menos `minor` (o `major` si rompe consumidores existentes).
- Los paquetes adaptadores (`@noctilux/react`, gem `noctilux-rails`, etc.) llevan su propia versión independiente.

## 2. Contrato de reglas de composición

- Archivo: `packages/core/src/contracts/composition-rules.json` (`contract_version`).
- Versión actual: `1.0.0`.
- Qué versiona: las reglas de composición, el orden de decisión, los principios, los límites de dominio y los requisitos de accesibilidad ejecutables por el linter y por agentes.
- Publicado en `dist/contracts/composition-rules.json` y expuesto como `noctilux/composition-rules`.

## 3. Schema del Experience Artifact

- Archivo: `packages/core/src/contracts/experience.schema.json` (`$id` y `schema_version` del artefacto).
- Versión actual del contrato: `0.2.0` (`urn:noctilux:experience:0.2.0`).
- Versión del schema: Draft 2020-12 de JSON Schema.

## 4. Contrato de convenciones de proyecto

- Archivo: `packages/core/src/contracts/project-conventions.schema.json` (`$id`).
- Versión actual: `1.0.0` (`urn:noctilux:project-conventions:1.0.0`).
- Qué versiona: el vocabulario visual permitido para refinar convenciones Noctilux a nivel de proyecto (`density`, `emphasis`, `token_refs`) y su resolución determinista con declaraciones de cada superficie.
- Política: cambios incompatibles en el vocabulario o en la precedencia requieren una versión mayor del contrato. El resolver no permite identidades alternativas ni overrides de destino.
- Qué versiona: la estructura del Experience Artifact (surfaces, regiones, elementos, flujos, estados, transiciones, señales).
- Política: no hay auto-migración implícita. Un artefacto `0.1.0` debe migrarse deliberadamente a `0.2.0`; un `0.2.0` a `0.3.0` también requiere migración explícita del autor. Véase `docs/EXPERIENCE_MODEL.md` y `docs/EXPERIENCE_ARTIFACT.md`.

## Cómo se publica cada uno

Cada esquema se publica desde su propio archivo fuente; `npm run build` copia los contratos a `dist/contracts/` pero no reversiona nada automáticamente. Antes de publicar, actualizar manualmente la versión correspondiente y registrar el cambio en `CHANGELOG.md`.

## Matriz de versiones actual (línea base)

| Componente | Archivo | Versión |
|---|---|---|
| Paquete core npm | `packages/core/package.json` | `0.1.0` |
| React adapter | `packages/react/package.json` | `0.1.0` |
| MCP adapter | `packages/mcp/package.json` | `0.1.0` |
| Contrato de reglas | `src/contracts/composition-rules.json` | `1.0.0` |
| Experience Artifact schema | `src/contracts/experience.schema.json` | `0.2.0` |
| Project conventions schema | `src/contracts/project-conventions.schema.json` | `1.0.0` |
| Rails gem | `packages/rails/noctilux-rails.gemspec` | `0.1.0` |
