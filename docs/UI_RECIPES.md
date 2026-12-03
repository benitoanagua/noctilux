# UI Recipes — catálogo de patrones operativos

Las recipes son soluciones composables para tareas recurrentes. No son componentes obligatorios ni abstraen lógica de dominio. Se construyen con HTML/HEEx/React libre, primitivos Noctilux y tokens. El proyecto anfitrión conserva la lógica, validación y permisos.

## 1. Data table (`nx-recipe-data-table`)

**JTBD:** localizar, filtrar, comparar y actuar sobre registros.

Estructura: `__toolbar` (búsqueda/filtros/acciones), `__meta`, `__surface` (tabla), `__footer` (conteo/paginación). Estados: loading, error/reintento, vacío global, sin coincidencias, resultados y selección múltiple. Accesibilidad: tabla semántica, encabezados con `scope`, controles con label, `aria-sort` cuando haya ordenamiento y foco visible.

## 2. Form flow (`nx-recipe-form`)

**JTBD:** completar una tarea de alta/edición con orientación y validación.

Usar `__section`, `__section-header`, `__fields`, `__field--full`, `__error` y `__actions`. Estados: pristine, editing, invalid, submitting, success y server error. Asociar cada error al campo (`aria-describedby`, `aria-invalid`); no depender solo del color. Preservar valores al fallar el servidor.

## 3. Confirmation (`nx-recipe-confirm`)

**JTBD:** comprender impacto y confirmar/cancelar una acción relevante.

Usar dentro de `Noctilux.Components.modal/1`. La zona `__context` explica entidad e impacto, `__copy` presenta título y descripción y `__actions` ofrece decisión explícita. Estados: idle y submitting; deshabilitar acciones mientras se procesa. El consumidor implementa autorización, idempotencia y mensaje final.

## 4. Dashboard overview (`nx-recipe-dashboard`)

**JTBD:** entender el estado operativo y detectar qué requiere atención.

Composición: `__metrics` con stat cards, `__main` con panel principal y secundario; paneles con header/body. Estados: loading skeleton, populated, empty y error. Las métricas deben tener definición, periodo y unidad.

## 5. Resource picker (`nx-recipe-picker`)

**JTBD:** encontrar, previsualizar y seleccionar un recurso.

Composición: filtros externos, `__grid`, `__item`, `__preview`, `__label`. Cada item expone selección (`aria-pressed` o patrón listbox completo), foco de teclado, texto alternativo y estado selected. Resolver loading, empty, error, selected preview y límites de selección en el proyecto anfitrión.

## Convenciones

- Estilos opt-in en `src/css/patterns/ui-recipes.css`.
- Tokens `--nx-*` como fuente de verdad; las recipes no declaran paletas propias ni estilos inline.
- Texto, eventos, permisos, validación, fetching y persistencia pertenecen a la aplicación.
- Promover una recipe a API estable cuando aparezca en al menos dos proyectos y tenga ejemplo y prueba visual.
