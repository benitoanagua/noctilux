# UI Recipes — soluciones de composición por tarea

Una recipe es un camino de referencia para resolver una tarea recurrente. Describe estructura posible, estados, requisitos de accesibilidad y límites de responsabilidad. No es un componente obligatorio, una pantalla cerrada ni un flujo de negocio listo para ejecutar.

Las recipes se pueden adaptar, combinar o descartar. Si una solución solo sirve a una aplicación, debe permanecer local.

## 1. Data table (`nx-recipe-data-table`)

**JTBD:** localizar, filtrar, comparar y actuar sobre registros.

**Úsala cuando:** la tarea implique explorar un conjunto de registros y actuar sobre resultados.

**Composición sugerida:** `__toolbar` (búsqueda/filtros/acciones), `__meta`, `__surface` (tabla), `__footer` (conteo/paginación).

**Estados:** loading, error/reintento, vacío global, sin coincidencias, resultados y selección múltiple.

**Accesibilidad:** tabla semántica, encabezados con `scope`, controles con label, `aria-sort` cuando haya ordenamiento y foco visible.

**Permanece en la aplicación:** consulta, filtros de negocio, permisos, selección persistente y acciones sobre registros.

## 2. Form flow (`nx-recipe-form`)

**JTBD:** completar una tarea de alta/edición con orientación y validación.

**Úsala cuando:** el usuario necesite introducir o modificar información en una secuencia coherente.

**Composición sugerida:** `__section`, `__section-header`, `__fields`, `__field--full`, `__error` y `__actions`.

**Estados:** pristine, editing, invalid, submitting, success y server error.

**Accesibilidad:** asociar cada error al campo (`aria-describedby`, `aria-invalid`); no depender solo del color; preservar valores al fallar el servidor.

**Permanece en la aplicación:** schema, reglas de negocio, autorización, persistencia y mensajes específicos del dominio.

## 3. Confirmation (`nx-recipe-confirm`)

**JTBD:** comprender impacto y confirmar/cancelar una acción relevante.

**Úsala cuando:** una acción tenga consecuencias que el usuario deba revisar antes de continuar.

**Composición sugerida:** zona `__context` para entidad e impacto, `__copy` para título y descripción, `__actions` para decisión explícita. Puede integrarse con un diálogo accesible existente.

**Estados:** idle y submitting; deshabilitar acciones mientras se procesa.

**Accesibilidad:** nombre y descripción del diálogo, foco gestionado y restaurado, operación por teclado.

**Permanece en la aplicación:** autorización, idempotencia, ejecución y resultado final.

## 4. Dashboard overview (`nx-recipe-dashboard`)

**JTBD:** entender el estado operativo y detectar qué requiere atención.

**Úsala cuando:** una persona necesite orientarse y decidir qué atender a continuación.

**Composición sugerida:** `__metrics` con métricas relevantes y `__main` con panel principal/secundario; paneles con header/body.

**Estados:** loading skeleton, populated, empty y error.

**Accesibilidad:** las métricas deben tener nombre, definición, periodo y unidad; el orden de lectura debe conservar jerarquía.

**Permanece en la aplicación:** selección de KPIs, cálculos, permisos, alertas y acciones del negocio.

## 5. Resource picker (`nx-recipe-picker`)

**JTBD:** encontrar, previsualizar y seleccionar un recurso.

**Úsala cuando:** el usuario necesite elegir entre recursos con atributos comparables o una vista previa.

**Composición sugerida:** filtros externos, `__grid`, `__item`, `__preview`, `__label`.

**Estados:** loading, empty, error, selected preview y límites de selección.

**Accesibilidad:** selección con `aria-pressed` o patrón listbox completo, foco de teclado, texto alternativo y estado selected perceptible.

**Permanece en la aplicación:** fuente de recursos, filtros de dominio, límites y reglas de elegibilidad.

## Contrato común

- Estilos opt-in en `src/css/patterns/ui-recipes.css`.
- Tokens `--nx-*` como restricciones visuales; las recipes no declaran paletas propias.
- Texto, eventos, permisos, validación, fetching y persistencia pertenecen a la aplicación.
- Las clases y slots descritos son convenciones de composición; no implican que Noctilux gestione el flujo.
- Antes de promover una nueva recipe, exigir evidencia de uso en al menos dos contextos, estados definidos, accesibilidad y una verificación reproducible.
