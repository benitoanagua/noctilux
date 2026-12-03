# Migración de Red-Mini a Noctilux (plan de adopción)

## Objetivo

Adoptar Noctilux como fuente de verdad visual de Red-Mini sin convertirlo en un monolito ni extraer código de dominio. La identidad oscura/Geist/verde WhatsApp ya está representada en `packages/core/src/css/tokens.css`; esta migración no crea una marca paralela.

## Arquitectura objetivo

- **Tokens:** `--nx-*` en `packages/core/src/css/tokens.css`. No duplicar la paleta ni reintroducir `--wa-*` como tokens paralelos.
- **Primitivas:** botones, badges, forms, modales, tablas, alertas, progreso, empty states, picker y layout en `packages/core/src/css/components/` y `Noctilux.Components` para Phoenix.
- **UI Recipes (opt-in):** cinco patrones transversales en `packages/core/src/css/patterns/ui-recipes.css`, descritos en `docs/UI_RECIPES.md`: data table, form flow, confirmation, dashboard overview y resource picker.
- **Dominio local:** chat/mensajes, CMS, broadcast/difusiones, bot, sincronización, media/video, usuarios, admins, logs, autenticación y reglas de negocio permanecen en Red-Mini. Pueden consumir tokens y primitivas sin trasladar su implementación al core.
- **Reglas para IA:** `docs/DESIGN_BRIEF.md`, `docs/UI_RECIPES.md` y `scripts/lint.mjs` forman el contrato para generar interfaz.

## Secuencia de migración

### Fase 0 — baseline y reversibilidad
1. Crear una rama en Red-Mini.
2. Registrar capturas de dashboard, login, CMS, difusiones, medios, modales, estados vacíos y tablas.
3. Registrar pruebas actuales: `mix compile --warnings-as-errors` y `mix test`.
4. Añadir Noctilux como dependencia path y fijar la revisión usada por el build.

### Fase 1 — shell y contrato visual
1. Cargar `noctilux.css` antes de estilos locales.
2. Aplicar `nx-root` al contenedor principal, no necesariamente a `body` si conviven páginas sin migrar.
3. Importar `patterns/dashboard-shell.css` solo si se adopta ese shell; no mezclarlo sin revisión con la navegación/sidebar existente.
4. Sustituir variables `--wa-*`, `--font-*`, `--space-*`, `--t-*`, `--glow-*` por `--nx-*` mediante el mapa de tokens.
5. Mantener clases locales de layout/dominio. El codemod no debe reescribir selectores indiscriminadamente.

### Fase 2 — primitivas compartidas
Migrar de a un grupo: botones/badges; formularios; alertas; modales; tablas; cards/progress/empty states; picker. En cada grupo, migrar templates y estilos juntos, verificar variantes y retirar reglas antiguas solo cuando no existan usos residuales.

API Phoenix disponible: `button`, `badge`, `icon`, `avatar`, `status_toggle`, `progress`, `page_header`, `stat_card`, `empty_state`, `modal`. Revisar cambios de contrato en `Noctilux.Components` antes de reemplazar `Atoms/Molecules` en bloque.

### Fase 3 — recipes por flujo
Aplicar las recipes de `docs/UI_RECIPES.md` a overview del dashboard, formularios de configuración, confirmación destructiva, búsqueda/tabla y selección de recursos. La recipe no reemplaza LiveView, eventos, validación, permisos ni persistencia.

### Fase 4 — limpieza y automatización
1. Añadir verificación de clases/variables antiguas y `style=` en el repo anfitrión.
2. Mantener excepciones de dominio explícitas; no introducir utilidades CSS como sustituto de un patrón semántico.
3. Pasar `node packages/core/scripts/lint.mjs --src lib --css assets/css` y corregir violaciones dentro del alcance migrado.
4. Ejecutar compilación, tests y revisión visual por pantalla.

## Alcance del mapa

El `redmini-migration-map.json` cubre primitivas y clases compartidas; no pretende renombrar cada clase. Las clases de `chat`, `cms`, `broadcast`, `sync`, `video`, `media`, `admin`, `user`, `log`, `bot` y `auth` pueden ser específicas de la app. Deben permanecer locales hasta que una segunda aplicación tenga el mismo patrón y se promueva a recipe.

**Importante:** `migrate.mjs` sustituye tokens en cualquier archivo escaneado y sus reemplazos de clase no entienden semántica de dominio. Ejecutar en dry-run, inspeccionar el diff y no usar `--write` sobre todo `lib/` y `assets/css/` sin revisión por fases.

## Gate de aceptación
- No cambia lógica de dominio ni eventos `phx-*`.
- Rutas, permisos y flujos de datos siguen intactos.
- No hay referencias `--wa-*` en CSS migrado.
- El CSS compartido usa clases `nx-*` y tokens `--nx-*`.
- Las clases de dominio permanecen locales y separadas del paquete core.
- Compile/tests pasan y se revisan normal, loading, empty, error y responsive por flujo.

## Limitaciones verificadas en los ZIP analizados

- Red-Mini contiene muchas clases propias de pantallas y dominios; no deben confundirse con deuda del mapa de primitivas.
- Se encontraron referencias CSS a `--wa-card-surface`, `--wa-divider-subtle`, `--wa-surface-rgb`, `--wa-text-dim` y `--bento-glow` no definidas en `variables.css`. Noctilux incorpora alias `--nx-card-surface`, `--nx-divider-subtle`, `--nx-text-dim` y `--nx-bento-glow`.
- El bundle mantiene deuda histórica de `!important` y tamaños/radios literales registrada en ADR-001; no se amplía esta adopción para normalizar todo a la vez.
