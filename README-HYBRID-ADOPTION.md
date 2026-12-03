# Híbrido ligero: tokens + UI Recipes + reglas para IA

Noctilux adopta un modelo híbrido ligero:

1. **Tokens** son la fuente única de verdad visual (`--nx-*`). Cambiar tema no implica duplicar componentes.
2. **UI Recipes** describen flujos recurrentes compuestos con primitivas, estados y reglas de accesibilidad. Son opt-in y no acoplan reglas de negocio.
3. **Reglas para IA** viven en `docs/DESIGN_BRIEF.md`, `docs/UI_RECIPES.md` y `packages/core/scripts/lint.mjs`. Los agentes deben reutilizar tokens y recipes existentes, proponer composición local para casos nuevos y promover patrones al core solo tras observar reutilización en 2+ proyectos.

## Lo que Noctilux no es

No es un catálogo obligatorio de cada posible pantalla, ni un reemplazo de la arquitectura de dominio de las aplicaciones. No debe absorber módulos de chat, CMS, facturación, broadcast, usuarios o administración solo porque comparten una apariencia visual.

## Cómo decidir dónde vive algo

- **Token:** valor visual estable compartido (color, espacio, tipo, radio, movimiento).
- **Primitiva:** control de bajo nivel con semántica de interfaz (button, badge, input, dialog).
- **Recipe:** composición repetida con intención de usuario y estados explícitos (form flow, confirmation, data table).
- **Dominio de aplicación:** reglas, datos, permisos, eventos, workflows o vocabulario propio de un producto.

Ver `docs/UI_RECIPES.md` y `docs/MIGRATION_REDMINI_V2.md`.
