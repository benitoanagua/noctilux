# Modelo híbrido de composición: tokens + recipes + reglas

Noctilux combina cinco enfoques para permitir composición libre dentro de límites compartidos. El modelo es una guía de arquitectura, no una taxonomía obligatoria de componentes.

1. **Token-first:** los tokens `--nx-*` establecen restricciones visuales compartidas. Las aplicaciones pueden crear composiciones específicas sin inventar una escala visual paralela.
2. **UI Recipes:** describen caminos probados para tareas recurrentes, incluidos estados, accesibilidad y puntos de extensión. Son opt-in, adaptables y no implementan lógica de dominio.
3. **Compositional / headless:** separa semántica y comportamiento accesible de la presentación. La aplicación decide cómo combinar las piezas.
4. **Flow-driven / JTBD:** prioriza soluciones por tareas y flujos observados, no por cantidad de componentes.
5. **Code-first + reglas para IA:** las restricciones y decisiones viven en código y documentación accionable. Los agentes pueden proponer composiciones, pero no trasladar dominio ni inventar contratos.

## Posicionamiento

Noctilux es un motor de composición de interfaces basado en restricciones. No es un Design System tradicional, un catálogo de pantallas ni un reemplazo de la arquitectura de las aplicaciones.

## Dónde vive cada responsabilidad

- **Token:** restricción visual compartida y estable (color, espacio, tipo, radio, movimiento).
- **Comportamiento headless/semántico:** interacción accesible pequeña y reutilizable, sin imponer la composición completa.
- **Recipe:** solución para una tarea recurrente con estados y requisitos explícitos.
- **Composición local:** solución específica de una aplicación o flujo no compartido.
- **Dominio de aplicación:** datos, permisos, eventos, workflows, validación de negocio y vocabulario propio del producto.

## Reglas de promoción

No promover una composición solo porque sea elegante o parezca reutilizable. Exigir evidencia de uso en al menos dos contextos independientes, claridad de estados, accesibilidad y reducción neta de complejidad.

## Límites de dominio

Noctilux no absorbe módulos de chat, CMS, facturación, broadcast, usuarios o administración solo porque comparten apariencia visual. Esos módulos consumen restricciones y patrones sin ceder sus reglas de negocio.

## Guías operativas

- [Modelo de composición](docs/COMPOSITION_MODEL.md)
- [Reglas para desarrolladores y agentes](docs/AI_COMPOSITION_RULES.md)
- [Recipes](docs/UI_RECIPES.md)
- [Plan de adopción Red-Mini](docs/MIGRATION_REDMINI_V2.md)
