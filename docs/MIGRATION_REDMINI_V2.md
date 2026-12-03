# Adopción progresiva de Noctilux en Red-Mini

## Objetivo

Adoptar Noctilux como conjunto de restricciones visuales y contratos de composición para Red-Mini, sin convertirlo en un monolito ni extraer código de dominio. La identidad oscura/Geist/verde WhatsApp ya está representada en `packages/core/src/css/tokens.css`; esta adopción no crea una marca paralela ni obliga a reconstruir pantallas con componentes prefabricados.

## Arquitectura objetivo

- **Tokens:** `--nx-*` en `packages/core/src/css/tokens.css`. No duplicar la paleta ni reintroducir `--wa-*` como tokens paralelos.
- **Semántica y comportamiento:** aprovechar estilos y comportamientos pequeños cuando reduzcan duplicación y mantengan accesibilidad. No migrar cada control por obligación.
- **UI Recipes (opt-in):** cinco caminos de referencia en `packages/core/src/css/patterns/ui-recipes.css`, descritos en `docs/UI_RECIPES.md`: data table, form flow, confirmation, dashboard overview y resource picker. Adaptarlos solo cuando coincidan con el JTBD real.
- **Dominio local:** chat/mensajes, CMS, broadcast/difusiones, bot, sincronización, media/video, usuarios, admins, logs, autenticación y reglas de negocio permanecen en Red-Mini. Pueden consumir tokens y recipes sin trasladar su implementación al core.
- **Reglas para IA:** `docs/COMPOSITION_MODEL.md`, `docs/AI_COMPOSITION_RULES.md`, `docs/DESIGN_BRIEF.md` y las verificaciones mecánicas forman el contrato para proponer interfaz.

## Secuencia de adopción

### Fase 0 — baseline y reversibilidad
1. Crear una rama en Red-Mini.
2. Registrar capturas de dashboard, login, CMS, difusiones, medios, modales, estados vacíos y tablas.
3. Registrar pruebas actuales: `mix compile --warnings-as-errors` y `mix test`.
4. Añadir Noctilux como dependencia path y fijar la revisión usada por el build.

### Fase 1 — shell y restricciones visuales
1. Cargar `noctilux.css` antes de estilos locales.
2. Aplicar `nx-root` al contenedor principal, no necesariamente a `body` si conviven páginas sin migrar.
3. Evaluar `patterns/dashboard-shell.css` solo si mejora la orientación del usuario; no mezclarlo sin revisión con la navegación/sidebar existente.
4. Sustituir variables visuales `--wa-*`, `--font-*`, `--space-*`, `--t-*`, `--glow-*` por `--nx-*` mediante el mapa de tokens.
5. Mantener clases locales de layout/dominio. El codemod no debe reescribir selectores indiscriminadamente.

### Fase 2 — composición por tareas
Elegir un flujo de bajo riesgo y medirlo antes de generalizar. Para ese flujo:
1. Identificar JTBD, estados, acciones y reglas de negocio.
2. Componer con semántica HTML, comportamiento existente y tokens.
3. Adaptar una recipe solo si resuelve el mismo problema; no forzar equivalencias.
4. Mantener eventos LiveView, validación, permisos, persistencia y datos en Red-Mini.
5. Retirar reglas antiguas solo cuando no existan usos residuales y el comportamiento se haya verificado.

### Fase 3 — validación y extensión
1. Comparar el flujo antes/después en funcionalidad, accesibilidad, responsive y tiempo de implementación.
2. Añadir checks de tokens/clases únicamente para el alcance que haya adoptado el contrato.
3. Ejecutar compilación, tests y revisión visual por flujo.
4. Considerar promover una solución a recipe solo si aparece en otro contexto independiente y reduce complejidad.

## Alcance del mapa

El `redmini-migration-map.json` cubre tokens, semántica y clases compartidas; no pretende renombrar cada clase. Las clases de `chat`, `cms`, `broadcast`, `sync`, `video`, `media`, `admin`, `user`, `log`, `bot` y `auth` pueden ser específicas de la app. Deben permanecer locales mientras no exista evidencia de una solución transversal.

**Importante:** `migrate.mjs` sustituye tokens en cualquier archivo escaneado y sus reemplazos de clase no entienden semántica de dominio. Ejecutar en dry-run, inspeccionar el diff y no usar `--write` sobre todo `lib/` y `assets/css/` sin revisión por fases.

## Gate de aceptación

- No cambia lógica de dominio ni eventos `phx-*`.
- Rutas, permisos y flujos de datos siguen intactos.
- No hay referencias `--wa-*` en CSS migrado dentro del alcance acordado.
- El CSS compartido usa clases `nx-*` y tokens `--nx-*` donde corresponda.
- Las clases de dominio permanecen locales y separadas del paquete core.
- Compile/tests pasan y se revisan normal, loading, empty, error y responsive por flujo.

## Limitaciones verificadas en los ZIP analizados

- Red-Mini contiene muchas clases propias de pantallas y dominios; no deben confundirse con deuda de tokens o comportamiento compartido.
- Se encontraron referencias CSS a `--wa-card-surface`, `--wa-divider-subtle`, `--wa-surface-rgb`, `--wa-text-dim` y `--bento-glow` no definidas en `variables.css`. Noctilux incorpora alias `--nx-card-surface`, `--nx-divider-subtle`, `--nx-text-dim` y `--nx-bento-glow`.
- El bundle mantiene deuda histórica de `!important` y tamaños/radios literales registrada en ADR-001; no se amplía esta adopción para normalizar todo a la vez.
